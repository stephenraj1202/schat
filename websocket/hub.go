package websocket

import (
	"encoding/json"
	"log"
	"sync"

	"github.com/gorilla/websocket"
)

type Client struct {
	ID     uint
	Hub    *Hub
	Conn   *websocket.Conn
	Send   chan []byte
	UserID uint
}

type Hub struct {
	Clients    map[uint]*Client
	Broadcast  chan []byte
	Register   chan *Client
	Unregister chan *Client
	mu         sync.RWMutex
}

type WSMessage struct {
	Type      string      `json:"type"`
	Data      interface{} `json:"data"`
	SenderID  uint        `json:"sender_id"`
	ReceiverID *uint      `json:"receiver_id,omitempty"`
	GroupID   *uint       `json:"group_id,omitempty"`
}

func NewHub() *Hub {
	return &Hub{
		Clients:    make(map[uint]*Client),
		Broadcast:  make(chan []byte),
		Register:   make(chan *Client),
		Unregister: make(chan *Client),
	}
}

func (h *Hub) Run() {
	for {
		select {
		case client := <-h.Register:
			h.mu.Lock()
			h.Clients[client.UserID] = client
			h.mu.Unlock()
			log.Printf("✅ Client %d connected. Total clients: %d", client.UserID, len(h.Clients))

		case client := <-h.Unregister:
			h.mu.Lock()
			if _, ok := h.Clients[client.UserID]; ok {
				delete(h.Clients, client.UserID)
				close(client.Send)
			}
			h.mu.Unlock()
			log.Printf("❌ Client %d disconnected. Total clients: %d", client.UserID, len(h.Clients))

		case message := <-h.Broadcast:
			var msg WSMessage
			json.Unmarshal(message, &msg)
			log.Printf("📨 Broadcasting message from user %d", msg.SenderID)

			h.mu.RLock()
			// Send to all relevant clients
			if msg.ReceiverID != nil {
				// Direct message - send to both sender and receiver
				log.Printf("📤 Direct message: %d -> %d", msg.SenderID, *msg.ReceiverID)
				for _, userID := range []uint{msg.SenderID, *msg.ReceiverID} {
					if client, ok := h.Clients[userID]; ok {
						select {
						case client.Send <- message:
							log.Printf("✅ Sent to user %d", userID)
						default:
							log.Printf("❌ Failed to send to user %d", userID)
							close(client.Send)
							delete(h.Clients, client.UserID)
						}
					} else {
						log.Printf("⚠️ User %d not connected", userID)
					}
				}
			} else if msg.GroupID != nil {
				// Group message - send to all connected clients
				log.Printf("📤 Group message to group %d", *msg.GroupID)
				for _, client := range h.Clients {
					select {
					case client.Send <- message:
						log.Printf("✅ Sent to user %d", client.UserID)
					default:
						log.Printf("❌ Failed to send to user %d", client.UserID)
						close(client.Send)
						delete(h.Clients, client.UserID)
					}
				}
			} else {
				// Broadcast to all
				log.Printf("📤 Broadcasting to all %d clients", len(h.Clients))
				for _, client := range h.Clients {
					select {
					case client.Send <- message:
					default:
						close(client.Send)
						delete(h.Clients, client.UserID)
					}
				}
			}
			h.mu.RUnlock()
		}
	}
}

func (c *Client) ReadPump() {
	defer func() {
		c.Hub.Unregister <- c
		c.Conn.Close()
	}()

	for {
		_, message, err := c.Conn.ReadMessage()
		if err != nil {
			break
		}
		c.Hub.Broadcast <- message
	}
}

func (c *Client) WritePump() {
	defer c.Conn.Close()

	for message := range c.Send {
		err := c.Conn.WriteMessage(websocket.TextMessage, message)
		if err != nil {
			break
		}
	}
}

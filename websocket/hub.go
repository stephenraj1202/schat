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
			log.Printf("Client %d connected", client.UserID)

		case client := <-h.Unregister:
			h.mu.Lock()
			if _, ok := h.Clients[client.UserID]; ok {
				delete(h.Clients, client.UserID)
				close(client.Send)
			}
			h.mu.Unlock()
			log.Printf("Client %d disconnected", client.UserID)

		case message := <-h.Broadcast:
			var msg WSMessage
			json.Unmarshal(message, &msg)

			h.mu.RLock()
			if msg.ReceiverID != nil {
				if client, ok := h.Clients[*msg.ReceiverID]; ok {
					select {
					case client.Send <- message:
					default:
						close(client.Send)
						delete(h.Clients, client.UserID)
					}
				}
			} else if msg.GroupID != nil {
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

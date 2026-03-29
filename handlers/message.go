package handlers

import (
	"encoding/json"
	"net/http"
	"schat/database"
	"schat/utils"
	"schat/websocket"
	"time"

	"github.com/gin-gonic/gin"
)

func SendMessage(c *gin.Context) {
	userID := c.GetUint("user_id")

	var input struct {
		ReceiverID *uint  `json:"receiver_id"`
		GroupID    *uint  `json:"group_id"`
		Content    string `json:"content" binding:"required"`
		Type       string `json:"type"`
	}

	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	encrypted, _ := utils.Encrypt(input.Content)

	message := database.Message{
		SenderID:   userID,
		ReceiverID: input.ReceiverID,
		GroupID:    input.GroupID,
		Content:    input.Content,
		Encrypted:  encrypted,
		Type:       input.Type,
		CreatedAt:  time.Now(),
	}

	if err := database.DB.Create(&message).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to send message"})
		return
	}

	// Broadcast message via WebSocket
	hub := c.MustGet("hub").(*websocket.Hub)
	wsMessage := map[string]interface{}{
		"type":        "message",
		"data":        message,
		"sender_id":   userID,
		"receiver_id": input.ReceiverID,
		"group_id":    input.GroupID,
	}
	msgBytes, _ := json.Marshal(wsMessage)
	hub.Broadcast <- msgBytes

	c.JSON(http.StatusCreated, gin.H{"message": message})
}

func GetMessages(c *gin.Context) {
	userID := c.GetUint("user_id")
	receiverID := c.Query("receiver_id")
	groupID := c.Query("group_id")

	var messages []database.Message

	if groupID != "" {
		database.DB.Where("group_id = ?", groupID).Order("created_at asc").Find(&messages)
	} else if receiverID != "" {
		database.DB.Where("(sender_id = ? AND receiver_id = ?) OR (sender_id = ? AND receiver_id = ?)",
			userID, receiverID, receiverID, userID).Order("created_at asc").Find(&messages)
	}

	c.JSON(http.StatusOK, gin.H{"messages": messages})
}

func GetConversations(c *gin.Context) {
	userID := c.GetUint("user_id")

	var conversations []struct {
		UserID    uint      `json:"user_id"`
		Name      string    `json:"name"`
		Email     string    `json:"email"`
		Avatar    string    `json:"avatar"`
		LastMsg   string    `json:"last_message"`
		Timestamp time.Time `json:"timestamp"`
	}

	database.DB.Raw(`
		SELECT DISTINCT 
			CASE WHEN m.sender_id = ? THEN m.receiver_id ELSE m.sender_id END as user_id,
			u.name, u.email, u.avatar, m.content as last_msg, m.created_at as timestamp
		FROM messages m
		JOIN users u ON u.id = CASE WHEN m.sender_id = ? THEN m.receiver_id ELSE m.sender_id END
		WHERE (m.sender_id = ? OR m.receiver_id = ?) AND m.group_id IS NULL
		ORDER BY m.created_at DESC
	`, userID, userID, userID, userID).Scan(&conversations)

	c.JSON(http.StatusOK, gin.H{"conversations": conversations})
}

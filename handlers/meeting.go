package handlers

import (
	"fmt"
	"net/http"
	"schat/config"
	"schat/database"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
)

func CreateMeeting(c *gin.Context) {
	userID := c.GetUint("user_id")

	var input struct {
		GroupID *uint  `json:"group_id"`
		Title   string `json:"title" binding:"required"`
	}

	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	meetingID := uuid.New().String()
	meetingURL := fmt.Sprintf("https://%s/%s", config.AppConfig.Meeting.JitsiDomain, meetingID)

	meeting := database.Meeting{
		GroupID:   input.GroupID,
		CreatedBy: userID,
		MeetingID: meetingID,
		URL:       meetingURL,
		Title:     input.Title,
		CreatedAt: time.Now(),
	}

	if err := database.DB.Create(&meeting).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create meeting"})
		return
	}

	c.JSON(http.StatusCreated, gin.H{"meeting": meeting})
}

func GetMeetings(c *gin.Context) {
	groupID := c.Query("group_id")

	var meetings []database.Meeting
	if groupID != "" {
		database.DB.Where("group_id = ?", groupID).Order("created_at desc").Find(&meetings)
	} else {
		database.DB.Order("created_at desc").Limit(50).Find(&meetings)
	}

	c.JSON(http.StatusOK, gin.H{"meetings": meetings})
}

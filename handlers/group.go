package handlers

import (
	"net/http"
	"schat/database"

	"github.com/gin-gonic/gin"
)

func CreateGroup(c *gin.Context) {
	userID := c.GetUint("user_id")

	var input struct {
		Name        string `json:"name" binding:"required"`
		Description string `json:"description"`
		Members     []uint `json:"members"`
	}

	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	group := database.Group{
		Name:        input.Name,
		Description: input.Description,
		CreatedBy:   userID,
	}

	if err := database.DB.Create(&group).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create group"})
		return
	}

	database.DB.Create(&database.GroupMember{GroupID: group.ID, UserID: userID, Role: "admin"})

	for _, memberID := range input.Members {
		database.DB.Create(&database.GroupMember{GroupID: group.ID, UserID: memberID, Role: "member"})
	}

	c.JSON(http.StatusCreated, gin.H{"group": group})
}

func GetGroups(c *gin.Context) {
	userID := c.GetUint("user_id")

	var groups []database.Group
	database.DB.Raw(`
		SELECT g.* FROM groups g
		JOIN group_members gm ON g.id = gm.group_id
		WHERE gm.user_id = ?
	`, userID).Scan(&groups)

	c.JSON(http.StatusOK, gin.H{"groups": groups})
}

func GetGroupMembers(c *gin.Context) {
	groupID := c.Param("id")

	var members []struct {
		UserID uint   `json:"user_id"`
		Name   string `json:"name"`
		Email  string `json:"email"`
		Avatar string `json:"avatar"`
		Role   string `json:"role"`
	}

	database.DB.Raw(`
		SELECT u.id as user_id, u.name, u.email, u.avatar, gm.role
		FROM users u
		JOIN group_members gm ON u.id = gm.user_id
		WHERE gm.group_id = ?
	`, groupID).Scan(&members)

	c.JSON(http.StatusOK, gin.H{"members": members})
}

func AddGroupMember(c *gin.Context) {
	groupID := c.Param("id")

	var input struct {
		UserID uint `json:"user_id" binding:"required"`
	}

	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	member := database.GroupMember{
		GroupID: uint(atoi(groupID)),
		UserID:  input.UserID,
		Role:    "member",
	}

	database.DB.Create(&member)
	c.JSON(http.StatusCreated, gin.H{"message": "Member added"})
}

func atoi(s string) int {
	var i int
	for _, c := range s {
		i = i*10 + int(c-'0')
	}
	return i
}

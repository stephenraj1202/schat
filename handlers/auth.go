package handlers

import (
	"net/http"
	"schat/database"
	"schat/utils"

	"github.com/gin-gonic/gin"
	"golang.org/x/crypto/bcrypt"
)

func Register(c *gin.Context) {
	var input struct {
		Email    string `json:"email" binding:"required,email"`
		Name     string `json:"name" binding:"required"`
		Password string `json:"password" binding:"required,min=6"`
	}

	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if !utils.ValidateEmail(input.Email) {
		c.JSON(http.StatusForbidden, gin.H{"error": "Only @smail.com emails are allowed"})
		return
	}

	hashedPassword, _ := bcrypt.GenerateFromPassword([]byte(input.Password), bcrypt.DefaultCost)

	user := database.User{
		Email:    input.Email,
		Name:     input.Name,
		Password: string(hashedPassword),
		Status:   "offline",
	}

	if err := database.DB.Create(&user).Error; err != nil {
		c.JSON(http.StatusConflict, gin.H{"error": "Email already exists"})
		return
	}

	token, _ := utils.GenerateToken(user.ID, user.Email)
	c.JSON(http.StatusCreated, gin.H{"token": token, "user": user})
}

func Login(c *gin.Context) {
	var input struct {
		Email    string `json:"email" binding:"required,email"`
		Password string `json:"password" binding:"required"`
	}

	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	var user database.User
	if err := database.DB.Where("email = ?", input.Email).First(&user).Error; err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid credentials"})
		return
	}

	if err := bcrypt.CompareHashAndPassword([]byte(user.Password), []byte(input.Password)); err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid credentials"})
		return
	}

	database.DB.Model(&user).Update("status", "online")

	token, _ := utils.GenerateToken(user.ID, user.Email)
	c.JSON(http.StatusOK, gin.H{"token": token, "user": user})
}

func GetUsers(c *gin.Context) {
	var users []database.User
	database.DB.Select("id, email, name, avatar, status").Find(&users)
	c.JSON(http.StatusOK, gin.H{"users": users})
}

func SearchUsers(c *gin.Context) {
	email := c.Query("email")
	var users []database.User
	database.DB.Where("email LIKE ?", "%"+email+"%").Select("id, email, name, avatar, status").Find(&users)
	c.JSON(http.StatusOK, gin.H{"users": users})
}

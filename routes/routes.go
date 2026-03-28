package routes

import (
	"schat/handlers"
	"schat/middleware"
	"schat/websocket"

	"github.com/gin-gonic/gin"
)

func SetupRoutes(r *gin.Engine, hub *websocket.Hub) {
	api := r.Group("/api")
	{
		api.POST("/register", handlers.Register)
		api.POST("/login", handlers.Login)

		auth := api.Group("/")
		auth.Use(middleware.AuthMiddleware())
		{
			auth.GET("/users", handlers.GetUsers)
			auth.GET("/users/search", handlers.SearchUsers)

			auth.POST("/messages", handlers.SendMessage)
			auth.GET("/messages", handlers.GetMessages)
			auth.GET("/conversations", handlers.GetConversations)

			auth.POST("/groups", handlers.CreateGroup)
			auth.GET("/groups", handlers.GetGroups)
			auth.GET("/groups/:id/members", handlers.GetGroupMembers)
			auth.POST("/groups/:id/members", handlers.AddGroupMember)

			auth.POST("/meetings", handlers.CreateMeeting)
			auth.GET("/meetings", handlers.GetMeetings)

			auth.GET("/ws", handlers.HandleWebSocket(hub))
		}
	}
}

package main

import (
	"log"
	"schat/config"
	"schat/database"
	"schat/routes"
	"schat/websocket"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
)

func main() {
	config.LoadConfig()
	database.InitDB()
	database.InitRedis()

	r := gin.Default()

	r.Use(cors.New(cors.Config{
		AllowOrigins:     []string{"https://schat.datapilot.co.in", "http://localhost:3000"},
		AllowMethods:     []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Authorization"},
		AllowCredentials: true,
	}))

	hub := websocket.NewHub()
	go hub.Run()

	routes.SetupRoutes(r, hub)

	log.Printf("Server starting on port %s", config.AppConfig.Server.Port)
	r.Run(":" + config.AppConfig.Server.Port)
}

package config

import (
	"log"

	"gopkg.in/ini.v1"
)

type Config struct {
	Server struct {
		Port           string
		Domain         string
		AllowedDomain  string
		SessionTimeout int
	}
	Database struct {
		Host     string
		Port     string
		User     string
		Password string
		Database string
	}
	Redis struct {
		Host     string
		Port     string
		Password string
		DB       int
	}
	SMTP struct {
		Host     string
		Port     int
		Username string
		Password string
		From     string
	}
	Security struct {
		AESKey    string
		JWTSecret string
	}
	Meeting struct {
		JitsiDomain string
	}
}

var AppConfig Config

func LoadConfig() {
	cfg, err := ini.Load("config.ini")
	if err != nil {
		log.Fatal("Failed to load config.ini:", err)
	}

	cfg.Section("server").MapTo(&AppConfig.Server)
	cfg.Section("database").MapTo(&AppConfig.Database)
	cfg.Section("redis").MapTo(&AppConfig.Redis)
	cfg.Section("smtp").MapTo(&AppConfig.SMTP)
	cfg.Section("security").MapTo(&AppConfig.Security)
	cfg.Section("meeting").MapTo(&AppConfig.Meeting)
}

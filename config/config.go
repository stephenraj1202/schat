package config

import (
	"log"

	"gopkg.in/ini.v1"
)

type Config struct {
	Server struct {
		Port           string `ini:"port"`
		Domain         string `ini:"domain"`
		AllowedDomain  string `ini:"allowed_domain"`
		SessionTimeout int    `ini:"session_timeout"`
	}
	Database struct {
		Host     string `ini:"host"`
		Port     string `ini:"port"`
		User     string `ini:"user"`
		Password string `ini:"password"`
		Database string `ini:"database"`
	}
	Redis struct {
		Host     string `ini:"host"`
		Port     string `ini:"port"`
		Password string `ini:"password"`
		DB       int    `ini:"db"`
	}
	SMTP struct {
		Host     string `ini:"host"`
		Port     int    `ini:"port"`
		Username string `ini:"username"`
		Password string `ini:"password"`
		From     string `ini:"from"`
	}
	Security struct {
		AESKey    string `ini:"aes_key"`
		JWTSecret string `ini:"jwt_secret"`
	}
	Meeting struct {
		JitsiDomain string `ini:"jitsi_domain"`
	}
}

var AppConfig Config

func LoadConfig() {
	cfg, err := ini.Load("/opt/schat/config.ini")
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

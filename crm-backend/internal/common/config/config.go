package config

import (
	"os"

	"github.com/joho/godotenv"
)

type Config struct {
	Env         string
	DatabaseURL string
	Port        string
	JWTSecret   string
	SMTPPort    string
}

func LoadConfig() (*Config, error) {
	// Try loading environment specific files first
	_ = godotenv.Load(".env.local")
	_ = godotenv.Load(".env")

	env := os.Getenv("APP_ENV")
	if env == "" {
		env = "local"
	}

	dbURL := os.Getenv("DATABASE_URL")

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	jwtSecret := os.Getenv("JWT_SECRET")

	smtpPort := os.Getenv("SMTP_PORT")
	if smtpPort == "" {
		smtpPort = "587"
	}

	return &Config{
		Env:         env,
		DatabaseURL: dbURL,
		Port:        port,
		JWTSecret:   jwtSecret,
		SMTPPort:    smtpPort,
	}, nil
}

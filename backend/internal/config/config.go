package config

import (
	"errors"
	"os"
)

type Config struct {
	Port      string
	DBHost    string
	DBPort    string
	DBUser    string
	DBPass    string
	DBName    string
	JWTSecret string
	AWSRegion string
	S3Bucket  string
}

const minJWTSecretLen = 32

// Validate rejects settings that would be unsafe to run with.
func (c *Config) Validate() error {
	if len(c.JWTSecret) < minJWTSecretLen {
		return errors.New("JWT_SECRET must be set to a random value of at least 32 characters (try: openssl rand -hex 32)")
	}
	return nil
}

func Load() *Config {
	return &Config{
		Port:      getEnv("PORT", "8080"),
		DBHost:    getEnv("DB_HOST", "localhost"),
		DBPort:    getEnv("DB_PORT", "5432"),
		DBUser:    getEnv("DB_USER", "postgres"),
		DBPass:    getEnv("DB_PASS", "postgres"),
		DBName:    getEnv("DB_NAME", "swapngo"),
		JWTSecret: os.Getenv("JWT_SECRET"),
		AWSRegion: getEnv("AWS_REGION", "us-east-1"),
		S3Bucket:  getEnv("S3_BUCKET", "swapngo-images"),
	}
}

func getEnv(key, fallback string) string {
	if val := os.Getenv(key); val != "" {
		return val
	}
	return fallback
}

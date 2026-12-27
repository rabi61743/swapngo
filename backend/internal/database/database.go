package database

import (
	"context"
	"fmt"
	"log"

	"github.com/rabi61743/swapngo/backend/internal/config"
	"github.com/rabi61743/swapngo/backend/internal/models"
	"gorm.io/driver/postgres"
	"gorm.io/gorm"
)

var DB *gorm.DB

// Ping reports whether the database can be reached.
func Ping(ctx context.Context) error {
	db, err := DB.DB()
	if err != nil {
		return err
	}
	return db.PingContext(ctx)
}

func Connect(cfg *config.Config) {
	dsn := fmt.Sprintf(
		"host=%s port=%s user=%s password=%s dbname=%s sslmode=disable",
		cfg.DBHost, cfg.DBPort, cfg.DBUser, cfg.DBPass, cfg.DBName,
	)

	var err error
	DB, err = gorm.Open(postgres.Open(dsn), &gorm.Config{})
	if err != nil {
		log.Fatalf("Failed to connect to database: %v", err)
	}

	log.Println("Database connected")

	err = DB.AutoMigrate(
		&models.User{},
		&models.Item{},
		&models.ItemImage{},
		&models.Transaction{},
		&models.Conversation{},
		&models.ConversationParticipant{},
		&models.Message{},
		&models.Review{},
		&models.Referral{},
		&models.ChecklistItem{},
	)
	if err != nil {
		log.Fatalf("Failed to run migrations: %v", err)
	}

	log.Println("Migrations completed")
}

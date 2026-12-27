package main

import (
	"log"

	"github.com/rabi61743/swapngo/backend/internal/config"
	"github.com/rabi61743/swapngo/backend/internal/database"
	"github.com/rabi61743/swapngo/backend/internal/server"
)

func main() {
	cfg := config.Load()
	if err := cfg.Validate(); err != nil {
		log.Fatalf("Invalid configuration: %v", err)
	}

	database.Connect(cfg)

	app := server.New(cfg)
	log.Printf("SwapNGo API starting on port %s", cfg.Port)
	log.Fatal(app.Listen(":" + cfg.Port))
}

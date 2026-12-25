package main

import (
	"log"

	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/fiber/v2/middleware/cors"
	"github.com/gofiber/fiber/v2/middleware/logger"
	"github.com/rabi61743/swapngo/backend/internal/config"
	"github.com/rabi61743/swapngo/backend/internal/database"
	"github.com/rabi61743/swapngo/backend/internal/handlers"
	"github.com/rabi61743/swapngo/backend/internal/middleware"
)

func main() {
	cfg := config.Load()

	database.Connect(cfg)

	app := fiber.New(fiber.Config{
		BodyLimit: 10 * 1024 * 1024, // 10MB
	})

	app.Use(logger.New())
	app.Use(cors.New(cors.Config{
		AllowOrigins: "*",
		AllowMethods: "GET,POST,PUT,DELETE,PATCH",
		AllowHeaders: "Origin,Content-Type,Accept,Authorization",
	}))

	// Health check
	app.Get("/health", func(c *fiber.Ctx) error {
		return c.JSON(fiber.Map{"status": "ok", "service": "swapngo"})
	})

	// Auth routes
	auth := handlers.NewAuthHandler(cfg)
	api := app.Group("/api/v1")
	api.Post("/auth/signup", auth.Signup)
	api.Post("/auth/login", auth.Login)

	// Protected routes
	protected := api.Group("", middleware.AuthRequired(cfg))
	protected.Get("/auth/me", auth.Me)

	// Item routes
	items := handlers.NewItemHandler(cfg)
	api.Get("/items", items.List)
	api.Get("/items/:id", items.Get)
	protected.Post("/items", items.Create)
	protected.Post("/items/:id/buy", items.Buy)
	protected.Get("/my/items", items.MyItems)

	// Credit routes
	credits := handlers.NewCreditHandler(cfg)
	protected.Get("/credits/balance", credits.Balance)
	protected.Get("/credits/transactions", credits.Transactions)
	api.Get("/credits/estimate", credits.Estimate)

	log.Printf("SwapNGo API starting on port %s", cfg.Port)
	log.Fatal(app.Listen(":" + cfg.Port))
}

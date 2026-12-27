package server

import (
	"context"
	"log"
	"time"

	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/fiber/v2/middleware/cors"
	"github.com/gofiber/fiber/v2/middleware/logger"
	"github.com/rabi61743/swapngo/backend/internal/config"
	"github.com/rabi61743/swapngo/backend/internal/database"
	"github.com/rabi61743/swapngo/backend/internal/handlers"
	"github.com/rabi61743/swapngo/backend/internal/middleware"
)

// New builds the API. The database must already be connected.
func New(cfg *config.Config) *fiber.App {
	app := fiber.New(fiber.Config{
		BodyLimit: 10 * 1024 * 1024, // 10MB
		// Behind the local reverse proxy, take the client IP from X-Real-IP
		// (used for rate limiting). The header is ignored from anyone else.
		EnableTrustedProxyCheck: true,
		TrustedProxies:          []string{"127.0.0.1", "::1"},
		ProxyHeader:             "X-Real-IP",
	})

	app.Use(logger.New())
	app.Use(cors.New(cors.Config{
		AllowOrigins: "*",
		AllowMethods: "GET,POST,PUT,DELETE,PATCH",
		AllowHeaders: "Origin,Content-Type,Accept,Authorization",
	}))

	// Serve uploaded images
	app.Static("/uploads", "./uploads")

	// Health check
	app.Get("/health", func(c *fiber.Ctx) error {
		ctx, cancel := context.WithTimeout(c.Context(), 2*time.Second)
		defer cancel()
		if err := database.Ping(ctx); err != nil {
			log.Printf("Health check failed: %v", err)
			return c.Status(fiber.StatusServiceUnavailable).JSON(fiber.Map{"status": "database unavailable", "service": "swapngo"})
		}
		return c.JSON(fiber.Map{"status": "ok", "service": "swapngo"})
	})

	// Auth routes
	auth := handlers.NewAuthHandler(cfg)
	api := app.Group("/api/v1")
	api.Post("/auth/signup", middleware.RateLimit(10, time.Hour), auth.Signup)
	api.Post("/auth/login", middleware.RateLimit(10, time.Minute), auth.Login)

	// Public item routes
	items := handlers.NewItemHandler(cfg)
	api.Get("/items", items.List)
	api.Get("/items/locations", items.Locations) // before /items/:id
	api.Get("/items/:id", items.Get)

	// Public credit estimate
	credits := handlers.NewCreditHandler(cfg)
	api.Get("/credits/estimate", credits.Estimate)

	// Protected routes
	authMw := middleware.AuthRequired(cfg)
	api.Get("/auth/me", authMw, auth.Me)
	api.Post("/items", authMw, items.Create)
	api.Put("/items/:id", authMw, items.Update)
	api.Delete("/items/:id", authMw, items.Delete)
	api.Post("/items/:id/buy", authMw, items.Buy)
	api.Get("/my/items", authMw, items.MyItems)
	api.Get("/credits/balance", authMw, credits.Balance)
	api.Get("/credits/transactions", authMw, credits.Transactions)

	// Image upload routes
	uploads := handlers.NewUploadHandler(cfg)
	api.Post("/items/:id/images", authMw, uploads.UploadItemImages)
	api.Delete("/images/:imageId", authMw, uploads.DeleteImage)

	// Messaging routes
	messages := handlers.NewMessageHandler(cfg)
	api.Get("/conversations", authMw, messages.ListConversations)
	api.Get("/conversations/:id", authMw, messages.GetConversation)
	api.Post("/conversations/:id/messages", authMw, messages.SendMessage)
	api.Post("/conversations", authMw, messages.StartConversation)

	// Review routes (seller reviews are public, creating requires auth)
	reviews := handlers.NewReviewHandler(cfg)
	api.Get("/items/:id/reviews", reviews.GetItemReviews)
	api.Get("/items/:id/review-status", authMw, reviews.ReviewStatus)
	api.Get("/sellers/:sellerId/reviews", reviews.GetSellerReviews)
	api.Post("/reviews", authMw, reviews.Create)

	// Referral routes
	referrals := handlers.NewReferralHandler(cfg)
	api.Get("/referrals/code", authMw, referrals.GetMyCode)
	api.Get("/referrals", authMw, referrals.ListMyReferrals)
	api.Post("/referrals/invite", authMw, referrals.InviteByEmail)
	api.Post("/referrals/redeem/:code", authMw, referrals.RedeemCode)

	// Checklist routes
	checklist := handlers.NewChecklistHandler(cfg)
	api.Get("/checklist", authMw, checklist.Get)
	api.Post("/checklist", authMw, checklist.Toggle)
	api.Put("/checklist", authMw, checklist.BulkUpdate)

	return app
}

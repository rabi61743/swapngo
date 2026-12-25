package handlers

import (
	"github.com/gofiber/fiber/v2"
	"github.com/rabi61743/swapngo/backend/internal/config"
	"github.com/rabi61743/swapngo/backend/internal/database"
	"github.com/rabi61743/swapngo/backend/internal/models"
	"github.com/rabi61743/swapngo/backend/internal/services"
)

type CreditHandler struct {
	Config *config.Config
}

func NewCreditHandler(cfg *config.Config) *CreditHandler {
	return &CreditHandler{Config: cfg}
}

func (h *CreditHandler) Balance(c *fiber.Ctx) error {
	userID := c.Locals("userID").(uint)

	var user models.User
	if result := database.DB.First(&user, userID); result.Error != nil {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{"error": "user not found"})
	}

	return c.JSON(fiber.Map{"credits": user.Credits})
}

func (h *CreditHandler) Transactions(c *fiber.Ctx) error {
	userID := c.Locals("userID").(uint)

	var transactions []models.Transaction
	database.DB.Where("user_id = ?", userID).Preload("Item").Order("created_at DESC").Find(&transactions)

	return c.JSON(transactions)
}

func (h *CreditHandler) Estimate(c *fiber.Ctx) error {
	category := c.Query("category")
	condition := models.ItemCondition(c.Query("condition"))

	if category == "" || condition == "" {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "category and condition are required"})
	}

	credits := services.CalculateCredits(category, condition)
	return c.JSON(fiber.Map{"estimated_credits": credits})
}

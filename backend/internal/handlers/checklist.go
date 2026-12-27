package handlers

import (
	"github.com/gofiber/fiber/v2"
	"github.com/rabi61743/swapngo/backend/internal/config"
	"github.com/rabi61743/swapngo/backend/internal/database"
	"github.com/rabi61743/swapngo/backend/internal/models"
)

type ChecklistHandler struct {
	Config *config.Config
}

func NewChecklistHandler(cfg *config.Config) *ChecklistHandler {
	return &ChecklistHandler{Config: cfg}
}

func (h *ChecklistHandler) Get(c *fiber.Ctx) error {
	userID := c.Locals("userID").(uint)

	var items []models.ChecklistItem
	database.DB.Where("user_id = ?", userID).Find(&items)

	result := make(map[string]bool)
	for _, item := range items {
		result[item.Key] = item.Done
	}

	return c.JSON(result)
}

func (h *ChecklistHandler) Toggle(c *fiber.Ctx) error {
	userID := c.Locals("userID").(uint)

	var req models.ToggleChecklistRequest
	if err := c.BodyParser(&req); err != nil || req.Key == "" {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "key is required"})
	}
	if err := checkText("key", req.Key, maxChecklistKey); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": err.Error()})
	}

	var item models.ChecklistItem
	result := database.DB.Where("user_id = ? AND key = ?", userID, req.Key).First(&item)
	if result.Error != nil {
		item = models.ChecklistItem{UserID: userID, Key: req.Key, Done: req.Done}
		database.DB.Create(&item)
	} else {
		item.Done = req.Done
		database.DB.Save(&item)
	}

	return c.JSON(item)
}

func (h *ChecklistHandler) BulkUpdate(c *fiber.Ctx) error {
	userID := c.Locals("userID").(uint)

	var updates []models.ToggleChecklistRequest
	if err := c.BodyParser(&updates); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "invalid request body"})
	}

	if len(updates) > maxChecklistItems {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "too many checklist items"})
	}
	for _, u := range updates {
		if err := checkText("key", u.Key, maxChecklistKey); err != nil {
			return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": err.Error()})
		}
	}

	for _, u := range updates {
		if u.Key == "" {
			continue
		}
		var item models.ChecklistItem
		result := database.DB.Where("user_id = ? AND key = ?", userID, u.Key).First(&item)
		if result.Error != nil {
			item = models.ChecklistItem{UserID: userID, Key: u.Key, Done: u.Done}
			database.DB.Create(&item)
		} else {
			item.Done = u.Done
			database.DB.Save(&item)
		}
	}

	var items []models.ChecklistItem
	database.DB.Where("user_id = ?", userID).Find(&items)

	out := make(map[string]bool)
	for _, item := range items {
		out[item.Key] = item.Done
	}

	return c.JSON(out)
}

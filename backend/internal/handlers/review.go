package handlers

import (
	"strconv"

	"github.com/gofiber/fiber/v2"
	"github.com/rabi61743/swapngo/backend/internal/config"
	"github.com/rabi61743/swapngo/backend/internal/database"
	"github.com/rabi61743/swapngo/backend/internal/models"
)

type ReviewHandler struct {
	Config *config.Config
}

func NewReviewHandler(cfg *config.Config) *ReviewHandler {
	return &ReviewHandler{Config: cfg}
}

func (h *ReviewHandler) Create(c *fiber.Ctx) error {
	userID := c.Locals("userID").(uint)

	var req models.CreateReviewRequest
	if err := c.BodyParser(&req); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "invalid request body"})
	}
	if req.ItemID == 0 || req.Rating < 1 || req.Rating > 5 {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "item_id and rating (1-5) are required"})
	}

	var item models.Item
	if result := database.DB.First(&item, req.ItemID); result.Error != nil {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{"error": "item not found"})
	}

	if item.Status != models.StatusSold {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "can only review sold items"})
	}
	if item.SellerID == userID {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "cannot review your own item"})
	}

	var existing models.Review
	if result := database.DB.Where("item_id = ? AND reviewer_id = ?", req.ItemID, userID).First(&existing); result.Error == nil {
		return c.Status(fiber.StatusConflict).JSON(fiber.Map{"error": "you already reviewed this item"})
	}

	review := models.Review{
		ReviewerID: userID,
		SellerID:   item.SellerID,
		ItemID:     req.ItemID,
		Rating:     req.Rating,
		Text:       req.Text,
	}
	database.DB.Create(&review)
	database.DB.Preload("Reviewer").First(&review, review.ID)

	return c.Status(fiber.StatusCreated).JSON(review)
}

func (h *ReviewHandler) GetSellerReviews(c *fiber.Ctx) error {
	sellerID, err := strconv.ParseUint(c.Params("sellerId"), 10, 64)
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "invalid seller id"})
	}

	var reviews []models.Review
	database.DB.Where("seller_id = ?", sellerID).
		Preload("Reviewer").
		Preload("Item").
		Order("created_at DESC").
		Find(&reviews)

	var total int64
	var sum float64
	database.DB.Model(&models.Review{}).Where("seller_id = ?", sellerID).Count(&total)
	if total > 0 {
		var result struct{ Avg float64 }
		database.DB.Model(&models.Review{}).Where("seller_id = ?", sellerID).Select("AVG(rating) as avg").Scan(&result)
		sum = result.Avg
	}

	return c.JSON(fiber.Map{
		"reviews":    reviews,
		"count":      total,
		"avg_rating": sum,
	})
}

func (h *ReviewHandler) GetItemReviews(c *fiber.Ctx) error {
	itemID, err := strconv.ParseUint(c.Params("id"), 10, 64)
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "invalid item id"})
	}

	var item models.Item
	if result := database.DB.First(&item, itemID); result.Error != nil {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{"error": "item not found"})
	}

	// Return all reviews for this item's seller
	var reviews []models.Review
	database.DB.Where("seller_id = ?", item.SellerID).
		Preload("Reviewer").
		Order("created_at DESC").
		Find(&reviews)

	var total int64
	var avg float64
	database.DB.Model(&models.Review{}).Where("seller_id = ?", item.SellerID).Count(&total)
	if total > 0 {
		var result struct{ Avg float64 }
		database.DB.Model(&models.Review{}).Where("seller_id = ?", item.SellerID).Select("AVG(rating) as avg").Scan(&result)
		avg = result.Avg
	}

	return c.JSON(fiber.Map{
		"reviews":    reviews,
		"count":      total,
		"avg_rating": avg,
	})
}

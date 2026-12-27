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

// canReview reports whether the user bought the item and has not reviewed it yet.
func canReview(userID, itemID uint) (bought, reviewed bool, err error) {
	var purchases, reviews int64
	if err = database.DB.Model(&models.Transaction{}).
		Where("user_id = ? AND item_id = ? AND type = ?", userID, itemID, models.TransactionBuy).
		Count(&purchases).Error; err != nil {
		return
	}
	err = database.DB.Model(&models.Review{}).
		Where("reviewer_id = ? AND item_id = ?", userID, itemID).
		Count(&reviews).Error
	return purchases > 0, reviews > 0, err
}

// ReviewStatus tells the current user whether they can review an item.
func (h *ReviewHandler) ReviewStatus(c *fiber.Ctx) error {
	userID := c.Locals("userID").(uint)
	itemID, err := strconv.ParseUint(c.Params("id"), 10, 32)
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "invalid item id"})
	}

	bought, reviewed, err := canReview(userID, uint(itemID))
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "failed to check review status"})
	}
	return c.JSON(fiber.Map{"can_review": bought && !reviewed, "reviewed": reviewed})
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
	if err := checkText("text", req.Text, maxReviewLen); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": err.Error()})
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

	bought, reviewed, err := canReview(userID, req.ItemID)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "failed to check purchase"})
	}
	if !bought {
		return c.Status(fiber.StatusForbidden).JSON(fiber.Map{"error": "only the buyer can review this item"})
	}
	if reviewed {
		return c.Status(fiber.StatusConflict).JSON(fiber.Map{"error": "you already reviewed this item"})
	}

	review := models.Review{
		ReviewerID: userID,
		SellerID:   item.SellerID,
		ItemID:     req.ItemID,
		Rating:     req.Rating,
		Text:       req.Text,
	}
	if err := database.DB.Create(&review).Error; err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "failed to save review"})
	}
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

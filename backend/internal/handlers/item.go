package handlers

import (
	"strconv"

	"github.com/gofiber/fiber/v2"
	"github.com/rabi61743/swapngo/backend/internal/config"
	"github.com/rabi61743/swapngo/backend/internal/database"
	"github.com/rabi61743/swapngo/backend/internal/models"
	"github.com/rabi61743/swapngo/backend/internal/services"
)

type ItemHandler struct {
	Config *config.Config
}

func NewItemHandler(cfg *config.Config) *ItemHandler {
	return &ItemHandler{Config: cfg}
}

func (h *ItemHandler) Create(c *fiber.Ctx) error {
	userID := c.Locals("userID").(uint)

	var req models.CreateItemRequest
	if err := c.BodyParser(&req); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "invalid request body"})
	}

	if req.Title == "" || req.Category == "" || req.City == "" || req.State == "" || req.ZipCode == "" {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "title, category, city, state, and zip_code are required"})
	}

	credits := services.CalculateCredits(req.Category, req.Condition)

	item := models.Item{
		SellerID:    userID,
		Title:       req.Title,
		Description: req.Description,
		Category:    req.Category,
		Condition:   req.Condition,
		Credits:     credits,
		City:        req.City,
		State:       req.State,
		ZipCode:     req.ZipCode,
		Status:      models.StatusAvailable,
	}

	if result := database.DB.Create(&item); result.Error != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "failed to create item"})
	}

	// Credit the seller
	var user models.User
	database.DB.First(&user, userID)
	user.Credits += credits
	database.DB.Save(&user)

	tx := models.Transaction{
		UserID:  userID,
		ItemID:  &item.ID,
		Type:    models.TransactionSell,
		Amount:  credits,
		Balance: user.Credits,
		Note:    "Listed item: " + item.Title,
	}
	database.DB.Create(&tx)

	database.DB.Preload("Images").Preload("Seller").First(&item, item.ID)
	return c.Status(fiber.StatusCreated).JSON(item)
}

func (h *ItemHandler) List(c *fiber.Ctx) error {
	var items []models.Item
	query := database.DB.Preload("Images").Preload("Seller").Where("status = ?", models.StatusAvailable)

	if city := c.Query("city"); city != "" {
		query = query.Where("city ILIKE ?", "%"+city+"%")
	}
	if state := c.Query("state"); state != "" {
		query = query.Where("state ILIKE ?", "%"+state+"%")
	}
	if zip := c.Query("zip_code"); zip != "" {
		query = query.Where("zip_code = ?", zip)
	}
	if category := c.Query("category"); category != "" {
		query = query.Where("category = ?", category)
	}

	page, _ := strconv.Atoi(c.Query("page", "1"))
	limit, _ := strconv.Atoi(c.Query("limit", "20"))
	if page < 1 {
		page = 1
	}
	if limit < 1 || limit > 100 {
		limit = 20
	}
	offset := (page - 1) * limit

	var total int64
	query.Model(&models.Item{}).Count(&total)
	query.Order("created_at DESC").Offset(offset).Limit(limit).Find(&items)

	return c.JSON(fiber.Map{
		"items": items,
		"total": total,
		"page":  page,
		"limit": limit,
	})
}

func (h *ItemHandler) Get(c *fiber.Ctx) error {
	id, err := strconv.ParseUint(c.Params("id"), 10, 64)
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "invalid item id"})
	}

	var item models.Item
	if result := database.DB.Preload("Images").Preload("Seller").First(&item, id); result.Error != nil {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{"error": "item not found"})
	}

	return c.JSON(item)
}

func (h *ItemHandler) Buy(c *fiber.Ctx) error {
	buyerID := c.Locals("userID").(uint)

	id, err := strconv.ParseUint(c.Params("id"), 10, 64)
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "invalid item id"})
	}

	var item models.Item
	if result := database.DB.First(&item, id); result.Error != nil {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{"error": "item not found"})
	}

	if item.Status != models.StatusAvailable {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "item is not available"})
	}

	if item.SellerID == buyerID {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "cannot buy your own item"})
	}

	var buyer models.User
	database.DB.First(&buyer, buyerID)

	if buyer.Credits < item.Credits {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "insufficient credits"})
	}

	// Deduct credits from buyer
	buyer.Credits -= item.Credits
	database.DB.Save(&buyer)

	// Mark item as sold
	item.Status = models.StatusSold
	database.DB.Save(&item)

	// Record transaction
	tx := models.Transaction{
		UserID:  buyerID,
		ItemID:  &item.ID,
		Type:    models.TransactionBuy,
		Amount:  -item.Credits,
		Balance: buyer.Credits,
		Note:    "Purchased: " + item.Title,
	}
	database.DB.Create(&tx)

	return c.JSON(fiber.Map{
		"message":    "item purchased successfully",
		"item":       item,
		"new_balance": buyer.Credits,
	})
}

func (h *ItemHandler) MyItems(c *fiber.Ctx) error {
	userID := c.Locals("userID").(uint)

	var items []models.Item
	database.DB.Preload("Images").Where("seller_id = ?", userID).Order("created_at DESC").Find(&items)

	return c.JSON(items)
}

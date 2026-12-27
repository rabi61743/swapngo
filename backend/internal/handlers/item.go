package handlers

import (
	"errors"
	"strconv"

	"github.com/gofiber/fiber/v2"
	"github.com/rabi61743/swapngo/backend/internal/config"
	"github.com/rabi61743/swapngo/backend/internal/database"
	"github.com/rabi61743/swapngo/backend/internal/models"
	"github.com/rabi61743/swapngo/backend/internal/services"
	"gorm.io/gorm"
	"gorm.io/gorm/clause"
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

	if err := validateItem(&req); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": err.Error()})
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

	// The seller is credited when the item sells (see Buy), not on listing.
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

// Locations returns how many available items there are in each city.
func (h *ItemHandler) Locations(c *fiber.Ctx) error {
	type location struct {
		City  string `json:"city"`
		State string `json:"state"`
		Count int64  `json:"count"`
	}

	locations := []location{}
	err := database.DB.Model(&models.Item{}).
		Select("MIN(TRIM(city)) AS city, MIN(TRIM(state)) AS state, COUNT(*) AS count").
		Where("status = ?", models.StatusAvailable).
		Group("LOWER(TRIM(city)), LOWER(TRIM(state))").
		Order("count DESC, city").
		Limit(200).
		Scan(&locations).Error
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "failed to load locations"})
	}
	return c.JSON(locations)
}

func (h *ItemHandler) Get(c *fiber.Ctx) error {
	id, err := strconv.ParseUint(c.Params("id"), 10, 64)
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "invalid item id"})
	}

	var item models.Item
	if result := database.DB.Preload("Images").Preload("Seller").Where("status <> ?", models.StatusRemoved).First(&item, id); result.Error != nil {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{"error": "item not found"})
	}

	return c.JSON(item)
}

var (
	errItemUnavailable = errors.New("item is not available")
	errOwnItem         = errors.New("cannot buy your own item")
	errNotOwner        = errors.New("not your item")
	errPriceChanged    = errors.New("the price has changed, please reload the page")
)

func (h *ItemHandler) Buy(c *fiber.Ctx) error {
	buyerID := c.Locals("userID").(uint)

	id, err := strconv.ParseUint(c.Params("id"), 10, 64)
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "invalid item id"})
	}

	var req models.BuyItemRequest
	if len(c.Body()) > 0 {
		if err := c.BodyParser(&req); err != nil {
			return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "invalid request body"})
		}
	}

	var item models.Item
	var newBalance float64
	err = database.DB.Transaction(func(tx *gorm.DB) error {
		// Lock the item so only one buyer can get it.
		if err := tx.Clauses(clause.Locking{Strength: "UPDATE"}).First(&item, id).Error; err != nil {
			return err
		}
		if item.Status != models.StatusAvailable {
			return errItemUnavailable
		}
		if item.SellerID == buyerID {
			return errOwnItem
		}
		if req.Credits != nil && *req.Credits != item.Credits {
			return errPriceChanged
		}

		users, err := services.LockUsers(tx, buyerID, item.SellerID)
		if err != nil {
			return err
		}
		buyer, seller := users[buyerID], users[item.SellerID]

		if err := services.ApplyCredits(tx, buyer, -item.Credits, models.TransactionBuy, &item.ID, "Purchased: "+item.Title); err != nil {
			return err
		}
		if err := services.ApplyCredits(tx, seller, item.Credits, models.TransactionSell, &item.ID, "Sold: "+item.Title); err != nil {
			return err
		}
		newBalance = buyer.Credits

		return tx.Model(&item).Update("status", models.StatusSold).Error
	})
	switch {
	case errors.Is(err, gorm.ErrRecordNotFound):
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{"error": "item not found"})
	case errors.Is(err, errItemUnavailable), errors.Is(err, errOwnItem), errors.Is(err, services.ErrInsufficientCredits):
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": err.Error()})
	case errors.Is(err, errPriceChanged):
		return c.Status(fiber.StatusConflict).JSON(fiber.Map{"error": err.Error()})
	case err != nil:
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "failed to complete purchase"})
	}

	return c.JSON(fiber.Map{
		"message":     "item purchased successfully",
		"item":        item,
		"new_balance": newBalance,
	})
}

// lockOwnItem loads and locks an available item that belongs to the user.
func lockOwnItem(tx *gorm.DB, item *models.Item, itemID uint64, userID uint) error {
	if err := tx.Clauses(clause.Locking{Strength: "UPDATE"}).
		Where("status <> ?", models.StatusRemoved).First(item, itemID).Error; err != nil {
		return err
	}
	if item.SellerID != userID {
		return errNotOwner
	}
	if item.Status != models.StatusAvailable {
		return errItemUnavailable
	}
	return nil
}

// ownItemError answers a failed change to the user's own item.
func ownItemError(c *fiber.Ctx, err error) error {
	switch {
	case errors.Is(err, gorm.ErrRecordNotFound):
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{"error": "item not found"})
	case errors.Is(err, errNotOwner):
		return c.Status(fiber.StatusForbidden).JSON(fiber.Map{"error": err.Error()})
	case errors.Is(err, errItemUnavailable):
		return c.Status(fiber.StatusConflict).JSON(fiber.Map{"error": "a sold item can no longer be changed"})
	default:
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "failed to save changes"})
	}
}

// Update changes an unsold item. The price follows its category and condition.
func (h *ItemHandler) Update(c *fiber.Ctx) error {
	userID := c.Locals("userID").(uint)
	id, err := strconv.ParseUint(c.Params("id"), 10, 32)
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "invalid item id"})
	}

	var req models.CreateItemRequest
	if err := c.BodyParser(&req); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "invalid request body"})
	}
	if err := validateItem(&req); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": err.Error()})
	}

	var item models.Item
	err = database.DB.Transaction(func(tx *gorm.DB) error {
		if err := lockOwnItem(tx, &item, id, userID); err != nil {
			return err
		}
		return tx.Model(&item).Updates(map[string]any{
			"title":       req.Title,
			"description": req.Description,
			"category":    req.Category,
			"condition":   req.Condition,
			"credits":     services.CalculateCredits(req.Category, req.Condition),
			"city":        req.City,
			"state":       req.State,
			"zip_code":    req.ZipCode,
		}).Error
	})
	if err != nil {
		return ownItemError(c, err)
	}

	var updated models.Item
	database.DB.Preload("Images").Preload("Seller").First(&updated, id)
	return c.JSON(updated)
}

// Delete takes an unsold item down. The row is kept because conversations may
// refer to it, but it is no longer shown and its photos are deleted.
func (h *ItemHandler) Delete(c *fiber.Ctx) error {
	userID := c.Locals("userID").(uint)
	id, err := strconv.ParseUint(c.Params("id"), 10, 32)
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "invalid item id"})
	}

	var images []models.ItemImage
	err = database.DB.Transaction(func(tx *gorm.DB) error {
		var item models.Item
		if err := lockOwnItem(tx, &item, id, userID); err != nil {
			return err
		}
		if err := tx.Where("item_id = ?", id).Find(&images).Error; err != nil {
			return err
		}
		if err := tx.Where("item_id = ?", id).Delete(&models.ItemImage{}).Error; err != nil {
			return err
		}
		return tx.Model(&item).Update("status", models.StatusRemoved).Error
	})
	if err != nil {
		return ownItemError(c, err)
	}
	for _, img := range images {
		removeImageFile(img)
	}

	return c.JSON(fiber.Map{"message": "item removed"})
}

func (h *ItemHandler) MyItems(c *fiber.Ctx) error {
	userID := c.Locals("userID").(uint)

	var items []models.Item
	database.DB.Preload("Images").Where("seller_id = ? AND status <> ?", userID, models.StatusRemoved).Order("created_at DESC").Find(&items)

	return c.JSON(items)
}

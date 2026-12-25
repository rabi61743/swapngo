package handlers

import (
	"fmt"
	"os"
	"path/filepath"
	"strings"
	"time"

	"github.com/gofiber/fiber/v2"
	"github.com/rabi61743/swapngo/backend/internal/config"
	"github.com/rabi61743/swapngo/backend/internal/database"
	"github.com/rabi61743/swapngo/backend/internal/models"
)

type UploadHandler struct {
	Config *config.Config
}

func NewUploadHandler(cfg *config.Config) *UploadHandler {
	return &UploadHandler{Config: cfg}
}

var allowedExts = map[string]bool{
	".jpg": true, ".jpeg": true, ".png": true, ".webp": true,
}

func (h *UploadHandler) UploadItemImages(c *fiber.Ctx) error {
	userID := c.Locals("userID").(uint)
	itemID, err := c.ParamsInt("id")
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "invalid item id"})
	}

	var item models.Item
	if result := database.DB.First(&item, itemID); result.Error != nil {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{"error": "item not found"})
	}
	if item.SellerID != userID {
		return c.Status(fiber.StatusForbidden).JSON(fiber.Map{"error": "not your item"})
	}

	form, err := c.MultipartForm()
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "invalid form data"})
	}

	files := form.File["images"]
	if len(files) == 0 {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "no images provided"})
	}
	if len(files) > 5 {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "max 5 images per item"})
	}

	uploadDir := fmt.Sprintf("uploads/items/%d", itemID)
	if err := os.MkdirAll(uploadDir, 0755); err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "failed to create upload directory"})
	}

	var uploaded []models.ItemImage
	for _, file := range files {
		ext := strings.ToLower(filepath.Ext(file.Filename))
		if !allowedExts[ext] {
			continue
		}
		if file.Size > 5*1024*1024 {
			continue
		}

		filename := fmt.Sprintf("%d%s", time.Now().UnixNano(), ext)
		savePath := filepath.Join(uploadDir, filename)

		if err := c.SaveFile(file, savePath); err != nil {
			continue
		}

		img := models.ItemImage{
			ItemID: uint(itemID),
			URL:    "/" + savePath,
		}
		database.DB.Create(&img)
		uploaded = append(uploaded, img)
	}

	if len(uploaded) == 0 {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "no valid images uploaded (jpg, png, webp under 5MB)"})
	}

	return c.Status(fiber.StatusCreated).JSON(fiber.Map{
		"images":  uploaded,
		"message": fmt.Sprintf("%d image(s) uploaded", len(uploaded)),
	})
}

func (h *UploadHandler) DeleteImage(c *fiber.Ctx) error {
	userID := c.Locals("userID").(uint)
	imageID, err := c.ParamsInt("imageId")
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "invalid image id"})
	}

	var img models.ItemImage
	if result := database.DB.First(&img, imageID); result.Error != nil {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{"error": "image not found"})
	}

	var item models.Item
	database.DB.First(&item, img.ItemID)
	if item.SellerID != userID {
		return c.Status(fiber.StatusForbidden).JSON(fiber.Map{"error": "not your item"})
	}

	if strings.HasPrefix(img.URL, "/uploads/") {
		os.Remove(img.URL[1:])
	}
	database.DB.Delete(&img)

	return c.JSON(fiber.Map{"message": "image deleted"})
}

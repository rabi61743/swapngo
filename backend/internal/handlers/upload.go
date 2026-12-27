package handlers

import (
	"errors"
	"fmt"
	"io"
	"mime/multipart"
	"net/http"
	"os"
	"path/filepath"
	"strconv"
	"strings"
	"time"

	"github.com/gofiber/fiber/v2"
	"github.com/rabi61743/swapngo/backend/internal/config"
	"github.com/rabi61743/swapngo/backend/internal/database"
	"github.com/rabi61743/swapngo/backend/internal/models"
	"gorm.io/gorm"
)

type UploadHandler struct {
	Config *config.Config
}

func NewUploadHandler(cfg *config.Config) *UploadHandler {
	return &UploadHandler{Config: cfg}
}

const (
	maxImagesPerItem = 5
	maxImageSize     = 5 * 1024 * 1024
)

// imageExts maps accepted content types to the extension files are stored with.
var imageExts = map[string]string{
	"image/jpeg": ".jpg",
	"image/png":  ".png",
	"image/webp": ".webp",
}

// imageExt inspects the file's contents, since the name and declared type come
// from the client. It returns "" if the file is not an accepted image.
func imageExt(file *multipart.FileHeader) string {
	f, err := file.Open()
	if err != nil {
		return ""
	}
	defer f.Close()

	head := make([]byte, 512)
	n, err := io.ReadFull(f, head)
	if err != nil && !errors.Is(err, io.ErrUnexpectedEOF) {
		return ""
	}
	return imageExts[http.DetectContentType(head[:n])]
}

func removeImageFile(img models.ItemImage) {
	if strings.HasPrefix(img.URL, "/uploads/") {
		os.Remove(img.URL[1:])
	}
}

var errTooManyImages = errors.New("max 5 images per item")

func (h *UploadHandler) UploadItemImages(c *fiber.Ctx) error {
	userID := c.Locals("userID").(uint)
	itemID, err := strconv.ParseUint(c.Params("id"), 10, 32)
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "invalid item id"})
	}

	form, err := c.MultipartForm()
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "invalid form data"})
	}
	files := form.File["images"]
	if len(files) == 0 {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "no images provided"})
	}

	var uploaded []models.ItemImage
	err = database.DB.Transaction(func(tx *gorm.DB) error {
		// The lock also keeps parallel uploads from exceeding the limit.
		var item models.Item
		if err := lockOwnItem(tx, &item, itemID, userID); err != nil {
			return err
		}
		var existing int64
		if err := tx.Model(&models.ItemImage{}).Where("item_id = ?", itemID).Count(&existing).Error; err != nil {
			return err
		}
		if int(existing)+len(files) > maxImagesPerItem {
			return errTooManyImages
		}

		uploadDir := fmt.Sprintf("uploads/items/%d", itemID)
		if err := os.MkdirAll(uploadDir, 0755); err != nil {
			return err
		}
		for _, file := range files {
			ext := imageExt(file)
			if ext == "" || file.Size > maxImageSize {
				continue
			}
			savePath := filepath.Join(uploadDir, fmt.Sprintf("%d%s", time.Now().UnixNano(), ext))
			if err := c.SaveFile(file, savePath); err != nil {
				return err
			}
			img := models.ItemImage{ItemID: uint(itemID), URL: "/" + savePath}
			uploaded = append(uploaded, img)
			if err := tx.Create(&uploaded[len(uploaded)-1]).Error; err != nil {
				return err
			}
		}
		return nil
	})
	if err != nil {
		for _, img := range uploaded {
			removeImageFile(img)
		}
		if errors.Is(err, errTooManyImages) {
			return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": err.Error()})
		}
		return ownItemError(c, err)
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

	if err := database.DB.Delete(&img).Error; err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "failed to delete image"})
	}
	removeImageFile(img)

	return c.JSON(fiber.Map{"message": "image deleted"})
}

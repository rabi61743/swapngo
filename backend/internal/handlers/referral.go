package handlers

import (
	"crypto/rand"
	"encoding/hex"
	"errors"
	"fmt"

	"github.com/gofiber/fiber/v2"
	"github.com/rabi61743/swapngo/backend/internal/config"
	"github.com/rabi61743/swapngo/backend/internal/database"
	"github.com/rabi61743/swapngo/backend/internal/models"
	"github.com/rabi61743/swapngo/backend/internal/services"
	"gorm.io/gorm"
	"gorm.io/gorm/clause"
)

const referralBonus = 25.0

type ReferralHandler struct {
	Config *config.Config
}

func NewReferralHandler(cfg *config.Config) *ReferralHandler {
	return &ReferralHandler{Config: cfg}
}

func generateCode() string {
	b := make([]byte, 4)
	rand.Read(b)
	return "SWAP-" + hex.EncodeToString(b)
}

func (h *ReferralHandler) GetMyCode(c *fiber.Ctx) error {
	userID := c.Locals("userID").(uint)

	var referral models.Referral
	result := database.DB.Where("referrer_id = ? AND referee_id IS NULL AND referee_email = ''", userID).First(&referral)
	if result.Error != nil {
		referral = models.Referral{
			ReferrerID: userID,
			Code:       generateCode(),
			Status:     models.ReferralPending,
		}
		database.DB.Create(&referral)
	}

	return c.JSON(fiber.Map{"code": referral.Code})
}

func (h *ReferralHandler) InviteByEmail(c *fiber.Ctx) error {
	userID := c.Locals("userID").(uint)

	var req models.CreateReferralRequest
	if err := c.BodyParser(&req); err != nil || req.Email == "" {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "email is required"})
	}

	var existing models.Referral
	if result := database.DB.Where("referrer_id = ? AND referee_email = ?", userID, req.Email).First(&existing); result.Error == nil {
		return c.Status(fiber.StatusConflict).JSON(fiber.Map{"error": "already invited this person"})
	}

	var user models.User
	if result := database.DB.Where("email = ?", req.Email).First(&user); result.Error == nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "this person is already on SwapNGo"})
	}

	referral := models.Referral{
		ReferrerID:   userID,
		Code:         generateCode(),
		RefereeEmail: req.Email,
		Status:       models.ReferralPending,
	}
	database.DB.Create(&referral)

	return c.Status(fiber.StatusCreated).JSON(referral)
}

func (h *ReferralHandler) ListMyReferrals(c *fiber.Ctx) error {
	userID := c.Locals("userID").(uint)

	var referrals []models.Referral
	database.DB.Where("referrer_id = ? AND (referee_email != '' OR referee_id IS NOT NULL)", userID).
		Preload("Referee").
		Order("created_at DESC").
		Find(&referrals)

	var totalEarned float64
	var joined int64
	database.DB.Model(&models.Referral{}).Where("referrer_id = ? AND status = ?", userID, models.ReferralRewarded).Count(&joined)
	totalEarned = float64(joined) * referralBonus

	return c.JSON(fiber.Map{
		"referrals":    referrals,
		"total_earned": totalEarned,
		"joined":       joined,
		"total":        len(referrals),
	})
}

var (
	errOwnCode         = errors.New("cannot use your own referral code")
	errAlreadyRedeemed = errors.New("you have already redeemed a referral code")
)

func (h *ReferralHandler) RedeemCode(c *fiber.Ctx) error {
	userID := c.Locals("userID").(uint)
	code := c.Params("code")

	var newBalance float64
	err := database.DB.Transaction(func(tx *gorm.DB) error {
		var referral models.Referral
		if err := tx.Clauses(clause.Locking{Strength: "UPDATE"}).
			Where("code = ? AND status = ?", code, models.ReferralPending).First(&referral).Error; err != nil {
			return err
		}
		if referral.ReferrerID == userID {
			return errOwnCode
		}

		users, err := services.LockUsers(tx, referral.ReferrerID, userID)
		if err != nil {
			return err
		}
		referrer, referee := users[referral.ReferrerID], users[userID]

		// Each user can be referred once. Checked while holding their row lock.
		var redeemed int64
		if err := tx.Model(&models.Referral{}).Where("referee_id = ?", userID).Count(&redeemed).Error; err != nil {
			return err
		}
		if redeemed > 0 {
			return errAlreadyRedeemed
		}

		if err := services.ApplyCredits(tx, referrer, referralBonus, models.TransactionDeposit, nil,
			fmt.Sprintf("Referral bonus: %s joined", referee.Name)); err != nil {
			return err
		}
		if err := services.ApplyCredits(tx, referee, referralBonus, models.TransactionDeposit, nil,
			fmt.Sprintf("Referral bonus: invited by %s", referrer.Name)); err != nil {
			return err
		}
		newBalance = referee.Credits

		return tx.Model(&referral).Updates(models.Referral{
			RefereeID: &userID,
			Status:    models.ReferralRewarded,
			Credits:   referralBonus,
		}).Error
	})
	switch {
	case errors.Is(err, gorm.ErrRecordNotFound):
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{"error": "invalid or already used referral code"})
	case errors.Is(err, errOwnCode), errors.Is(err, errAlreadyRedeemed):
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": err.Error()})
	case err != nil:
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "failed to redeem referral code"})
	}

	return c.JSON(fiber.Map{
		"message":     "referral redeemed! both of you got 25 credits",
		"credits":     referralBonus,
		"new_balance": newBalance,
	})
}

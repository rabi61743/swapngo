package services

import (
	"errors"
	"sort"

	"github.com/rabi61743/swapngo/backend/internal/models"
	"gorm.io/gorm"
	"gorm.io/gorm/clause"
)

var ErrInsufficientCredits = errors.New("insufficient credits")

// LockUsers locks the given users' rows until the transaction ends. Rows are
// always locked in ID order so concurrent transfers cannot deadlock.
func LockUsers(tx *gorm.DB, ids ...uint) (map[uint]*models.User, error) {
	sort.Slice(ids, func(i, j int) bool { return ids[i] < ids[j] })

	users := make(map[uint]*models.User, len(ids))
	for _, id := range ids {
		var u models.User
		if err := tx.Clauses(clause.Locking{Strength: "UPDATE"}).First(&u, id).Error; err != nil {
			return nil, err
		}
		users[id] = &u
	}
	return users, nil
}

// ApplyCredits changes a locked user's balance and records the transaction.
func ApplyCredits(tx *gorm.DB, user *models.User, amount float64, kind models.TransactionType, itemID *uint, note string) error {
	balance := user.Credits + amount
	if balance < 0 {
		return ErrInsufficientCredits
	}
	if err := tx.Model(user).Update("credits", balance).Error; err != nil {
		return err
	}
	return tx.Create(&models.Transaction{
		UserID:  user.ID,
		ItemID:  itemID,
		Type:    kind,
		Amount:  amount,
		Balance: balance,
		Note:    note,
	}).Error
}

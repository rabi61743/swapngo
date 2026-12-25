package models

import "time"

type TransactionType string

const (
	TransactionSell     TransactionType = "sell"
	TransactionBuy      TransactionType = "buy"
	TransactionDeposit  TransactionType = "deposit"
	TransactionWithdraw TransactionType = "withdraw"
)

type Transaction struct {
	ID        uint            `json:"id" gorm:"primaryKey"`
	UserID    uint            `json:"user_id" gorm:"not null;index"`
	ItemID    *uint           `json:"item_id" gorm:"index"`
	Type      TransactionType `json:"type" gorm:"not null"`
	Amount    float64         `json:"amount" gorm:"not null"`
	Balance   float64         `json:"balance" gorm:"not null"`
	Note      string          `json:"note"`
	User      User            `json:"-" gorm:"foreignKey:UserID"`
	Item      *Item           `json:"item,omitempty" gorm:"foreignKey:ItemID"`
	CreatedAt time.Time       `json:"created_at"`
}

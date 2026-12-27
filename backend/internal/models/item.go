package models

import "time"

type ItemCondition string

const (
	ConditionNew       ItemCondition = "new"
	ConditionLikeNew   ItemCondition = "like_new"
	ConditionGood      ItemCondition = "good"
	ConditionFair      ItemCondition = "fair"
	ConditionWorn      ItemCondition = "worn"
)

type ItemStatus string

const (
	StatusAvailable ItemStatus = "available"
	StatusSold      ItemStatus = "sold"
	StatusReserved  ItemStatus = "reserved"
	StatusRemoved   ItemStatus = "removed" // taken down by the seller
)

type Item struct {
	ID          uint          `json:"id" gorm:"primaryKey"`
	SellerID    uint          `json:"seller_id" gorm:"not null;index"`
	Title       string        `json:"title" gorm:"not null"`
	Description string        `json:"description"`
	Category    string        `json:"category" gorm:"not null;index"`
	Condition   ItemCondition `json:"condition" gorm:"not null"`
	Credits     float64       `json:"credits" gorm:"not null"`
	Images      []ItemImage   `json:"images" gorm:"foreignKey:ItemID"`
	City        string        `json:"city" gorm:"not null;index"`
	State       string        `json:"state" gorm:"not null;index"`
	ZipCode     string        `json:"zip_code" gorm:"not null;index"`
	Status      ItemStatus    `json:"status" gorm:"default:available;index"`
	Seller      User          `json:"seller" gorm:"foreignKey:SellerID"`
	CreatedAt   time.Time     `json:"created_at"`
	UpdatedAt   time.Time     `json:"updated_at"`
}

type ItemImage struct {
	ID     uint   `json:"id" gorm:"primaryKey"`
	ItemID uint   `json:"item_id" gorm:"not null;index"`
	URL    string `json:"url" gorm:"not null"`
}

// BuyItemRequest carries the price the buyer was shown, so that a price change
// in the meantime is not charged silently.
type BuyItemRequest struct {
	Credits *float64 `json:"credits"`
}

// CreateItemRequest is used both to create and to update an item.
type CreateItemRequest struct {
	Title       string        `json:"title" validate:"required"`
	Description string        `json:"description"`
	Category    string        `json:"category" validate:"required"`
	Condition   ItemCondition `json:"condition" validate:"required"`
	City        string        `json:"city" validate:"required"`
	State       string        `json:"state" validate:"required"`
	ZipCode     string        `json:"zip_code" validate:"required"`
}

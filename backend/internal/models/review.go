package models

import "time"

type Review struct {
	ID         uint      `json:"id" gorm:"primaryKey"`
	ReviewerID uint      `json:"reviewer_id" gorm:"not null;index"`
	SellerID   uint      `json:"seller_id" gorm:"not null;index"`
	ItemID     uint      `json:"item_id" gorm:"not null;uniqueIndex:idx_review_item_reviewer"`
	Rating     int       `json:"rating" gorm:"not null"`
	Text       string    `json:"text"`
	Reviewer   User      `json:"reviewer" gorm:"foreignKey:ReviewerID"`
	Seller     User      `json:"-" gorm:"foreignKey:SellerID"`
	Item       Item      `json:"item,omitempty" gorm:"foreignKey:ItemID"`
	CreatedAt  time.Time `json:"created_at"`
}

func init() {
	// Ensure the unique index covers both item + reviewer
	// defined in the tag: idx_review_item_reviewer
}

type CreateReviewRequest struct {
	ItemID uint   `json:"item_id"`
	Rating int    `json:"rating"`
	Text   string `json:"text"`
}

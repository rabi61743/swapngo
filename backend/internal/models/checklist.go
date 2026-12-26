package models

import "time"

type ChecklistItem struct {
	ID        uint      `json:"id" gorm:"primaryKey"`
	UserID    uint      `json:"user_id" gorm:"not null;uniqueIndex:idx_user_key"`
	Key       string    `json:"key" gorm:"not null;uniqueIndex:idx_user_key"`
	Done      bool      `json:"done" gorm:"default:false"`
	UpdatedAt time.Time `json:"updated_at"`
}

type ToggleChecklistRequest struct {
	Key  string `json:"key"`
	Done bool   `json:"done"`
}

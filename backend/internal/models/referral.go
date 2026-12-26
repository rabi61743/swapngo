package models

import "time"

type ReferralStatus string

const (
	ReferralPending  ReferralStatus = "pending"
	ReferralJoined   ReferralStatus = "joined"
	ReferralRewarded ReferralStatus = "rewarded"
)

type Referral struct {
	ID          uint           `json:"id" gorm:"primaryKey"`
	ReferrerID  uint           `json:"referrer_id" gorm:"not null;index"`
	RefereeID   *uint          `json:"referee_id" gorm:"index"`
	Code        string         `json:"code" gorm:"uniqueIndex;not null"`
	RefereeEmail string        `json:"referee_email"`
	Status      ReferralStatus `json:"status" gorm:"default:pending"`
	Credits     float64        `json:"credits" gorm:"default:0"`
	Referrer    User           `json:"referrer" gorm:"foreignKey:ReferrerID"`
	Referee     *User          `json:"referee,omitempty" gorm:"foreignKey:RefereeID"`
	CreatedAt   time.Time      `json:"created_at"`
	UpdatedAt   time.Time      `json:"updated_at"`
}

type CreateReferralRequest struct {
	Email string `json:"email"`
}

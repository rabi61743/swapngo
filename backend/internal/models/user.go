package models

import "time"

// User is serialized wherever another person's account is shown (item sellers,
// reviewers, message senders, ...), so private fields are hidden from JSON here.
// Use NewPrivateUser when returning an account to its owner.
type User struct {
	ID        uint      `json:"id" gorm:"primaryKey"`
	Email     string    `json:"-" gorm:"uniqueIndex;not null"`
	Password  string    `json:"-" gorm:"not null"`
	Name      string    `json:"name" gorm:"not null"`
	Phone     string    `json:"-"`
	City      string    `json:"city"`
	State     string    `json:"state"`
	ZipCode   string    `json:"-"`
	Credits   float64   `json:"-" gorm:"default:0"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}

// PrivateUser is the owner's view of their own account.
type PrivateUser struct {
	User
	Email   string  `json:"email"`
	Phone   string  `json:"phone"`
	ZipCode string  `json:"zip_code"`
	Credits float64 `json:"credits"`
}

func NewPrivateUser(u User) PrivateUser {
	return PrivateUser{User: u, Email: u.Email, Phone: u.Phone, ZipCode: u.ZipCode, Credits: u.Credits}
}

type SignupRequest struct {
	Email    string `json:"email" validate:"required,email"`
	Password string `json:"password" validate:"required,min=8"`
	Name     string `json:"name" validate:"required"`
}

type LoginRequest struct {
	Email    string `json:"email" validate:"required,email"`
	Password string `json:"password" validate:"required"`
}

type AuthResponse struct {
	Token string      `json:"token"`
	User  PrivateUser `json:"user"`
}

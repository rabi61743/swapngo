package models

import "time"

type Conversation struct {
	ID        uint      `json:"id" gorm:"primaryKey"`
	ItemID    *uint     `json:"item_id" gorm:"index"`
	Item      *Item     `json:"item,omitempty" gorm:"foreignKey:ItemID"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`

	Participants []ConversationParticipant `json:"participants" gorm:"foreignKey:ConversationID"`
	Messages     []Message                `json:"messages,omitempty" gorm:"foreignKey:ConversationID"`
}

type ConversationParticipant struct {
	ID             uint      `json:"id" gorm:"primaryKey"`
	ConversationID uint      `json:"conversation_id" gorm:"not null;uniqueIndex:idx_conv_user"`
	UserID         uint      `json:"user_id" gorm:"not null;uniqueIndex:idx_conv_user;index"`
	User           User      `json:"user" gorm:"foreignKey:UserID"`
	LastReadAt     time.Time `json:"last_read_at"`
}

type Message struct {
	ID             uint      `json:"id" gorm:"primaryKey"`
	ConversationID uint      `json:"conversation_id" gorm:"not null;index"`
	SenderID       uint      `json:"sender_id" gorm:"not null;index"`
	Sender         User      `json:"sender" gorm:"foreignKey:SenderID"`
	Text           string    `json:"text" gorm:"not null"`
	CreatedAt      time.Time `json:"created_at"`
}

type SendMessageRequest struct {
	Text string `json:"text"`
}

type StartConversationRequest struct {
	RecipientID uint   `json:"recipient_id"`
	ItemID      *uint  `json:"item_id"`
	Text        string `json:"text"`
}

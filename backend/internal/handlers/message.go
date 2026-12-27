package handlers

import (
	"strconv"
	"time"

	"github.com/gofiber/fiber/v2"
	"github.com/rabi61743/swapngo/backend/internal/config"
	"github.com/rabi61743/swapngo/backend/internal/database"
	"github.com/rabi61743/swapngo/backend/internal/models"
)

type MessageHandler struct {
	Config *config.Config
}

func NewMessageHandler(cfg *config.Config) *MessageHandler {
	return &MessageHandler{Config: cfg}
}

func (h *MessageHandler) ListConversations(c *fiber.Ctx) error {
	userID := c.Locals("userID").(uint)

	var participantRows []models.ConversationParticipant
	database.DB.Where("user_id = ?", userID).Find(&participantRows)

	convIDs := make([]uint, len(participantRows))
	for i, p := range participantRows {
		convIDs[i] = p.ConversationID
	}
	if len(convIDs) == 0 {
		return c.JSON([]any{})
	}

	var conversations []models.Conversation
	database.DB.
		Preload("Participants").
		Preload("Participants.User").
		Preload("Item").
		Where("id IN ?", convIDs).
		Order("updated_at DESC").
		Find(&conversations)

	type convSummary struct {
		ID          uint        `json:"id"`
		Item        *models.Item `json:"item,omitempty"`
		OtherUser   models.User `json:"other_user"`
		LastMessage *models.Message `json:"last_message"`
		Unread      int64       `json:"unread"`
		UpdatedAt   time.Time   `json:"updated_at"`
	}

	var result []convSummary
	for _, conv := range conversations {
		var other models.User
		var myLastRead time.Time
		for _, p := range conv.Participants {
			if p.UserID != userID {
				other = p.User
			} else {
				myLastRead = p.LastReadAt
			}
		}

		var lastMsg models.Message
		database.DB.Where("conversation_id = ?", conv.ID).
			Preload("Sender").
			Order("created_at DESC").Limit(1).Find(&lastMsg)

		var unread int64
		database.DB.Model(&models.Message{}).
			Where("conversation_id = ? AND sender_id != ? AND created_at > ?", conv.ID, userID, myLastRead).
			Count(&unread)

		s := convSummary{
			ID:        conv.ID,
			Item:      conv.Item,
			OtherUser: other,
			Unread:    unread,
			UpdatedAt: conv.UpdatedAt,
		}
		if lastMsg.ID != 0 {
			s.LastMessage = &lastMsg
		}
		result = append(result, s)
	}

	return c.JSON(result)
}

func (h *MessageHandler) GetConversation(c *fiber.Ctx) error {
	userID := c.Locals("userID").(uint)
	convID, err := strconv.ParseUint(c.Params("id"), 10, 64)
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "invalid conversation id"})
	}

	var participant models.ConversationParticipant
	if result := database.DB.Where("conversation_id = ? AND user_id = ?", convID, userID).First(&participant); result.Error != nil {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{"error": "conversation not found"})
	}

	// Mark as read
	database.DB.Model(&participant).Update("last_read_at", time.Now())

	var messages []models.Message
	database.DB.Where("conversation_id = ?", convID).
		Preload("Sender").
		Order("created_at ASC").
		Find(&messages)

	var conv models.Conversation
	database.DB.Preload("Participants").Preload("Participants.User").Preload("Item").First(&conv, convID)

	return c.JSON(fiber.Map{
		"conversation": conv,
		"messages":     messages,
	})
}

func (h *MessageHandler) SendMessage(c *fiber.Ctx) error {
	userID := c.Locals("userID").(uint)
	convID, err := strconv.ParseUint(c.Params("id"), 10, 64)
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "invalid conversation id"})
	}

	var participant models.ConversationParticipant
	if result := database.DB.Where("conversation_id = ? AND user_id = ?", convID, userID).First(&participant); result.Error != nil {
		return c.Status(fiber.StatusForbidden).JSON(fiber.Map{"error": "not a participant"})
	}

	var req models.SendMessageRequest
	if err := c.BodyParser(&req); err != nil || req.Text == "" {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "text is required"})
	}
	if err := checkText("text", req.Text, maxMessageLen); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": err.Error()})
	}

	msg := models.Message{
		ConversationID: uint(convID),
		SenderID:       userID,
		Text:           req.Text,
	}
	database.DB.Create(&msg)

	// Update conversation timestamp
	database.DB.Model(&models.Conversation{}).Where("id = ?", convID).Update("updated_at", time.Now())

	// Mark as read for sender
	database.DB.Model(&participant).Update("last_read_at", time.Now())

	database.DB.Preload("Sender").First(&msg, msg.ID)
	return c.Status(fiber.StatusCreated).JSON(msg)
}

func (h *MessageHandler) StartConversation(c *fiber.Ctx) error {
	userID := c.Locals("userID").(uint)

	var req models.StartConversationRequest
	if err := c.BodyParser(&req); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "invalid request body"})
	}
	if req.RecipientID == 0 || req.Text == "" {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "recipient_id and text are required"})
	}
	if err := checkText("text", req.Text, maxMessageLen); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": err.Error()})
	}
	if req.RecipientID == userID {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "cannot message yourself"})
	}

	var recipient models.User
	if result := database.DB.First(&recipient, req.RecipientID); result.Error != nil {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{"error": "recipient not found"})
	}

	// Check if a conversation already exists between these users about this item
	if req.ItemID != nil {
		var existing models.Conversation
		result := database.DB.
			Joins("JOIN conversation_participants cp1 ON cp1.conversation_id = conversations.id AND cp1.user_id = ?", userID).
			Joins("JOIN conversation_participants cp2 ON cp2.conversation_id = conversations.id AND cp2.user_id = ?", req.RecipientID).
			Where("conversations.item_id = ?", *req.ItemID).
			First(&existing)
		if result.Error == nil {
			// Add message to existing conversation
			msg := models.Message{ConversationID: existing.ID, SenderID: userID, Text: req.Text}
			database.DB.Create(&msg)
			database.DB.Model(&existing).Update("updated_at", time.Now())
			database.DB.Preload("Sender").First(&msg, msg.ID)
			return c.Status(fiber.StatusCreated).JSON(fiber.Map{
				"conversation_id": existing.ID,
				"message":         msg,
			})
		}
	}

	conv := models.Conversation{ItemID: req.ItemID}
	database.DB.Create(&conv)

	now := time.Now()
	database.DB.Create(&models.ConversationParticipant{ConversationID: conv.ID, UserID: userID, LastReadAt: now})
	database.DB.Create(&models.ConversationParticipant{ConversationID: conv.ID, UserID: req.RecipientID})

	msg := models.Message{ConversationID: conv.ID, SenderID: userID, Text: req.Text}
	database.DB.Create(&msg)
	database.DB.Preload("Sender").First(&msg, msg.ID)

	return c.Status(fiber.StatusCreated).JSON(fiber.Map{
		"conversation_id": conv.ID,
		"message":         msg,
	})
}

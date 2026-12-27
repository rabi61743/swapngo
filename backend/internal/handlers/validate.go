package handlers

import (
	"errors"
	"fmt"
	"regexp"
	"strings"
	"unicode/utf8"

	"github.com/rabi61743/swapngo/backend/internal/models"
	"github.com/rabi61743/swapngo/backend/internal/services"
)

const (
	maxNameLen        = 100
	maxTitleLen       = 120
	maxDescriptionLen = 5000
	maxPlaceLen       = 100
	maxMessageLen     = 2000
	maxReviewLen      = 1000
	maxChecklistKey   = 100
	maxChecklistItems = 200
)

var zipPattern = regexp.MustCompile(`^\d{5}(-\d{4})?$`)

// checkText rejects text that is too long or that PostgreSQL cannot store.
func checkText(field, value string, max int) error {
	if !utf8.ValidString(value) || strings.ContainsRune(value, 0) {
		return fmt.Errorf("%s contains invalid characters", field)
	}
	if utf8.RuneCountInString(value) > max {
		return fmt.Errorf("%s must be at most %d characters", field, max)
	}
	return nil
}

// validateItem trims the request in place and checks it.
func validateItem(req *models.CreateItemRequest) error {
	for _, s := range []*string{&req.Title, &req.Description, &req.City, &req.State, &req.ZipCode} {
		*s = strings.TrimSpace(*s)
	}
	if req.Title == "" || req.Category == "" || req.City == "" || req.State == "" || req.ZipCode == "" {
		return errors.New("title, category, city, state, and zip_code are required")
	}
	if !services.ValidCategory(req.Category) {
		return errors.New("unknown category")
	}
	if !services.ValidCondition(req.Condition) {
		return errors.New("unknown condition")
	}
	if !zipPattern.MatchString(req.ZipCode) {
		return errors.New("zip_code must be a US zip code, like 78701")
	}
	return errors.Join(
		checkText("title", req.Title, maxTitleLen),
		checkText("description", req.Description, maxDescriptionLen),
		checkText("city", req.City, maxPlaceLen),
		checkText("state", req.State, maxPlaceLen),
	)
}

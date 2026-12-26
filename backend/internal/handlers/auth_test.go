package handlers

import (
	"strings"
	"testing"

	"github.com/rabi61743/swapngo/backend/internal/models"
)

func TestValidateSignup(t *testing.T) {
	cases := []struct {
		name, email, password string
		ok                    bool
	}{
		{"Ann", " Ann@Example.com ", "longenough", true},
		{"Ann", "ann@example.com", "short", false},
		{"Ann", "ann@example.com", strings.Repeat("x", 73), false},
		{"Ann", "not-an-email", "longenough", false},
		{"Ann", "Ann <ann@example.com>", "longenough", false},
		{"  ", "ann@example.com", "longenough", false},
	}
	for _, tc := range cases {
		req := models.SignupRequest{Name: tc.name, Email: tc.email, Password: tc.password}
		err := validateSignup(&req)
		if (err == nil) != tc.ok {
			t.Errorf("%+v: got error %v", tc, err)
		}
		if tc.ok && req.Email != "ann@example.com" {
			t.Errorf("email not normalized: %q", req.Email)
		}
	}
}

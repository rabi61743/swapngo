package config

import (
	"strings"
	"testing"
)

func TestJWTSecretIsRequired(t *testing.T) {
	for _, tc := range []struct {
		secret string
		ok     bool
	}{{"", false}, {"change-me-in-production", false}, {strings.Repeat("k", 32), true}} {
		t.Setenv("JWT_SECRET", tc.secret)
		if err := Load().Validate(); (err == nil) != tc.ok {
			t.Errorf("secret %q: got error %v", tc.secret, err)
		}
	}
}

package models

import (
	"encoding/json"
	"strings"
	"testing"
)

func TestUserJSONHidesPrivateFields(t *testing.T) {
	u := User{ID: 7, Email: "a@b.co", Password: "hash", Name: "Ann", Phone: "555", ZipCode: "78701", Credits: 42}

	public, _ := json.Marshal(Item{Seller: u})
	for _, secret := range []string{"a@b.co", "hash", "555", "78701", "42"} {
		if strings.Contains(string(public), secret) {
			t.Errorf("public JSON leaks %q: %s", secret, public)
		}
	}

	var own map[string]any
	private, _ := json.Marshal(NewPrivateUser(u))
	json.Unmarshal(private, &own)
	if own["email"] != "a@b.co" || own["credits"] != 42.0 || own["name"] != "Ann" || own["id"] != 7.0 {
		t.Errorf("owner JSON is missing fields: %s", private)
	}
	if strings.Contains(string(private), "hash") {
		t.Errorf("owner JSON leaks the password hash: %s", private)
	}
}

package server

import (
	"bytes"
	"encoding/json"
	"fmt"
	"io"
	"mime/multipart"
	"net/http/httptest"
	"os"
	"strings"
	"sync"
	"testing"
	"time"

	"github.com/gofiber/fiber/v2"
	"github.com/rabi61743/swapngo/backend/internal/config"
	"github.com/rabi61743/swapngo/backend/internal/database"
	"github.com/rabi61743/swapngo/backend/internal/middleware"
	"github.com/rabi61743/swapngo/backend/internal/models"
)

// These tests need PostgreSQL. Set TEST_DB_NAME to a scratch database whose name
// ends in "_test"; the other DB_* variables are used as usual.
var (
	app *fiber.App
	cfg *config.Config
)

func TestMain(m *testing.M) {
	name := os.Getenv("TEST_DB_NAME")
	if name == "" {
		fmt.Println("TEST_DB_NAME is not set; skipping API tests")
		os.Exit(0)
	}
	if !strings.HasSuffix(name, "_test") {
		fmt.Println("TEST_DB_NAME must end in _test")
		os.Exit(1)
	}
	dir, err := os.MkdirTemp("", "swapngo")
	if err != nil {
		panic(err)
	}
	os.Chdir(dir) // uploads are stored relative to the working directory

	cfg = config.Load()
	cfg.DBName = name
	cfg.JWTSecret = strings.Repeat("t", 32)
	database.Connect(cfg)
	app = New(cfg)

	code := m.Run()
	os.RemoveAll(dir)
	os.Exit(code)
}

type user struct {
	id    uint
	token string
}

func newUser(t *testing.T, credits float64) user {
	t.Helper()
	u := models.User{Email: fmt.Sprintf("u%d@example.com", time.Now().UnixNano()), Password: "!", Name: "Test", Credits: credits}
	if err := database.DB.Create(&u).Error; err != nil {
		t.Fatal(err)
	}
	token, err := middleware.GenerateToken(u.ID, u.Email, cfg)
	if err != nil {
		t.Fatal(err)
	}
	return user{u.ID, token}
}

func send(t *testing.T, u user, method, path, contentType string, body io.Reader) (int, map[string]any) {
	t.Helper()
	req := httptest.NewRequest(method, path, body)
	req.Header.Set("Content-Type", contentType)
	if u.token != "" {
		req.Header.Set("Authorization", "Bearer "+u.token)
	}
	res, err := app.Test(req, -1)
	if err != nil {
		t.Error(err)
		return 0, nil
	}
	defer res.Body.Close()
	var out map[string]any
	json.NewDecoder(res.Body).Decode(&out)
	return res.StatusCode, out
}

func call(t *testing.T, u user, method, path string, body any) (int, map[string]any) {
	t.Helper()
	b, _ := json.Marshal(body)
	return send(t, u, method, path, "application/json", bytes.NewReader(b))
}

func want(t *testing.T, what string, got, expected any) {
	t.Helper()
	if got != expected {
		t.Errorf("%s: got %v, want %v", what, got, expected)
	}
}

func itemBody(change map[string]any) map[string]any {
	b := map[string]any{"title": "Lamp", "category": "books", "condition": "new", "city": "Austin", "state": "TX", "zip_code": "78701"}
	for k, v := range change {
		b[k] = v
	}
	return b
}

func newItem(t *testing.T, u user) string {
	t.Helper()
	status, item := call(t, u, "POST", "/api/v1/items", itemBody(nil))
	if status != 201 {
		t.Fatalf("create item: %d %v", status, item)
	}
	return fmt.Sprintf("/api/v1/items/%.0f", item["id"])
}

func balance(t *testing.T, u user) float64 {
	t.Helper()
	_, out := call(t, u, "GET", "/api/v1/credits/balance", nil)
	return out["credits"].(float64)
}

func TestHealth(t *testing.T) {
	status, _ := call(t, user{}, "GET", "/health", nil)
	want(t, "health", status, 200)
}

func TestSignupLoginAndRateLimit(t *testing.T) {
	email := fmt.Sprintf("s%d@example.com", time.Now().UnixNano())
	status, out := call(t, user{}, "POST", "/api/v1/auth/signup", map[string]any{"email": email, "password": "long enough", "name": "Ann"})
	want(t, "signup", status, 201)
	want(t, "welcome credits", out["user"].(map[string]any)["credits"], 50.0)

	status, _ = call(t, user{}, "POST", "/api/v1/auth/login", map[string]any{"email": strings.ToUpper(email), "password": "long enough"})
	want(t, "login", status, 200)
	for i := 0; i < 9; i++ {
		status, _ = call(t, user{}, "POST", "/api/v1/auth/login", map[string]any{"email": email, "password": "wrong"})
		want(t, "wrong password", status, 401)
	}
	status, _ = call(t, user{}, "POST", "/api/v1/auth/login", map[string]any{"email": email, "password": "long enough"})
	want(t, "login over the limit", status, 429)
}

func TestCreateItemValidation(t *testing.T) {
	u := newUser(t, 0)
	for name, change := range map[string]map[string]any{
		"blank title":       {"title": "  "},
		"long title":        {"title": strings.Repeat("x", 121)},
		"long description":  {"description": strings.Repeat("x", 5001)},
		"unknown category":  {"category": "cars"},
		"unknown condition": {"condition": "mint"},
		"bad zip":           {"zip_code": "ABC"},
		"null character":    {"title": "a\x00b"},
	} {
		status, _ := call(t, u, "POST", "/api/v1/items", itemBody(change))
		want(t, name, status, 400)
	}
	newItem(t, u)
	want(t, "listing pays nothing", balance(t, u), 0.0)
}

func TestUpdateItem(t *testing.T) {
	seller, other := newUser(t, 0), newUser(t, 100)
	item := newItem(t, seller)
	change := itemBody(map[string]any{"title": "Desk", "category": "furniture", "condition": "good"})

	status, _ := call(t, other, "PUT", item, change)
	want(t, "someone else's item", status, 403)
	status, _ = call(t, user{}, "PUT", item, change)
	want(t, "not logged in", status, 401)
	status, _ = call(t, seller, "PUT", item, itemBody(map[string]any{"title": ""}))
	want(t, "invalid update", status, 400)

	status, out := call(t, seller, "PUT", item, change)
	want(t, "update", status, 200)
	want(t, "title", out["title"], "Desk")
	want(t, "new price", out["credits"], 65.0)

	status, _ = call(t, other, "POST", item+"/buy", map[string]any{"credits": 15})
	want(t, "buying at the old price", status, 409)
	want(t, "not charged", balance(t, other), 100.0)
	status, _ = call(t, other, "POST", item+"/buy", map[string]any{"credits": 65})
	want(t, "buying at the new price", status, 200)
	status, _ = call(t, seller, "PUT", item, change)
	want(t, "updating a sold item", status, 409)
	status, _ = call(t, seller, "DELETE", item, nil)
	want(t, "removing a sold item", status, 409)
}

func TestRemoveItem(t *testing.T) {
	seller, other := newUser(t, 0), newUser(t, 100)
	item := newItem(t, seller)
	status, conv := call(t, other, "POST", "/api/v1/conversations", map[string]any{"recipient_id": seller.id, "text": "hi"})
	want(t, "message", status, 201)

	status, _ = call(t, other, "DELETE", item, nil)
	want(t, "someone else's item", status, 403)
	status, _ = upload(t, seller, item, png)
	want(t, "upload", status, 201)
	status, _ = call(t, seller, "DELETE", item, nil)
	want(t, "remove", status, 200)

	status, _ = call(t, seller, "GET", item, nil)
	want(t, "viewing a removed item", status, 404)
	status, _ = call(t, other, "POST", item+"/buy", nil)
	want(t, "buying a removed item", status, 400)
	status, _ = call(t, seller, "DELETE", item, nil)
	want(t, "removing twice", status, 404)
	files, _ := os.ReadDir("uploads/items/" + item[strings.LastIndex(item, "/")+1:])
	want(t, "photo files left", len(files), 0)
	status, _ = call(t, other, "GET", fmt.Sprintf("/api/v1/conversations/%.0f", conv["conversation_id"]), nil)
	want(t, "conversation still opens", status, 200)
}

func TestBuyIsAtomic(t *testing.T) {
	seller := newUser(t, 0)
	item := newItem(t, seller)
	buyers := make([]user, 8)
	for i := range buyers {
		buyers[i] = newUser(t, 20)
	}

	var wg sync.WaitGroup
	var mu sync.Mutex
	sold := 0
	for _, b := range buyers {
		wg.Add(1)
		go func() {
			defer wg.Done()
			if status, _ := call(t, b, "POST", item+"/buy", nil); status == 200 {
				mu.Lock()
				sold++
				mu.Unlock()
			}
		}()
	}
	wg.Wait()

	want(t, "successful buyers", sold, 1)
	want(t, "seller balance", balance(t, seller), 15.0)
	total := 0.0
	for _, b := range buyers {
		total += balance(t, b)
	}
	want(t, "buyers' total balance", total, 145.0)

	poor := newUser(t, 1)
	status, _ := call(t, poor, "POST", newItem(t, seller)+"/buy", nil)
	want(t, "insufficient credits", status, 400)
	status, _ = call(t, seller, "POST", newItem(t, seller)+"/buy", nil)
	want(t, "own item", status, 400)
}

func TestOnlyBuyerCanReview(t *testing.T) {
	seller, buyer, other := newUser(t, 0), newUser(t, 20), newUser(t, 20)
	item := newItem(t, seller)
	var id int
	fmt.Sscanf(item, "/api/v1/items/%d", &id)
	review := map[string]any{"item_id": id, "rating": 5, "text": "Great"}
	call(t, buyer, "POST", item+"/buy", nil)

	status, _ := call(t, other, "POST", "/api/v1/reviews", review)
	want(t, "not the buyer", status, 403)
	status, _ = call(t, buyer, "POST", "/api/v1/reviews", map[string]any{"item_id": id, "rating": 5, "text": strings.Repeat("x", 1001)})
	want(t, "long review", status, 400)
	status, _ = call(t, buyer, "POST", "/api/v1/reviews", review)
	want(t, "buyer", status, 201)
	status, _ = call(t, buyer, "POST", "/api/v1/reviews", review)
	want(t, "second review", status, 409)
}

func TestReferralOncePerUser(t *testing.T) {
	a, b, c := newUser(t, 0), newUser(t, 0), newUser(t, 0)
	code := func(u user) string {
		_, out := call(t, u, "GET", "/api/v1/referrals/code", nil)
		return "/api/v1/referrals/redeem/" + out["code"].(string)
	}
	status, _ := call(t, a, "POST", code(a), nil)
	want(t, "own code", status, 400)
	status, _ = call(t, c, "POST", code(a), nil)
	want(t, "first code", status, 200)
	status, _ = call(t, c, "POST", code(b), nil)
	want(t, "second code", status, 400)
	want(t, "referrer", balance(t, a), 25.0)
	want(t, "referee", balance(t, c), 25.0)
}

const png = "\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR"

func upload(t *testing.T, u user, item string, contents ...string) (int, map[string]any) {
	t.Helper()
	var buf bytes.Buffer
	w := multipart.NewWriter(&buf)
	for _, c := range contents {
		f, _ := w.CreateFormFile("images", "photo.png")
		io.WriteString(f, c)
	}
	w.Close()
	return send(t, u, "POST", item+"/images", w.FormDataContentType(), &buf)
}

func TestUploads(t *testing.T) {
	seller, other := newUser(t, 0), newUser(t, 0)
	item := newItem(t, seller)

	status, _ := upload(t, other, item, png)
	want(t, "someone else's item", status, 403)
	status, _ = upload(t, seller, item, "<html><script>alert(1)</script></html>")
	want(t, "HTML named photo.png", status, 400)
	status, _ = upload(t, seller, item, "")
	want(t, "empty file", status, 400)
	status, _ = upload(t, seller, item, png, png, png)
	want(t, "three photos", status, 201)
	status, _ = upload(t, seller, item, png, png, png)
	want(t, "over five in total", status, 400)
	status, _ = upload(t, seller, item, png, png)
	want(t, "exactly five", status, 201)
}

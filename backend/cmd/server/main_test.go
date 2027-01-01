package main

import (
	"fmt"
	"net/http/httptest"
	"os"
	"strings"
	"testing"

	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v4/pgxpool"
	"github.com/lovelymondayz/say-less/backend/internal/models"
	"github.com/lovelymondayz/say-less/backend/internal/spotify"
)

// testRouter has no Spotify credentials, so a search ends before it leaves the machine.
func testRouter(t *testing.T, db *pgxpool.Pool) *gin.Engine {
	t.Helper()
	t.Setenv("SPOTIFY_CLIENT_ID", "")
	t.Setenv("SPOTIFY_CLIENT_SECRET", "")
	gin.SetMode(gin.TestMode)
	return newRouter(&models.Container{DB: db, Spotify: spotify.NewClient()})
}

// call comes from remote; forwarded is the X-Forwarded-For header.
func call(r *gin.Engine, method, path, body, remote, forwarded string) (int, string) {
	req := httptest.NewRequest(method, path, strings.NewReader(body))
	req.RemoteAddr = remote + ":1000"
	if forwarded != "" {
		req.Header.Set("X-Forwarded-For", forwarded)
	}
	w := httptest.NewRecorder()
	r.ServeHTTP(w, req)
	return w.Code, w.Body.String()
}

func TestSpotifySearchesAreLimited(t *testing.T) {
	r := testRouter(t, nil)
	const visitor, other = "203.0.113.9", "203.0.113.10"
	sentence := func(i int, remote, forwarded string) int {
		path, body := "/api/generate", `{"text":"I miss you"}`
		if i%2 == 1 {
			path, body = "/api/regenerate", `{"original_text":"I miss you"}`
		}
		code, _ := call(r, "POST", path, body, remote, forwarded)
		return code
	}
	// The visitor invents addresses, directly and through nginx, which appends the real one.
	for i := range 10 {
		if code := sentence(i, "172.18.0.5", fmt.Sprintf("198.51.100.%d, %s", i, visitor)); code != 200 {
			t.Fatalf("sentence %d: got %d, want 200", i+1, code)
		}
	}
	if code := sentence(0, "172.18.0.5", "198.51.100.98, "+visitor); code != 429 {
		t.Errorf("11th sentence through nginx: got %d, want 429", code)
	}
	if code := sentence(0, visitor, "198.51.100.99"); code != 429 {
		t.Errorf("11th sentence, direct: got %d, want 429", code)
	}
	if code := sentence(0, "172.18.0.5", other); code != 200 {
		t.Errorf("another visitor: got %d, want 200", code)
	}

	search := func() int {
		code, _ := call(r, "POST", "/api/search-track", `{"query":"home"}`, other, "")
		return code
	}
	for i := range 30 {
		if code := search(); code == 429 {
			t.Fatalf("song search %d is refused", i+1)
		}
	}
	if code := search(); code != 429 {
		t.Errorf("31st song search: got %d, want 429", code)
	}
}

func TestLongSentencesAreRefused(t *testing.T) {
	r := testRouter(t, nil)
	for words, want := range map[int]int{20: 200, 21: 400} {
		text := strings.TrimSpace(strings.Repeat("home ", words))
		for path, field := range map[string]string{"/api/generate": "text", "/api/regenerate": "original_text"} {
			if code, _ := call(r, "POST", path, fmt.Sprintf(`{%q:%q}`, field, text), "203.0.113.9", ""); code != want {
				t.Errorf("%s with %d words: got %d, want %d", path, words, code, want)
			}
		}
	}
}

// TestShareRoundTrip needs a throwaway PostgreSQL: TEST_DB_PORT on 127.0.0.1, user postgres, password test, database sayless.
func TestShareRoundTrip(t *testing.T) {
	if os.Getenv("TEST_DB_PORT") == "" {
		t.Skip("TEST_DB_PORT not set")
	}
	db, err := pgxpool.Connect(t.Context(), "postgres://postgres:test@127.0.0.1:"+os.Getenv("TEST_DB_PORT")+"/sayless?sslmode=disable")
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(db.Close)
	if err := models.Migrate(db); err != nil {
		t.Fatal(err)
	}
	r := testRouter(t, db)
	code, body := call(r, "POST", "/api/share", `{"original_text":"I miss you","mode":"smart","tracks":[{"id":"x","title":"I Miss You"}],"coverage":100}`, "203.0.113.9", "")
	id, _, ok := strings.Cut(strings.TrimPrefix(body, `{"share_id":"`), `"`)
	if code != 200 || !ok {
		t.Fatalf("share: %d %s", code, body)
	}
	if code, body := call(r, "GET", "/api/share/"+id, "", "203.0.113.9", ""); code != 200 || !strings.Contains(body, "I Miss You") {
		t.Errorf("open the share: %d %s", code, body)
	}
}

// The callback printed the access and refresh token of the visitor.
func TestThereIsNoSpotifySignIn(t *testing.T) {
	r := testRouter(t, nil)
	for path, method := range map[string]string{"/api/spotify/login": "GET", "/api/spotify/callback?code=x": "GET", "/api/spotify/playlist": "POST"} {
		if code, _ := call(r, method, path, "{}", "203.0.113.9", ""); code != 404 {
			t.Errorf("%s: got %d, want 404", path, code)
		}
	}
}

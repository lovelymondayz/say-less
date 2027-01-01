package main

import (
	"context"
	"errors"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v4/pgxpool"
	"github.com/lovelymondayz/say-less/backend/internal/handlers"
	"github.com/lovelymondayz/say-less/backend/internal/middleware"
	"github.com/lovelymondayz/say-less/backend/internal/models"
	"github.com/lovelymondayz/say-less/backend/internal/spotify"
)

func main() {
	dbURL := os.Getenv("DATABASE_URL")
	if dbURL == "" {
		dbURL = "postgres://postgres:postgres@db:5432/sayless?sslmode=disable"
	}

	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	pool, err := pgxpool.Connect(ctx, dbURL)
	if err != nil {
		log.Fatalf("Failed to connect to database: %v", err)
	}
	defer pool.Close()

	if err := pool.Ping(ctx); err != nil {
		log.Fatalf("Failed to ping database: %v", err)
	}

	if err := models.Migrate(pool); err != nil {
		log.Fatalf("Failed to migrate database: %v", err)
	}
	log.Println("Connected to database")

	spotifyClient := spotify.NewClient()

	container := &models.Container{
		DB:      pool,
		Spotify: spotifyClient,
	}

	port := os.Getenv("PORT")
	if port == "" {
		port = "8086"
	}

	log.Printf("Server starting on port %s", port)
	runServer(&http.Server{Addr: ":" + port, Handler: newRouter(container)})
}

// trustedProxies are the private networks nginx and the tunnel connect from. Only their
// X-Forwarded-For entries count, so a client cannot choose its own address and dodge the rate limits.
var trustedProxies = []string{"127.0.0.0/8", "::1/128", "10.0.0.0/8", "172.16.0.0/12", "192.168.0.0/16"}

func newRouter(container *models.Container) *gin.Engine {
	h := handlers.New(container)

	r := gin.Default()
	if err := r.SetTrustedProxies(trustedProxies); err != nil {
		log.Fatalf("trusted proxies: %v", err)
	}
	r.Use(cors.New(cors.Config{
		AllowOrigins:     []string{"*"},
		AllowMethods:     []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Accept", "Authorization"},
		AllowCredentials: true,
	}))

	// Each sentence costs many Spotify searches, a swap costs one.
	sentences := middleware.PerMinute(10)
	r.Use(middleware.PerMinute(100))

	r.GET("/api/health", h.Health)
	r.POST("/api/generate", sentences, h.Generate)
	r.POST("/api/regenerate", sentences, h.Regenerate)
	r.POST("/api/search-track", middleware.PerMinute(30), h.SearchTrack)
	r.POST("/api/share", h.SaveShare)
	r.GET("/api/share/:id", h.GetShare)
	r.GET("/api/spotify/login", h.SpotifyLogin)
	r.GET("/api/spotify/callback", h.SpotifyCallback)
	r.POST("/api/spotify/playlist", h.CreatePlaylist)

	return r
}

// runServer serves until SIGINT/SIGTERM, then shuts down with a 10s timeout.
func runServer(srv *http.Server) {
	go func() {
		if err := srv.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
			log.Fatalf("server: %v", err)
		}
	}()

	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	<-quit
	log.Println("shutting down server...")

	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()
	if err := srv.Shutdown(ctx); err != nil {
		log.Printf("server shutdown: %v", err)
	}
}

package main

import (
	"context"
	"fmt"
	"log/slog"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/go-chi/chi/v5"
	"github.com/go-chi/chi/v5/middleware"

	"github.com/halisyilboga/numera-calc/internal/handler"
	"github.com/halisyilboga/numera-calc/internal/service"
	"github.com/halisyilboga/numera-calc/pkg/logger"
	custommw "github.com/halisyilboga/numera-calc/pkg/middleware"
)

const (
	defaultPort            = "8080"
	defaultShutdownTimeout = 10 * time.Second
	maxPrecision           = 16 // Maximum decimal places for division (FR-004)
)

func main() {
	// Initialize structured logger (FR-005, TC-003)
	logger.Init()
	log := slog.Default()

	log.Info("starting numera-calc server")

	// Get port from environment or use default
	port := os.Getenv("PORT")
	if port == "" {
		port = defaultPort
	}

	// Initialize dependencies
	calculatorService := service.NewCalculatorService(maxPrecision)
	calculatorHandler := handler.NewCalculatorHandler(calculatorService)

	// Setup router with middleware
	router := chi.NewRouter()

	// Standard middleware
	router.Use(middleware.RequestID) // chi's built-in request ID (fallback)
	router.Use(custommw.RequestID)   // Our custom request ID for correlation (FR-005)
	router.Use(middleware.RealIP)
	router.Use(middleware.Recoverer)
	router.Use(middleware.Logger)

	// CORS Middleware
	router.Use(func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			allowedOrigin := os.Getenv("CORS_ALLOWED_ORIGIN")
			if allowedOrigin == "" {
				allowedOrigin = "*"
			}
			w.Header().Set("Access-Control-Allow-Origin", allowedOrigin)
			w.Header().Set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
			w.Header().Set("Access-Control-Allow-Headers", "Content-Type, X-Request-ID")
			if r.Method == "OPTIONS" {
				w.WriteHeader(http.StatusOK)
				return
			}
			next.ServeHTTP(w, r)
		})
	})

	// API routes
	router.Route("/api", func(r chi.Router) {
		r.Post("/calculate", calculatorHandler.HandleCalculate)
	})

	// Health check endpoint
	router.Get("/health", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusOK)
		_, _ = w.Write([]byte(`{"status":"healthy"}`))
	})

	// Serve static files (React frontend) in production/Docker mode
	// Check if static directory exists
	if _, err := os.Stat("./static"); err == nil {
		log.Info("serving static files from ./static")

		// Serve static assets (JS, CSS, images)
		fileServer := http.FileServer(http.Dir("./static"))
		router.Handle("/assets/*", fileServer)

		// Serve index.html for root and SPA fallback
		router.Get("/*", func(w http.ResponseWriter, r *http.Request) {
			// Don't serve index.html for API or health routes
			if r.URL.Path == "/health" || len(r.URL.Path) >= 4 && r.URL.Path[:4] == "/api" {
				http.NotFound(w, r)
				return
			}
			http.ServeFile(w, r, "./static/index.html")
		})
	}

	// Create HTTP server
	server := &http.Server{
		Addr:    fmt.Sprintf(":%s", port),
		Handler: router,
	}

	// Start server in a goroutine
	go func() {
		log.Info("server listening", "port", port)
		if err := server.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			log.Error("server failed to start", "error", err)
			os.Exit(1)
		}
	}()

	// Wait for interrupt signal to gracefully shutdown the server
	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	<-quit

	log.Info("shutting down server...")

	// Graceful shutdown with timeout
	ctx, cancel := context.WithTimeout(context.Background(), defaultShutdownTimeout)
	defer cancel()

	if err := server.Shutdown(ctx); err != nil {
		log.Error("server forced to shutdown", "error", err)
		os.Exit(1)
	}

	log.Info("server stopped")
}

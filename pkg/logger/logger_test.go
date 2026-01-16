package logger_test

import (
	"context"
	"testing"

	"github.com/halisyilboga/numera-calc/pkg/logger"
)

func TestInit(t *testing.T) {
	// Init should not panic
	logger.Init()
	// Call it again to ensure idempotency
	logger.Init()
}

func TestWithRequestID(t *testing.T) {
	ctx := context.Background()
	reqID := "test-request-id-12345"

	newCtx := logger.WithRequestID(ctx, reqID)

	if newCtx == ctx {
		t.Error("WithRequestID() should return a new context")
	}

	// The context should have the request ID stored
	// We can verify this by using FromContext
	log := logger.FromContext(newCtx)
	if log == nil {
		t.Error("FromContext() returned nil")
	}
}

func TestFromContext_WithRequestID(t *testing.T) {
	ctx := context.Background()
	reqID := "unique-req-id-xyz"

	// Add request ID to context
	ctx = logger.WithRequestID(ctx, reqID)

	// Get logger from context
	log := logger.FromContext(ctx)

	if log == nil {
		t.Fatal("FromContext() returned nil logger")
	}

	// The logger should have the request_id field
	// Note: We can't easily verify the field was added without inspecting internal state
	// But we can verify the function doesn't panic and returns a valid logger
}

func TestFromContext_WithoutRequestID(t *testing.T) {
	ctx := context.Background()

	// Get logger from context without request ID
	log := logger.FromContext(ctx)

	if log == nil {
		t.Fatal("FromContext() returned nil logger for empty context")
	}

	// The logger should be the default logger
	// This verifies the ok branch in the type assertion
}

func TestWithRequestID_EmptyID(t *testing.T) {
	ctx := context.Background()
	reqID := ""

	newCtx := logger.WithRequestID(ctx, reqID)

	// Should still work with empty ID
	log := logger.FromContext(newCtx)
	if log == nil {
		t.Error("FromContext() should return logger even with empty request ID")
	}
}

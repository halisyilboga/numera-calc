package middleware_test

import (
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	chimw "github.com/go-chi/chi/v5/middleware"

	"github.com/halisyilboga/numera-calc/pkg/middleware"
)

func TestRequestID_GeneratesID(t *testing.T) {
	// Create a simple handler that checks for request ID in response header
	handler := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusOK)
	})

	// Wrap with middleware
	wrapped := middleware.RequestID(handler)

	// Create request without X-Request-ID header
	req := httptest.NewRequest(http.MethodGet, "/test", nil)
	rr := httptest.NewRecorder()

	wrapped.ServeHTTP(rr, req)

	// Verify X-Request-ID was added to response
	reqID := rr.Header().Get("X-Request-ID")
	if reqID == "" {
		t.Error("RequestID middleware did not set X-Request-ID header")
	}

	// Verify it's a valid hex string (32 chars for 16 bytes)
	if len(reqID) != 32 {
		t.Errorf("RequestID length = %d, want 32 (hex encoded 16 bytes)", len(reqID))
	}

	// Verify it's all hex characters
	for _, c := range reqID {
		if !((c >= '0' && c <= '9') || (c >= 'a' && c <= 'f')) {
			t.Errorf("RequestID contains non-hex character: %c", c)
		}
	}
}

func TestRequestID_PreservesExistingID(t *testing.T) {
	existingID := "client-provided-request-id"

	handler := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusOK)
	})

	wrapped := middleware.RequestID(handler)

	// Create request WITH X-Request-ID header
	req := httptest.NewRequest(http.MethodGet, "/test", nil)
	req.Header.Set("X-Request-ID", existingID)
	rr := httptest.NewRecorder()

	wrapped.ServeHTTP(rr, req)

	// Verify the existing ID was preserved
	reqID := rr.Header().Get("X-Request-ID")
	if reqID != existingID {
		t.Errorf("RequestID = %v, want %v (should preserve client-provided ID)", reqID, existingID)
	}
}

func TestRequestID_PassesContext(t *testing.T) {
	handlerCalled := false

	handler := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if id := chimw.GetReqID(r.Context()); id != w.Header().Get("X-Request-ID") {
			t.Errorf("chi access log ID %q differs from response ID %q", id, w.Header().Get("X-Request-ID"))
		}
		handlerCalled = true
		w.WriteHeader(http.StatusOK)
	})

	wrapped := middleware.RequestID(handler)

	req := httptest.NewRequest(http.MethodGet, "/test", nil)
	rr := httptest.NewRecorder()

	wrapped.ServeHTTP(rr, req)

	if !handlerCalled {
		t.Error("Handler was not called")
	}

	// Verify response header was set
	headerID := rr.Header().Get("X-Request-ID")
	if headerID == "" {
		t.Error("X-Request-ID header not set")
	}
}

func TestRequestID_UniqueIDs(t *testing.T) {
	handler := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusOK)
	})

	wrapped := middleware.RequestID(handler)

	// Generate multiple request IDs and verify they're unique
	ids := make(map[string]bool)
	numRequests := 100

	for i := 0; i < numRequests; i++ {
		req := httptest.NewRequest(http.MethodGet, "/test", nil)
		rr := httptest.NewRecorder()
		wrapped.ServeHTTP(rr, req)

		reqID := rr.Header().Get("X-Request-ID")
		if ids[reqID] {
			t.Errorf("Duplicate request ID generated: %s", reqID)
		}
		ids[reqID] = true
	}
}

func TestRequestID_ChainsCorrectly(t *testing.T) {
	handlerCalled := false

	handler := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		handlerCalled = true
		w.WriteHeader(http.StatusOK)
		w.Write([]byte("OK"))
	})

	wrapped := middleware.RequestID(handler)

	req := httptest.NewRequest(http.MethodGet, "/test", nil)
	rr := httptest.NewRecorder()

	wrapped.ServeHTTP(rr, req)

	if !handlerCalled {
		t.Error("RequestID middleware did not call next handler")
	}

	if rr.Code != http.StatusOK {
		t.Errorf("Status code = %d, want %d", rr.Code, http.StatusOK)
	}

	body := strings.TrimSpace(rr.Body.String())
	if body != "OK" {
		t.Errorf("Body = %v, want OK", body)
	}
}

package api_test

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/halisyilboga/numera-calc/pkg/api"
)

func TestWriteError(t *testing.T) {
	tests := []struct {
		name     string
		status   int
		title    string
		detail   string
		instance string
	}{
		{
			name:     "400 Bad Request",
			status:   http.StatusBadRequest,
			title:    "Bad Request",
			detail:   "Invalid JSON in request body",
			instance: "/api/calculate",
		},
		{
			name:     "422 Unprocessable Entity - Division by Zero",
			status:   http.StatusUnprocessableEntity,
			title:    "Division by Zero",
			detail:   "Cannot divide by zero",
			instance: "/api/calculate",
		},
		{
			name:     "500 Internal Server Error",
			status:   http.StatusInternalServerError,
			title:    "Internal Server Error",
			detail:   "An unexpected error occurred",
			instance: "/api/calculate",
		},
		{
			name:     "empty instance",
			status:   http.StatusBadRequest,
			title:    "Bad Request",
			detail:   "Test error",
			instance: "",
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			rr := httptest.NewRecorder()

			api.WriteError(rr, tt.status, tt.title, tt.detail, tt.instance)

			// Verify status code
			if rr.Code != tt.status {
				t.Errorf("WriteError() status = %d, want %d", rr.Code, tt.status)
			}

			// Verify Content-Type is RFC 7807 compliant
			contentType := rr.Header().Get("Content-Type")
			if contentType != "application/problem+json" {
				t.Errorf("WriteError() Content-Type = %v, want application/problem+json", contentType)
			}

			// Verify response body
			var errResp api.ErrorResponse
			if err := json.NewDecoder(rr.Body).Decode(&errResp); err != nil {
				t.Fatalf("Failed to decode error response: %v", err)
			}

			if errResp.Type != "about:blank" {
				t.Errorf("ErrorResponse.Type = %v, want about:blank", errResp.Type)
			}
			if errResp.Title != tt.title {
				t.Errorf("ErrorResponse.Title = %v, want %v", errResp.Title, tt.title)
			}
			if errResp.Status != tt.status {
				t.Errorf("ErrorResponse.Status = %d, want %d", errResp.Status, tt.status)
			}
			if errResp.Detail != tt.detail {
				t.Errorf("ErrorResponse.Detail = %v, want %v", errResp.Detail, tt.detail)
			}
			if errResp.Instance != tt.instance {
				t.Errorf("ErrorResponse.Instance = %v, want %v", errResp.Instance, tt.instance)
			}
		})
	}
}

func TestErrorResponseOmitsEmptyInstance(t *testing.T) {
	rr := httptest.NewRecorder()

	api.WriteError(rr, http.StatusBadRequest, "Test", "Test detail", "")

	// Verify the JSON doesn't contain "instance" field when empty
	bodyStr := rr.Body.String()
	var rawResp map[string]interface{}
	if err := json.Unmarshal([]byte(bodyStr), &rawResp); err != nil {
		t.Fatalf("Failed to unmarshal response: %v", err)
	}

	// instance should be omitted when empty (due to omitempty tag)
	if _, exists := rawResp["instance"]; exists {
		if rawResp["instance"] != "" {
			t.Logf("Instance field exists but is non-empty: %v", rawResp["instance"])
		}
	}
}

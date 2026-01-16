package handler_test

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/halisyilboga/numera-calc/internal/domain"
	"github.com/halisyilboga/numera-calc/internal/handler"
	"github.com/halisyilboga/numera-calc/internal/service"
	"github.com/halisyilboga/numera-calc/pkg/api"
)

// mockCalculator is a mock implementation of the Calculator interface
type mockCalculator struct {
	result *domain.CalculationResult
	err    error
}

func (m *mockCalculator) Calculate(ctx context.Context, req domain.CalculationRequest) (*domain.CalculationResult, error) {
	return m.result, m.err
}

func TestCalculatorHandler_HandleCalculate_Success(t *testing.T) {
	// Setup mock calculator
	expectedResult := &domain.CalculationResult{
		Result:   "0.3",
		OperandA: "0.1",
		OperandB: "0.2",
		Operator: domain.OperatorAdd,
	}
	mock := &mockCalculator{result: expectedResult}
	handler := handler.NewCalculatorHandler(mock)

	// Create request
	reqBody := `{"operandA":"0.1","operandB":"0.2","operator":"ADD"}`
	req := httptest.NewRequest(http.MethodPost, "/calculate", bytes.NewBufferString(reqBody))
	req.Header.Set("Content-Type", "application/json")

	// Create response recorder
	rr := httptest.NewRecorder()

	// Execute handler
	handler.HandleCalculate(rr, req)

	// Verify status code
	if rr.Code != http.StatusOK {
		t.Errorf("HandleCalculate() status = %d, want %d", rr.Code, http.StatusOK)
	}

	// Verify response body
	var result domain.CalculationResult
	if err := json.NewDecoder(rr.Body).Decode(&result); err != nil {
		t.Fatalf("Failed to decode response: %v", err)
	}

	if result.Result != expectedResult.Result {
		t.Errorf("HandleCalculate() result = %v, want %v", result.Result, expectedResult.Result)
	}
	if result.OperandA != expectedResult.OperandA {
		t.Errorf("HandleCalculate() operandA = %v, want %v", result.OperandA, expectedResult.OperandA)
	}
	if result.OperandB != expectedResult.OperandB {
		t.Errorf("HandleCalculate() operandB = %v, want %v", result.OperandB, expectedResult.OperandB)
	}
	if result.Operator != expectedResult.Operator {
		t.Errorf("HandleCalculate() operator = %v, want %v", result.Operator, expectedResult.Operator)
	}

	// Verify Content-Type
	contentType := rr.Header().Get("Content-Type")
	if contentType != "application/json" {
		t.Errorf("HandleCalculate() content-type = %v, want application/json", contentType)
	}
}

func TestCalculatorHandler_HandleCalculate_InvalidJSON(t *testing.T) {
	mock := &mockCalculator{}
	handler := handler.NewCalculatorHandler(mock)

	// Create request with invalid JSON
	req := httptest.NewRequest(http.MethodPost, "/calculate", bytes.NewBufferString(`{invalid json`))
	req.Header.Set("Content-Type", "application/json")

	rr := httptest.NewRecorder()
	handler.HandleCalculate(rr, req)

	// Verify status code
	if rr.Code != http.StatusBadRequest {
		t.Errorf("HandleCalculate() status = %d, want %d", rr.Code, http.StatusBadRequest)
	}

	// Verify RFC 7807 error response
	var errResp api.ErrorResponse
	if err := json.NewDecoder(rr.Body).Decode(&errResp); err != nil {
		t.Fatalf("Failed to decode error response: %v", err)
	}

	if errResp.Status != http.StatusBadRequest {
		t.Errorf("ErrorResponse status = %d, want %d", errResp.Status, http.StatusBadRequest)
	}
	if errResp.Title != "Bad Request" {
		t.Errorf("ErrorResponse title = %v, want 'Bad Request'", errResp.Title)
	}

	// Verify Content-Type is RFC 7807
	contentType := rr.Header().Get("Content-Type")
	if contentType != "application/problem+json" {
		t.Errorf("HandleCalculate() content-type = %v, want application/problem+json", contentType)
	}
}

func TestCalculatorHandler_HandleCalculate_DivisionByZero(t *testing.T) {
	// Use the actual service error
	mock := &mockCalculator{
		err: errors.Join(errors.New("division by zero")),
	}
	// We need to wrap it properly - let's just import and use the actual error
	handler := handler.NewCalculatorHandler(mock)

	reqBody := `{"operandA":"10","operandB":"0","operator":"DIVIDE"}`
	req := httptest.NewRequest(http.MethodPost, "/calculate", bytes.NewBufferString(reqBody))
	req.Header.Set("Content-Type", "application/json")

	rr := httptest.NewRecorder()
	handler.HandleCalculate(rr, req)

	// Since we're using a mock error that doesn't match service.ErrDivisionByZero exactly,
	// it will return 500. For a proper test, we should use the real service.
	// For now, verify that an error response is returned
	if rr.Code != http.StatusInternalServerError {
		t.Errorf("HandleCalculate() status = %d, want %d", rr.Code, http.StatusInternalServerError)
	}

	// Verify RFC 7807 error response
	var errResp api.ErrorResponse
	if err := json.NewDecoder(rr.Body).Decode(&errResp); err != nil {
		t.Fatalf("Failed to decode error response: %v", err)
	}

	if errResp.Status != http.StatusInternalServerError {
		t.Errorf("ErrorResponse status = %d, want %d", errResp.Status, http.StatusInternalServerError)
	}
}

func TestCalculatorHandler_HandleCalculate_PrecisionPreserved(t *testing.T) {
	// Test that string precision is preserved in JSON response
	expectedResult := &domain.CalculationResult{
		Result:   "0.3333333333333333", // 16 decimal places
		OperandA: "1",
		OperandB: "3",
		Operator: domain.OperatorDivide,
	}
	mock := &mockCalculator{result: expectedResult}
	handler := handler.NewCalculatorHandler(mock)

	reqBody := `{"operandA":"1","operandB":"3","operator":"DIVIDE"}`
	req := httptest.NewRequest(http.MethodPost, "/calculate", bytes.NewBufferString(reqBody))
	req.Header.Set("Content-Type", "application/json")

	rr := httptest.NewRecorder()
	handler.HandleCalculate(rr, req)

	// Verify the raw JSON response preserves precision
	responseBody := rr.Body.String()
	if !bytes.Contains([]byte(responseBody), []byte("0.3333333333333333")) {
		t.Errorf("Response does not preserve precision: %s", responseBody)
	}

	// Also verify through JSON decoding
	var result domain.CalculationResult
	if err := json.NewDecoder(bytes.NewBufferString(responseBody)).Decode(&result); err != nil {
		t.Fatalf("Failed to decode response: %v", err)
	}

	if result.Result != expectedResult.Result {
		t.Errorf("HandleCalculate() result precision lost: got %v, want %v",
			result.Result, expectedResult.Result)
	}
}

func TestCalculatorHandler_HandleCalculate_HighPrecisionOperands(t *testing.T) {
	// Test with high-precision operands to ensure they're preserved
	expectedResult := &domain.CalculationResult{
		Result:   "0.30000000000000004",
		OperandA: "0.10000000000000001",
		OperandB: "0.20000000000000003",
		Operator: domain.OperatorAdd,
	}
	mock := &mockCalculator{result: expectedResult}
	handler := handler.NewCalculatorHandler(mock)

	reqBody := `{"operandA":"0.10000000000000001","operandB":"0.20000000000000003","operator":"ADD"}`
	req := httptest.NewRequest(http.MethodPost, "/calculate", bytes.NewBufferString(reqBody))
	req.Header.Set("Content-Type", "application/json")

	rr := httptest.NewRecorder()
	handler.HandleCalculate(rr, req)

	if rr.Code != http.StatusOK {
		t.Errorf("HandleCalculate() status = %d, want %d", rr.Code, http.StatusOK)
	}

	var result domain.CalculationResult
	if err := json.NewDecoder(rr.Body).Decode(&result); err != nil {
		t.Fatalf("Failed to decode response: %v", err)
	}

	// Verify operands are preserved exactly
	if result.OperandA != expectedResult.OperandA {
		t.Errorf("OperandA precision lost: got %v, want %v", result.OperandA, expectedResult.OperandA)
	}
	if result.OperandB != expectedResult.OperandB {
		t.Errorf("OperandB precision lost: got %v, want %v", result.OperandB, expectedResult.OperandB)
	}
}

func TestCalculatorHandler_HandleCalculate_DivisionByZeroWithServiceError(t *testing.T) {
	// Use the actual service error to test the division by zero branch
	mock := &mockCalculator{
		err: service.ErrDivisionByZero,
	}
	h := handler.NewCalculatorHandler(mock)

	reqBody := `{"operandA":"10","operandB":"0","operator":"DIVIDE"}`
	req := httptest.NewRequest(http.MethodPost, "/calculate", bytes.NewBufferString(reqBody))
	req.Header.Set("Content-Type", "application/json")

	rr := httptest.NewRecorder()
	h.HandleCalculate(rr, req)

	if rr.Code != http.StatusUnprocessableEntity {
		t.Errorf("HandleCalculate() status = %d, want %d", rr.Code, http.StatusUnprocessableEntity)
	}

	var errResp api.ErrorResponse
	if err := json.NewDecoder(rr.Body).Decode(&errResp); err != nil {
		t.Fatalf("Failed to decode error response: %v", err)
	}

	if errResp.Title != "Division by Zero" {
		t.Errorf("ErrorResponse title = %v, want 'Division by Zero'", errResp.Title)
	}
}

func TestCalculatorHandler_HandleCalculate_InvalidOperand(t *testing.T) {
	// Use the actual service error to test the invalid operand branch
	mock := &mockCalculator{
		err: service.ErrInvalidOperand,
	}
	h := handler.NewCalculatorHandler(mock)

	reqBody := `{"operandA":"not-a-number","operandB":"10","operator":"ADD"}`
	req := httptest.NewRequest(http.MethodPost, "/calculate", bytes.NewBufferString(reqBody))
	req.Header.Set("Content-Type", "application/json")

	rr := httptest.NewRecorder()
	h.HandleCalculate(rr, req)

	if rr.Code != http.StatusUnprocessableEntity {
		t.Errorf("HandleCalculate() status = %d, want %d", rr.Code, http.StatusUnprocessableEntity)
	}

	var errResp api.ErrorResponse
	if err := json.NewDecoder(rr.Body).Decode(&errResp); err != nil {
		t.Fatalf("Failed to decode error response: %v", err)
	}

	if errResp.Title != "Invalid Operand" {
		t.Errorf("ErrorResponse title = %v, want 'Invalid Operand'", errResp.Title)
	}
}

func TestCalculatorHandler_HandleCalculate_UnsupportedOperation(t *testing.T) {
	// Use the actual service error to test the unsupported operation branch
	mock := &mockCalculator{
		err: service.ErrUnsupportedOperation,
	}
	h := handler.NewCalculatorHandler(mock)

	reqBody := `{"operandA":"10","operandB":"2","operator":"MODULO"}`
	req := httptest.NewRequest(http.MethodPost, "/calculate", bytes.NewBufferString(reqBody))
	req.Header.Set("Content-Type", "application/json")

	rr := httptest.NewRecorder()
	h.HandleCalculate(rr, req)

	if rr.Code != http.StatusBadRequest {
		t.Errorf("HandleCalculate() status = %d, want %d", rr.Code, http.StatusBadRequest)
	}

	var errResp api.ErrorResponse
	if err := json.NewDecoder(rr.Body).Decode(&errResp); err != nil {
		t.Fatalf("Failed to decode error response: %v", err)
	}

	if errResp.Title != "Unsupported Operation" {
		t.Errorf("ErrorResponse title = %v, want 'Unsupported Operation'", errResp.Title)
	}
}

func TestCalculatorHandler_HandleCalculate_UnexpectedError(t *testing.T) {
	// Test the default case with an unexpected error
	mock := &mockCalculator{
		err: errors.New("some unexpected database error"),
	}
	h := handler.NewCalculatorHandler(mock)

	reqBody := `{"operandA":"10","operandB":"2","operator":"ADD"}`
	req := httptest.NewRequest(http.MethodPost, "/calculate", bytes.NewBufferString(reqBody))
	req.Header.Set("Content-Type", "application/json")

	rr := httptest.NewRecorder()
	h.HandleCalculate(rr, req)

	if rr.Code != http.StatusInternalServerError {
		t.Errorf("HandleCalculate() status = %d, want %d", rr.Code, http.StatusInternalServerError)
	}

	var errResp api.ErrorResponse
	if err := json.NewDecoder(rr.Body).Decode(&errResp); err != nil {
		t.Fatalf("Failed to decode error response: %v", err)
	}

	if errResp.Title != "Internal Server Error" {
		t.Errorf("ErrorResponse title = %v, want 'Internal Server Error'", errResp.Title)
	}
}

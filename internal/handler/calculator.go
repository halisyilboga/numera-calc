package handler

import (
	"encoding/json"
	"errors"
	"log/slog"
	"net/http"

	"github.com/halisyilboga/numera-calc/internal/domain"
	"github.com/halisyilboga/numera-calc/internal/service"
	"github.com/halisyilboga/numera-calc/pkg/api"
	"github.com/halisyilboga/numera-calc/pkg/logger"
)

// CalculatorHandler handles HTTP requests for calculator operations
type CalculatorHandler struct {
	calculator domain.Calculator
}

// NewCalculatorHandler creates a new CalculatorHandler
func NewCalculatorHandler(calculator domain.Calculator) *CalculatorHandler {
	return &CalculatorHandler{
		calculator: calculator,
	}
}

// HandleCalculate processes POST /calculate requests
// @Summary Perform an arithmetic calculation
// @Description Performs high-precision decimal arithmetic on two operands
// @Accept json
// @Produce json
// @Param request body domain.CalculationRequest true "Calculation Request"
// @Success 200 {object} domain.CalculationResult
// @Failure 400 {object} api.ErrorResponse "Invalid Request"
// @Failure 422 {object} api.ErrorResponse "Invalid Operation (e.g., division by zero)"
// @Failure 500 {object} api.ErrorResponse "Internal Server Error"
// @Router /calculate [post]
func (h *CalculatorHandler) HandleCalculate(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	log := logger.FromContext(ctx)

	// Decode request body
	var req domain.CalculationRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		log.Warn("failed to decode request body", "error", err)
		api.WriteError(w, http.StatusBadRequest, "Bad Request",
			"Invalid JSON in request body", r.URL.Path)
		return
	}

	// Log the calculation request (FR-005: log all calculations with correlation ID)
	log.Info("calculation request received",
		"operandA", req.OperandA,
		"operandB", req.OperandB,
		"operator", req.Operator,
	)

	// Perform calculation
	result, err := h.calculator.Calculate(ctx, req)
	if err != nil {
		h.handleCalculationError(w, r, err, log)
		return
	}

	// Log successful calculation
	log.Info("calculation completed successfully",
		"result", result.Result,
	)

	// Return success response
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)
	if err := json.NewEncoder(w).Encode(result); err != nil {
		log.Error("failed to encode response", "error", err)
	}
}

// handleCalculationError processes errors from the calculator service
// and returns appropriate HTTP responses following RFC 7807 (FR-006)
func (h *CalculatorHandler) handleCalculationError(w http.ResponseWriter, r *http.Request, err error, log *slog.Logger) {
	switch {
	case errors.Is(err, service.ErrDivisionByZero):
		log.Warn("division by zero attempted")
		api.WriteError(w, http.StatusUnprocessableEntity,
			"Division by Zero",
			"Cannot divide by zero",
			r.URL.Path)

	case errors.Is(err, service.ErrInvalidOperand):
		log.Warn("invalid operand provided", "error", err)
		api.WriteError(w, http.StatusUnprocessableEntity,
			"Invalid Operand",
			err.Error(),
			r.URL.Path)

	case errors.Is(err, service.ErrUnsupportedOperation):
		log.Warn("unsupported operation requested", "error", err)
		api.WriteError(w, http.StatusBadRequest,
			"Unsupported Operation",
			err.Error(),
			r.URL.Path)

	default:
		log.Error("unexpected error during calculation", "error", err)
		api.WriteError(w, http.StatusInternalServerError,
			"Internal Server Error",
			"An unexpected error occurred",
			r.URL.Path)
	}
}

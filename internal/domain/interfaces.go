package domain

import (
	"context"
)

// Calculator defines the interface for performing arithmetic operations
// with high precision using arbitrary-precision decimal arithmetic.
type Calculator interface {
	// Calculate performs an arithmetic operation on two operands.
	// It accepts a context for cancellation/timeout control and a CalculationRequest.
	// Returns a CalculationResult containing the precise decimal result,
	// or an error if the operation is invalid (e.g., division by zero,
	// malformed operands, or unsupported operations).
	Calculate(ctx context.Context, req CalculationRequest) (*CalculationResult, error)
}

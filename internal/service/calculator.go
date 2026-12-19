package service

import (
	"context"
	"errors"
	"fmt"

	"github.com/shopspring/decimal"

	"github.com/halisyilboga/numera-calc/internal/domain"
)

var (
	// ErrDivisionByZero is returned when attempting to divide by zero
	ErrDivisionByZero = errors.New("division by zero")

	// ErrInvalidOperand is returned when an operand cannot be parsed as a decimal
	ErrInvalidOperand = errors.New("invalid operand")

	// ErrUnsupportedOperation is returned when the operator is not recognized
	ErrUnsupportedOperation = errors.New("unsupported operation")
)

// CalculatorService implements the Calculator interface using shopspring/decimal
// for arbitrary-precision decimal arithmetic.
type CalculatorService struct {
	// maxPrecision is the maximum number of decimal places for division results
	// to prevent resource exhaustion (FR-004)
	maxPrecision int32
}

// NewCalculatorService creates a new CalculatorService with the specified
// maximum precision for division operations.
func NewCalculatorService(maxPrecision int32) *CalculatorService {
	return &CalculatorService{
		maxPrecision: maxPrecision,
	}
}

// Calculate performs an arithmetic operation on two operands with exact decimal precision.
// It implements the Calculator interface.
func (s *CalculatorService) Calculate(ctx context.Context, req domain.CalculationRequest) (*domain.CalculationResult, error) {
	// Parse operands
	a, err := domain.ToDecimal(req.OperandA)
	if err != nil {
		return nil, fmt.Errorf("%w: operandA '%s': %v", ErrInvalidOperand, req.OperandA, err)
	}

	b, err := domain.ToDecimal(req.OperandB)
	if err != nil {
		return nil, fmt.Errorf("%w: operandB '%s': %v", ErrInvalidOperand, req.OperandB, err)
	}

	// Perform the operation
	var result decimal.Decimal

	switch req.Operator {
	case domain.OperatorAdd:
		result = a.Add(b)

	case domain.OperatorSubtract:
		result = a.Sub(b)

	case domain.OperatorMultiply:
		result = a.Mul(b)

	case domain.OperatorDivide:
		// Check for division by zero (FR-004, US3)
		if b.IsZero() {
			return nil, ErrDivisionByZero
		}
		// Perform division with precision limit to prevent resource exhaustion
		result = a.DivRound(b, s.maxPrecision)

	case domain.OperatorPercent:
		// Unary operation - divide operandA by 100
		valA, err := domain.ToDecimal(req.OperandA)
		if err != nil {
			return nil, ErrInvalidOperand
		}
		result = valA.Div(decimal.NewFromFloat(100))
		return &domain.CalculationResult{
			Result:   domain.FromDecimal(result),
			OperandA: req.OperandA,
			OperandB: "100",
			Operator: req.Operator,
		}, nil

	case domain.OperatorSqrt:
		// Unary operation - Square Root
		valA, err := domain.ToDecimal(req.OperandA)
		if err != nil {
			return nil, ErrInvalidOperand
		}
		if valA.IsNegative() {
			return nil, fmt.Errorf("%w: cannot calculate square root of negative number", ErrUnsupportedOperation)
		}
		// Shopspring decimal doesn't have direct Sqrt, use Pow(0.5)
		result = valA.Pow(decimal.NewFromFloat(0.5))
		return &domain.CalculationResult{
			Result:   domain.FromDecimal(result),
			OperandA: req.OperandA,
			OperandB: "0.5", // Exponent
			Operator: req.Operator,
		}, nil

	case domain.OperatorInvert:
		// Unary operation - Reciprocal (1/x)
		if a.IsZero() {
			return nil, ErrDivisionByZero
		}
		one := decimal.NewFromInt(1)
		result = one.DivRound(a, s.maxPrecision)

	case domain.OperatorPower:
		// Pow silently returns 0 for undefined cases; reject them explicitly.
		if a.IsZero() {
			if b.IsZero() {
				return nil, fmt.Errorf("%w: zero to the power of zero is undefined", ErrUnsupportedOperation)
			}
			if b.IsNegative() {
				return nil, ErrDivisionByZero
			}
		}
		if a.IsNegative() && !b.IsInteger() {
			return nil, fmt.Errorf("%w: negative base requires an integer exponent", ErrUnsupportedOperation)
		}
		result = a.Pow(b)

	default:
		return nil, fmt.Errorf("%w: %s", ErrUnsupportedOperation, req.Operator)
	}

	// Build result with audit trail
	return &domain.CalculationResult{
		Result:   domain.FromDecimal(result),
		OperandA: req.OperandA,
		OperandB: req.OperandB,
		Operator: req.Operator,
	}, nil
}

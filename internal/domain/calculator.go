package domain

import (
	"github.com/shopspring/decimal"
)

// Operator represents a mathematical operation.
type Operator string

const (
	OperatorAdd      Operator = "ADD"
	OperatorSubtract Operator = "SUBTRACT"
	OperatorMultiply Operator = "MULTIPLY"
	OperatorDivide   Operator = "DIVIDE"
	OperatorPercent  Operator = "PERCENT"
	OperatorSqrt     Operator = "SQRT"
	OperatorInvert   Operator = "INVERT"
	OperatorPower    Operator = "POWER"
)

// CalculationRequest represents a request to perform a single arithmetic operation.
// It contains two operands and an operator.
type CalculationRequest struct {
	// OperandA is the first operand (left-hand side)
	OperandA string `json:"operandA"`

	// OperandB is the second operand (right-hand side)
	OperandB string `json:"operandB"`

	// Operator specifies the arithmetic operation to perform
	Operator Operator `json:"operator"`
}

// CalculationResult represents the result of a calculation.
// It contains the precise decimal result as a string to preserve precision
// across JSON serialization.
type CalculationResult struct {
	// Result is the computed value, represented as a string to maintain
	// arbitrary precision without floating-point errors
	Result string `json:"result"`

	// OperandA echoes back the first operand for audit trail
	OperandA string `json:"operandA"`

	// OperandB echoes back the second operand for audit trail
	OperandB string `json:"operandB"`

	// Operator echoes back the operation performed for audit trail
	Operator Operator `json:"operator"`
}

// ToDecimal converts a string to a decimal.Decimal.
// Returns the decimal value and any error encountered during parsing.
func ToDecimal(s string) (decimal.Decimal, error) {
	return decimal.NewFromString(s)
}

// FromDecimal converts a decimal.Decimal to a string representation.
func FromDecimal(d decimal.Decimal) string {
	return d.String()
}

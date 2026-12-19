package service_test

import (
	"context"
	"errors"
	"strings"
	"testing"

	"github.com/leanovate/gopter"
	"github.com/leanovate/gopter/gen"
	"github.com/leanovate/gopter/prop"
	"github.com/shopspring/decimal"

	"github.com/halisyilboga/numera-calc/internal/domain"
	"github.com/halisyilboga/numera-calc/internal/service"
)

// TestCalculatorService_BasicOperations tests basic arithmetic operations
func TestCalculatorService_BasicOperations(t *testing.T) {
	calc := service.NewCalculatorService(16)
	ctx := context.Background()

	tests := []struct {
		name       string
		operandA   string
		operandB   string
		operator   domain.Operator
		wantResult string
		wantError  error
	}{
		{
			name:       "addition: 0.1 + 0.2",
			operandA:   "0.1",
			operandB:   "0.2",
			operator:   domain.OperatorAdd,
			wantResult: "0.3",
			wantError:  nil,
		},
		{
			name:       "subtraction: 10 - 3",
			operandA:   "10",
			operandB:   "3",
			operator:   domain.OperatorSubtract,
			wantResult: "7",
			wantError:  nil,
		},
		{
			name:       "multiplication: 2.5 * 4",
			operandA:   "2.5",
			operandB:   "4",
			operator:   domain.OperatorMultiply,
			wantResult: "10",
			wantError:  nil,
		},
		{
			name:       "division: 10 / 2",
			operandA:   "10",
			operandB:   "2",
			operator:   domain.OperatorDivide,
			wantResult: "5",
			wantError:  nil,
		},
		{
			name:       "division by zero",
			operandA:   "10",
			operandB:   "0",
			operator:   domain.OperatorDivide,
			wantResult: "",
			wantError:  service.ErrDivisionByZero,
		},
		{
			name:       "invalid operand A",
			operandA:   "not-a-number",
			operandB:   "10",
			operator:   domain.OperatorAdd,
			wantResult: "",
			wantError:  service.ErrInvalidOperand,
		},
		{
			name:       "invalid operand B",
			operandA:   "10",
			operandB:   "not-a-number",
			operator:   domain.OperatorAdd,
			wantResult: "",
			wantError:  service.ErrInvalidOperand,
		},
		{
			name:       "unsupported operation",
			operandA:   "10",
			operandB:   "2",
			operator:   domain.Operator("MODULO"),
			wantResult: "",
			wantError:  service.ErrUnsupportedOperation,
		},
		{
			name:       "square root: sqrt(9) = 3",
			operandA:   "9",
			operandB:   "0.5",
			operator:   domain.OperatorSqrt,
			wantResult: "3",
			wantError:  nil,
		},
		{
			name:       "square root: sqrt(2) approx 1.414...",
			operandA:   "2",
			operandB:   "0.5",
			operator:   domain.OperatorSqrt,
			wantResult: "1.4142136", // Matches shopspring/decimal Pow(0.5) default precision
			wantError:  nil,
		},
		{
			name:       "square root: negative input",
			operandA:   "-1",
			operandB:   "0",
			operator:   domain.OperatorSqrt,
			wantResult: "",
			wantError:  service.ErrUnsupportedOperation,
		},
		{
			name:       "invert: 1/4 = 0.25",
			operandA:   "4",
			operandB:   "0",
			operator:   domain.OperatorInvert,
			wantResult: "0.25",
			wantError:  nil,
		},
		{
			name:       "invert: division by zero",
			operandA:   "0",
			operandB:   "0",
			operator:   domain.OperatorInvert,
			wantResult: "",
			wantError:  service.ErrDivisionByZero,
		},
		{
			name:       "percent: preserve digits beyond division precision",
			operandA:   "0.000000000000001",
			operandB:   "100",
			operator:   domain.OperatorPercent,
			wantResult: "0.00000000000000001",
		},
		{
			name:       "percent: 50% = 0.5",
			operandA:   "50",
			operandB:   "100",
			operator:   domain.OperatorPercent,
			wantResult: "0.5",
			wantError:  nil,
		},
		{
			name:       "percent: invalid operand",
			operandA:   "not-a-number",
			operandB:   "0",
			operator:   domain.OperatorPercent,
			wantResult: "",
			wantError:  service.ErrInvalidOperand,
		},
		{
			name:       "power: 2^3 = 8",
			operandA:   "2",
			operandB:   "3",
			operator:   domain.OperatorPower,
			wantResult: "8",
			wantError:  nil,
		},
		{
			name:       "power: 2^0 = 1",
			operandA:   "2",
			operandB:   "0",
			operator:   domain.OperatorPower,
			wantResult: "1",
			wantError:  nil,
		},
		{
			name:       "power: 2^-1 = 0.5",
			operandA:   "2",
			operandB:   "-1",
			operator:   domain.OperatorPower,
			wantResult: "0.5",
			wantError:  nil,
		},
		{
			name:      "power: 0^0 is undefined",
			operandA:  "0",
			operandB:  "0",
			operator:  domain.OperatorPower,
			wantError: service.ErrUnsupportedOperation,
		},
		{
			name:      "power: 0^-1 divides by zero",
			operandA:  "0",
			operandB:  "-1",
			operator:  domain.OperatorPower,
			wantError: service.ErrDivisionByZero,
		},
		{
			name:      "power: negative base fractional exponent",
			operandA:  "-2",
			operandB:  "0.5",
			operator:  domain.OperatorPower,
			wantError: service.ErrUnsupportedOperation,
		},
		{
			name:       "power: negative base even exponent",
			operandA:   "-2",
			operandB:   "2",
			operator:   domain.OperatorPower,
			wantResult: "4",
			wantError:  nil,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			req := domain.CalculationRequest{
				OperandA: tt.operandA,
				OperandB: tt.operandB,
				Operator: tt.operator,
			}

			result, err := calc.Calculate(ctx, req)

			if tt.wantError != nil {
				if err == nil {
					t.Errorf("Calculate() error = nil, wantError %v", tt.wantError)
					return
				}
				if !errors.Is(err, tt.wantError) {
					t.Errorf("Calculate() error = %v, wantError %v", err, tt.wantError)
				}
				return
			}

			if err != nil {
				t.Errorf("Calculate() unexpected error = %v", err)
				return
			}

			if result.Result != tt.wantResult {
				t.Errorf("Calculate() result = %v, want %v", result.Result, tt.wantResult)
			}

			// Verify audit trail
			if result.OperandA != tt.operandA {
				t.Errorf("Calculate() audit trail OperandA = %v, want %v", result.OperandA, tt.operandA)
			}
			if result.OperandB != tt.operandB {
				t.Errorf("Calculate() audit trail OperandB = %v, want %v", result.OperandB, tt.operandB)
			}
			if result.Operator != tt.operator {
				t.Errorf("Calculate() audit trail Operator = %v, want %v", result.Operator, tt.operator)
			}
		})
	}
}

// TestCalculatorService_UnaryOperationsIgnoreOperandB verifies that unary
// operations succeed even when the unused operandB is not a valid decimal.
func TestCalculatorService_UnaryOperationsIgnoreOperandB(t *testing.T) {
	calc := service.NewCalculatorService(16)
	ctx := context.Background()

	tests := []struct {
		name       string
		operandA   string
		operator   domain.Operator
		wantResult string
	}{
		{name: "percent", operandA: "50", operator: domain.OperatorPercent, wantResult: "0.5"},
		{name: "square root", operandA: "9", operator: domain.OperatorSqrt, wantResult: "3"},
		{name: "invert", operandA: "4", operator: domain.OperatorInvert, wantResult: "0.25"},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			result, err := calc.Calculate(ctx, domain.CalculationRequest{
				OperandA: tt.operandA,
				OperandB: "not-a-number",
				Operator: tt.operator,
			})
			if err != nil {
				t.Fatalf("Calculate() unexpected error = %v", err)
			}
			if result.Result != tt.wantResult {
				t.Errorf("Calculate() result = %v, want %v", result.Result, tt.wantResult)
			}
		})
	}
}

// TestCalculatorService_PrecisionLimit tests that 1/3 results in exactly 16 decimal places
func TestCalculatorService_PrecisionLimit(t *testing.T) {
	calc := service.NewCalculatorService(16)
	ctx := context.Background()

	req := domain.CalculationRequest{
		OperandA: "1",
		OperandB: "3",
		Operator: domain.OperatorDivide,
	}

	result, err := calc.Calculate(ctx, req)
	if err != nil {
		t.Fatalf("Calculate() unexpected error = %v", err)
	}

	// Count decimal places
	parts := strings.Split(result.Result, ".")
	if len(parts) != 2 {
		t.Fatalf("Result does not contain decimal point: %s", result.Result)
	}

	decimalPlaces := len(parts[1])
	if decimalPlaces != 16 {
		t.Errorf("Calculate() decimal places = %d, want exactly 16", decimalPlaces)
	}

	// Verify the result starts with 0.3333333333333333
	expectedPrefix := "0.3333333333333333"
	if result.Result != expectedPrefix {
		t.Errorf("Calculate() result = %s, want %s", result.Result, expectedPrefix)
	}
}

// TestCalculatorService_PropertyBased_Commutativity tests that addition is commutative (FR-008)
// Property: Add(a, b) = Add(b, a)
func TestCalculatorService_PropertyBased_Commutativity(t *testing.T) {
	calc := service.NewCalculatorService(16)
	ctx := context.Background()

	properties := gopter.NewProperties(nil)

	properties.Property("addition is commutative: a + b = b + a", prop.ForAll(
		func(a, b float64) bool {
			// Convert to strings with limited precision to avoid edge cases
			aStr := decimal.NewFromFloat(a).StringFixed(8)
			bStr := decimal.NewFromFloat(b).StringFixed(8)

			// Calculate a + b
			req1 := domain.CalculationRequest{
				OperandA: aStr,
				OperandB: bStr,
				Operator: domain.OperatorAdd,
			}
			result1, err1 := calc.Calculate(ctx, req1)
			if err1 != nil {
				return false
			}

			// Calculate b + a
			req2 := domain.CalculationRequest{
				OperandA: bStr,
				OperandB: aStr,
				Operator: domain.OperatorAdd,
			}
			result2, err2 := calc.Calculate(ctx, req2)
			if err2 != nil {
				return false
			}

			// Results should be equal
			return result1.Result == result2.Result
		},
		gen.Float64Range(-1000000, 1000000),
		gen.Float64Range(-1000000, 1000000),
	))

	properties.Property("multiplication is commutative: a * b = b * a", prop.ForAll(
		func(a, b float64) bool {
			aStr := decimal.NewFromFloat(a).StringFixed(8)
			bStr := decimal.NewFromFloat(b).StringFixed(8)

			req1 := domain.CalculationRequest{
				OperandA: aStr,
				OperandB: bStr,
				Operator: domain.OperatorMultiply,
			}
			result1, err1 := calc.Calculate(ctx, req1)
			if err1 != nil {
				return false
			}

			req2 := domain.CalculationRequest{
				OperandA: bStr,
				OperandB: aStr,
				Operator: domain.OperatorMultiply,
			}
			result2, err2 := calc.Calculate(ctx, req2)
			if err2 != nil {
				return false
			}

			return result1.Result == result2.Result
		},
		gen.Float64Range(-10000, 10000),
		gen.Float64Range(-10000, 10000),
	))

	properties.TestingRun(t)
}

// TestCalculatorService_PropertyBased_Associativity tests that addition is associative (FR-008)
// Property: Add(a, Add(b, c)) = Add(Add(a, b), c)
func TestCalculatorService_PropertyBased_Associativity(t *testing.T) {
	calc := service.NewCalculatorService(16)
	ctx := context.Background()

	properties := gopter.NewProperties(nil)

	properties.Property("addition is associative: (a + b) + c = a + (b + c)", prop.ForAll(
		func(a, b, c float64) bool {
			aStr := decimal.NewFromFloat(a).StringFixed(6)
			bStr := decimal.NewFromFloat(b).StringFixed(6)
			cStr := decimal.NewFromFloat(c).StringFixed(6)

			// Calculate (a + b) + c
			req1 := domain.CalculationRequest{OperandA: aStr, OperandB: bStr, Operator: domain.OperatorAdd}
			result1, err1 := calc.Calculate(ctx, req1)
			if err1 != nil {
				return false
			}

			req2 := domain.CalculationRequest{OperandA: result1.Result, OperandB: cStr, Operator: domain.OperatorAdd}
			result2, err2 := calc.Calculate(ctx, req2)
			if err2 != nil {
				return false
			}

			// Calculate a + (b + c)
			req3 := domain.CalculationRequest{OperandA: bStr, OperandB: cStr, Operator: domain.OperatorAdd}
			result3, err3 := calc.Calculate(ctx, req3)
			if err3 != nil {
				return false
			}

			req4 := domain.CalculationRequest{OperandA: aStr, OperandB: result3.Result, Operator: domain.OperatorAdd}
			result4, err4 := calc.Calculate(ctx, req4)
			if err4 != nil {
				return false
			}

			return result2.Result == result4.Result
		},
		gen.Float64Range(-10000, 10000),
		gen.Float64Range(-10000, 10000),
		gen.Float64Range(-10000, 10000),
	))

	properties.TestingRun(t)
}

// TestCalculatorService_PropertyBased_Identity tests identity properties (FR-008)
// Property: Add(a, 0) = a, Mul(a, 1) = a
func TestCalculatorService_PropertyBased_Identity(t *testing.T) {
	calc := service.NewCalculatorService(16)
	ctx := context.Background()

	properties := gopter.NewProperties(nil)

	properties.Property("additive identity: a + 0 = a", prop.ForAll(
		func(a float64) bool {
			aStr := decimal.NewFromFloat(a).StringFixed(8)

			req := domain.CalculationRequest{
				OperandA: aStr,
				OperandB: "0",
				Operator: domain.OperatorAdd,
			}
			result, err := calc.Calculate(ctx, req)
			if err != nil {
				return false
			}

			// Parse both values and compare
			aVal, _ := decimal.NewFromString(aStr)
			resVal, _ := decimal.NewFromString(result.Result)

			return aVal.Equal(resVal)
		},
		gen.Float64Range(-1000000, 1000000),
	))

	properties.Property("multiplicative identity: a * 1 = a", prop.ForAll(
		func(a float64) bool {
			aStr := decimal.NewFromFloat(a).StringFixed(8)

			req := domain.CalculationRequest{
				OperandA: aStr,
				OperandB: "1",
				Operator: domain.OperatorMultiply,
			}
			result, err := calc.Calculate(ctx, req)
			if err != nil {
				return false
			}

			aVal, _ := decimal.NewFromString(aStr)
			resVal, _ := decimal.NewFromString(result.Result)

			return aVal.Equal(resVal)
		},
		gen.Float64Range(-1000000, 1000000),
	))

	properties.TestingRun(t)
}

// TestCalculatorService_PropertyBased_Inversion tests inversion property (FR-008)
// Property: Sub(Add(a, b), b) = a
func TestCalculatorService_PropertyBased_Inversion(t *testing.T) {
	calc := service.NewCalculatorService(16)
	ctx := context.Background()

	properties := gopter.NewProperties(nil)

	properties.Property("subtraction inverts addition: (a + b) - b = a", prop.ForAll(
		func(a, b float64) bool {
			aStr := decimal.NewFromFloat(a).StringFixed(6)
			bStr := decimal.NewFromFloat(b).StringFixed(6)

			// Calculate a + b
			req1 := domain.CalculationRequest{
				OperandA: aStr,
				OperandB: bStr,
				Operator: domain.OperatorAdd,
			}
			result1, err1 := calc.Calculate(ctx, req1)
			if err1 != nil {
				return false
			}

			// Calculate (a + b) - b
			req2 := domain.CalculationRequest{
				OperandA: result1.Result,
				OperandB: bStr,
				Operator: domain.OperatorSubtract,
			}
			result2, err2 := calc.Calculate(ctx, req2)
			if err2 != nil {
				return false
			}

			// Should equal a
			aVal, _ := decimal.NewFromString(aStr)
			resVal, _ := decimal.NewFromString(result2.Result)

			return aVal.Equal(resVal)
		},
		gen.Float64Range(-10000, 10000),
		gen.Float64Range(-10000, 10000),
	))

	properties.TestingRun(t)
}

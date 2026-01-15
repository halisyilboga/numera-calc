package domain_test

import (
	"testing"

	"github.com/shopspring/decimal"

	"github.com/halisyilboga/numera-calc/internal/domain"
)

func TestToDecimal(t *testing.T) {
	tests := []struct {
		name      string
		input     string
		wantValue string
		wantError bool
	}{
		{
			name:      "integer value",
			input:     "42",
			wantValue: "42",
			wantError: false,
		},
		{
			name:      "decimal value",
			input:     "0.1",
			wantValue: "0.1",
			wantError: false,
		},
		{
			name:      "high precision decimal",
			input:     "3.141592653589793238",
			wantValue: "3.141592653589793238",
			wantError: false,
		},
		{
			name:      "negative value",
			input:     "-100.5",
			wantValue: "-100.5",
			wantError: false,
		},
		{
			name:      "invalid input",
			input:     "not-a-number",
			wantValue: "",
			wantError: true,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got, err := domain.ToDecimal(tt.input)
			if (err != nil) != tt.wantError {
				t.Errorf("ToDecimal() error = %v, wantError %v", err, tt.wantError)
				return
			}
			if !tt.wantError && got.String() != tt.wantValue {
				t.Errorf("ToDecimal() = %v, want %v", got.String(), tt.wantValue)
			}
		})
	}
}

func TestFromDecimal(t *testing.T) {
	tests := []struct {
		name  string
		input decimal.Decimal
		want  string
	}{
		{
			name:  "integer",
			input: decimal.NewFromInt(42),
			want:  "42",
		},
		{
			name:  "decimal with precision",
			input: decimal.RequireFromString("0.1"),
			want:  "0.1",
		},
		{
			name:  "high precision",
			input: decimal.RequireFromString("3.141592653589793238"),
			want:  "3.141592653589793238",
		},
		{
			name:  "negative",
			input: decimal.RequireFromString("-100.5"),
			want:  "-100.5",
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got := domain.FromDecimal(tt.input)
			if got != tt.want {
				t.Errorf("FromDecimal() = %v, want %v", got, tt.want)
			}
		})
	}
}

func TestCalculationRequest_Structure(t *testing.T) {
	// Test that CalculationRequest can be properly instantiated
	req := domain.CalculationRequest{
		OperandA: "10.5",
		OperandB: "2.5",
		Operator: domain.OperatorAdd,
	}

	if req.OperandA != "10.5" {
		t.Errorf("OperandA = %v, want 10.5", req.OperandA)
	}
	if req.OperandB != "2.5" {
		t.Errorf("OperandB = %v, want 2.5", req.OperandB)
	}
	if req.Operator != domain.OperatorAdd {
		t.Errorf("Operator = %v, want ADD", req.Operator)
	}
}

func TestCalculationResult_Structure(t *testing.T) {
	// Test that CalculationResult can be properly instantiated
	result := domain.CalculationResult{
		Result:   "13.0",
		OperandA: "10.5",
		OperandB: "2.5",
		Operator: domain.OperatorAdd,
	}

	if result.Result != "13.0" {
		t.Errorf("Result = %v, want 13.0", result.Result)
	}
	if result.OperandA != "10.5" {
		t.Errorf("OperandA = %v, want 10.5", result.OperandA)
	}
	if result.OperandB != "2.5" {
		t.Errorf("OperandB = %v, want 2.5", result.OperandB)
	}
	if result.Operator != domain.OperatorAdd {
		t.Errorf("Operator = %v, want ADD", result.Operator)
	}
}

func TestOperators(t *testing.T) {
	// Verify all operators are defined correctly
	operators := []domain.Operator{
		domain.OperatorAdd,
		domain.OperatorSubtract,
		domain.OperatorMultiply,
		domain.OperatorDivide,
	}

	expected := []string{"ADD", "SUBTRACT", "MULTIPLY", "DIVIDE"}

	for i, op := range operators {
		if string(op) != expected[i] {
			t.Errorf("Operator %d = %v, want %v", i, op, expected[i])
		}
	}
}

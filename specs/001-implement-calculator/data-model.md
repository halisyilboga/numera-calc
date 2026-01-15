# Data Model: Calculator

## Entities

### CalculationRequest
Represents a user request to perform an arithmetic operation.

| Field | Type | Required | Description | Constraints |
|-------|------|----------|-------------|-------------|
| `a` | string | Yes | The first operand | Must be a valid decimal number string. |
| `b` | string | Yes | The second operand | Must be a valid decimal number string. |
| `op` | string | Yes | The operator | Must be one of: `+`, `-`, `*`, `/`. |

**Why String?**
- To preserve exact decimal precision during JSON transmission. `number` types in JSON are often parsed as floats by default in many languages/libraries.

### CalculationResult
Represents the result of a successful calculation.

| Field | Type | Required | Description | Constraints |
|-------|------|----------|-------------|-------------|
| `result` | string | Yes | The precise result | Formatted decimal string. |

### ErrorResponse (RFC 7807)
Standardized error format.

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `type` | string | Yes | URI reference identifying the problem type. |
| `title` | string | Yes | Short summary of the problem type. |
| `status` | int | Yes | HTTP status code. |
| `detail` | string | Yes | Specific explanation of this occurrence. |
| `instance` | string | No | URI reference to the specific occurrence. |

## Value Objects

### Decimal
- **Implementation**: `shopspring/decimal.Decimal` (Go)
- **Behavior**: Arbitrary-precision fixed-point decimal.

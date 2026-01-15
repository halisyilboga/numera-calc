# API Documentation

## Base URL

```
http://localhost:8080
```

## Authentication

No authentication required (MVP).

## Endpoints

### POST /api/calculate

Performs a high-precision arithmetic calculation on two decimal operands.

#### Request

**Headers**:
- `Content-Type: application/json`

**Body**:
```json
{
  "operandA": "string",
  "operandB": "string",
  "operator": "ADD" | "SUBTRACT" | "MULTIPLY" | "DIVIDE"
}
```

**Field Descriptions**:
- `operandA` (string, required): First operand, represented as a string to preserve precision
- `operandB` (string, required): Second operand, represented as a string to preserve precision
- `operator` (string, required): Arithmetic operation to perform

**Example**:
```json
{
  "operandA": "0.1",
  "operandB": "0.2",
  "operator": "ADD"
}
```

#### Success Response

**Status Code**: `200 OK`

**Headers**:
- `Content-Type: application/json`
- `X-Request-ID: <uuid>` (correlation ID for logging)

**Body**:
```json
{
  "result": "string",
  "operandA": "string",
  "operandB": "string",
  "operator": "string"
}
```

**Field Descriptions**:
- `result` (string): Computed result as a string preserving precision
- `operandA` (string): Echo of input operandA for audit trail
- `operandB` (string): Echo of input operandB for audit trail
- `operator` (string): Echo of operation performed for audit trail

**Example**:
```json
{
  "result": "0.3",
  "operandA": "0.1",
  "operandB": "0.2",
  "operator": "ADD"
}
```

#### Error Responses

All error responses follow [RFC 7807](https://www.rfc-editor.org/rfc/rfc7807) Problem Details format.

**Headers**:
- `Content-Type: application/problem+json`

##### 400 Bad Request

Invalid JSON or unsupported operation.

```json
{
  "type": "about:blank",
  "title": "Bad Request",
  "status": 400,
  "detail": "Invalid JSON in request body",
  "instance": "/calculate"
}
```

##### 422 Unprocessable Entity

Invalid operation (e.g., division by zero, malformed operands).

**Division by Zero**:
```json
{
  "type": "about:blank",
  "title": "Division by Zero",
  "status": 422,
  "detail": "Cannot divide by zero",
  "instance": "/calculate"
}
```

**Invalid Operand**:
```json
{
  "type": "about:blank",
  "title": "Invalid Operand",
  "status": 422,
  "detail": "invalid operand: operandA 'not-a-number': ...",
  "instance": "/calculate"
}
```

##### 500 Internal Server Error

Unexpected server error.

```json
{
  "type": "about:blank",
  "title": "Internal Server Error",
  "status": 500,
  "detail": "An unexpected error occurred",
  "instance": "/calculate"
}
```

---

### GET /health

Health check endpoint for monitoring and container orchestration.

#### Request

No parameters required.

#### Success Response

**Status Code**: `200 OK`

**Headers**:
- `Content-Type: application/json`

**Body**:
```json
{
  "status": "healthy"
}
```

---

## Data Types

### Operator Enum

Valid values for the `operator` field:

- `"ADD"` - Addition
- `"SUBTRACT"` - Subtraction
- `"MULTIPLY"` - Multiplication
- `"DIVIDE"` - Division

### Precision Limits

- **Maximum Decimal Places**: 16
- **Division Behavior**: Results are rounded to 16 decimal places using banker's rounding
- **Example**: `1 / 3 = "0.3333333333333333"`

### String Representation

All numeric values are transmitted as **strings** to preserve arbitrary precision and prevent floating-point errors during JSON serialization/deserialization.

**Do**:
```json
{
  "operandA": "0.1",
  "operandB": "0.2"
}
```

**Don't**:
```json
{
  "operandA": 0.1,
  "operandB": 0.2
}
```

Using numeric values will cause precision loss during JSON parsing.

---

## Request Correlation

Every request receives a unique `X-Request-ID` header in the response, which is also logged in server logs for debugging and audit trails.

**Example Request**:
```bash
curl -X POST http://localhost:8080/calculate \
  -H "Content-Type: application/json" \
  -d '{"operandA":"10","operandB":"5","operator":"ADD"}'
```

**Example Response Headers**:
```
Content-Type: application/json
X-Request-ID: 69e5aef319873a91aaf70b3ddffea406
```

**Server Logs**:
```json
{
  "time": "2026-01-12T02:23:03.071020+03:00",
  "level": "INFO",
  "msg": "calculation request received",
  "request_id": "69e5aef319873a91aaf70b3ddffea406",
  "operandA": "10",
  "operandB": "5",
  "operator": "ADD"
}
```

---

## Examples

### Addition

```bash
curl -X POST http://localhost:8080/calculate \
  -H "Content-Type: application/json" \
  -d '{
    "operandA": "123.45",
    "operandB": "67.89",
    "operator": "ADD"
  }'
```

**Response**:
```json
{
  "result": "191.34",
  "operandA": "123.45",
  "operandB": "67.89",
  "operator": "ADD"
}
```

### Subtraction

```bash
curl -X POST http://localhost:8080/calculate \
  -H "Content-Type: application/json" \
  -d '{
    "operandA": "100.50",
    "operandB": "25.25",
    "operator": "SUBTRACT"
  }'
```

**Response**:
```json
{
  "result": "75.25",
  "operandA": "100.50",
  "operandB": "25.25",
  "operator": "SUBTRACT"
}
```

### Multiplication

```bash
curl -X POST http://localhost:8080/calculate \
  -H "Content-Type: application/json" \
  -d '{
    "operandA": "12.5",
    "operandB": "4",
    "operator": "MULTIPLY"
  }'
```

**Response**:
```json
{
  "result": "50",
  "operandA": "12.5",
  "operandB": "4",
  "operator": "MULTIPLY"
}
```

### Division

```bash
curl -X POST http://localhost:8080/calculate \
  -H "Content-Type: application/json" \
  -d '{
    "operandA": "100",
    "operandB": "3",
    "operator": "DIVIDE"
  }'
```

**Response**:
```json
{
  "result": "33.3333333333333333",
  "operandA": "100",
  "operandB": "3",
  "operator": "DIVIDE"
}
```

---

## Rate Limiting

No rate limiting implemented in MVP.

## Versioning

API version: `v1` (implicit, no version in URL for MVP)

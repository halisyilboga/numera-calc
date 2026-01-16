# Numera-Calc

A fintech-grade calculator with **arbitrary-precision decimal arithmetic**, built to eliminate floating-point errors (e.g., `0.1 + 0.2 = 0.3` exactly, not `0.30000000000000004`).

<img src="./calculator_screenshot.png" alt="Numera Calc UI" width="600" />

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Option 1: Run with Docker (Recommended)](#option-1-run-with-docker-recommended)
  - [Option 2: Run Locally (Development)](#option-2-run-locally-development)
- [Testing](#testing)
- [API Documentation](#api-documentation)
- [Architecture Decisions](#architecture-decisions)
- [Project Structure](#project-structure)
- [Configuration](#configuration)
- [Requirements Fulfilled](#requirements-fulfilled)
- [Contributing](#contributing)
- [License](#license)

---

## Features

| Feature | Description |
|---------|-------------|
| ✨ **Exact Decimal Precision** | No floating-point errors using `shopspring/decimal` |
| 🔢 **Scientific Functions** | Square Root (√) and Reciprocal (1/x) with backend precision |
| ➗ **Percent Operator** | Divide by 100 with full backend support |
| ⚡ **Exponentiation** | Power (^) operation for high-precision exponentiation |
| ➖ **Negation** | Toggle sign (+/-) for quick negative number entry |
| 💾 **Persistent History** | Calculation history saved to localStorage |
| 📝 **Expression Display** | Secondary display shows current operation (e.g., `100 + 50`) |
| ⌨️ **Full Keyboard Support** | All operations via keyboard including `Ctrl+C/V` for copy/paste ,Restore from history|
| 🔢 **Thousands Separators** | Numbers formatted with commas for readability |
| 🧪 **High Test Coverage** | 95% Backend / ~83% Frontend coverage including property-based tests |
| 🔒 **RFC 7807 Error Handling** | Standardized error responses |
| 📊 **Audit Trail** | Full request logging with correlation IDs |
| 🚀 **Sub-millisecond Performance** | Average 200µs request latency |
| 🐳 **Docker Ready** | Multi-stage build with distroless base |

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| **Backend** | Go 1.21+ with chi router and shopspring/decimal |
| **Frontend** | React 18 with TypeScript (Vite) |
| **Testing** | gopter (property-based), Vitest, MSW (API mocking) |
| **Logging** | log/slog with JSON formatting |
| **Container** | Docker with multi-stage distroless builds |

---

## Getting Started

### Prerequisites

| Requirement | Version | Required For |
|-------------|---------|--------------|
| **Go** | 1.21+ | Local development |
| **Node.js** | 18+ | Local development |
| **Docker** | 20.10+ | Docker deployment |
| **Make** | Any | Build automation |

### Option 1: Run with Docker (Recommended)

The simplest way to run the complete application. No Go or Node.js installation required.

```bash
# Clone the repository
git clone https://github.com/halisyilboga/numera-calc.git
cd numera-calc

# Build and run with Docker
make docker
```

**What this does:**
1. Builds the frontend (React/TypeScript) in a Node.js container
2. Builds the backend (Go) in a Go container
3. Creates a minimal distroless runtime image (~20MB)
4. Starts the server on port 8080

**Access the application:**
- **Web UI**: http://localhost:8080
- **API**: http://localhost:8080/api/calculate
- **Health Check**: http://localhost:8080/health

**Manual Docker Commands:**

```bash
# Build the Docker image
docker build -t numera-calc .

# Run the container
docker run -p 8080:8080 numera-calc

# Run in detached mode (background)
docker run -d -p 8080:8080 --name calculator numera-calc

# Stop the container
docker stop calculator

# Remove the container
docker rm calculator
```

---

### Option 2: Run Locally (Development)

For development with hot-reload and debugging capabilities.

#### Step 1: Install Dependencies

```bash
# Clone the repository
git clone https://github.com/halisyilboga/numera-calc.git
cd numera-calc

# Install all dependencies (Go + Node.js)
make setup
```

This installs:
- Go modules (`shopspring/decimal`, `go-chi/chi`, `gopter`)
- Node.js packages (React, Vite, TypeScript, testing libraries)

#### Step 2: Run the Application

**Option A: Run both backend and frontend together**

```bash
make run
```

This starts both services in parallel:
- **Backend**: http://localhost:8080
- **Frontend**: http://localhost:5173 (with hot-reload)

**Option B: Run services separately (recommended for development)**

Terminal 1 - Backend:
```bash
make run-backend
# or directly:
go run cmd/server/main.go
```

Terminal 2 - Frontend:
```bash
make run-frontend
# or directly:
cd frontend && npm run dev
```

#### Development URLs

| Service | URL | Description |
|---------|-----|-------------|
| Frontend Dev Server | http://localhost:5173 | React app with hot-reload |
| Backend API | http://localhost:8080 | Go API server |
| Health Check | http://localhost:8080/health | Liveness probe |

---

## Testing

### Run All Tests

```bash
# Run both backend and frontend tests
make test
```

The project maintains a high standard of code quality with **~95% backend coverage** and **~83% frontend coverage**.

### Backend Tests (Go)

```bash
# Run all Go tests
go test ./...

# Run with verbose output
go test -v ./...

# Run with coverage report
go test -cover ./...

# Run specific package tests
go test -v ./internal/service/...
go test -v ./internal/handler/...

# Run property-based tests only
go test -v ./internal/service/... -run Property
```

**Backend Test Types:**

| Test Type | Description | Location |
|-----------|-------------|----------|
| **Unit Tests** | Table-driven tests for all operations | `internal/service/*_test.go` |
| **Property Tests** | Mathematical law verification using gopter | `internal/service/*_test.go` |
| **Handler Tests** | HTTP endpoint testing | `internal/handler/*_test.go` |

**Property-Based Tests verify:**
- **Commutativity**: `a + b = b + a`, `a × b = b × a`
- **Associativity**: `(a + b) + c = a + (b + c)`
- **Identity**: `a + 0 = a`, `a × 1 = a`
- **Inversion**: `(a + b) - b = a`

### Frontend Tests (React/TypeScript)

```bash
# Run frontend tests
cd frontend && npm test

# Run tests once (CI mode)
cd frontend && npm test -- --watch=false

# Run with coverage
cd frontend && npm test -- --coverage

# Run specific test file
cd frontend && npm test -- src/features/calculator/hooks/useCalculator.test.ts
```

**Frontend Test Types:**

| Test Type | Description | Location |
|-----------|-------------|----------|
| **Unit Tests** | Reducer and hook testing | `frontend/src/**/*.test.ts` |
| **Component Tests** | React Testing Library | `frontend/src/**/*.test.tsx` |
| **Integration Tests** | Full user flow testing | `frontend/src/**/*.test.tsx` |

### End-to-End (E2E) Tests (Playwright)

Run full browser-based tests to verify critical user flows:

```bash
# Run E2E tests (headless)
cd frontend && npx playwright test

# Run E2E tests with UI
cd frontend && npx playwright test --ui

# Show last test report
cd frontend && npx playwright show-report
```

These tests verify the entire application stack (Frontend + Backend) working together, covering:
- **Basic Arithmetic**: Precision and chained operations
- **Scientific Functions**: Square root, power, reciprocal
- **Keyboard Input**: Full keyboard navigation support
- **State Persistence**: History saving and clearing
- **Error Handling**: Visual feedback for invalid operations

### Code Quality

```bash
# Run linting for both backend and frontend
# (Automatically installs golangci-lint if missing)
make lint

# Backend linting
golangci-lint run ./...

# Frontend linting
cd frontend && npm run lint
```

### MSW (Mock Service Worker) Testing

The frontend uses **MSW** to mock API responses in tests, allowing component tests without a real backend.

**How it works:**
1. `vitest.setup.ts` imports the jest-dom extensions
2. Test files create MSW handlers for each API scenario
3. The handlers intercept `fetch` calls and return mocked responses

**Example from `Calculator.test.tsx`:**

### Keyboard Shortcuts

The calculator supports full keyboard interaction:

| Key | Action |
|-----|--------|
| `0-9` | Input digit |
| `.` | Input decimal point |
| `+` | Addition |
| `-` | Subtraction |
| `*` | Multiplication |
| `/` | Division |
| `%` | Percent (divide by 100) |
| `Enter` or `=` | Calculate result |
| `Escape` or `C` | Clear all |
| `^` | Power (exponentiation) |
| `Backspace` | Delete last digit |
| `Ctrl+C` / `Cmd+C` | Copy current value |
| `Ctrl+V` / `Cmd+V` | Paste number |

---

## API Documentation

Full API documentation is available in [docs/API.md](docs/API.md).

### Quick Reference

#### POST /api/calculate

Perform high-precision arithmetic calculation.

**Request:**
```bash
curl -X POST http://localhost:8080/api/calculate \
  -H "Content-Type: application/json" \
  -d '{
    "operandA": "0.1",
    "operandB": "0.2",
    "operator": "ADD"
  }'
```

**Response (200 OK):**
```json
{
  "result": "0.3",
  "operandA": "0.1",
  "operandB": "0.2",
  "operator": "ADD"
}
```

**Operators:** `ADD`, `SUBTRACT`, `MULTIPLY`, `DIVIDE`, `PERCENT`, `SQRT`, `INVERT`, `POWER`

### API Examples

#### ✅ Exact Decimal Precision
```bash
curl -X POST http://localhost:8080/api/calculate \
  -H "Content-Type: application/json" \
  -d '{"operandA":"0.1","operandB":"0.2","operator":"ADD"}'

# Result: {"result":"0.3",...}
# ✅ Exactly 0.3, not 0.30000000000000004!
```

#### ✅ Division with Precision Limit
```bash
curl -X POST http://localhost:8080/api/calculate \
  -H "Content-Type: application/json" \
  -d '{"operandA":"1","operandB":"3","operator":"DIVIDE"}'

# Result: {"result":"0.3333333333333333",...}
# ✅ Exactly 16 decimal places
```

#### ❌ Error Handling (Division by Zero)
```bash
curl -X POST http://localhost:8080/api/calculate \
  -H "Content-Type: application/json" \
  -d '{"operandA":"10","operandB":"0","operator":"DIVIDE"}'

# Result: {"status":422,"title":"Division by Zero",...}
# ✅ RFC 7807 error format
```

#### Health Check
```bash
curl http://localhost:8080/health

# Result: {"status":"healthy"}
```

---

## Architecture Decisions

### Why String Operands?

Operands are transmitted as **strings** rather than numbers to prevent JSON deserialization from introducing floating-point errors.

```json
// ✅ Correct - String preserves precision
{"operandA": "0.1", "operandB": "0.2"}

// ❌ Wrong - JSON parsing introduces errors
{"operandA": 0.1, "operandB": 0.2}
```

The string `"0.1"` is parsed directly into a high-precision decimal within the service layer using `shopspring/decimal`.

### Why shopspring/decimal?

Standard IEEE 754 floating-point (used by most languages) cannot represent `0.1` exactly:

```
// JavaScript/Python/Go float64
0.1 + 0.2 = 0.30000000000000004  ❌

// shopspring/decimal
0.1 + 0.2 = 0.3  ✅
```

For financial calculations, this precision is critical. A seemingly small error can compound over thousands of transactions.

### Why 16 Decimal Places for Division?

Division operations are limited to 16 decimal places to prevent:
- **Infinite repeating decimals** (e.g., 1/3 = 0.333...)
- **Resource exhaustion** from unbounded precision
- **Non-deterministic behavior** in comparisons

This provides sufficient precision for financial calculations while ensuring bounded resource usage.

### Why Property-Based Testing?

Property-based tests with `gopter` verify **mathematical laws** rather than specific examples:
- **Commutativity**: `a + b = b + a`
- **Associativity**: `(a + b) + c = a + (b + c)`
- **Identity**: `a + 0 = a`, `a * 1 = a`
- **Inversion**: `(a + b) - b = a`

Each test runs 100 iterations with randomly generated inputs, providing much stronger guarantees than example-based tests.

### Why Echo API Response (Audit Trail)?

The API response echoes back the input parameters (`operandA`, `operandB`, `operator`) alongside the `result`:

```json
{
  "result": "3364",
  "operandA": "58",
  "operandB": "2",
  "operator": "POWER"
}
```

**Rationale:**
1.  **Stateless Verification**: The response serves as a complete, self-contained record of the transaction. Logs can store just the response and still have full context.
2.  **Concurrency Safety**: In high-traffic systems, echoing parameters ensures the client can definitively match a response to its request, supplementing the `request_id`.
3.  **Audit Compliance**: Fintech standards often require proof of *what was requested* to be stored alongside *what was calculated* to debug discrepancies.

### Why Clean Architecture?

The codebase follows Clean Architecture principles:
- **Domain layer** (`internal/domain/`) - Pure business entities, zero dependencies
- **Service layer** (`internal/service/`) - Business logic implementation
- **Handler layer** (`internal/handler/`) - HTTP adapters, framework-specific code

Benefits:
- Easy to test (mock dependencies)
- Easy to change frameworks (chi → stdlib, React → Vue)
- Easy to understand (clear boundaries)

---

## Project Structure

```
numera-calc/
├── cmd/
│   └── server/              # Application entry point
│       └── main.go          # Minimal wiring, no business logic
├── internal/
│   ├── domain/              # Domain entities and interfaces
│   │   └── calculator.go    # Core types (CalculateRequest, CalculateResponse)
│   ├── service/             # Business logic with decimal arithmetic
│   │   ├── calculator.go    # CalculatorService implementation
│   │   └── calculator_test.go
│   └── handler/             # HTTP handlers (chi router)
│       ├── calculator.go    # POST /api/calculate
│       └── calculator_test.go
├── pkg/
│   ├── api/                 # RFC 7807 error helpers
│   ├── logger/              # Structured logging with slog
│   └── middleware/          # Request ID middleware
├── frontend/                # React frontend
│   ├── src/
│   │   ├── features/
│   │   │   └── calculator/  # Calculator feature module
│   │   │       ├── api/     # Backend API client
│   │   │       ├── components/  # UI components
│   │   │       ├── hooks/   # useCalculator reducer
│   │   │       └── types/   # TypeScript interfaces
│   │   └── App.tsx
│   ├── package.json
│   └── vite.config.ts
├── docs/
│   ├── API.md               # Full API documentation
│   └── spec.md              # Product requirements document
├── specs/                   # Feature specifications
├── Dockerfile               # Multi-stage build
├── Makefile                 # Build automation
├── go.mod                   # Go dependencies
└── README.md                # This file
```

---

## Configuration

### Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `8080` | Server port |

### Build for Production

```bash
# Build frontend (creates frontend/dist/)
make build-frontend

# Build backend (creates ./server binary)
make build-backend

# Or build Docker image
docker build -t numera-calc .
```

---

## Performance

| Metric | Value |
|--------|-------|
| **Request Latency** | ~200µs average |
| **Throughput** | Thousands of calculations/second |
| **Memory** | Minimal allocation per request |
| **Startup Time** | <1 second |
| **Docker Image Size** | ~20MB (distroless) |

---

## Requirements Fulfilled

This implementation satisfies all assignment requirements:

| ID | Requirement | Status |
|----|-------------|--------|
| FR-001 | Arbitrary-precision decimal logic (no binary floating-point) | ✅ |
| FR-002 | Support for +, -, *, / | ✅ |
| FR-003 | Handle varying decimal places | ✅ |
| FR-004 | Maximum precision limit (16 decimals) | ✅ |
| FR-005 | Request logging with correlation IDs | ✅ |
| FR-006 | RFC 7807 error responses | ✅ |
| FR-008 | Property-based testing | ✅ |
| SC-002 | Exact decimal results (0.1 + 0.2 = 0.3) | ✅ |
| SC-004 | 1/3 handled without crash | ✅ |

---

## Contributing

See [specs/001-implement-calculator/](specs/001-implement-calculator/) for detailed feature specifications and implementation plans.

---

## License

See LICENSE file for details.

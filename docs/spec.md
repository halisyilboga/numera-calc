# Product Requirements Document (PRD): Numera-Calc (Sezzle Assessment)

## 1. Executive Summary
Build a **production-grade, fintech-ready** full-stack calculator application demonstrating Principal Engineer competencies. The system consists of a Go (Golang) backend REST API and a React (TypeScript) frontend.

**Project Name:** `numera-calc`
**Go Module:** `github.com/halisyilboga/numera-calc`

**Core Philosophy:** Precision, Type Safety, Clean Architecture, and Developer Experience.

---

## 2. Tech Stack & Constraints

### 2.1 Backend
- **Language:** Go 1.21+
- **Module Path:** `github.com/halisyilboga/numera-calc`
- **Router:** Chi (idiomatic, net/http compatible)
- **Math Library:** `github.com/shopspring/decimal` (MANDATORY - no float64 for financial math)
- **Logging:** `log/slog` (structured JSON logging with Request ID correlation)
- **Architecture:** Clean Architecture (cmd → internal/handler → internal/service → internal/domain)

### 2.2 Frontend
- **Framework:** React 18+ with Vite
- **Language:** TypeScript (strict mode)
- **State Management:** `useReducer` (FSM pattern - NOT useState boolean flags)
- **Styling:** Tailwind CSS with dark mode support
- **Architecture:** Feature-based folder structure

### 2.3 Infrastructure
- **Containerization:** Docker (Multi-stage distroless builds)
- **Build Orchestration:** Makefile (make setup, make test, make run, make docker)
- **CI/CD:** GitHub Actions (.github/workflows/ci.yml)

---

## 3. Functional Requirements

### 3.1 Backend (Go)

#### API Endpoint
- **Route:** `POST /api/v1/calculate`
- **Request Payload:**
  ```json
  { "op": "string", "a": "string", "b": "string" }
  ```
- **Success Response (200):**
  ```json
  { "result": "string" }
  ```
- **Error Response (RFC 7807 compliant):**
  ```json
  {
    "type": "string",
    "title": "string",
    "status": 400,
    "detail": "string",
    "instance": "string"
  }
  ```

#### Supported Operations
| Operation | Operator | Notes |
|-----------|----------|-------|
| Addition | `+` | Commutative, Associative |
| Subtraction | `-` | |
| Multiplication | `*` | Commutative, Associative |
| Division | `/` | Precision limit: 16 decimal places |

#### Validation & Error Handling
- Division by zero → HTTP 400 with RFC 7807 response
- Invalid/non-numeric inputs → HTTP 400 with descriptive error
- Extremely large numbers → Handled gracefully by decimal library
- NaN/Infinity → Return appropriate error (not applicable with decimal)

#### Directory Structure
```
backend/
├── cmd/
│   └── server/main.go          # Minimal wiring, no business logic
├── internal/
│   ├── domain/                  # Interfaces & entities (zero deps)
│   │   └── calculator.go
│   ├── service/                 # Business logic implementation
│   │   ├── calculator.go
│   │   └── calculator_test.go
│   └── handler/                 # HTTP adapters
│       └── calculator.go
├── pkg/                         # Shared utilities
│   └── response/                # RFC 7807 helpers
└── api/                         # OpenAPI spec
```

### 3.2 Frontend (React)

#### UI Layout
- **Main Display:** Current operand/result with large, readable font
- **Keypad:** Grid layout with 0-9, operators, clear, equals
- **History Sidebar:** Scrollable calculation tape (right side on desktop)
- **Dark Mode Toggle:** Fintech-modern aesthetic

#### Input Methods
- On-screen button clicks
- Physical keyboard support:
  - `0-9`: Digit input
  - `+`, `-`, `*`, `/`: Operators
  - `Enter` or `=`: Calculate
  - `Backspace`: Delete last character
  - `Escape` or `C`: Clear all

#### Features
| Feature | Description |
|---------|-------------|
| Real-time Preview | Show result preview as user types (before hitting equals) |
| Calculation History | Clickable tape to reload previous calculations |
| Download CSV | Export history with timestamp, expression, result |
| Toast Notifications | Graceful error display for division by zero, etc. |
| Loading States | Visual feedback during API calls |
| Responsive Design | History as drawer/bottom section on mobile (<768px) |

#### State Machine States (FSM)
```
INIT → INPUT_A → OPERATOR → INPUT_B → RESULT
                    ↑                    ↓
                    └────────────────────┘
```

#### Directory Structure
```
frontend/src/
├── features/
│   └── calculator/
│       ├── api/                 # Backend API client
│       ├── components/          # Keypad, Display, HistoryTape
│       ├── hooks/               # useCalculator (reducer-based)
│       ├── types/               # State, Action interfaces
│       └── utils/               # Formatting helpers
├── components/                  # Shared UI (Button, Layout)
├── lib/                         # Config (API client setup)
└── app/                         # Providers, routes
```

---

## 4. Non-Functional Requirements

### 4.1 Testing

#### Backend
- **Unit Tests:** Table-Driven Tests covering 20+ cases
- **Property-Based Tests:** Using `gopter` library
  - Commutativity: `Add(a, b) == Add(b, a)`
  - Associativity: `Add(a, Add(b, c)) == Add(Add(a, b), c)`
  - Identity: `Add(a, 0) == a`
  - Inversion: `Sub(Add(a, b), b) == a`
- **Coverage Target:** 80%+

#### Frontend
- **Unit Tests:** Reducer function (pure function testing)
- **Integration Tests:** React Testing Library (user-centric)
- **Mock API:** MSW (Mock Service Worker) for network mocking

### 4.2 Code Quality
- **Go:** `golangci-lint`, `go vet`, `gofmt`
- **React:** ESLint (strict), Prettier
- **Type Safety:** No `any` types in TypeScript

### 4.3 Observability
- Structured JSON logging with `slog`
- Request ID correlation across all log entries
- Request/response logging middleware

### 4.4 Security
- Input sanitization on backend
- CORS configuration for frontend origin
- No eval() or dynamic code execution

---

## 5. Documentation Requirements

### README.md Must Include
1. **Quick Start:** Single command setup (`make run` or `docker-compose up`)
2. **API Examples:** curl commands for all operations
3. **Architecture Decision Record:** "Why Decimal?" rationale
4. **Testing Guide:** How to run all tests
5. **Project Structure:** Explanation of Clean Architecture choices

---

## 6. Acceptance Criteria

- [ ] All arithmetic operations return exact decimal results
- [ ] Division by zero returns RFC 7807 error response
- [ ] Frontend state managed by useReducer FSM
- [ ] Calculation history persists in localStorage
- [ ] CSV export includes all required fields
- [ ] Dark mode toggle functional
- [ ] All tests pass (backend + frontend)
- [ ] Docker image builds successfully
- [ ] CI pipeline runs linting and tests
- [ ] README enables "clone and run" experience
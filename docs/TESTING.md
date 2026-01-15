# Testing Guide 🧪

This document provides comprehensive instructions for running and understanding tests in the Numera-Calc project.

## Quick Start

```bash
# Run ALL tests (backend + frontend)
make test
```

---

## Backend Tests (Go)

### Run Commands

```bash
# Run all Go tests
go test ./...

# Verbose mode
go test -v ./...

# With coverage
go test -cover ./...

# Run specific package
go test -v ./internal/service/...
```

### Test Types

| Type | Description | File |
|------|-------------|------|
| **Unit Tests** | Table-driven tests for arithmetic | `internal/service/calculator_test.go` |
| **Property Tests** | Mathematical law verification (gopter) | `internal/service/calculator_test.go` |
| **Domain Tests** | Entity validation | `internal/domain/calculator_test.go` |
| **Handler Tests** | HTTP endpoint tests | `internal/handler/calculator_test.go` |

### Property-Based Tests

Mathematical laws verified:
- **Commutativity**: `a + b = b + a`, `a × b = b × a`
- **Associativity**: `(a + b) + c = a + (b + c)`
- **Identity**: `a + 0 = a`, `a × 1 = a`
- **Inversion**: `(a + b) - b = a`

---

## Frontend Tests (React/TypeScript)

### Run Commands

```bash
cd frontend

# Run tests in watch mode
npm test

# Run once (CI mode)
npm test -- --watch=false

# With coverage
npm test -- --coverage

# Open Vitest UI
npm test -- --ui
```

### Test Types

| Type | Description | File |
|------|-------------|------|
| **Reducer Tests** | FSM state transitions | `stores/reducer.test.ts` |
| **Component Tests** | UI rendering & interaction | `components/Calculator.test.tsx` |

### MSW (Mock Service Worker)

Frontend tests mock the backend API using MSW:

```typescript
// Example from Calculator.test.tsx
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';

const server = setupServer(
  http.post('http://localhost:8080/api/calculate', async ({ request }) => {
    const body = await request.json();
    return HttpResponse.json({
      result: '0.3',
      operandA: body.operandA,
      operandB: body.operandB,
      operator: body.operator,
    });
  })
);
```

---

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `0-9` | Input digit |
| `.` | Decimal point |
| `+` | Add |
| `-` | Subtract |
| `*` | Multiply |
| `/` | Divide |
| `Enter` / `=` | Calculate |
| `Escape` / `C` | Clear |
| `Backspace` | Delete last digit |

---

## Linting

```bash
# Run both Go and frontend linting
make lint
```

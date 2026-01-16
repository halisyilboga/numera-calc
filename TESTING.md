# Testing Guide 🧪

This document provides comprehensive instructions for running and understanding tests in the Numera-Calc project.

## Quick Start

```bash
# Run ALL tests (backend + frontend)
make test
```

---

## Backend Tests (Go)

**Current Coverage: ~95%** (Core Business Logic) ✅

### Run Commands

```bash
# Run all Go tests
go test ./...

# With coverage report
go test -coverprofile=coverage.out ./...
go tool cover -func=coverage.out
```

### Test Suite Structure

| Package | Coverage | Description |
|---------|----------|-------------|
| `internal/domain` | 100% | Entity validation and conversion |
| `internal/handler` | 96%+ | HTTP endpoints and error mapping |
| `internal/service` | 94%+ | Core arithmetic logic and edge cases |
| `pkg/api` | 100% | RFC 7807 error response writer |
| `pkg/logger` | 100% | Structured logging and context |
| `pkg/middleware` | 90%+ | Request ID generation and propagation |

### Property-Based Tests
Located in `internal/service/calculator_test.go`, these tests verify mathematical laws using `gopter`:
- **Commutativity**: `a + b = b + a`
- **Associativity**: `(a + b) + c = a + (b + c)`
- **Identity**: `a + 0 = a`
- **Inversion**: `(a + b) - b = a`

---

## Frontend Tests (React/TypeScript)

**Current Coverage: ~83%** (117 Unit/Integration Tests)

### Run Commands

```bash
cd frontend

# Run tests in watch mode
npm test

# Run once (CI mode)
npm test -- --watch=false

# With coverage report
npm test -- --coverage
```

### Test Suite Structure

| Component/Module | Coverage | Description |
|------------------|----------|-------------|
| `reducer.ts` | 73% | Core FSM logic for calculator state |
| `api/client.ts` | 100% | Axios client with error handling |
| `utils/export.ts` | 100% | CSV export functionality |
| `Display.tsx` | 100% | Output formatting and error display |
| `HistoryTape.tsx` | 100% | History list rendering and interaction |
| `Keypad.tsx` | Tested | Button layout and interactions |
| `useCalculator.ts` | ~63% | Hook logic (async error paths excluded) |

### Key Test Files

- **State Logic**: `src/features/calculator/stores/reducer.test.ts`
  - Verifies all state transitions (INIT -> INPUT_A -> OPERATOR -> INPUT_B -> RESULT)
  - Tests complex sequences and edge cases (chaining, backspace, percent)

- **Components**: `src/features/calculator/components/*.test.tsx`
  - `Keypad.test.tsx`: Verifies all 20+ buttons fire correct events
  - `Display.test.tsx`: Verifies thousands separators and error states
  - `HistoryTape.test.tsx`: Verifies keyboard navigation and actions

- **Integration**: `src/features/calculator/components/Calculator.test.tsx`
  - Tests full user flows using MSW to mock the backend
  - Verifies "Happy Path" arithmetic
  - Verifies error handling and loading states

### Note on Coverage
Some lines in `useCalculator.ts` (async error handlers) and `Keypad.tsx` (CSS class assignments) are reported as uncovered by V8 but are verified through integration tests or safe to ignore.

---

## E2E Tests (Playwright)

**Current Status:** ✅ 16 Passed

End-to-End tests run in a real browser instance (Chromium/Webkit/Firefox) to verify the application behaves correctly from a user's perspective.

### Run Commands

```bash
cd frontend

# Run all E2E tests (headless)
npx playwright test

# Run with interactive UI mode (Time travel, debugging)
npx playwright test --ui

# Show HTML report of last run
npx playwright show-report
```

### Test Scenarios (`e2e/calculator.spec.ts`)

| Scenario | Description |
|----------|-------------|
| **Basic Arithmetic** | Verifies precision (`0.1+0.2=0.3`), chaining, and division by zero handling |
| **Scientific Functions** | Verifies Square Root, Reciprocal, Percent, and **Power (^)** |
| **Keyboard Input** | Verifies full keyboard support including `Enter`, `Escape`, `Backspace` |
| **History** | Verifies calculation history persistence and clearing |
| **Display** | Verifies expression preview and thousands separators |

---

## Linting

```bash
# Run both Go and frontend linting
make lint
```

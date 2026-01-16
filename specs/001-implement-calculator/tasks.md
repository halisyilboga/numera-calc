# Tasks: Implement Fintech-Grade Calculator

**Feature**: Implement Fintech-Grade Calculator
**Branch**: `001-implement-calculator`
**Spec**: [spec.md](spec.md)
**Plan**: [plan.md](plan.md)

## Phase 1: Setup
**Goal**: Initialize the hybrid monorepo structure (Go backend + React frontend) and establish build tooling.

- [x] T001 Initialize Go module and install dependencies (chi, shopspring/decimal, gopter) in `go.mod`
- [x] T002 Initialize React application with TypeScript in `frontend/` using Create React App or Vite
- [x] T003 Install frontend dependencies (axios, testing-library, msw) in `frontend/package.json`
- [x] T004 Create `Makefile` at root to orchestrate build, test, and run commands for both stacks
- [x] T005 Create multi-stage `Dockerfile` for production build (Node build -> Go build -> Distroless)
- [x] T006 Configure `tsconfig.json` in `frontend/` for strict type checking
- [x] T007 Configure `golangci.yml` for Go linting standards

## Phase 2: Foundational
**Goal**: Establish core shared infrastructure and architectural boundaries before business logic.

- [x] T008 [P] Create structured logger package using `log/slog` in `pkg/logger/logger.go`
- [x] T009 [P] Implement Request ID middleware to inject correlation IDs into context in `pkg/middleware/request_id.go`
- [x] T010 [P] Create generic RFC 7807 Error response helper in `pkg/api/errors.go`
- [x] T011 [P] Create React API client instance (Axios/Fetch wrapper) in `frontend/src/lib/api-client.ts`
- [x] T012 [P] Create basic React layout (Header, Main Container) in `frontend/src/components/layout/`

## Phase 3: User Story 1 - High-Precision Arithmetic (Priority: P1)
**Goal**: Enable basic arithmetic operations (+, -, *, /) with exact decimal precision using `shopspring/decimal`.
**Independent Test**: Perform `0.1 + 0.2` via API and UI, expecting exact `0.3` result.

### Backend (Domain & Service)
- [x] T013 [US1] Define `CalculationRequest` and `CalculationResult` structs in `internal/domain/calculator.go`
- [x] T014 [US1] Define `Calculator` interface in `internal/domain/interfaces.go`
- [x] T015 [US1] [FR-008] Create Property-Based Tests (gopter) for commutativity/associativity/identity in `internal/service/calculator_test.go`
- [x] T016 [US1] Implement `CalculatorService` logic using `shopspring/decimal` in `internal/service/calculator.go`
- [x] T016b [US1] Add unit test verifying 1/3 results in strictly 16 decimal places in `internal/service/calculator_test.go`

### Backend (API)
- [x] T017 [US1] Create HTTP handler for `/calculate` endpoint in `internal/handler/calculator.go`
- [x] T018 [US1] Register routes and wire dependencies in `cmd/server/main.go`
- [x] T019 [US1] [P] Verify API with `curl` or test script ensuring JSON string precision

### Frontend (UI & Integration)
- [x] T020 [US1] Define TypeScript interfaces for `CalculationRequest` and `Result` in `frontend/src/features/calculator/types/index.ts`
- [x] T021 [US1] Create `useCalculator` hook skeleton in `frontend/src/features/calculator/hooks/useCalculator.ts`
- [x] T022 [US1] Implement basic `Calculator` component (Keypad + Display) in `frontend/src/features/calculator/components/`
- [x] T022b [US1] Implement CSS text-overflow or font-scaling logic for large numbers in `frontend/src/features/calculator/components/Display.tsx`
- [x] T023 [US1] Integrate `useCalculator` with backend API in `frontend/src/features/calculator/api/calculate.ts`
- [x] T024 [US1] Create integration test using MSW to mock `/calculate` success response in `frontend/src/features/calculator/routes/Calculator.test.tsx`

## Phase 4: User Story 2 & 4 - Chained Operations & History (Priority: P2)
**Goal**: Implement FSM for chained logic and History for audit trail.
**Independent Test**: Sequence `2 + 3 * 4 =` produces `20`. History log shows all steps.

### Frontend (State Machine)
- [x] T025 [US2] Define FSM states (INIT, INPUT_A, OPERATOR, INPUT_B, RESULT) in `frontend/src/features/calculator/types/state.ts`
- [x] T026 [US2] Create pure reducer function for state transitions in `frontend/src/features/calculator/stores/reducer.ts`
- [x] T027 [US2] Write unit tests for reducer transitions (e.g., INPUT_A -> OPERATOR) in `frontend/src/features/calculator/stores/reducer.test.ts`
- [x] T028 [US2] Update `useCalculator` hook to use the reducer for logic
- [x] T029 [US2] [FR-009] Implementing keyboard event listeners mapped to FSM actions in `frontend/src/features/calculator/Calculator.tsx`

### Frontend (History Feature [US4])
- [x] T029a [US4] [FR-010] Create `HistoryTape` component to list calculation logs
- [x] T029b [US4] [FR-010] Implement `localStorage` persistence for history in `useCalculator` hook
- [x] T029c [US4] [FR-010] Implement CSV export utility in `frontend/src/features/calculator/utils/export.ts`
- [x] T029d [US4] Update main layout to include responsive History sidebar/drawer

## Phase 5: User Story 3 - Error Handling (Priority: P2)
**Goal**: Handle invalid operations (division by zero) gracefully with RFC 7807 responses.
**Independent Test**: Attempt division by zero triggers specific error UI without crash.

### Backend
- [x] T030 [US3] Add validation logic for Division by Zero in `internal/service/calculator.go`
- [x] T031 [US3] Return `422 Unprocessable Entity` (RFC 7807) for invalid math operations in `internal/handler/calculator.go`
- [x] T032 [US3] Add test case for division by zero in `internal/service/calculator_test.go`

### Frontend
- [x] T033 [US3] Add ERROR state to FSM in `frontend/src/features/calculator/types/state.ts`
- [x] T034 [US3] Update API client to parse RFC 7807 error details
- [x] T035 [US3] Display user-friendly error message on Calculator Display in `frontend/src/features/calculator/components/Display.tsx`
- [x] T036 [US3] Create integration test for error scenario using MSW 422 mock in `frontend/src/features/calculator/routes/Calculator.test.tsx`

## Phase 6: Polish & Cross-Cutting
**Goal**: Finalize production readiness, ensuring container size and code quality.

- [x] T037 [P] Optimize `Dockerfile` to ensure image size < 50MB (prune build deps)
- [x] T038 Add simple README instructions for running via Docker in root `README.md`
- [x] T039 Run full test suite (`make test`) and verify 100% pass rate
- [x] T040 Verify Request ID logging in stdout during operation
- [x] T040b [FR-015] Implement static file serving in `cmd/server/main.go` for production/Docker mode

## Phase 7: UI/UX Improvements (Post-MVP)
**Goal**: Address usability issues discovered during testing to achieve production-quality UX.
**Independent Test**: All new features pass manual browser testing and existing tests remain green.

### Critical Fixes
- [x] T041 [FR-013] [BUG] Fix chain evaluation: pressing operator should trigger pending calculation in `frontend/src/features/calculator/stores/reducer.ts`
- [x] T042 [FR-014] Reset active operator highlighting when `=` is pressed in `frontend/src/features/calculator/hooks/useCalculator.ts`

### New Features
- [x] T043 [FR-011] Add operator indicator in display area showing current operator in `frontend/src/features/calculator/components/Display.tsx`
- [x] T044 [FR-012] Add Delete/Backspace button (⌫) to keypad in `frontend/src/features/calculator/components/Keypad.tsx`
- [x] T045 Standardize keypad layout to match industry-standard numpad order in `frontend/src/features/calculator/components/Keypad.tsx`

### UI Polish
- [x] T046 Improve mobile responsiveness: calculator card should fill width on narrow screens in `frontend/src/features/calculator/components/Calculator.css`
- [x] T047 Add keyboard visual feedback: flash button when corresponding key is pressed
- [x] T048 Fix leading zero handling: prevent multiple leading zeros (e.g., `0005` → `5`) in reducer

### Documentation
- [x] T049 Document architectural decisions (ADR-001, ADR-002) in `specs/001-implement-calculator/spec.md`
- [x] T050 Update README with all keyboard shortcuts and testing instructions

## Phase 8: Enhanced Features
**Goal**: Implement high-priority enhancements for improved usability.
**Independent Test**: All features pass manual browser testing and existing tests remain green.

### Display Enhancements
- [x] T051 [FR-016] Add thousands separators to result display (e.g., `1,234,567`) in `frontend/src/features/calculator/components/Display.tsx`
- [x] T052 [FR-017] Add secondary display showing full expression above result in `frontend/src/features/calculator/components/Display.tsx`

### Clipboard Support
- [x] T053 [FR-018] Add Copy/Paste keyboard shortcuts (Ctrl+C, Ctrl+V) in `frontend/src/features/calculator/components/Calculator.tsx`

### New Operators
- [x] T054 [FR-019] Add Percent (%) button that divides by 100 in `frontend/src/features/calculator/components/Keypad.tsx` with backend support.
- [x] T055 [FR-020] Add Negation (+/-) button that toggles sign in `frontend/src/features/calculator/components/Keypad.tsx`

## Phase 9: Stability & Future Options
**Goal**: Fix known bugs and implement prioritized enhancements.

### Bug Fixes
- [x] T056 [BUG] Fix Thousands Separators disappearing when typing decimal point.
- [x] T057 [BUG] Fix Secondary Display not showing full expression (e.g., `9 x` instead of `9 x 5`) in chained operations.
- [x] T058 [BUG] Fix Backspace button functionality when result is displayed.
- [x] T059 Refactor 'Percent' operator to use backend implementation (move logic from client).

### Future Options
- [x] T060 [OPT-1] Implement Scientific Functions (1/x, Sqrt) - Requires Backend & Keypad expansion.
- [x] T060b [OPT-1] Implement Exponentiation (^) - Added in Phase 8b.
- [x] T061 [OPT-2] Implement Interactive History (Click log item to load into calculator).

## Phase 10: E2E Testing
**Goal**: Verify full user flows in a real browser using Playwright.
**Independent Test**: Run `npx playwright test` and verify green status.


- [x] T062 Install and configure Playwright for E2E testing in `frontend/`
- [x] T063 Write E2E test: Basic Arithmetic Operations (UI -> API -> UI)
- [x] T064 Write E2E test: Keyboard Navigation & Shortcuts
- [x] T065 Write E2E test: History Persistence & Reload
- [x] T066 Write E2E test: Error Handling & Visual Feedback
- [x] T066b Write E2E test: Scientific Functions & Exponentiation




## Dependencies

- **US1** blocks **US2** (Basic math required before chaining logic)
- **US1** blocks **US3** (Basic math required before error handling logic)
- **Phase 1 & 2** block all User Stories
- **Phase 6** blocks **Phase 7** (MVP must be complete before polish)

## Implementation Strategy

1.  **MVP (Phase 3)**: A working calculator that does `1 + 1 = 2` via backend. UI might be simple inputs first.
2.  **Iterate (Phase 4)**: Replace simple inputs with proper Keypad/Display and FSM logic.
3.  **Refine (Phase 5)**: Add robust error handling and edge cases.
4.  **Ship (Phase 6)**: Optimize for deployment.
5.  **Polish (Phase 7)**: Address usability issues and add quality-of-life features.
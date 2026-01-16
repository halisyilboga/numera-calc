# Feature Specification: Implement Fintech-Grade Calculator

**Feature Branch**: `001-implement-calculator`  
**Created**: Sunday, January 11, 2026  
**Status**: Draft  
**Input**: User provided "Sezzle_Assessment_ Agentic_Coding_Plan.md"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - High-Precision Arithmetic (Priority: P1)

As a user, I want to perform addition, subtraction, multiplication, and division on currency-like values so that I get exact decimal results without rounding errors common in standard calculators.

**Why this priority**: Core functionality of the application. The primary differentiator is the guarantee of financial precision (avoiding 0.1 + 0.2 = 0.30000000000000004).

**Independent Test**: Can be tested by performing known problematic floating-point operations (e.g., 0.1 + 0.2) and verifying the display shows exactly 0.3.

### UI/UX Verification (NFRs)
- **Compactness**: Verify calculator fits comfortably on a 1080p screen without taking up excessive vertical space (target height < 600px).
- **Overflow**: Enter "12345678901234567890" and verify:
    1. Text scales down (if applicable).
    2. Text scrolls horizontally.
    3. No scrollbars are visible.

**Acceptance Scenarios**:

1. **Given** the calculator is clear, **When** I enter "0.1", press "+", enter "0.2", and press "=", **Then** the result "0.3" is displayed.
2. **Given** the calculator is clear, **When** I enter "100", press "/", enter "3", and press "=", **Then** the result is displayed with a fixed precision (e.g., 33.3333...) without crashing the system.

---

### User Story 2 - Chained Operations (Priority: P2)

As a user, I want to perform a sequence of operations (e.g., 5 + 5 * 2) so that I can calculate complex totals without writing down intermediate results.

**Why this priority**: Essential for usability in real-world calculation tasks.

**Independent Test**: Perform a sequence like "2 + 3 * 4 =" and verify the result follows **immediate execution** logic (left-to-right), not algebraic precedence.
Result should be `(2+3)*4 = 20`, NOT `2+(3*4) = 14`.

**Acceptance Scenarios**:

1. **Given** I have entered "2 + 3", **When** I press "*", **Then** the intermediate result "5" is displayed immediately.
2. **Given** I have entered "5 + 5", **When** I press "=", **Then** "10" is displayed. **When** I immediately press "+ 2 =", **Then** the result "12" is displayed.

---

### User Story 3 - Error Handling (Priority: P2)

As a user, I want to be informed when I attempt an invalid operation (like division by zero) so that I understand why the calculation cannot proceed.

**Why this priority**: Prevents application crashes and confusing states.

**Independent Test**: Attempt to divide by zero.

**Acceptance Scenarios**:

1. **Given** I have entered "10", **When** I press "/", enter "0", and press "=", **Then** the display shows a clear error message (e.g., "Error") and the state resets or allows clearing.

---

### User Story 4 - Calculation History & Audit Trail (Priority: P3)

As a user, I want to see a scrollable list of my previous calculations so that I can review past work and verify results (audit trail).

**Why this priority**: Fintech applications require audit trails for compliance and user verification. This differentiates the calculator from basic implementations.

**Independent Test**: Perform multiple calculations and verify they appear in chronological order in the history panel.

**Acceptance Scenarios**:

1. **Given** the calculator is clear, **When** I perform "10 + 5 = 15" and then "20 * 2 = 40", **Then** the history panel shows both calculations in reverse chronological order (most recent first).
2. **Given** the history contains "100 / 3 = 33.3333333333333333", **When** I click on that history entry, **Then** the display loads "33.3333333333333333" and I can continue calculating from that value.
3. **Given** I have a history of 50 calculations, **When** I click "Download CSV", **Then** a file downloads containing all calculations with timestamps in CSV format (Timestamp, Expression, Result).

---

### Edge Cases

- **Division by Zero**: Must handle gracefully.
- **Precision Overflow**: What happens if the number is too large for the display? (Assume scroll or scientific notation, or error).
- **Infinite Repeating Decimals**: Division like 1/3 must be truncated at a safe precision limit (e.g., 16 decimal places) to prevent infinite loops.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST perform all arithmetic operations using arbitrary-precision decimal logic (no binary floating-point).
- **FR-002**: System MUST support Addition, Subtraction, Multiplication, and Division.
- **FR-003**: System MUST handle inputs with varying decimal places (e.g., integers, 2 decimal places, 18 decimal places).
- **FR-004**: System MUST enforce a maximum precision limit for division operations to prevent resource exhaustion (Denial of Service).
- **FR-005**: System MUST log all calculation requests with a unique correlation ID for traceability.
- **FR-006**: System MUST return errors in a standardized format (RFC 7807) if the backend rejects an operation.
- **FR-007**: Frontend MUST implement a Finite State Machine (FSM) to manage input states (Init, Input A, Operator, Input B, Result) deterministically.
- **FR-008**: Backend tests MUST include Property-Based Testing (using `gopter`) to verify mathematical properties including commutativity (`Add(a,b) = Add(b,a)`), associativity (`Add(a, Add(b,c)) = Add(Add(a,b), c)`), identity (`Add(a,0) = a`), and inversion (`Sub(Add(a,b), b) = a`).
- **FR-009**: Frontend MUST support keyboard input (0-9, operators, Enter, Escape, Backspace) equivalent to on-screen button clicks.
- **FR-010**: Frontend MUST persist calculation history to localStorage and provide CSV export functionality.
- **FR-011**: Frontend MUST display the currently active operator in the display area (not just button highlighting) for clear visual feedback.
- **FR-012**: Frontend MUST provide a Delete/Backspace button (⌫) to remove the last entered digit without clearing the entire calculation.
- **FR-013**: Frontend MUST evaluate pending expressions immediately when a new operator is pressed (chain evaluation), implementing left-to-right immediate execution.
- **FR-014**: Frontend MUST reset operator visual highlighting after calculation completes (on pressing `=`).
- **FR-015**: Backend MUST serve the React frontend as static files from the same origin in production/Docker mode to enable single-container deployment.
- **FR-016**: Frontend MUST format large numbers with thousands separators (e.g., `1,234,567.89`) in result display.
- **FR-017**: Frontend MUST display the full expression (e.g., `12 + 5`) in a secondary line above the main result.
- **FR-018**: Frontend MUST support clipboard operations (Ctrl/Cmd+C to copy result, Ctrl/Cmd+V to paste number).
- **FR-019**: Frontend MUST provide a Percent button (%) that divides the current value by 100.
- **FR-020**: Frontend MUST provide a Negation button (+/-) that toggles the sign of the current operand.
- **FR-021**: System SHOULD support Scientific Operations: Reciprocal (`1/x`) and Square Root (`sqrt`) (Future Phase).
- **FR-022**: Frontend SHOULD allow users to click on History items to load them back into the active calculator state.
- **FR-023**: Frontend SHOULD provide a Theme Switcher to toggle between Light and Dark modes.
- **FR-025**: System MUST include End-to-End (E2E) tests using Playwright (recommended) or Cypress to verify critical user flows in a real browser environment.

### Non-Functional Requirements
- **NFR-001**: The calculator display MUST handle overflowing content gracefully (scrolling) without showing visible scrollbars to maintain aesthetic integrity.
- **NFR-002**: The calculator interface MUST remain compact and fit within standard viewports without unnecessary layout shifts.

### Technical Constraints (Derived from Assessment Plan)
- **TC-001**: Backend MUST be written in Go using `chi` router and `shopspring/decimal`.
- **TC-002**: Frontend MUST be written in React using `useReducer` for state management.
- **TC-003**: Logging MUST use `log/slog` with JSON formatting.
- **TC-004**: Application MUST be containerized using a multi-stage Docker build resulting in a minimal runtime image.
- **TC-005**: Production deployment MUST use single-container architecture where Go serves static frontend assets.

### Architectural Decisions

#### ADR-001: Static Frontend Serving
**Context**: The application consists of a Go backend API and a React frontend. In production, both must be deployable.

**Decision**: The Go server serves the React build output as static files from a `./static` directory.

**Rationale**:
1. **Single Container**: Simplifies Docker deployment to one image/container instead of two (backend + Nginx/Node).
2. **No CORS Complexity**: API and UI share the same origin (`localhost:8080`), eliminating Cross-Origin Resource Sharing configuration.
3. **Version Sync**: Frontend and backend versions are always in sync since they're built and deployed together.
4. **Performance**: Go's `http.FileServer` is highly efficient for serving static assets.

**Consequences**: Local development requires running both servers (frontend on 5173, backend on 8080) with Vite proxy to forward API calls.

#### ADR-002: Go Test Co-location
**Context**: Go test files need to be organized in the project.

**Decision**: Test files (`*_test.go`) are placed in the same directory as the source files they test.

**Rationale**:
1. **White-box Testing**: Using `package service` allows testing unexported functions/variables.
2. **Black-box Testing**: Using `package service_test` ensures the public API is usable by external consumers.
3. **Maintenance**: Changes to source files immediately surface related tests in the same directory.
4. **Go Convention**: This is the idiomatic Go project structure endorsed by the Go team.

### Key Entities

- **Calculation**: Represents a single arithmetic operation request (Operand A, Operand B, Operator).
- **Result**: The precise decimal output of a calculation.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of arithmetic operations tested via Property-Based Testing (commutativity, associativity) pass.
- **SC-002**: Floating point error cases (e.g., 0.1 + 0.2) return mathematically exact decimal results.
- **SC-003**: Docker runtime image size is under 50MB (Targeting <20MB per plan).
- **SC-004**: System handles 1/3 calculation without timeout or crash, returning truncated result.
- **SC-005**: All API error responses adhere to RFC 7807 structure.
- **SC-006**: E2E tests pass in headless browser environment verifying full user flows (Calculation -> History -> Persistence).

## Enhancements Done *(optional)*

The following features are acknowledged as valuable. Some have been implemented in Phase 8, while others are planned for Phase 9+:

- **Scientific Operations**: Exponentiation (`^`), Square Root (`sqrt`), Reciprocal (`1/x`) (Planned Phase 9).
- **Percentage**: Percentage operator (`%`) (Implemented, Refactoring planned).
- **Negation**: Toggle positive/negative (`+/-`) (Implemented).
- **Complex Expressions**: Parentheses and Order of Operations (PEMDAS) support (Deferred).
- **Thousands Separators**: Format large numbers with commas (e.g., `1,000,000`) (Implemented).
- **Secondary Display**: Show full expression (e.g., `12 + 5`) above the result (Implemented + has bug).
- **Interactive History**: Click history to restore state (Planned Phase 9).
- **Theme Switcher**: Light/Dark mode (Planned Phase 9).
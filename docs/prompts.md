# Sezzle Calculator - Sequential Prompts

Copy and paste each prompt one at a time. Wait for completion before moving to the next.

---

## Prompt 1: Initialize Go Backend

```
Read the attached spec.md file carefully.

Initialize a Go backend project in the backend/ folder:
1. Create go.mod with module name "github.com/halisyilboga/numera-calc"
2. Create the directory structure:
   - cmd/server/main.go (empty placeholder)
   - internal/domain/calculator.go
   - internal/service/calculator.go
   - internal/handler/calculator.go
   - pkg/response/error.go

3. In internal/domain/calculator.go, define:
   - Calculator interface with Add, Subtract, Multiply, Divide methods
   - All methods take two decimal.Decimal and return (decimal.Decimal, error)

4. Run: go mod tidy

Do not implement the service logic yet.
```

---

## Prompt 2: Write Backend Tests First

```
Create internal/service/calculator_test.go with Table-Driven Tests.

Include these test cases:
- 2 + 2 = 4
- 0.1 + 0.2 = 0.3 (exactly, not 0.30000000004)
- 10 - 3 = 7
- -5 + 3 = -2
- 4 * 5 = 20
- -2 * -3 = 6
- 20 / 4 = 5
- 1 / 3 = 0.3333... (16 decimal places)
- 5 / 0 = error (division by zero)
- 0 / 5 = 0
- Large number: 999999999999 + 1 = 1000000000000

Use shopspring/decimal for all numbers. The tests should fail because the service is not implemented yet.

Run: go test ./internal/service/... (expect failures)
```

---

## Prompt 3: Implement Calculator Service

```
Implement internal/service/calculator.go:

1. Create CalculatorService struct that implements domain.Calculator
2. Use shopspring/decimal for ALL arithmetic operations
3. Set division precision to 16 decimal places
4. Return a custom error for division by zero

Make all the tests from Prompt 2 pass.

Run: go test ./internal/service/... -v
```

---

## Prompt 4: Create HTTP Handler

```
Implement the HTTP layer:

1. In pkg/response/error.go, create RFC 7807 ProblemDetail struct:
   - Type, Title, Status, Detail, Instance fields
   - Helper function to write JSON error response

2. In internal/handler/calculator.go:
   - CalculatorHandler struct with service dependency injection
   - HandleCalculate method for POST requests
   - Parse JSON: {"op": "+", "a": "10", "b": "5"}
   - Return JSON: {"result": "15"}
   - Return RFC 7807 error for invalid input or division by zero

3. In cmd/server/main.go:
   - Use chi router
   - Set up CORS middleware (allow all origins for dev)
   - Route: POST /api/v1/calculate
   - Listen on port 8080

Run the server and test with curl:
curl -X POST http://localhost:8080/api/v1/calculate \
  -H "Content-Type: application/json" \
  -d '{"op": "+", "a": "0.1", "b": "0.2"}'
```

---

## Prompt 5: Add Logging and Makefile

```
Add structured logging and build tools:

1. Create middleware in internal/middleware/logging.go:
   - Generate Request ID (UUID) for each request
   - Log request method, path, status, duration using slog
   - Store Request ID in context

2. Create Makefile with:
   - make run: go run cmd/server/main.go
   - make test: go test ./... -v
   - make build: go build -o bin/server cmd/server/main.go

3. Create backend/Dockerfile (multi-stage):
   - Stage 1: golang:1.21-alpine, build static binary
   - Stage 2: gcr.io/distroless/static, copy binary

Run: make test && make run
```

---

## Prompt 6: Initialize React Frontend

```
Create React frontend in frontend/ folder:

1. Initialize with Vite:
   npx create-vite@latest frontend --template react-ts
   cd frontend && npm install

2. Install dependencies:
   npm install axios
   npm install -D tailwindcss postcss autoprefixer
   npx tailwindcss init -p

3. Configure Tailwind with dark mode support

4. Create folder structure:
   - src/features/calculator/
   - src/features/calculator/components/
   - src/features/calculator/hooks/
   - src/features/calculator/types/
   - src/lib/api.ts

5. In src/lib/api.ts, create axios instance pointing to http://localhost:8080/api/v1
```

---

## Prompt 7: Create Calculator State Machine

```
Build the calculator state using useReducer:

1. In src/features/calculator/types/state.ts, define:
   - CalculatorState interface with: displayValue, firstOperand, operator, waitingForSecondOperand, history
   - Action types: DIGIT, OPERATOR, EQUALS, CLEAR, CLEAR_ENTRY, BACKSPACE

2. In src/features/calculator/hooks/useCalculator.ts:
   - Export calculatorReducer function (pure function for testing)
   - Export useCalculator hook that uses useReducer
   - Handle all state transitions
   - Call backend API on EQUALS action
   - Store history in localStorage

Make sure the reducer handles:
- Typing digits appends to display
- Pressing operator saves first operand
- Pressing equals calls API and shows result
- Clear resets everything
```

---

## Prompt 8: Build Calculator UI

```
Create the UI components:

1. src/features/calculator/components/Display.tsx
   - Shows current displayValue
   - Large font, proper contrast for dark mode

2. src/features/calculator/components/Keypad.tsx
   - Grid of buttons: 0-9, +, -, *, /, =, C, CE
   - Each button calls dispatch with appropriate action

3. src/features/calculator/components/HistoryTape.tsx
   - Scrollable list of past calculations
   - Click to load a calculation back into display

4. src/features/calculator/Calculator.tsx (container)
   - Uses useCalculator hook
   - Renders Display, Keypad, HistoryTape
   - Layout: Keypad on left/center, History on right

5. Update src/App.tsx to render Calculator with dark background
```

---

## Prompt 9: Add Keyboard Support and Polish

```
Add keyboard input and finishing touches:

1. In Calculator.tsx, add useEffect for keyboard events:
   - 0-9: dispatch DIGIT
   - +, -, *, /: dispatch OPERATOR
   - Enter or =: dispatch EQUALS
   - Escape: dispatch CLEAR
   - Backspace: dispatch BACKSPACE

2. Add "Download CSV" button that exports history

3. Add loading spinner during API call

4. Add toast notification for errors (division by zero)

5. Make responsive: on mobile (<768px), history moves to bottom

Test the full flow: type calculations using keyboard and mouse.
```

---

## Prompt 10: Frontend Tests

```
Add tests for the frontend:

1. Install testing dependencies:
   npm install -D vitest @testing-library/react @testing-library/jest-dom jsdom msw

2. Create src/features/calculator/hooks/useCalculator.test.ts
   - Test calculatorReducer directly (it's a pure function)
   - Test: digit input, operator handling, equals, clear

3. Create src/features/calculator/Calculator.test.tsx
   - Use MSW to mock the backend API
   - Render Calculator
   - Click: 1, +, 2, =
   - Assert display shows "3"

Run: npm test
```

---

## Prompt 11: Docker Compose and README

```
Create project-level configuration:

1. Create docker-compose.yml in project root:
   - backend service: builds from backend/Dockerfile, port 8080
   - frontend service: builds from frontend/Dockerfile, port 3000

2. Create frontend/Dockerfile:
   - Stage 1: node:18-alpine, npm run build
   - Stage 2: nginx:alpine, serve static files

3. Update README.md with:
   - Quick start: docker-compose up
   - API examples using curl
   - Brief explanation of why decimal precision matters
   - Project structure overview

Test: docker-compose up --build
```

---

## Final Check

After completing all prompts, verify:
- [ ] `curl` to backend returns exact decimal (0.1 + 0.2 = 0.3)
- [ ] All Go tests pass: `make test`
- [ ] All React tests pass: `npm test`
- [ ] Docker builds successfully: `docker-compose build`
- [ ] UI works with keyboard and mouse
- [ ] Dark mode works
- [ ] History persists on page refresh
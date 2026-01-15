# Research: Implement Fintech-Grade Calculator

**Feature**: Implement Fintech-Grade Calculator
**Status**: Complete
**Method**: Analysis of Assessment Plan Requirements

## Decisions

### 1. Backend Technology Stack
- **Decision**: Go 1.21+
- **Rationale**: Mandated by assessment. Strong typing and performance suitable for financial systems.
- **Components**:
    - **Router**: `chi` (Standard library compatible, minimalist).
    - **Math**: `github.com/shopspring/decimal` (Arbitrary precision fixed-point, critical for financial accuracy).
    - **Logging**: `log/slog` (Standard library structured logging).
    - **Testing**: `gopter` (Property-based testing).

### 2. Frontend Technology Stack
- **Decision**: React 18+ with TypeScript
- **Rationale**: Mandated by assessment.
- **State Management**: `useReducer` (Finite State Machine pattern) to handle calculator logic deterministically.
- **Testing**: `React Testing Library` (Behavioral testing) + `MSW` (Mock Service Worker).
- **Architecture**: Feature-based folder structure (`src/features/calculator`).

### 3. API Protocol
- **Decision**: REST (JSON)
- **Rationale**: Standard, easy to consume by React frontend.
- **Error Handling**: RFC 7807 (Problem Details for HTTP APIs).

### 4. Project Structure
- **Decision**: Hybrid Monorepo (Go at root, Frontend in `frontend/`)
- **Rationale**: 
    - Go standards (`cmd/`, `internal/`) typically reside at the repo root.
    - React application requires its own tooling (`package.json`, `tsconfig.json`), best isolated in a subdirectory (`frontend/`).
    - `Makefile` at root orchestrates both.

### 5. Build & Deployment
- **Decision**: Multi-stage Docker Build
- **Rationale**:
    - Stage 1: Build Frontend (Node.js).
    - Stage 2: Build Backend (Go).
    - Stage 3: Distroless/Scratch runtime (Executable + Static Assets).
    - **Constraint**: Final image < 50MB (Target < 20MB).

## Alternatives Considered

- **Float64/Big.Float**: Rejected due to precision loss (binary vs decimal mismatch) or API verbosity.
- **Gin/Fiber**: Rejected in favor of `chi` to demonstrate mastery of standard library idioms.
- **Redux/Zustand**: Rejected in favor of `useReducer` as local state FSM is sufficient and avoids global store overhead for this specific feature.

## Unknowns Resolved
- **None**: The assessment plan provided comprehensive architectural direction.

# Implementation Plan: Implement Fintech-Grade Calculator

**Branch**: `001-implement-calculator` | **Date**: Sunday, January 11, 2026 | **Spec**: [link](spec.md)
**Input**: Feature specification from `specs/001-implement-calculator/spec.md`

## Summary

Implement a full-stack high-precision calculator to demonstrate fintech-grade engineering standards.
**Approach**:
- **Backend**: Go (Chi, shopspring/decimal) for precision arithmetic.
- **Frontend**: React (TypeScript, useReducer FSM) for deterministic UI state.
- **Testing**: Property-based testing (Go) and behavioral integration testing (React).
- **Architecture**: Clean Architecture (Backend) + Feature-Based Architecture (Frontend).
- **Infra**: Multi-stage Docker build.

## Technical Context

**Language/Version**: Go 1.21+, Node.js 18+ (React 18/TS)
**Primary Dependencies**: `chi` (Go Router), `shopspring/decimal` (Go Math), `useReducer` (React State)
**Storage**: None (Stateless/In-memory)
**Testing**: `gopter` (Go PBT), `React Testing Library` + `MSW` (Frontend)
**Target Platform**: Docker (Alpine/Distroless)
**Project Type**: Full-stack Monorepo
**Performance Goals**: N/A (Functional correctness > Raw speed, though Go is fast)
**Constraints**: Exact decimal precision (No float64), Docker image < 50MB
**Scale/Scope**: Single feature (Calculator)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- [x] **Library-First/Clean Architecture**: Backend uses `internal/{domain,service,handler}`.
- [x] **Test-First**: Spec mandates Property-Based Testing and TDD.
- [x] **Simplicity**: Using `chi` (minimalist) over frameworks.
- [x] **Observability**: `log/slog` with Request IDs required.

## Project Structure

### Documentation (this feature)

```text
specs/001-implement-calculator/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output
└── tasks.md             # Phase 2 output
```

### Source Code (repository root)

```text
# Hybrid Monorepo (Go Root + Frontend Subdir)
/
├── cmd/
│   └── server/          # Main entrypoint
├── internal/
│   ├── domain/          # Interfaces & Entities
│   ├── service/         # Business Logic (Decimal Math)
│   └── handler/         # HTTP Handlers
├── pkg/                 # Shared utilities (Logger, Middleware)
├── numera-calc/         # React Application
│   ├── src/
│   │   ├── features/
│   │   │   └── calculator/
│   │   ├── components/
│   │   └── app/
│   ├── package.json
│   └── tsconfig.json
├── go.mod
├── Makefile
└── Dockerfile
```

**Structure Decision**: Standard Go Layout at root with `numera-calc/` directory for the React app. This balances Go ecosystem expectations with clear separation of concerns.

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| Multi-stage Docker | Requirement | Single stage results in massive images (>500MB) |
| Property-Based Testing | Requirement | Table-driven tests miss edge cases (e.g. associativity) |
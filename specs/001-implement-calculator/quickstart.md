# Quickstart: Calculator

## Prerequisites

- **Go**: 1.21 or higher
- **Node.js**: 18 or higher
- **Docker**: For containerized build/run

## Setup

1. **Clone the repository**:
   ```bash
   git clone <repo-url>
   cd <repo-dir>
   ```

2. **Initialize dependencies**:
   ```bash
   make setup
   ```
   This will run `go mod download` and `npm install` (in `frontend/`).

## Running the Application

### Development Mode
To run both backend and frontend in development mode (hot-reload enabled where available):

```bash
make run
```
- Backend runs on `http://localhost:8080`
- Frontend runs on `http://localhost:3000`

### Docker (Production-like)
To build and run the optimized container:

```bash
make docker
```
This builds the multi-stage image and runs it on port 8080.

## Testing

Run all tests (Go unit/property tests and React integration tests):

```bash
make test
```

## API Documentation

The OpenAPI spec is available at `specs/001-implement-calculator/contracts/calculator-api.yaml`.

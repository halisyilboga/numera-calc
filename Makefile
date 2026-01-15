.PHONY: setup test run docker clean build-frontend build-backend lint install-lint

# Setup dependencies
setup:
	go mod download
	cd frontend && npm install
# Run linters
lint:
	go run github.com/golangci/golangci-lint/cmd/golangci-lint@latest run ./...
	cd frontend && npm run lint

# Run all tests
test:
	go test ./...
	cd frontend && npm test -- --watch=false

# Run application in dev mode
run:
	make -j 2 run-backend run-frontend

run-backend:
	go run cmd/server/main.go

run-frontend:
	cd frontend && npm run dev

# Build for production
build-frontend:
	cd frontend && npm run build

build-backend:
	CGO_ENABLED=0 GOOS=linux go build -o server cmd/server/main.go

# Docker build and run
docker:
	docker build -t calculator .
	docker run -p 8080:8080 calculator

clean:
	rm -f server
	rm -rf frontend/dist

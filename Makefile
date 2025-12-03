.PHONY: help build up down start stop restart logs clean dev-backend dev-frontend install-backend install-frontend test-backend test-frontend migrate

# Colors for output
BLUE := \033[0;34m
GREEN := \033[0;32m
RED := \033[0;31m
YELLOW := \033[0;33m
NC := \033[0m # No Color

# Default target
.DEFAULT_GOAL := help

## help: Display this help message
help:
	@echo "$(BLUE)Reportz - Expense Report Management System$(NC)"
	@echo ""
	@echo "$(GREEN)Available commands:$(NC)"
	@echo ""
	@grep -E '^## ' $(MAKEFILE_LIST) | sed 's/##//g' | awk 'BEGIN {FS = ":"}; {printf "$(YELLOW)%-20s$(NC) %s\n", $$1, $$2}'

## build: Build all Docker images
build:
	@echo "$(BLUE)Building Docker images...$(NC)"
	docker-compose build

## up: Start all services with Docker Compose
up:
	@echo "$(BLUE)Starting all services...$(NC)"
	docker-compose --env-file .env.docker up -d
	@echo "$(GREEN)✓ All services started!$(NC)"
	@echo "$(YELLOW)Backend:  http://localhost:8080$(NC)"
	@echo "$(YELLOW)Postgres: localhost:5432$(NC)"
	@echo "$(YELLOW)Run 'make dev-frontend' to start frontend locally$(NC)"

## down: Stop and remove all containers
down:
	@echo "$(BLUE)Stopping all services...$(NC)"
	docker-compose down
	@echo "$(GREEN)✓ All services stopped$(NC)"

## start: Start existing containers
start:
	@echo "$(BLUE)Starting containers...$(NC)"
	docker-compose start
	@echo "$(GREEN)✓ Containers started$(NC)"

## stop: Stop running containers
stop:
	@echo "$(BLUE)Stopping containers...$(NC)"
	docker-compose stop
	@echo "$(GREEN)✓ Containers stopped$(NC)"

## restart: Restart all services
restart: stop start

## logs: View logs from all services
logs:
	docker-compose logs -f

## logs-backend: View backend logs
logs-backend:
	docker-compose logs -f backend

## logs-frontend: View frontend logs
logs-frontend:
	docker-compose logs -f frontend

## logs-db: View database logs
logs-db:
	docker-compose logs -f postgres

## clean: Stop and remove all containers, volumes, and images
clean:
	@echo "$(RED)Cleaning up Docker resources...$(NC)"
	docker-compose down -v --rmi all --remove-orphans
	@echo "$(GREEN)✓ Cleanup complete$(NC)"

## ps: Show running containers
ps:
	docker-compose ps

## dev-backend: Run backend in development mode (without Docker)
dev-backend:
	@echo "$(BLUE)Starting backend in development mode...$(NC)"
	cd backend && go run main.go

## dev-frontend: Run frontend in development mode (without Docker)
dev-frontend:
	@echo "$(BLUE)Starting frontend in development mode...$(NC)"
	cd frontend && sudo npm run dev

## install-backend: Install backend dependencies
install-backend:
	@echo "$(BLUE)Installing backend dependencies...$(NC)"
	cd backend && go mod download
	@echo "$(GREEN)✓ Backend dependencies installed$(NC)"

## install-frontend: Install frontend dependencies
install-frontend:
	@echo "$(BLUE)Installing frontend dependencies...$(NC)"
	cd frontend && npm install --legacy-peer-deps
	@echo "$(GREEN)✓ Frontend dependencies installed$(NC)"

## install: Install all dependencies
install: install-backend install-frontend

## test-backend: Run backend tests
test-backend:
	@echo "$(BLUE)Running backend tests...$(NC)"
	cd backend && go test ./...

## test-frontend: Run frontend tests
test-frontend:
	@echo "$(BLUE)Running frontend tests...$(NC)"
	cd frontend && npm test

## migrate: Run database migrations
migrate:
	@echo "$(BLUE)Running database migrations...$(NC)"
	@if [ -z "$$(docker ps -q -f name=reportz-postgres)" ]; then \
		echo "$(RED)Error: PostgreSQL container is not running. Run 'make up' first.$(NC)"; \
		exit 1; \
	fi
	docker exec -i reportz-postgres psql -U postgres -d reportz < backend/db/migrations/001_init.sql
	@echo "$(GREEN)✓ Migrations complete$(NC)"

## db-shell: Open PostgreSQL shell
db-shell:
	@echo "$(BLUE)Opening PostgreSQL shell...$(NC)"
	docker exec -it reportz-postgres psql -U postgres -d reportz

## backend-shell: Open backend container shell
backend-shell:
	docker exec -it reportz-backend sh

## frontend-shell: Open frontend container shell
frontend-shell:
	docker exec -it reportz-frontend sh

## build-backend: Build only backend
build-backend:
	@echo "$(BLUE)Building backend...$(NC)"
	docker-compose build backend

## build-frontend: Build only frontend
build-frontend:
	@echo "$(BLUE)Building frontend...$(NC)"
	docker-compose build frontend

## rebuild: Rebuild and restart all services
rebuild: down build up

## status: Show status of all services
status:
	@echo "$(BLUE)Service Status:$(NC)"
	@docker-compose ps
	@echo ""
	@echo "$(BLUE)Health Checks:$(NC)"
	@docker inspect reportz-backend --format='Backend: {{.State.Health.Status}}' 2>/dev/null || echo "Backend: not running"
	@docker inspect reportz-frontend --format='Frontend: {{.State.Health.Status}}' 2>/dev/null || echo "Frontend: not running"
	@docker inspect reportz-postgres --format='Postgres: {{.State.Health.Status}}' 2>/dev/null || echo "Postgres: not running"

## env: Copy environment files
env:
	@if [ ! -f .env.docker ]; then \
		echo "$(YELLOW)Creating .env.docker from template...$(NC)"; \
		cp .env.docker.example .env.docker 2>/dev/null || true; \
	fi
	@if [ ! -f backend/.env ]; then \
		echo "$(YELLOW)Creating backend/.env from template...$(NC)"; \
		cp backend/.env.example backend/.env 2>/dev/null || true; \
	fi
	@if [ ! -f frontend/.env ]; then \
		echo "$(YELLOW)Creating frontend/.env from template...$(NC)"; \
		cp frontend/.env.example frontend/.env 2>/dev/null || true; \
	fi
	@echo "$(GREEN)✓ Environment files ready$(NC)"

## setup: Complete setup (env + install + build)
setup: env install build
	@echo "$(GREEN)✓ Setup complete! Run 'make up' to start the application.$(NC)"

## prod-up: Start services in production mode
prod-up:
	@echo "$(BLUE)Starting services in production mode...$(NC)"
	docker-compose --env-file .env.docker up -d --build
	@echo "$(GREEN)✓ Production services started!$(NC)"

## backup-db: Backup database
backup-db:
	@echo "$(BLUE)Backing up database...$(NC)"
	@mkdir -p backups
	docker exec reportz-postgres pg_dump -U postgres reportz > backups/backup_$$(date +%Y%m%d_%H%M%S).sql
	@echo "$(GREEN)✓ Database backed up to backups/$(NC)"

## restore-db: Restore database from backup (usage: make restore-db FILE=backups/backup.sql)
restore-db:
	@if [ -z "$(FILE)" ]; then \
		echo "$(RED)Error: Please specify FILE=path/to/backup.sql$(NC)"; \
		exit 1; \
	fi
	@echo "$(BLUE)Restoring database from $(FILE)...$(NC)"
	docker exec -i reportz-postgres psql -U postgres reportz < $(FILE)
	@echo "$(GREEN)✓ Database restored$(NC)"

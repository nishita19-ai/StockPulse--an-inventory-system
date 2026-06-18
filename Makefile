.PHONY: dev down logs migrate seed test test-backend test-frontend docker-build docker-push

dev:
	docker compose up --build

down:
	docker compose down

logs:
	docker compose logs -f

migrate:
	docker compose exec backend alembic upgrade head

seed:
	docker compose exec backend python seed.py

# Running Test Suites
test-backend:
	.venv/bin/pytest backend/tests --cov=backend/app --cov-report=term-missing

test-frontend:
	cd frontend && npm run test

test: test-backend test-frontend

# Docker Distribution Helpers
# Usage: make docker-build REGISTRY=yourusername
#        make docker-push REGISTRY=yourusername
REGISTRY ?= yourusername
IMAGE_TAG ?= latest

docker-build:
	docker build -t $(REGISTRY)/stockpulse-backend:$(IMAGE_TAG) ./backend
	docker build -t $(REGISTRY)/stockpulse-frontend:$(IMAGE_TAG) ./frontend

docker-push:
	docker push $(REGISTRY)/stockpulse-backend:$(IMAGE_TAG)
	docker push $(REGISTRY)/stockpulse-frontend:$(IMAGE_TAG)


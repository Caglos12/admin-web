# Atajos para Docker. Uso: make <tarea>

DC      := docker compose
DC_PROD := docker compose -f compose.prod.yaml
WEB     := $(DC) exec web

.DEFAULT_GOAL := help
.PHONY: help setup up down restart logs sh check test build-prod prod-up prod-down prod-logs

help: ## Muestra esta ayuda
	@grep -E '^[a-zA-Z_-]+:.*?## ' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-12s\033[0m %s\n", $$1, $$2}'

setup: ## Primera vez: crea .env y levanta el entorno de desarrollo
	@test -f .env || cp .env.example .env
	$(DC) up -d --build
	@echo "Panel en http://localhost:$${WEB_PORT:-5173}"

up: ## Levanta el entorno de desarrollo
	$(DC) up -d

down: ## Detiene el entorno de desarrollo
	$(DC) down

restart: ## Reinicia el contenedor
	$(DC) restart

logs: ## Logs en vivo
	$(DC) logs -f web

sh: ## Shell dentro del contenedor
	$(WEB) sh

check: ## Typecheck + lint + pruebas (dentro del contenedor)
	$(WEB) npm run check

test: ## Solo pruebas
	$(WEB) npm run test

build-prod: ## Construye la imagen de producción
	$(DC_PROD) build

prod-up: ## Levanta la imagen de producción (requiere api-core prod arriba)
	$(DC_PROD) up -d

prod-down: ## Detiene la imagen de producción
	$(DC_PROD) down

prod-logs: ## Logs de producción
	$(DC_PROD) logs -f web
# Day 1 — Foundation & Health Checks

**Date:** July 22, 2026  
**Status:** Complete

---

## Goal today

Set up the monorepo, Docker infrastructure, and all 6 apps (gateway + 5 services) with working `/health` endpoints.

---

## What we built

### 1. Docker infrastructure (`docker-compose.yml`)

| Container | Image | Port(s) | Purpose |
|-----------|-------|---------|---------|
| `ecommerce-postgres` | postgres:16-alpine | 5432 | 5 separate databases |
| `ecommerce-redis` | redis:7-alpine | 6379 | Caching (used from Day 2+) |
| `ecommerce-rabbitmq` | rabbitmq:3-management | 5672, **15672** (UI) | Event messaging |

**5 databases created on first start:**
- `user_db`, `product_db`, `order_db`, `payment_db`, `notification_db`

### 2. Monorepo structure

```
distributed-ecommerce/
├── gateway/                    → port 3000
├── services/
│   ├── user-service/           → port 3001
│   ├── product-service/        → port 3002
│   ├── order-service/          → port 3003
│   ├── payment-service/        → port 3004
│   └── notification-service/   → port 3005
├── docker-compose.yml
├── scripts/
│   ├── postgres/init-databases.sql
│   ├── scaffold-services.js
│   └── dev-start.sh
└── docs/
```

### 3. Layer structure (inside each service)

Every service follows your pattern:

```
src/
├── config/        → env, database, redis, rabbitmq
├── models/        → Prisma client export
├── validations/   → (empty, ready for Day 2)
├── controllers/   → HTTP in/out
├── services/      → business logic
├── routes/        → Express routes
├── middlewares/   → error handler + Joi validate helper
├── schedulers/    → (empty, for later)
├── scripts/       → (empty, for later)
├── events/        → (empty, for later)
├── app.js
└── server.js
```

### 4. Health check endpoint

Each microservice checks all 3 dependencies:

```
GET /health
```

Example response (user-service):
```json
{
  "success": true,
  "data": {
    "service": "user-service",
    "status": "ok",
    "timestamp": "2026-07-22T11:10:25.342Z",
    "dependencies": {
      "postgres": "connected",
      "redis": "connected",
      "rabbitmq": "connected"
    }
  }
}
```

If any dependency fails → `status: "degraded"` and HTTP **503**.

---

## What you learned today

### Monorepo vs multi-repo
- **Monorepo** = one git repo, many services. Easier while learning.
- Each service still has its **own database** (microservice rule).

### Docker Compose
- One YAML file defines all infrastructure.
- `docker compose up -d` starts everything in the background.
- Init SQL script runs **only on first volume creation** to create databases.

### Request flow (even for health)

```
HTTP GET /health
  → routes/health.routes.js
  → controllers/health.controller.js
  → services/health.service.js
  → checks Prisma, Redis, RabbitMQ
  → utils/response.js → JSON response
```

This same flow will be used for register, login, products, etc.

### Prisma on Day 1
- Each service has `prisma/schema.prisma` with datasource only (no models yet).
- Health check uses raw SQL: `prisma.$queryRaw\`SELECT 1\``
- Models come on **Day 2** (User service auth).

### API response format (standardized)

Success:
```json
{ "success": true, "data": { ... } }
```

Error:
```json
{ "success": false, "message": "...", "errors": [...] }
```

---

## Commands to run daily

```bash
# Start infrastructure
docker compose up -d

# Start one service (example)
cd services/user-service && npm run dev

# Or use helper script (starts all 6)
bash scripts/dev-start.sh

# Test health
curl http://localhost:3001/health
```

---

## Postman

Import: `docs/postman/day-01-health.json`

Run all 6 health requests — all should return `200` with `"status": "ok"`.

---

## DBeaver setup

1. New connection → **PostgreSQL**
2. Host: `localhost`
3. Port: `5432`
4. Database: `postgres` (or any of the 5 DBs)
5. Username: `postgres`
6. Password: `postgres`

Expand **Databases** — you should see all 5 service databases.

---

## RabbitMQ management UI

Open: http://localhost:15672  
Login: `guest` / `guest`

(Empty for now — queues come in Week 3.)

---

## Day 1 checklist

- [x] Git repo initialized
- [x] Docker Compose (Postgres, Redis, RabbitMQ)
- [x] 5 databases created
- [x] Gateway + 5 services scaffolded
- [x] Layer structure in every service
- [x] GET /health on all 6 apps
- [x] All dependencies connected
- [x] Postman collection created

---

## Tomorrow (Day 2)

**User Service — Auth foundation**

- Prisma `User` model + migration
- `POST /auth/register` with Joi validation
- `POST /auth/login` → JWT token
- Password hashing with bcrypt

New file: `day-02-user-auth-register-login.md`

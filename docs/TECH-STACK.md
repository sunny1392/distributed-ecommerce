# Tech Stack Reference

Quick reference for the Distributed E-Commerce project.

## Core

- **Node.js 20** + **Express** — HTTP APIs
- **Prisma** — PostgreSQL ORM and migrations
- **Joi** — request validation
- **PostgreSQL** — primary database (5 separate databases)
- **Redis** — caching, sessions, rate limiting
- **RabbitMQ** — async events between services
- **Docker Compose** — local infrastructure

## Services & ports

| Service | Port | Database |
|---------|------|----------|
| API Gateway | 3000 | — |
| User | 3001 | user_db |
| Product | 3002 | product_db |
| Order | 3003 | order_db |
| Payment | 3004 | payment_db |
| Notification | 3005 | notification_db |

## Request flow

```
Client → Gateway :3000 → Service → Controller → Service layer → Prisma → PostgreSQL
                                              ↘ Redis
                                              ↘ RabbitMQ → other services
```

## Layer pattern

```
routes/ → validations/ → controllers/ → services/ → models/ (Prisma)
```

See [daily-log/day-00-tech-decisions.md](./daily-log/day-00-tech-decisions.md) for full rationale.

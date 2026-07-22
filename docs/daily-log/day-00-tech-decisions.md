# Day 0 — Tech Decisions & Project Plan

**Date:** July 22, 2026  
**Status:** Planning complete, code not started yet

---

## Goal today

Lock in the technology stack and folder structure before writing any code, so every service follows the same pattern you already use.

---

## Your preferences (confirmed)

| Choice | Your answer |
|--------|-------------|
| Language | JavaScript (not TypeScript) |
| Validation | Joi |
| ORM experience | TypeORM only (learning others now) |
| Architecture layers | routes → controllers → services → models + validations, schedulers, scripts |

---

## Stack we chose (and why)

### Express (not Fastify)

**Why Express for this project:**
- Largest community and tutorial ecosystem — easier when you're learning
- Matches most Node.js job descriptions and interview questions
- Works naturally with your layer pattern (routes, controllers, services)
- Fastify is faster, but speed doesn't matter on Day 1–7; clarity does

**Simple mental model:**
```
Request → Route → Validation → Controller → Service → Model/DB → Response
```

---

### Prisma (not TypeORM, Sequelize, Knex, or raw SQL)

You said you only know **TypeORM**. Here is a plain comparison:

| Tool | What it is | Pros | Cons for beginners |
|------|------------|------|---------------------|
| **TypeORM** | ORM with classes/decorators (common in NestJS) | Familiar to you | Heavier setup in plain Express; migrations can be tricky |
| **Prisma** | Schema-first ORM | Best docs, clear `schema.prisma` file, auto client, easy migrations | Different from TypeORM syntax (you'll learn quickly) |
| **Sequelize** | Classic Node ORM | Very popular | Older API style, more boilerplate |
| **Knex** | Query builder (not full ORM) | Flexible SQL | You write more SQL yourself |
| **Raw SQL** | No ORM | Full control | Most boilerplate, easy to make mistakes |

**Why Prisma for learning:**
1. You **see the whole database** in one `schema.prisma` file
2. `npx prisma migrate dev` handles migrations clearly
3. Prisma Studio = visual DB browser (bonus alongside DBeaver)
4. Industry-standard in modern Node projects — good for resume + interviews

**TypeORM vs Prisma (one example):**

TypeORM style (class):
```js
@Entity()
class User {
  @PrimaryGeneratedColumn()
  id;
  @Column()
  email;
}
```

Prisma style (schema file):
```prisma
model User {
  id    Int    @id @default(autoincrement())
  email String @unique
}
```

Then in code:
```js
const user = await prisma.user.findUnique({ where: { email } });
```

You'll use **Prisma Client** inside your **service layer** — controllers never talk to Prisma directly.

---

### Joi (validation)

Joi runs in middleware **before** the controller:

```js
// validations/auth.validation.js
const registerSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(8).required(),
});
```

If validation fails → `400 Bad Request` immediately. Business logic never sees bad input.

---

## Final stack summary

| Layer | Tool |
|-------|------|
| Runtime | Node.js 20 LTS |
| Framework | Express |
| ORM | Prisma |
| Validation | Joi |
| Database | PostgreSQL (one DB per service) |
| Cache | Redis (ioredis) |
| Message queue | RabbitMQ (amqplib) |
| Auth (later) | jsonwebtoken + bcrypt |
| Containers | Docker Compose |
| API testing | Postman |
| DB GUI | DBeaver |

---

## Folder structure (every service)

```
service-name/
├── src/
│   ├── config/           # env, db, redis, rabbitmq connections
│   ├── models/           # Prisma client export (prisma.js)
│   ├── validations/      # Joi schemas
│   ├── controllers/      # HTTP in/out only
│   ├── services/         # business logic
│   ├── routes/           # Express routes
│   ├── middlewares/      # auth, validate, error handler
│   ├── schedulers/       # cron jobs (later)
│   ├── scripts/          # seed, one-off tasks
│   ├── events/           # RabbitMQ publish/consume
│   ├── app.js            # express app
│   └── server.js         # entry point
├── prisma/
│   └── schema.prisma     # database schema
├── .env.example
└── package.json
```

### Layer rules (important)

| Layer | Can call | Cannot do |
|-------|----------|-----------|
| **routes** | middlewares, controllers | DB, business logic |
| **controllers** | services | direct Prisma queries |
| **services** | models/prisma, redis, events | `req`, `res` |
| **models** | Prisma client | HTTP logic |

---

## Monorepo layout (whole project)

```
distributed-ecommerce/
├── docker-compose.yml
├── .env.example
├── gateway/
├── services/
│   ├── user-service/
│   ├── product-service/
│   ├── order-service/
│   ├── payment-service/
│   └── notification-service/
├── shared/               # tiny shared helpers only
├── scripts/              # repo-level scripts
└── docs/
    └── daily-log/        # this file
```

---

## Day 1 plan (next session)

When you say **"start Day 1"**, we will:

1. Init git + `.gitignore`
2. Create `docker-compose.yml` (Postgres × 5 DBs, Redis, RabbitMQ)
3. Scaffold gateway + 5 services with Express + folder structure above
4. Add `GET /health` on each service (checks DB/Redis/RabbitMQ)
5. Create Postman collection for health checks
6. Connect DBeaver to PostgreSQL

**Day 1 deliverable:** All containers and services running; no auth or product APIs yet.

---

## Concepts to remember

1. **Monorepo** — one git repo, many services (easier to manage while learning)
2. **Database per service** — each microservice owns its data (user data never lives in product DB)
3. **API Gateway** — single front door (`localhost:3000`) that routes to services
4. **Health check** — simple endpoint proving the service and its dependencies are alive

---

## Tomorrow (Day 1)

→ Scaffold project, Docker, health endpoints.  
→ New file: `day-01-foundation.md`

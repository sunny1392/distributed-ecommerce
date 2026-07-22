# Distributed E-Commerce

5-service event-driven e-commerce backend (User, Product, Order, Payment, Notification).

## Day 1 — Quick start

### 1. Start infrastructure

```bash
docker compose up -d
docker compose ps
```

### 2. Install dependencies

```bash
cd gateway && npm install && cp .env.example .env && cd ..
for dir in services/*; do (cd "$dir" && npm install && cp .env.example .env && npx prisma generate); done
```

### 3. Run services (separate terminals)

```bash
cd gateway && npm run dev
cd services/user-service && npm run dev
cd services/product-service && npm run dev
cd services/order-service && npm run dev
cd services/payment-service && npm run dev
cd services/notification-service && npm run dev
```

### 4. Test health

```bash
curl http://localhost:3000/health
curl http://localhost:3001/health
curl http://localhost:3002/health
curl http://localhost:3003/health
curl http://localhost:3004/health
curl http://localhost:3005/health
```

## Tools

| Tool | URL / Connection |
|------|------------------|
| Postman | Import `docs/postman/day-01-health.json` |
| DBeaver | Host `localhost`, Port `5432`, User `postgres`, Password `postgres` |
| RabbitMQ UI | http://localhost:15672 (guest / guest) |

## Docs

- [Daily learning log](./docs/daily-log/README.md)
- [Tech stack](./docs/TECH-STACK.md)

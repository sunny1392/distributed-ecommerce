#!/usr/bin/env bash
# Start all services in background (Day 1 dev helper)

ROOT="$(cd "$(dirname "$0")/.." && pwd)"

start_service() {
  local name="$1"
  local dir="$2"
  echo "Starting $name..."
  (cd "$dir" && npm run dev) &
}

start_service "Gateway" "$ROOT/gateway"
start_service "User Service" "$ROOT/services/user-service"
start_service "Product Service" "$ROOT/services/product-service"
start_service "Order Service" "$ROOT/services/order-service"
start_service "Payment Service" "$ROOT/services/payment-service"
start_service "Notification Service" "$ROOT/services/notification-service"

echo ""
echo "All services starting. Health checks:"
echo "  Gateway:        http://localhost:3000/health"
echo "  User:           http://localhost:3001/health"
echo "  Product:        http://localhost:3002/health"
echo "  Order:          http://localhost:3003/health"
echo "  Payment:        http://localhost:3004/health"
echo "  Notification:   http://localhost:3005/health"
echo ""
echo "Press Ctrl+C to stop all background jobs."
wait

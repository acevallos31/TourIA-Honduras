#!/usr/bin/env bash
set -euo pipefail
PORT="${TOURIA_HTTP_PORT:-18084}"
BASE="http://127.0.0.1:${PORT}"

echo '===== TOURIA DOCKER SERVICES ====='
docker compose ps

echo '===== API HEALTH ====='
curl -fsS "${BASE}/api/health" | jq .

echo '===== DESTINATIONS ====='
curl -fsS "${BASE}/api/destinations" | jq '{total,origen}'

echo '===== RECOMMENDATIONS ====='
curl -fsS "${BASE}/api/recommend" -H 'Content-Type: application/json' \
  -d '{"interes":"Cultura","presupuesto":2000,"dias":2}' \
  | jq '{origen,ajuste,lugares:[.lugares[].nombre]}'

echo '===== POSTGRES ROW COUNT ====='
docker compose exec -T postgres sh -c \
  'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -t -c "SELECT count(*) FROM destinos;"'

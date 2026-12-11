# TourIA Honduras - Despliegue en Proxmox LXC 121

Infraestructura piloto: nodo `pve02`, CT 121 `touria-app`, Debian 12, Docker Engine 29 y Docker Compose 5. Despliegue inicial: **tres** contenedores Docker: Nginx/React, Node API y PostgreSQL 17. El agente LLM permanece como integracion opcional en la API. MQTT/IoT no forman parte de este primer stack.

## Instalacion

1. Colocar el contenido de este repositorio en `/opt/touria-honduras` dentro del CT 121.
2. `cp .env.example .env`
3. `sed -i "s/^POSTGRES_PASSWORD=.*/POSTGRES_PASSWORD=$(openssl rand -hex 24)/" .env`
4. `chmod 600 .env`
5. `docker compose config --quiet`
6. `docker compose up -d --build`
7. `docker compose ps`
8. `curl -fsS http://127.0.0.1:18084/api/health`
9. `curl -fsS http://127.0.0.1:18084/api/destinations | jq '{total,origen}'`

Acceso LAN: `http://10.87.0.140:18084` si la direccion DHCP se mantiene. El modulo de camara RA requiere HTTPS en telefonos; localhost solo es contexto seguro en el mismo dispositivo.

## Seguridad y operacion

- El puerto PostgreSQL 5432 NO se publica al host. Red Docker `backend` interna.
- API accesible solo por Nginx; sin publicacion directa de 8787.
- No registrar contrasenas o API keys en GitHub. `.env` esta ignorado.
- `docker compose down` conserva el volumen; **no usar `down -v`**, pues destruiria los datos.
- `db/init/*.sql` solo se ejecuta al crear un volumen PostgreSQL VACIO.
- El dominio publico/HTTPS se configurara por el tunel existente en una fase posterior.
- Antes de dar por protegido el despliegue, recuperar `pbs-rpi`, actualmente reportado inaccesible.

## Verificaciones

```bash
docker compose ps
docker compose logs --tail=80 api
docker compose exec postgres sh -c 'pg_isready -U "$POSTGRES_USER" -d "$POSTGRES_DB"'
docker compose exec postgres sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -c "SELECT count(*) FROM destinos;"'
curl -fsS http://127.0.0.1:18084/api/health | jq .
curl -fsS http://127.0.0.1:18084/api/destinations | jq '{total,origen}'
curl -fsS http://127.0.0.1:18084/api/recommend -H 'Content-Type: application/json' -d '{"interes":"Cultura","presupuesto":2000,"dias":2}' | jq '{origen,lugares:[.lugares[].nombre]}'
```

## Backups

Guardar la base de datos con `pg_dump` y programar backup del CT 121 en PBS una vez que el datastore vuelva a estar operativo. Una copia del archivo ZIP/repositorio no reemplaza un backup de los datos persistentes.

# TourIA Honduras

Prototipo universitario de turismo inteligente para Honduras, independiente de Smart-Tourism. Integra un frontend **React**, API **Node.js**, base **PostgreSQL**, planificador demostrativo y experiencias ilustrativas de **realidad aumentada (RA)** con AR.js.

## Estado de la fase 0.2.0

- Publicados: React/Vite, Nginx, API de destinos y recomendaciones, PostgreSQL 17 y carga inicial de ocho destinos.
- Preparados: consulta de clima Open-Meteo, escenas RA basadas en marcador Hiro y opcion OpenRouter desde el backend.
- **Pendiente de comprobar en el entorno real:** compilacion Docker Compose en CT 121, uso de camara movil mediante HTTPS y proveedor LLM.
- **No implementados todavia:** consumidor MQTT e integracion de aforo, n8n/WAHA y reservas. Los costos del catalogo son estimaciones academicas.

## Instalar directamente desde Git en touria-app

En el contenedor Debian 12 **CT 121** de Proxmox **pve02**:

```bash
set -euo pipefail
mkdir -p /opt
git clone https://github.com/acevallos31/TourIA-Honduras.git /opt/touria-honduras
cd /opt/touria-honduras
cp .env.example .env
sed -i "s/^POSTGRES_PASSWORD=.*/POSTGRES_PASSWORD=$(openssl rand -hex 24)/" .env
chmod 600 .env
docker compose config --quiet
docker compose up -d --build
docker compose ps
bash scripts/verify.sh
```

Acceso LAN inicial: **http://10.87.0.140:18084** (IP DHCP, confirmar antes de usar). Si estas fuera de la red local, haz la validacion desde la consola con `curl http://127.0.0.1:18084/api/health`; el acceso publico requiere un proxy/tunel HTTPS configurado aparte. **La camara RA en telefono necesita HTTPS.**

## Mantenimiento

```bash
cd /opt/touria-honduras
git pull --ff-only origin main
docker compose up -d --build
docker compose ps
```

**No uses `docker compose down -v`**: elimina los volumenes de PostgreSQL. `.env` esta excluido de Git. No subas contrasenas o tokens.

## Pruebas y referencias

- `npm test`: pruebas de catalogo, API y recomendaciones.
- `npm run build`: compilacion de React.
- `bash scripts/verify.sh`: verificaciones del stack Docker.
- `docs/DESPLIEGUE_LXC_DOCKER.md`: despliegue detallado y limitaciones.
- `docs/PRUEBAS_Y_EVIDENCIAS.md`: registro de pruebas pendientes.
- RA: https://ar-js-org.github.io/AR.js-Docs/
- Open-Meteo: https://open-meteo.com/en/docs

No se publican documentos academicos personales ni credenciales en este repositorio publico.

# TourIA Honduras

MVP universitario para descubrir ocho destinos hondureños, comparar presupuesto y días, consultar clima y recibir recomendaciones. Integra React, Node.js, PostgreSQL, MQTT, un ESP32 simulado en Wokwi, Ollama y experiencias 3D/AR.

## Acceso y alcance

En el equipo de exposición: **http://127.0.0.1:18084**. Solo el portal se publica en loopback; API y PostgreSQL permanecen en la red Docker. Esta es una dirección local, no una publicación pública en Internet.

- Ocho destinos con fotografías reales WebP y créditos locales.
- Planificador y conversación: criterios explícitos, respuesta por reglas o selección mediante un modelo real de Ollama, con su origen identificado.
- Clima Open-Meteo con fuente/fecha y estados de indisponibilidad.
- Panel de Copán: ocupación simulada, historial, antigüedad y alertas, con persistencia PostgreSQL.
- Tres maquetas conceptuales, seguimiento Hiro e interacción explicativa con partes del contenido aumentado.
- Página **`/propuesta`** (botón «Nuestra propuesta» del encabezado): video de presentación de 2:22 con capítulos (identidad, problema y solución, mercado, posicionamiento, mensajes, canales, plan y embudo), misión y visión, estrategia de marketing y formulario «Solicitar información» persistido en PostgreSQL.

Costos y aforo son académicos/simulados. No se implementan reservas, pagos, cuentas ni campañas comerciales. El alcance y la rúbrica están en [PROYECTO.md](docs/PROYECTO.md).

## Requisitos

Docker Desktop con contenedores Linux y Compose v2; Ollama en el mismo equipo Windows; navegador Chrome o Edge con WebGL. Para cámara real se necesita permiso y localhost o HTTPS. Wokwi, clima y broker público requieren Internet. Fotos, fuentes, marcador, bibliotecas y geometrías son locales.

El modelo utilizado es `qwen2.5:3b-instruct`. Comprobarlo con `ollama list`; si no existe, instalarlo mediante `ollama pull qwen2.5:3b-instruct`. Los pesos permanecen fuera del repositorio. La primera respuesta en CPU puede tardar cerca de un minuto; ante un fallo se identifica la respuesta por reglas.

## Instalación desde el repositorio, PowerShell 7

El responsable debe publicar primero la versión preparada; este cierre no realiza commits ni push.

```powershell
git clone --branch mejora/integracion-tecnologias-emergentes https://github.com/acevallos31/TourIA-Honduras.git
cd TourIA-Honduras
```

Para una instalación nueva, crear `.env` sin sustituir una configuración existente:

```powershell
if (!(Test-Path .env)) { Copy-Item .env.example .env }
$bytesTourIA = [byte[]]::new(32)
[Security.Cryptography.RandomNumberGenerator]::Fill($bytesTourIA)
$claveTourIA = [Convert]::ToHexString($bytesTourIA)
$contenidoTourIA = [IO.File]::ReadAllText((Join-Path (Get-Location) '.env'))
$contenidoTourIA = $contenidoTourIA.Replace('CHANGE_ME_GENERATE_A_STRONG_RANDOM_PASSWORD', $claveTourIA)
[IO.File]::WriteAllText((Join-Path (Get-Location) '.env'), $contenidoTourIA)
```

Configurar en ese archivo los siguientes valores no secretos; conservar `POSTGRES_DB`, `POSTGRES_USER` y la contraseña generada:

```dotenv
TOURIA_HTTP_BIND=127.0.0.1
TOURIA_HTTP_PORT=18084
AI_PROVIDER=ollama
OLLAMA_BASE_URL=http://host.docker.internal:11434
OLLAMA_MODEL=qwen2.5:3b-instruct
MQTT_ENABLED=true
MQTT_BROKER_URL=mqtt://test.mosquitto.org:1883
MQTT_TOPIC=touria/483442755384051713/copan/ocupacion
IOT_STALE_AFTER_SECONDS=300
```

Iniciar Ollama y Docker Desktop. Ejecutar desde la raíz del repositorio:

```powershell
docker compose -p touria-hn-local config --quiet
docker compose -p touria-hn-local up -d postgres
docker compose -p touria-hn-local build api frontend
docker compose -p touria-hn-local run --rm --no-deps -e MQTT_ENABLED=false api node server/migrate.mjs --apply
docker compose -p touria-hn-local up -d --no-deps api frontend
docker compose -p touria-hn-local ps
```

La migración crea las tablas IoT, registra el dispositivo y crea la tabla de solicitudes de contacto; es transaccional e idempotente y no reemplaza el catálogo. En una instalación anterior, repetir el paso de migración aplica solo `002_contacto.sql`, y después se reconstruyen API y frontend. En una base existente, respaldar sus datos antes de aplicar cambios. Conservar el nombre de proyecto y la configuración de PostgreSQL para reutilizar su volumen. No usar `docker compose down -v`: elimina datos.

Para iniciar nuevamente, con la configuración e imágenes existentes:

```powershell
docker compose -p touria-hn-local up -d --no-build --pull never
```

Estos pasos utilizan únicamente archivos del repositorio y `.env` local; no necesitan contexto privado. En Linux, el hostname para alcanzar Ollama debe configurarse con una dirección accesible desde la API; el entorno validado para este cierre es Docker Desktop en Windows. OpenRouter sigue disponible como proveedor alternativo mediante `AI_PROVIDER=openrouter` y variables `OPENROUTER_*`, siempre en backend; no se requiere para esta exposición.

## Comprobación y demostración

Abrir `/api/health`, `/api/capabilities` y `/api/iot/status` desde la URL del portal. Deben indicar conexión a PostgreSQL, proveedor configurado y receptor MQTT. Consultar `/api/destinations/copan/occupancy`; no tener mediciones todavía es un estado válido.

1. Explorar destinos y abrir una ficha con clima.
2. Planificar Cultura, L 2000, dos días, con interés en Copán Ruinas. Revisar compatibilidad y etiqueta IA/reglas.
3. Iniciar el [ESP32 Wokwi](https://wokwi.com/projects/483442755384051713), esperar conexión MQTT y pulsar A→B para entrada, B→A para salida; observar el panel React hasta diez segundos después. Código y circuito: [iot/wokwi](iot/wokwi/README.md).
4. Explorar una maqueta y abrir cámara AR. Imprimir el [Hiro A4](public/ar/assets/marcador-hiro-a4.pdf), reconocerlo y seleccionar una parte para resaltarla y leer su explicación.
5. Pulsar «Nuestra propuesta», reproducir el video (o saltar a un capítulo), revisar misión, visión y estrategia, y enviar una solicitud de información. Detalle y evidencias en [PORTAL_Y_MARKETING.md](docs/PORTAL_Y_MARKETING.md).

La guía de cámara real, seguimiento, interacción y grabación está en [DEMO_DAY.md](docs/DEMO_DAY.md). La rúbrica exige Image Tracking o equivalente aprobado: TourIA usa seguimiento de patrón Hiro; el equipo debe confirmar su aceptación con el docente. No se declara una aprobación no documentada.

Para desarrollo fuera de Docker se requiere Node.js 22 y configurar PostgreSQL/variables de entorno para ese modo. Pruebas existentes y compilación:

```powershell
npm ci
npm test
npm run build
```

El video de `/propuesta` se genera desde el código: tras cambiar el guion (`src/data/video.mjs`) o la composición (`scripts/video/`), `npm run video` vuelve a escribir `public/video/`. Requiere Node.js 22 y Google Chrome o Chromium (variable `CHROME_PATH` si no está en la ruta habitual).

No hace falta repetir toda la suite antes de cada demostración; priorizar el recorrido funcional. Resultados y capturas de la versión desplegada: [PRUEBAS_Y_EVIDENCIAS.md](docs/PRUEBAS_Y_EVIDENCIAS.md).

## Documentación y créditos

- [Síntesis, problema, público, propuesta, arquitectura, datos, tecnologías y marketing](docs/PROYECTO.md).
- [Portal web y estrategia de marketing: requisitos, misión y visión, video, mercado, posicionamiento, canales, acciones y evidencias](docs/PORTAL_Y_MARKETING.md).
- [Demo Day, AR física y video de respaldo](docs/DEMO_DAY.md).
- [Contrato MQTT, persistencia y endpoints](docs/IOT_BACKEND.md).
- [Fotografías: autores, fuentes y licencias](docs/FOTOGRAFIAS.md); créditos React publicados en `/creditos-fotografias`.
- [Licencias de fuentes, bibliotecas, modelos y recursos](docs/LICENCIAS.md).

`.env`, contexto privado, respaldos, pesos de modelos y archivos temporales están excluidos de Git. Integrantes, contribuciones, permisos de entrega y publicación deben ser acreditados por el responsable; no se fabrican resultados ni autorías.

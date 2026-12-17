# TourIA Honduras

Prototipo universitario de turismo inteligente para Honduras. Incluye React, Node.js, PostgreSQL, Open-Meteo, MQTT con ESP32 simulado en Wokwi, recomendaciones y experiencias 3D/realidad aumentada.

**Arquitectura de IA:** TourIA se conecta directamente a **OpenRouter o Nous Research** desde su propio backend Node.js. Se adaptaron patrones de proveedor y validación del proyecto académico Intelligent Data Platform, pero ambos sistemas son independientes. **No se utiliza IDP como servicio ni se instala Ollama.**

## Alcance y estado

- Ocho destinos con fotos locales y atribución.
- Planificación por presupuesto, duración e intereses, con fallback por reglas.
- Dos modos de IA: el planificador conserva la selección estructurada y el fallback por reglas; el chat generativo envía el historial al LLM y devuelve texto natural contextualizado con el catálogo. Si el proveedor falla, el chat informa el error sin sustituirlo por respuestas por reglas.
- Clima Open-Meteo con fecha y fuente.
- Ocupación **simulada** de Copán mediante Wokwi, MQTT y PostgreSQL, tras habilitar y migrar el módulo IoT.
- Ocho destinos con maquetas 3D y marcador Hiro, siete relieves geográficos y Altar M en Copán cuando está instalado el GLB. Pendiente la validación con cámara móvil física.
- Página **`/propuesta`** (botón «Nuestra propuesta» del encabezado): video de presentación de 2:22 con capítulos (identidad, problema y solución, mercado, posicionamiento, mensajes, canales, plan y embudo), misión y visión, estrategia de marketing y formulario «Solicitar información» persistido en PostgreSQL.

Precios y ocupación son ilustrativos. No se implementan reservas, pagos, aforo real ni garantía de disponibilidad.

## Despliegue principal: Proxmox pve02, LXC 121

Ruta de trabajo: `/opt/touria-honduras`. Docker Engine y Compose dentro de LXC no privilegiado Debian 12.

```bash
cd /opt/touria-honduras
git status --short
git pull --ff-only origin main
docker compose config --quiet
docker compose up -d --build
docker compose ps
bash scripts/verify.sh
```

Antes de reconstruir en una instalación existente, respaldar la base y el archivo `.env`. Las migraciones son explícitas. La primera configura IoT y la segunda, `002_contacto.sql`, crea la tabla independiente de solicitudes de contacto sin reemplazar el catálogo. Revisar el plan antes de aplicar los cambios pendientes con la imagen actualizada de la API.

```bash
docker compose run --rm --no-deps -e MQTT_ENABLED=false api node server/migrate.mjs --plan
docker compose run --rm --no-deps -e MQTT_ENABLED=false api node server/migrate.mjs --apply
```

**No ejecutar `docker compose down -v`**: se perderían los volúmenes de PostgreSQL.

### Habilitar OpenRouter o Nous Research sin involucrar a IDP

Configurar en `.env` (no se publica en Git):

```dotenv
AI_PROVIDER=openrouter
OPENROUTER_MODEL=
OPENROUTER_ALLOW_PAID_MODELS=false
```

El modelo y el proveedor se eligen desde los catálogos dentro de la web; no requieren un identificador fijo en `.env`. Cada proveedor usa su propia clave; por defecto solo se autorizan modelos gratuitos con precio conocido. Para Nous Research, el administrador debe autorizar explícitamente los modelos cuyo catálogo no informa un precio. Consulte [Nous Research](docs/NOUS_RESEARCH.md).

Crear un secreto **propio de TourIA**, legible por el UID 1000 de la API, según [integración OpenRouter](docs/OPENROUTER_TOURIA.md). El override `compose.openrouter-secret.yaml` monta `/etc/touria/secrets/openrouter-api-key` en el contenedor API. La clave no se guarda en React ni debe copiarse desde IDP.

```bash
docker compose -f compose.yaml -f compose.openrouter-secret.yaml config --quiet
docker compose -f compose.yaml -f compose.openrouter-secret.yaml up -d --build api
curl -fsS http://127.0.0.1:18084/api/capabilities
```

El estado de configuración no confirma que OpenRouter tenga saldo o esté disponible; verifícalo con una recomendación real y su etiqueta de origen. Si no está configurado, el planificador continúa por reglas; el chat informa que la IA generativa no está disponible.

Para cámara AR se requiere localhost o HTTPS en el navegador. El HTTP de la LAN solo sirve para comprobar la web; no basta para la cámara en un móvil. Los servicios externos clima, Wokwi, broker MQTT y OpenRouter requieren Internet.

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

- [Arquitectura tecnológica y bibliotecas: IA conversacional, WebAR, IoT e infraestructura](docs/ARQUITECTURA_TECNOLOGICA.md).

- [Guías turísticas enriquecidas: ocho destinos y 33 atractivos](docs/GUIAS_TURISTICAS.md). En el portal, la fotografía, el nombre y **Ver destino** abren `/destinos/<slug>`; cada guía permite compartir su enlace.
- Diagramas interactivos Archify: [flujo de funcionamiento](docs/diagramas/flujo-funcionamiento.html) y [arquitectura tecnológica](docs/diagramas/arquitectura-touria.html). Descarga los HTML para abrirlos sin conexión; la vista HTML de GitHub muestra su código. [Uso y fuentes editables](docs/diagramas/README.md).
- Acceso desde el portal: **Sobre el proyecto y sus diagramas**, en el pie de página (`/proyecto`). Los diagramas se incorporan automáticamente a `dist/diagramas/` al compilar; no requieren archivos privados.

- [Arquitectura, bibliotecas y realidad aumentada v2](docs/AR_EXPERIENCE_V2.md).

- [Síntesis, problema, público, propuesta, arquitectura, datos, tecnologías y marketing](docs/PROYECTO.md).
- [Portal web y estrategia de marketing: requisitos, misión y visión, video, mercado, posicionamiento, canales, acciones y evidencias](docs/PORTAL_Y_MARKETING.md).
- [Demo Day, AR física y video de respaldo](docs/DEMO_DAY.md).
- [Contrato MQTT, persistencia y endpoints](docs/IOT_BACKEND.md).
- [Fotografías: autores, fuentes y licencias](docs/FOTOGRAFIAS.md); créditos React publicados en `/creditos-fotografias`.
- [Licencias de fuentes, bibliotecas, modelos y recursos](docs/LICENCIAS.md).

`.env`, contexto privado, respaldos, secretos, archivos temporales y respaldos están excluidos de Git. Integrantes, contribuciones, permisos de entrega y publicación deben ser acreditados por el responsable; no se fabrican resultados ni autorías.

### RA en los ocho destinos

En Copán, el selector permite alternar entre la maqueta y una Estela M conceptual en cámara y en vista 3D. La estela es una ilustración sin glifos auténticos. El visor ofrece además Altar M si carga el GLB opcional de la instalación. [Validación y alcance](docs/RA_DESTINOS.md).

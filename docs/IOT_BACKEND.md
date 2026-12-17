# Backend IoT de TourIA Honduras

## Alcance y estado

Consumidor MQTT, persistencia PostgreSQL, endpoints de lectura y panel React implementados. En el cierre del 16/12/2026 se respaldó la base de TourIA, se aplicó `001_iot.sql` y se desplegó el receptor habilitado. No se ejecutan migraciones al iniciar el API ni al importar módulos.

**Confirmado en aislamiento:** 170 pruebas aprobadas (61 previas intactas + 109 nuevas), sintaxis y compilación de producción correctas con Node 22.24.0. MQTT.js 5.17.0 se carga correctamente. Las pruebas utilizan dobles y red Docker `none`, sin base activa ni broker público.

**Validación actual:** el broker público está conectado y suscrito en la API desplegada. MQTT → Node → PostgreSQL se comprobó con mensajes sintéticos de software en una base temporal; el panel y el estado sin mediciones se comprobaron en el sistema activo. La prueba de Wokwi y cámara física corresponde a la secuencia de [DEMO_DAY.md](DEMO_DAY.md) y no se declara ejecutada sin observarla. Ver [resultados y capturas](PRUEBAS_Y_EVIDENCIAS.md).

## Arquitectura y decisiones

```text
ESP32/Wokwi → broker MQTT → validación → cola limitada → repositorio → PostgreSQL
API HTTP → endpoints IoT de lectura ────────────────────────────────┘
```

- Se conserva HTTP nativo y el pool `pg` existente (máximo cinco conexiones).
- `server/iot/config.mjs`: configuración y dispositivo de demostración autorizado.
- `server/iot/validation.mjs`: contrato de mensaje, sin efectos externos.
- `server/iot/service.mjs`: suscripción, estados, reconexión y escritura serializada.
- `server/iot/repository.mjs`: SQL parametrizado y consultas de estado/historial.
- `server/iot/http.mjs`: contrato de lectura, ausencia y antigüedad.
- `server/migrate.mjs`: plan sin conexión por defecto; aplicación únicamente con `--apply`.

El cliente se importa y conecta únicamente al arrancar explícitamente el API con MQTT habilitado y PostgreSQL configurado. Los errores del broker no condicionan las rutas existentes. La salud general conserva su contrato; `/api/iot/status` informa el subsistema por separado.

MQTT.js es la única dependencia directa añadida, fijada en 5.17.0. Se conservaron todas las entradas preexistentes del lockfile; las otras incorporaciones son dependencias transitivas. Referencia del cliente: [documentación oficial de MQTT.js](https://github.com/mqttjs/MQTT.js).

## Configuración

| Variable | Predeterminado | Contrato |
|---|---|---|
| `MQTT_ENABLED` | `false` | Solo `true` o `false` |
| `MQTT_BROKER_URL` | `mqtt://test.mosquitto.org:1883` | URL `mqtt` o `mqtts`, sin credenciales, ruta, query ni fragmento |
| `MQTT_TOPIC` | `touria/483442755384051713/copan/ocupacion` | Tópico exacto, hasta 256 bytes, sin comodines ni controles |
| `MQTT_RECONNECT_MS` | `5000` | Entero entre 1000 y 60000 ms |
| `IOT_STALE_AFTER_SECONDS` | `300` | Entero entre 1 y 86400 segundos |

Los límites temporales y de recursos son operativos, no reglas turísticas. `compose.yaml` transmite estas opciones sin publicar puertos adicionales. No se modificó `.env`; la plantilla deja MQTT deshabilitado. La ejecución directa de Node sigue requiriendo variables PG* y no carga `.env` automáticamente. Nunca reutilizar PostgreSQL del host por omisión.

Se usa MQTT 3.1.1, sesión limpia, suscripción QoS 0, espera de conexión de 10 segundos y reconexión cada 5 segundos por defecto. Cada conexión vuelve a suscribir; un SUBACK fallido se reintenta con la misma espera. No hay publicaciones del backend, sesiones durables ni cola persistente.

La cola en memoria admite 100 mensajes pendientes y procesa uno por vez. Al llenarse se descartan mensajes nuevos y se registra el código `cola_llena`. Un fallo de persistencia se registra y descarta; no se reintenta de forma que se puedan duplicar escrituras inciertas. Los logs contienen códigos controlados y se limitan por código a un registro cada 30 segundos; los contadores de estado sí reflejan todos los descartes/errores.

SIGINT/SIGTERM detienen recepción, cierran el transporte MQTT, esperan las escrituras aceptadas y cierran el servidor/pool. Existe un plazo de cierre del proceso de 20 segundos.

## Contrato del mensaje

```json
{
  "destino": "Copan Ruinas",
  "dispositivo": "ESP32-COPAN-01",
  "evento": "entrada",
  "visitantes": 1,
  "capacidad": 100,
  "entradas": 2,
  "salidas": 1,
  "ocupacion": 1.0,
  "simulado": true
}
```

- Payload UTF-8 JSON de 1 a 2048 bytes, objeto con exactamente estos nueve campos.
- Dispositivo y etiqueta del destino deben coincidir exactamente con el ejemplo. Se relacionan con el ID estable `copan` del catálogo, cuyo nombre es `Copán Ruinas`.
- Eventos: `inicio`, `entrada`, `salida`, `sincronizacion`.
- Visitantes, entradas y salidas: enteros no negativos. Capacidad: entero positivo. Máximo técnico: 2147483647, correspondiente a `INTEGER` PostgreSQL.
- Debe cumplirse `entradas - salidas = visitantes`.
- Ocupación numérica finita y no negativa, igual a `visitantes * 100 / capacidad`, redondeada a una décima. El cálculo evita errores de redondeo intermedio con enteros.
- No se limita a 100%: 150 visitantes con capacidad 100 y contadores coherentes son válidos.
- `simulado` debe ser el booleano `true`.
- Se rechazan mensajes de otro tópico y mensajes MQTT retenidos: sin timestamp de origen, estos últimos podrían aparentar ser recientes.

Cada mensaje válido es una instantánea. Un `inicio` con contadores cero después de otros valores se conserva como nueva medición. No se acumulan diferencias ni se presupone continuidad entre sesiones. Las etiquetas de evento no demuestran por sí mismas la transición física de sensores.

## Persistencia y migración preparada

`db/migrations/001_iot.sql` agrega:

| Tabla | Propósito |
|---|---|
| `iot_dispositivos` | Dispositivo, relación con `destinos`, activación y simulación |
| `iot_mediciones` | Historial de instantáneas con identidad, evento, contadores, porcentaje y `recibido_en` |
| `schema_migrations` | Registro creado por el ejecutor: nombre, checksum SHA-256 y fecha de aplicación |

Se incluyen claves foráneas, restricciones de balance/porcentaje/simulación e índices por destino/dispositivo y recepción. Se registra únicamente `ESP32-COPAN-01` relacionado con `copan`; no se modifica ningún destino. Si falta Copán, la migración falla y la transacción revierte.

`recibido_en` se captura en el servidor al aceptar el mensaje, antes de esperar la cola. Es una fecha de recepción, no del suceso físico. La última medición se ordena por esa fecha y por ID numérico descendente en empates. Los IDs se exponen como cadenas para no perder precisión de `BIGINT`.

El ejecutor exige nombres `NNN_nombre.sql`, normaliza CRLF/LF al calcular checksum, serializa con bloqueo transaccional y registra versión dentro de la misma transacción. Una versión aplicada con checksum igual se omite; un checksum distinto requiere revisión. No hay reversión destructiva automática.

Los SQL existentes de `db/init/` no se modificaron. Una base nueva inicializa el catálogo como antes y también necesita la migración explícita. Una base existente no recibe tablas nuevas por reconstruir la imagen. El Dockerfile API incluye el ejecutor y SQL para una futura aplicación autorizada.

## Endpoints de solo lectura

Se conservan los encabezados JSON existentes, `Cache-Control: no-store` y `nosniff`.

| Método y ruta | Resultado |
|---|---|
| `GET /api/destinations/:id/occupancy` | Última medición, estado y antigüedad por destino |
| `GET /api/destinations/:id/occupancy/history?limite=20` | Historial, predeterminado 20, máximo 100 |
| `GET /api/iot/status` | Configuración efectiva, conexión/suscripción y contadores del consumidor |

Ejemplo de ausencia válida en un destino existente, tras aplicar la migración:

```json
{
  "destino": { "id": "copan", "nombre": "Copán Ruinas" },
  "medicion": null,
  "estado": "sin_datos",
  "antiguedad_segundos": null,
  "fuente": "postgresql",
  "umbral_antiguedad_segundos": 300,
  "recepcion": { "habilitado": false, "conectado": false, "suscrito": false },
  "advertencia": "Datos simulados recibidos por MQTT; el origen no está autenticado."
}
```

Con mediciones, `medicion` contiene `id`, `dispositivo`, `evento`, `visitantes`, `capacidad`, `entradas`, `salidas`, `ocupacion`, `simulado` y `recibido_en` ISO-8601. `estado` es `vigente` hasta el umbral incluido, y `desactualizado` después. La antigüedad se calcula en segundos enteros con el reloj del servidor y mínimo cero. No garantiza la hora del evento físico.

El historial sustituye `medicion` por `data`, agrega `total` (cantidad devuelta, no total histórico) y `limite`. Vacío: `data: []`, `estado: sin_datos`, antigüedad null. Su estado corresponde al primer registro devuelto. La recepción puede estar deshabilitada y seguir permitiendo consultar historial ya persistido.

HTTP 400: ID/parámetros inválidos, límites inválidos o repetidos. HTTP 404: destino inexistente; también se conservan las convenciones actuales para métodos no soportados. HTTP 503: PostgreSQL sin configurar/no disponible o esquema todavía no migrado. Nunca se sustituye ocupación faltante por datos locales o cero.

`/api/iot/status` devuelve HTTP 200 incluso con el broker caído porque informa su estado. Incluye `habilitado`, `estado`, `conectado`, `suscrito`, `base_configurada`, últimas recepciones/persistencias, `ultimo_resultado_persistencia`, `recibidos`, `persistidos`, `descartados`, `pendientes`, `errores`, `ultimo_error`, umbral y `observado_en`. `ultima_recepcion_valida` registra recepción y `ultima_persistencia` la finalización de la escritura. `base_configurada` no prueba conectividad; el resultado de persistencia describe el último intento de este proceso. Al reiniciar el proceso, estos contadores/fechas operativos vuelven a su estado inicial; el historial continúa en PostgreSQL.

## Seguridad y límites demostrables

El broker público no autentica al publicador. Conocer dispositivo/tópico y pasar validación no prueba origen legítimo. Solo se permiten datos simulados; los mensajes pueden observarse, falsificarse, repetirse o perderse. El puerto 1883 no cifra el tráfico. La plantilla no contiene credenciales de broker y se rechazan credenciales en la URL.

QoS 0 no garantiza entrega. El formato no contiene ID de evento, sesión o timestamp de origen: no existe deduplicación demostrable, orden global de sucesos ni total acumulativo entre reinicios. El ID SQL identifica la fila recibida, no un evento único del dispositivo. Los duplicados se guardan como nuevas filas y un mensaje demorado puede convertirse en el último recibido.

El límite de payload se aplica después de que la biblioteca MQTT recibe el paquete. No constituye protección integral contra tráfico hostil del broker. La cola es volátil y el historial no tiene una política automática de retención; volumen/tasa deben evaluarse antes de ampliar la demostración. No se declara el sistema preparado para Internet o producción.

El firmware publica eventos y no se ha confirmado un heartbeat periódico. Por tanto, un dato puede pasar a desactualizado aunque el dispositivo siga conectado. El umbral de 300 segundos es configurable y no equivale a presencia de visitantes en tiempo real.

## Puesta en marcha y comprobación

Los comandos reproducibles para una instalación nueva o existente están en el [README](../README.md). El consumidor solo se habilita con PostgreSQL configurado y el esquema migrado; las credenciales permanecen en `.env`. Respaldar una base existente antes de modificar su esquema.

1. Confirmar proyecto Compose y volumen propios; configurar el tópico y dispositivo del contrato.
2. Aplicar `node server/migrate.mjs --apply` con las variables de la base correcta; `--plan` permite revisar sin conexión.
3. Con `MQTT_ENABLED=true`, comprobar `/api/health`, `/api/iot/status` y `/api/destinations/copan/occupancy`. Copán muestra `sin_datos` hasta recibir un evento.
4. Iniciar Wokwi, esperar conexión y provocar entrada/salida según la guía. Comparar monitor serie, historial y panel React.
5. Identificar simulación y fecha de recepción. Ensayar desconexión y cierre únicamente en una base temporal; no detener servicios activos para inducir fallos.

El panel React y las herramientas del asistente consultan estos endpoints/repositorio. Las reglas originales de compatibilidad turística se conservan.

## Repetición de pruebas

En un entorno Node 22 aislado, sin PG*/OPENROUTER_* del usuario y con MQTT deshabilitado:

```bash
npm ci --ignore-scripts --no-audit --no-fund
MQTT_ENABLED=false npm test
npm run db:migrate -- --plan
npm run build
```

Estos comandos instalan/validan en el entorno escogido; no deben ejecutarse a ciegas dentro de los contenedores activos. Las pruebas de migración usan conexiones falsas y no ejecutan SQL en PostgreSQL. El escenario SIGTERM se verificó en Linux/Node 22.

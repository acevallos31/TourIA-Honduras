# Inteligencia artificial independiente de TourIA Honduras

## Decisión de arquitectura

TourIA React → API Node.js (LXC 121) → OpenRouter o Nous Research (HTTPS).
No usa IDP, su SQL Server, sus cuentas, su endpoint de IA, ni Ollama. Consulte también [Nous Research](NOUS_RESEARCH.md).

Se tomaron como referencia los patrones técnicos de Intelligent Data Platform:
un proveedor conocido con URL fija, credencial de backend, parámetros acotados,
respuesta estructurada, validación de resultados, registro de consumo disponible
y fallback cuando el proveedor está inaccesible. El código es independiente y
vive completamente en el repositorio público de TourIA (sin claves).

### Herramientas del agente

`consultar_destinos`, `consultar_detalle_destino`, `consultar_clima` y
`consultar_ocupacion` consultan fuentes de TourIA. El backend arma el
contexto verificado, OpenRouter elige SOLO una opción del catálogo y de uno a
tres índices de actividades, y Node.js valida esa selección. El texto final
lo construye el backend con presupuesto académico, clima con fuente y
ocupación simulada si existe. No se permite SQL arbitrario ni decisiones
que impliquen reservas.

### Configuración con Docker Secrets (recomendada en CT 121)

En el LXC `touria-app`, como root:

```bash
install -d -m 700 /etc/touria/secrets
umask 077
read -rsp "TourIA OpenRouter API key: " API_KEY
printf '\n'
printf '%s' "$API_KEY" > /etc/touria/secrets/openrouter-api-key
unset API_KEY
# The API image runs as the 'node' user (UID 1000).
# Docker Compose file-backed secrets may keep the host file ownership.
chown 1000:1000 /etc/touria/secrets/openrouter-api-key
chmod 400 /etc/touria/secrets/openrouter-api-key
```

El token debe ser propio de TourIA. No extraer ni copiar credenciales
cifradas ni claves maestras de IDP. En `/opt/touria-honduras/.env` definir:

```dotenv
AI_PROVIDER=openrouter
OPENROUTER_MODEL=
OPENROUTER_ALLOW_PAID_MODELS=false
```

El identificador fijo es OPCIONAL. El endpoint `GET /api/ai/models` consulta el catálogo real y expone modelos de texto capaces de respuestas JSON, precios aproximados y la distinción gratuitos/de pago. El planificador y el chat incorporan un selector dinámico; el modelo elegido se valida contra el catálogo en el backend. `OPENROUTER_MODEL` permite configurar un modelo por defecto sin modificar la interfaz. Para impedir gastos accidentales, la selección de modelos de pago está deshabilitada salvo habilitación explícita `OPENROUTER_ALLOW_PAID_MODELS=true` por el administrador. Los precios publicados no son una factura ni un control de gasto.

Desde `/opt/touria-honduras`:

```bash
docker compose -f compose.yaml -f compose.openrouter-secret.yaml config --quiet
docker compose -f compose.yaml -f compose.openrouter-secret.yaml up -d --build api
curl -fsS http://127.0.0.1:18084/api/capabilities | jq .
curl -fsS http://127.0.0.1:18084/api/ai/models | jq '{total,configurada,permitir_pago,modelos:(.modelos[0:8])}'
```

La configuración de claves se puede gestionar por .env en un laboratorio
aislado, pero la vía anterior evita poner el secreto directamente en
variables de Docker y en la configuración de Compose. No ejecutar
`docker compose down -v`; PostgreSQL debe conservarse.

### Prueba funcional

```bash
curl -fsS http://127.0.0.1:18084/api/health | jq .
curl -fsS http://127.0.0.1:18084/api/capabilities | jq .
curl -fsS http://127.0.0.1:18084/api/recommend \
  -H 'Content-Type: application/json' \
  -X POST -d '{"interes":"Cultura","presupuesto":2500,"dias":2,"incluir_condiciones":true}' \
  | jq '{origen,proveedor,modelo,seleccion_ia,mensaje}'
```

Resultado esperado con OpenRouter real: `origen=llm` y
`proveedor=openrouter`. Si la clave no funciona o falla la respuesta,
se conserva `origen=reglas`, sin inventar resultados.

El endpoint `/api/capabilities` únicamente confirma si hay parámetros
configurados; no prueba disponibilidad ni saldo de OpenRouter. Una
verificación real requiere la solicitud anterior.

### Seguridad y límites

- No exponer el token al navegador ni compartirlo por chat o GitHub.
- La URL del proveedor es fija, evita destinos HTTP arbitrarios.
- Máximo 200 tokens de salida, temperatura baja y 30 s por solicitud.
- No reintentar automáticamente en HTTP 429 para evitar eludir cuotas.
- No registrar prompts, claves ni conversaciones en los logs del proveedor.
- El servicio devuelve solo selecciones válidas; un resultado fuera del
  catálogo se rechaza y se responde por reglas.
- Revisar el gasto en el panel de OpenRouter; esta versión no tiene
  presupuesto global garantizado ni control de costos persistente.
- Open-Meteo y MQTT son fuentes independientes. La ausencia de datos IoT
  reales debe seguir indicándose como simulación.

## Referencias de código

- `server/ai/openrouter.mjs`: configuración y llamada al proveedor.
- `server/assistant.mjs`: herramientas turísticas y construcción del plan.
- `server/index.mjs`: endpoints `/api/assistant` y `/api/recommend`.
- `compose.openrouter-secret.yaml`: montaje del secreto en el contenedor API.
- `tests/openrouter.test.mjs`: validaciones sin consumir tokens.

# Nous Research — segundo proveedor IA de TourIA

TourIA puede usar **OpenRouter o Nous Research** directamente desde el
backend Node.js. Ambos tienen credenciales, catálogos y registros de
proveedor separados. **IDP no participa ni presta servicios.**

## Integración

- `GET /api/ai/providers`: proveedores disponibles y estado de credenciales.
- `GET /api/ai/models?proveedor=openrouter`: catálogo de OpenRouter.
- `GET /api/ai/models?proveedor=nous`: catálogo de Nous Research.
- `POST /api/assistant` y `POST /api/recommend`: pasan `proveedor_ia`
  (`openrouter` o `nous`) y `modelo_ia` validado en el backend.
- Chat: `https://inference-api.nousresearch.com/v1/chat/completions`
- Catálogo: `https://inference-api.nousresearch.com/v1/models`

Estas rutas son del servicio de inferencia de Nous Research y no requieren
conexión a Intelligent Data Platform. Si falla el proveedor, TourIA conserva
su motor de reglas. No hay failover automático a otro proveedor con costo.

## Configuración en LXC 121

Crear clave Nous Research independiente (no la de OpenRouter ni de IDP)
en el panel del proveedor. Instalar el secreto fuera del repositorio:

```bash
install -d -m 700 /etc/touria/secrets
umask 077
read -rsp "Nous Research API key: " NOUS_KEY
printf '\n'
printf '%s' "$NOUS_KEY" > /etc/touria/secrets/nous-api-key
unset NOUS_KEY
chown 1000:1000 /etc/touria/secrets/nous-api-key
chmod 400 /etc/touria/secrets/nous-api-key
```

En `.env`, sin cambiar la configuración de PostgreSQL:

```dotenv
AI_PROVIDER=nous
NOUS_MODEL=
NOUS_ALLOW_PAID_MODELS=false
NOUS_ALLOW_UNPRICED_MODELS=false
```

La API Nous puede devolver modelos sin precios públicos en su respuesta
`/models`. Por defecto se **bloquean** hasta recibir autorización
del administrador. Tras verificar las tarifas en el panel Nous, establecer
`NOUS_ALLOW_UNPRICED_MODELS=true` para permitirlos. Esa opción **no**
significa que sean gratuitos; pueden generar cargos. Los modelos con
tarifa positiva conocida requieren `NOUS_ALLOW_PAID_MODELS=true`.

Desplegar Nous como proveedor principal:

```bash
cd /opt/touria-honduras
docker compose -f compose.yaml -f compose.nous-secret.yaml config --quiet
docker compose -f compose.yaml -f compose.nous-secret.yaml up -d --no-deps --build api frontend
curl -fsS http://127.0.0.1:18084/api/ai/models?proveedor=nous | jq '{total,configurada,modelos:(.modelos[0:5])}'
```

Si se habilitan **ambos** secretos (también
`compose.openrouter-secret.yaml`), el selector permite cambiar de
proveedor y de modelo desde la interfaz sin reiniciar la API. El orden
de los overrides determina el proveedor predeterminado; el frontend
ofrece ambos. No se deben eliminar volúmenes PostgreSQL.

## Pruebas de aceptación

1. El catálogo Nous debe devolver al menos un modelo disponible.
2. La selección de modelo se valida contra el catálogo y la política de pago.
3. Una consulta con `proveedor_ia=nous` devuelve
   `origen=llm, proveedor=nous` **solo** si Nous devuelve JSON válido
   con un destino y actividades realmente presentes en TourIA.
4. Ante HTTP 401, 402, 429, timeout o respuesta incompatible, TourIA
   debe devolver `origen=reglas` sin inventar recomendaciones generativas.
5. El selector y los logs nunca exhiben credenciales de API.

El catálogo y la inferencia reales dependen de contar con una API Key
activa de Nous Research; las pruebas de GitHub no consumen tokens.

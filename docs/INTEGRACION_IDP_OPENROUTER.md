# TourIA con OpenRouter centralizado en IDP

## Arquitectura

TourIA React → API Node.js (LXC 121) → IDP (VM 102) → OpenRouter.

La API de TourIA obtiene el catálogo, clima y ocupación de sus fuentes propias,
construye un contexto limitado y solicita **solo una selección de destino y
actividades** a IDP. IDP usa las credenciales cifradas del registro existente
y registra intentos por el usuario de servicio `touria-service`.
TourIA valida los índices recibidos y construye el texto final de forma local,
sin dejar que el proveedor invente datos de disponibilidad, precios o aforo.

No se reutiliza `/api/ai/chat` (ventas WWI) ni sus herramientas analíticas.

## Requisitos de infraestructura

1. La VM 102 debe tener el gateway de TourIA implementado y desplegado
   desde la rama/PR correspondiente de Intelligent-Data-Platform.
2. En la consola administrativa de IDP, OpenRouter debe tener modelo y
   credencial **habilitados y probados**. Una respuesta HTTP 200 de la página
   IDP NO es una prueba de inferencia.
3. IDP debe tener cuenta de servicio `touria-service` (viewer) y secreto
   para autenticación de servidor a servidor.
4. Guardar el mismo token hexadecimal de 32 bytes en ambos equipos, siempre
   **fuera de Git**. Archivo IDP:
   `/etc/intelligent-data-platform/docker-secrets/touria-service-token.key`.
   Archivo LXC:
   `/etc/touria/secrets/idp-service-token.key`.
   Recomendación: propietario root y permisos 600. No imprimir ni copiar el token
   dentro de un chat, log, frontend o repositorio.

## Habilitar en LXC 121

No usar la opción durante el primer despliegue mientras IDP no esté preparado.
El archivo `compose.idp-ai.yaml` es **opt-in** y conserva PostgreSQL actual.

```bash
cd /opt/touria-honduras
docker compose -f compose.yaml -f compose.idp-ai.yaml config --quiet
docker compose -f compose.yaml -f compose.idp-ai.yaml build api
docker compose -f compose.yaml -f compose.idp-ai.yaml up -d --no-deps api
curl -fsS http://127.0.0.1:18084/api/capabilities | jq .
```

La ruta HTTPS es `https://idp.nocpbx.com/api/integrations/touria/select`.
Debe ser accesible desde el contenedor **API Docker**, no solo desde el host
LXC. El tráfico usa TLS y token Bearer; el servidor no acepta URLs arbitrarias.

En los primeros ensayos dejar `MQTT_ENABLED=false` si todavía no está
validado. La salida de `/api/assistant` y `/api/recommend` indica
`origen=llm` y `proveedor=openrouter-via-idp` únicamente con una
selección real exitosa; de lo contrario identifica respaldo `reglas`.

## Comprobación

```bash
curl -fsS http://127.0.0.1:18084/api/health | jq .
curl -fsS http://127.0.0.1:18084/api/capabilities | jq .
curl -fsS -X POST http://127.0.0.1:18084/api/recommend \
  -H 'Content-Type: application/json' \
  -d '{"interes":"Cultura","presupuesto":2500,"dias":2,"incluir_condiciones":true}' \
  | jq '{origen,proveedor,modelo,seleccion_ia}'
```

Un error de disponibilidad de IDP u OpenRouter no debe detener el catálogo,
PostgreSQL, RA ni IoT. La respuesta de recomendaciones regresa a reglas.

**No ejecutar `docker compose down -v`**: eliminaría el volumen PostgreSQL.

## Límites

- Compartimos proveedor y controles de credenciales, no datos SQL del ETL.
- La cuota centralizada y el coste OpenRouter deben supervisarse en IDP.
- No abrir puertos de SQL Server ni PostgreSQL.
- El token debe poder rotarse; una clave comprometida requiere revocar el
  secreto en ambos servicios y reiniciarlos de forma coordinada.
- La conexión al dominio público es un enlace transitorio. Para aislamiento
  avanzado, migrar a un endpoint privado TLS y autorizar solo el CT 121.

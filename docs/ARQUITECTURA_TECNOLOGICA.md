# Arquitectura tecnológica de TourIA Honduras

## Diseño

Arquitectura web modular de tres capas, no microservicios independientes. Proxmox VE (pve02), LXC Debian 12, Docker Compose. Nginx sirve React y actúa como proxy hacia Node.js; PostgreSQL 17 conserva catálogo y mediciones.

```mermaid
flowchart TD
 U[Usuario navegador] --> F[React / Vite / Nginx]
 F --> A[API REST Node.js]
 F --> R[WebAR: A-Frame y AR.js]
 R --> C[Camara y marcador Hiro]
 A --> D[(PostgreSQL)]
 A --> L[OpenRouter / Nous Research]
 A --> W[Open-Meteo]
 I[ESP32 simulado Wokwi] --> M[Broker MQTT]
 M --> A
```

## Dependencias declaradas

| Componente | Tecnología |
|---|---|
| Frontend | React y React DOM ^19.1.1 |
| Compilación | Vite ^6.3.5 |
| Backend | Node.js >=20, módulos ES, API HTTP y Fetch |
| Base de datos | PostgreSQL 17, pg ^8.16.3 |
| IoT | mqtt 5.17.0, MQTT, JSON |
| RA | A-Frame, AR.js, Three.js (motor de A-Frame), WebGL |
| Infraestructura | Nginx, Docker Compose, Debian 12, Proxmox |
| Calidad | node:test, Git, GitHub Actions |

Las versiones con ^ son rangos de package.json, no versiones instaladas exactas. Las versiones de las bibliotecas RA vendorizadas no se afirman aquí.

## Cámara y realidad aumentada

La página public/ar/camera.html carga localmente /vendor/aframe/aframe.min.js y /vendor/arjs/aframe-ar.js. AR.js utiliza la cámara del navegador (MediaDevices/getUserMedia), detecta el patrón Hiro y estima su pose. A-Frame organiza la escena y Three.js/WebGL renderizan los objetos sobre el vídeo. Se requiere permiso de cámara y contexto seguro HTTPS o localhost. public/ar/preview.html ofrece una alternativa 3D sin cámara. Los modelos son conceptuales; GLB es un formato binario glTF para recursos 3D, incluido el Altar M opcional. No se afirma seguimiento de manos ni reconstrucción arqueológica exacta.

## IA generativa

El backend utiliza proveedores externos OpenRouter y Nous Research, sin Ollama ni dependencia operativa de IDP. Las claves permanecen en el servidor. El catálogo de modelos aplica restricciones de precios.

- Planificador: selección estructurada JSON validada y fallback determinista.
- Chat (/api/assistant): historial acotado, catálogo turístico y contexto de condiciones cuando corresponde; respuesta natural del LLM. Un fallo del proveedor no se disfraza como respuesta por reglas.
- No se afirma selección autónoma de herramientas ni reserva de servicios.

PR #15: https://github.com/acevallos31/TourIA-Honduras/pull/15. GitHub Actions #38 aprobó pruebas unitarias, compilación React, construcción de imagen API y permisos de arranque. La validación con credenciales reales y el despliegue actualizado deben comprobarse en el servidor.

## IoT y clima

ESP32 simulado en Wokwi publica mediciones MQTT. El servicio Node.js valida mensajes, se reconecta, persiste mediciones en PostgreSQL y expone estado y ocupación. No representa aforo físico certificado. Open-Meteo proporciona temperatura, lluvia y pronóstico de siete días por coordenadas, con caché de diez minutos.

## Referencias técnicas

- https://react.dev/
- https://vite.dev/
- https://nodejs.org/
- https://www.postgresql.org/
- https://node-postgres.com/
- https://aframe.io/
- https://ar-js-org.github.io/AR.js-Docs/
- https://threejs.org/
- https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia
- https://openrouter.ai/docs
- https://open-meteo.com/
- https://github.com/mqttjs/MQTT.js
- https://docs.wokwi.com/
- https://docs.docker.com/compose/

Consultar también [RA](AR_EXPERIENCE_V2.md), [IoT](IOT_BACKEND.md), [OpenRouter](OPENROUTER_TOURIA.md) y [demostración](DEMO_DAY.md).

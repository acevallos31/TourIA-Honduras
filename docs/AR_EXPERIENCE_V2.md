# TourIA Honduras — Arquitectura y realidad aumentada v2

## Arquitectura del sistema

```mermaid
flowchart TD
 U[Navegador móvil o escritorio] -->|HTTPS| N[Nginx / React 19]
 N -->|API HTTP interna| A[Node.js 22]
 A --> P[(PostgreSQL 17)]
 A --> W[Open-Meteo]
 A --> L[OpenRouter o Nous Research]
 I[ESP32 simulado en Wokwi] --> M[Broker MQTT]
 M --> A
 N --> V[Visores AR estáticos]
 V --> F[A-Frame 1.6.0 / WebGL]
 V --> R[AR.js 3.4.8 / ARToolKit]
 R --> C[Cámara local y marcador Hiro]
 F --> G[Geometría procedural compartida]
```

Despliegue: Docker Compose dentro del LXC Debian 12 en Proxmox. Nginx sirve el frontend compilado por Vite y los recursos locales, y actúa como proxy de /api/. Node valida solicitudes y mantiene las credenciales de IA fuera del navegador. PostgreSQL almacena catálogo y datos IoT. El módulo AR no requiere nuevas tablas ni llamadas a IA.

## Bibliotecas y responsabilidades

| Tecnología | Función |
|---|---|
| React 19 | Interfaz y selección de destinos |
| Vite | Compilación del frontend |
| Node.js 22 | API HTTP y lógica de negocio |
| pg | Acceso parametrizado a PostgreSQL |
| mqtt.js | Recepción de telemetría MQTT |
| A-Frame 1.6.0 (MIT) | Escenas 3D y primitivas WebGL |
| AR.js 3.4.8 (MIT) | Seguimiento del marcador Hiro |
| ARToolKit (LGPLv3 con excepción) | Detección y pose del patrón |
| Web MediaDevices | Permiso y acceso a cámara en contexto seguro |
| Nginx | Servidor estático y proxy |
| Docker Compose | Orquestación de servicios |

Versiones exactas de dependencias npm: package-lock.json. Avisos de terceros: LICENCIAS.md y public/vendor/. Referencias: https://aframe.io/docs/1.6.0/ y https://ar-js-org.github.io/AR.js-Docs/.

## Flujo de realidad aumentada

1. React presenta la fotografía real del destino y su crédito mediante DestinationPhoto y PhotoCredit.
2. El usuario elige cámara RA o vista 3D independiente.
3. camera.html solicita permiso tras una acción del usuario. AR.js estima la pose del marcador Hiro y A-Frame dibuja la maqueta sobre el vídeo local.
4. scenes.js comparte geometría entre preview.html y camera.html. camera.js permite seleccionar puntos educativos, girar y restablecer la maqueta.
5. Al abandonar la página se detienen las pistas de cámara. El código de este módulo no envía imágenes de cámara a la API.

## Modelos y alcance

Copán: escalinatas y detalles de mampostería; Omoa: almenas y detalles de torres; Pico Bonito: volúmenes montañosos redondeados, vegetación, río y cascada. Son geometrías originales procedurales, no modelos GLB, texturas fotográficas ni reconstrucciones topográficas o arqueológicas exactas. No se añadieron modelos externos ni dependencias nuevas. Las fotos conservan sus licencias individuales.

## Validación y entrega

- Ejecutar npm test y npm run build; comprobar los tres destinos y fallback de ID inválido.
- En HTTPS, abrir cada cámara en iOS Safari y Android Chrome; autorizar cámara, enfocar Hiro, comprobar detección/pérdida, movimiento, puntos educativos y salida.
- Verificar fotografía, crédito y enlace alternativo 3D en escritorio y móvil.
- Registrar capturas y resultados reales en PRUEBAS_Y_EVIDENCIAS.md. La prueba física de cámara queda pendiente hasta disponer del dispositivo; no se afirma compatibilidad validada.
- La rúbrica exige Image Tracking o equivalente aprobado; confirmar con el docente la aceptación del patrón Hiro.

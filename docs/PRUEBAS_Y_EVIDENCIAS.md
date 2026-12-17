# Evidencias de la versión desplegada

Fecha: 16 de diciembre de 2026. Rama: `mejora/integracion-tecnologias-emergentes`; cierre local sin commit ni push. Entorno: Docker Desktop, proyecto `touria-hn-local`, **http://127.0.0.1:18084**.

Se aplicó la migración IoT tras respaldar la base. PostgreSQL mantuvo contenedor y volumen; únicamente se reconstruyeron API/frontend. La captura AR corresponde al ajuste final de escala e interacción. No se declara una URL pública en Internet.

## Comprobación funcional integral

| Escenario | Resultado observado | Evidencia |
|---|---|---|
| Portada y propuesta | Portal navegable con CTA | [Inicio](evidencias/inicio.png) |
| Ocho destinos / fotografías | Ocho tarjetas, imágenes locales y detalle con clima | [Catálogo](evidencias/catalogo.png), [ficha](evidencias/detalle.png), [créditos](evidencias/creditos.png) |
| Planificador | Cultura, L 2000, dos días; compatibilidad y condiciones consultadas | [Planificador](evidencias/planificador.png) |
| Asistente Ollama (evidencia histórica de Heber) | Respuesta registrada en el entorno anterior, no demuestra OpenRouter ni el despliegue de pve02. La integración actual de OpenRouter requiere una prueba nueva. | [IA](evidencias/asistente.png) |
| Reglas | Pregunta para completar preferencias identificada por reglas | [Reglas](evidencias/asistente-reglas.png) |
| Clima | Consulta real de Open-Meteo a través del backend, con fuente y fecha | Ficha y condiciones del planificador |
| IoT activo | API conectada y suscrita al broker; PostgreSQL disponible. Copán sin mediciones, identificado como tal | [Panel](evidencias/iot.png) |
| Escritura IoT | Broker público → consumidor → PostgreSQL temporal: cero, entrada, salida, más de 100% y sincronización; NO prueba del ESP32 | Registro de la fase de integración conservado por el responsable fuera de Git |
| Tres maquetas 3D | Renderizado, encuadre, zoom y giro funcionales | [Copán](evidencias/3d-copan.png), [Omoa](evidencias/3d-omoa.png), [Pico Bonito](evidencias/3d-pico.png) |
| AR y propósito | Hiro reconocido con cámara sintética; clic sobre una pieza, selección explicativa y giro ejecutados | [AR](evidencias/ar.png), [registro](evidencias/ar-validacion.json) |
| Responsive | 320, 390, 820 y 1440 px sin desbordamiento | [Móvil](evidencias/movil-planificador.png), [registro visual](evidencias/visual.json) |
| Recursos locales | Sin peticiones externas desde el navegador durante la revisión; integraciones externas consultadas por backend | Registro visual: errores vacíos y peticiones externas vacías |

La suite anterior aprobó **176 pruebas**. Los cuatro casos pertinentes del asistente se revalidaron después del ajuste estructurado. En este cierre se priorizó el recorrido funcional desplegado y la compilación Docker; no se repitió la suite completa sin necesidad.

## Portal web y estrategia de marketing

Fecha: 17 de diciembre de 2026. Rama: `feature/portal-marketing`. Mismo entorno Docker; se aplicó la migración `002_contacto.sql` y se reconstruyeron API y frontend.

| Escenario | Resultado observado | Evidencia |
|---|---|---|
| Botón de acceso | «Nuestra propuesta» visible en el encabezado del portal en escritorio y móvil, enlaza a `/propuesta` | [Portal](evidencias/portal-boton-propuesta.png) |
| Secciones de la propuesta | Video de presentación, misión y visión, estrategia de marketing y contacto | [Detalle por sección](PORTAL_Y_MARKETING.md#43-evidencias) |
| Video | MP4 de 1280 × 720 y 142 s servido por Nginx con `video/mp4` y rangos (`206`); se puede adelantar de 0 a 142 s, tiene controles y no se reproduce solo. Al elegir «Mercado objetivo» el video pasa a 1:05 y ese capítulo queda marcado. Reproducción en Chrome sin fotogramas perdidos | [Capítulo elegido](evidencias/propuesta-video-capitulo.png), [fotogramas por capítulo](evidencias/propuesta-video-escenas.png), [registro](evidencias/propuesta-validacion.json) |
| Enlaces | Anclas internas existentes, rutas con estado 200 y anclas del portal (`#planificador`, `#ra`, `#explorar`) presentes | [Registro](evidencias/propuesta-validacion.json) |
| Formulario de contacto | Envío vacío: error en el campo y foco en él. Envío válido: `201`, confirmación con número de registro y fila en `solicitudes_contacto`. La fila de prueba se eliminó | [Validación](evidencias/propuesta-contacto-validacion.png), [envío](evidencias/propuesta-contacto-enviado.png) |
| API de contacto | Correo inválido → `400` con `campo: "correo"`; `GET` → `405` | Comprobación con `curl` sobre el despliegue |
| Responsive | Portal y `/propuesta` sin desbordamiento horizontal en 320, 390, 820, 1024 y 1440 px | [Registro](evidencias/propuesta-validacion.json), [móvil](evidencias/propuesta-movil.png) |
| Consola | Sin errores ni excepciones durante el recorrido | [Registro](evidencias/propuesta-validacion.json) |

Suite automatizada: **211 pruebas**, 28 de ellas para la validación, la API, el limitador, el repositorio y el cliente de contacto, y 7 para el empaquetador MP4 y el guion del video. En Linux (contenedor `node:22-alpine`) aprobaron las 211. En el anfitrión Windows aprobaron 210: la prueba de cierre por `SIGTERM` falla porque Windows termina el proceso sin ejecutar su manejador de señales. Esa falla existía antes de estos cambios.

## Tramos físicos pendientes de observación

El intento automatizado anterior de Wokwi no produjo mediciones. No se atribuyen al ESP32 los eventos de un publicador de software. La base activa conserva el estado sin datos hasta que llegue un mensaje real del piloto. La secuencia exacta A→B/B→A y la confirmación monitor serie → React están en [DEMO_DAY.md](DEMO_DAY.md).

El reconocimiento e interacción AR se comprobaron usando un video sintético de Hiro, sin acceder a la cámara física. La prueba física debe mostrar el marcador y la superposición, mover el papel, seleccionar una pieza y registrar el resultado. No se entrega este ensayo sintético como evidencia de cámara real.

El docente debe confirmar la aceptación de seguimiento por patrón Hiro como mecanismo equivalente a Image Tracking. Su aprobación, la grabación física y el video final no se presumen.

## Capturas y video

Las capturas principales anteriores de `docs/evidencias/` pertenecen al portal desplegado. Las nuevas de `docs/evidencias/guias/` corresponden a una vista local aislada, sin un nuevo despliegue remoto. No contienen `.env`, contraseñas ni respaldos. El marcador está en [PDF A4](../public/ar/assets/marcador-hiro-a4.pdf). La [guía de Demo Day](DEMO_DAY.md) incluye el guion de grabación de 3–4 minutos y la preparación de cámara real. El equipo debe añadir el enlace del video después de grabarlo y publicarlo con acceso al docente.

## Guías y diagramas · 17/12/2026

Rama `mejora/guias-turisticas-diagramas-interactivos`, base `fb8fa54`: build de Vite correcto y **192/192 pruebas aprobadas** en Node 22/Linux, sin fallos ni omisiones. Se comprobaron las ocho guías en escritorio y móvil, sus imágenes, navegación desde tarjetas/recomendaciones y créditos separados. Los dos diagramas pasaron las cuatro compuertas de Archify y su selección/explicación de nodos se comprobó sin conexión. [Capturas y alcance de la validación](evidencias/guias/README.md). No se repitieron pruebas físicas de cámara/Wokwi ni inferencias reales de los proveedores en esta mejora.

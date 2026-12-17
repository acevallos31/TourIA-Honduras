# Guía breve de Demo Day

## Preparación

1. Iniciar TourIA en el CT 121 con Docker Compose, siguiendo el [README](../README.md). Abrir mediante HTTPS cuando se demuestre cámara desde un móvil. La URL local de diagnóstico es **http://127.0.0.1:18084** desde el LXC.
2. Abrir el portal, el [proyecto Wokwi](https://wokwi.com/projects/483442755384051713) y la experiencia AR de Copán. El clima y el broker público necesitan Internet. Para mostrar IA real, verificar previamente que OpenRouter esté configurado y que la respuesta lleve origen `llm`; la latencia depende del proveedor.
3. Imprimir el [marcador Hiro A4](../public/ar/assets/marcador-hiro-a4.pdf) al 100%, sin recortar ni deformar, con buen contraste y papel mate. También puede mostrarse desde otra pantalla.
4. Preparar una cámara real y luz uniforme. Cerrar otras aplicaciones que usen la cámara. En este PC se admite localhost; para un teléfono que acceda a otro equipo se necesita una URL HTTPS configurada por el responsable. No sirve el localhost del teléfono para acceder al PC.
5. Confirmar con el docente la aceptación del seguimiento por patrón Hiro como mecanismo equivalente a Image Tracking (§6.1 de la rúbrica). No se afirma que exista esa aprobación.

## Demostración de 4–5 minutos

| Tiempo aproximado | Acción y explicación |
|---|---|
| 0:00–0:30 | Problema, público y propuesta de valor. Presentar el alcance como MVP académico |
| 0:30–1:05 | Explorar ocho destinos y filtrar Cultura; abrir una ficha, su fotografía y clima con fecha/fuente |
| 1:05–1:50 | Planificar Cultura, L 2000, dos días, interés en Copán Ruinas. Mostrar compatibilidad, condiciones y etiqueta del origen |
| 1:50–2:20 | En Conversar, escribir «Hola, quiero viajar» para ver la pregunta por reglas; completar presupuesto, días e interés para obtener una selección con OpenRouter si está habilitado, o por reglas si no lo está |
| 2:20–3:00 | Ejecutar una entrada/salida en Wokwi y observar la medición en el panel IoT |
| 3:00–4:10 | Mostrar la maqueta 3D, iniciar AR real, reconocer Hiro y explorar sus partes |
| 4:10–4:40 | Distinguir integraciones reales, datos simulados y alcance; mostrar repositorio/documentación y cerrar con el CTA del portal |

## Secuencia exacta de IoT

1. En Wokwi, iniciar la simulación y esperar en el monitor serie **«MQTT conectado correctamente»**. El programa está también en `iot/wokwi/`.
2. Mantener pulsado A verde (GPIO 25) unos 200 ms y soltar; antes de cinco segundos, pulsar B rojo (GPIO 26) otros 200 ms. Debe publicarse `entrada`.
3. En TourIA, abrir **Ocupación IoT** y esperar hasta diez segundos. Verificar visitantes, evento, dispositivo y fecha. La captura debe mostrar que son datos simulados.
4. Pulsar B y después A con los mismos tiempos. Debe publicarse `salida` y disminuir visitantes. Cero es un valor válido, distinto de no tener datos.
5. Si no aparece, revisar monitor serie, `/api/iot/status` y conexión a Internet. No atribuir mensajes de un publicador de software al ESP32. No guardar ni modificar el proyecto remoto solo para producir evidencia.

## Secuencia exacta de AR con cámara real

1. En **Realidad aumentada**, seleccionar Copán y abrir **Cámara RA**. Pulsar **Iniciar cámara RA** y conceder permiso de cámara.
2. Enfocar el marcador Hiro completo y plano, inicialmente a unos 30–60 cm; ajustar la distancia hasta que aparezca «Marcador detectado». La distancia es una recomendación práctica para la prueba, no una medición del sistema.
3. La maqueta debe aparecer sobre la imagen de cámara. Mover suavemente el papel para ver que el objeto sigue el marcador.
4. Pulsar **Acceso frontal**: los escalones cambian de color y se muestra su explicación. También se puede tocar una parte de la maqueta para seleccionarla.
5. Pulsar **Girar 45°** para inspeccionar el frente y **Restablecer** para volver. La interacción permite comprender la representación antes de explorar el destino.
6. Retirar el marcador: el contenido debe dejar de seguirlo y los controles se deshabilitan. Reenfocarlo para recuperar el seguimiento.
7. Repetir con Omoa o Pico Bonito si queda tiempo. Los modelos son conceptuales y no levantamientos patrimoniales.

Limitaciones: permiso denegado, cámara ocupada, reflejos, poca luz, desenfoque, marcador recortado o demasiado inclinado y falta de WebGL. El visor 3D permite explorar sin cámara, pero **no sustituye la evidencia de AR** exigida por la rúbrica. Una cámara sintética prueba reconocimiento e interacción en el navegador; la toma física debe identificarse como prueba separada.

## Video de respaldo, 3–4 minutos

Grabar pantalla a 1080p, navegador sin herramientas de desarrollo ni archivos `.env` abiertos. Usar el guion anterior con transiciones breves y narración. Mostrar una respuesta real con la etiqueta de OpenRouter (solo cuando la API lo confirme), un evento MQTT reflejado en React y una toma donde se vean cámara, marcador y selección de una parte aumentada. Para AR física, otra persona puede grabar el papel y la pantalla; no hace falta mostrar rostros.

Conservar fecha y versión demostrada. Identificar «ocupación simulada», «maqueta conceptual» y cualquier tramo no verificado. No montar una simulación sintética como si fuera cámara física ni editar una captura para declarar éxito. Si Wokwi falla durante la exposición, mostrar evidencia previa identificada y explicar el estado del servicio.

Antes de entregar, el equipo añade sus integrantes y aportes reales, la URL del repositorio publicada por el responsable, el enlace del video con permiso de lectura al docente y la evidencia de aprobación del mecanismo AR. Entregar los materiales en Aula Virtual según las condiciones del docente. No hay publicación ni envío automático desde TourIA.

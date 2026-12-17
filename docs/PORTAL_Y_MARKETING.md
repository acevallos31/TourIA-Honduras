# Portal web y estrategia de marketing

Fase 4 del proyecto integrador (5 puntos, semana de referencia 8). Este documento resume cómo TourIA Honduras presenta la iniciativa en un canal digital coherente con su identidad, su propuesta de valor y su mercado objetivo. La versión navegable está en la página **`/propuesta`** del portal, organizada en cuatro partes:

1. **Video de presentación** (2:22) con capítulos: identidad, problema y solución, mercado, posicionamiento, mensajes, canales, plan y embudo.
2. **01 Misión y visión**, con los valores de la empresa.
3. **02 Estrategia de marketing** en seis preguntas: a quién, cómo nos posicionamos, qué decimos, dónde, cuándo y cómo medimos.
4. **03 Contacto**: formulario «Solicitar información».

## Acceso a la versión demostrable

- Portal: **http://127.0.0.1:18084**, en el equipo de exposición (Docker Desktop, proyecto `touria-hn-local`). Es una dirección local, no una publicación en Internet.
- Página de propuesta y marketing: **http://127.0.0.1:18084/propuesta**, accesible desde el botón **«Nuestra propuesta»** del encabezado y desde el pie del portal.
- Video: **http://127.0.0.1:18084/video/touria-propuesta.mp4** (también se reproduce dentro de `/propuesta`).
- El formulario de contacto requiere la migración `002_contacto.sql`. En una instalación existente basta con repetir el paso de migración del [README](../README.md); solo se aplican las migraciones pendientes.

## Misión, visión y valores

**Misión.** Ayudar a los viajeros nacionales a descubrir y planificar escapadas por Honduras de forma sencilla y confiable, reuniendo en un solo lugar destinos, costos orientativos, clima y experiencias digitales con inteligencia artificial y realidad aumentada.

**Visión.** Ser la plataforma de referencia para planificar el turismo interno en Honduras, reconocida por su información transparente y por acercar a las personas a los destinos y emprendimientos locales mediante la tecnología.

**Valores.** Transparencia (fuente de cada dato y aclaración de lo estimado o simulado), orgullo local (promover un turismo interno responsable), innovación útil (IA y realidad aumentada cuando ayudan a decidir mejor) y cercanía (el idioma del viajero y su día a día).

## Video de presentación

`public/video/touria-propuesta.mp4`: MP4 H.264 de 1280 × 720 a 30 fps, 2 minutos y 22 segundos, unos 15 MB, con su póster `touria-propuesta-poster.jpg`. No tiene audio: todo el contenido aparece como texto en pantalla y se resume en las secciones de la página. Las fotografías de destinos muestran su autor y su licencia mientras aparecen.

| Capítulo | Inicio | Contenido |
|---|---|---|
| Bienvenida | 0:00 | Nombre, lema y descripción de TourIA |
| Misión, visión y valores | 0:06 | Lo que hacemos, hacia dónde vamos y lo que nos guía |
| Problema y solución | 0:27 | Tres problemas, cuatro componentes de la solución, propuesta de valor y cómo funciona |
| Identidad visual | 0:57 | Logotipo, tipografías, paleta y tono de voz |
| Mercado objetivo | 1:05 | Segmento, necesidades y dos perfiles ilustrativos |
| Posicionamiento | 1:22 | Declaración, pilares y comparación cualitativa |
| Mensajes y canales | 1:39 | Tres mensajes clave y seis canales con su justificación |
| Plan y embudo | 1:57 | Plan de cuatro semanas, embudo y métricas |
| Cierre | 2:15 | Llamada a la acción y notas de transparencia |

En la página, cada capítulo es un botón que lleva el video a ese punto. El video se genera desde el código: `scripts/video/escenas.js` dibuja cada escena en un canvas con el contenido de `src/data/proposal.mjs`, y `npm run video` lo codifica en Chrome sin interfaz (WebCodecs) y escribe el MP4 y el póster. La lista de escenas y sus duraciones está en `src/data/video.mjs`; `scripts/video/render.html` permite revisar la composición en el navegador.

## 4.1 Requerimientos del portal web

| Requerimiento | Cómo se cumple | Evidencia |
|---|---|---|
| Portal accesible en un entorno de demostración | Portal React servido por Nginx en Docker; `/propuesta` resuelta por la misma aplicación | [Portal con botón](evidencias/portal-boton-propuesta.png) |
| Nombre, identidad visual y descripción | Encabezado con logotipo y video de presentación: nombre, lema, logotipo, tipografías, paleta y tono de voz | [Video en la página](evidencias/propuesta-video.png), [escenas del video](evidencias/propuesta-video-escenas.png) |
| Problema y solución | Capítulo «Problema y solución» del video: tres problemas del viajero y cuatro componentes de la solución | [Escenas del video](evidencias/propuesta-video-escenas.png) |
| Propuesta de valor y beneficios | Declaración de valor y cuatro beneficios en el video; misión, visión y valores en la sección 01 | [Misión y visión](evidencias/propuesta-mision.png) |
| Llamada a la acción | «Planear mi aventura» y «Solicitar información» junto al video, cierre del video y botón «Nuestra propuesta» en el portal | [Video en la página](evidencias/propuesta-video.png) |
| Navegación, jerarquía y legibilidad | Menú de secciones con la sección activa resaltada, capítulos del video, numeración 01 a 03, enlace «Saltar al contenido» y textos con contraste suficiente | [Capítulo elegido](evidencias/propuesta-video-capitulo.png), [validación](evidencias/propuesta-validacion.json) |
| Enlaces y elementos interactivos | Todas las anclas internas existen, las rutas responden 200, las anclas del portal (`#planificador`, `#ra`, `#explorar`) existen y cada capítulo lleva el video a su punto | [Validación](evidencias/propuesta-validacion.json) |
| Móvil y escritorio | Sin desbordamiento horizontal en 320, 390, 820, 1024 y 1440 px, en el portal y en `/propuesta`; el video y los capítulos se apilan en móvil | [Móvil](evidencias/propuesta-movil.png), [móvil estrategia](evidencias/propuesta-movil-estrategia.png) |
| Contacto o mecanismo de interacción | Formulario «Solicitar información» que guarda la solicitud en PostgreSQL mediante `POST /api/contact` | [Validación del formulario](evidencias/propuesta-contacto-validacion.png), [envío](evidencias/propuesta-contacto-enviado.png) |

## 4.2 Estrategia de marketing

**Objetivo:** que turistas nacionales de 20 a 40 años descubran TourIA y generen su primera recomendación durante el primer mes de lanzamiento. **Métrica principal:** recomendaciones completadas. La sección 02 de `/propuesta` resume la estrategia; el video la desarrolla escena por escena.

### Mercado objetivo

**Segmento principal:** turistas nacionales de 20 a 40 años que viven en San Pedro Sula, Tegucigalpa o La Ceiba y planifican escapadas de uno a tres días con un presupuesto definido (L 850 a L 5,200 por persona según el catálogo académico).

**Características:** viajan en fines de semana largos, feriados y vacaciones cortas; organizan el viaje en pareja, con amigos o en familia; descubren destinos en redes sociales y comparten planes por mensajería; usan sobre todo el teléfono; les atraen la playa, la cultura y la naturaleza.

**Necesidades:** comparar rápido, estimar el costo, confiar en los datos e inspirarse antes de ir.

**Segmento secundario:** comunidades universitarias. **A futuro:** operadores y oficinas municipales de turismo que aporten información verificada (fuera del prototipo).

El video incluye dos perfiles ilustrativos (Daniela, 27, de San Pedro Sula, y Carlos, 35, de Tegucigalpa). Son personas ficticias construidas a partir de la hipótesis de segmentación, no entrevistas.

> La segmentación proviene del avance de marketing y es una **hipótesis**. Se validaría con entrevistas breves y con las métricas de uso del portal.

### Posicionamiento

> Para **turistas nacionales que planifican escapadas con tiempo y presupuesto limitados**, TourIA Honduras es **el portal de turismo inteligente** que compara destinos y recomienda opciones según sus criterios. A diferencia de buscar en redes sociales o acudir a una agencia, TourIA reúne **costos orientativos, clima con fuente y exploración 3D y RA** en un solo lugar, e indica siempre si la recomendación proviene de la IA o de las reglas del catálogo.

Pilares: **transparente**, **personalizado**, **visual** y **local**. El video compara TourIA de forma cualitativa con las redes sociales, los buscadores y blogs, y las agencias de viaje. Es una comparación del equipo, no un estudio de mercado.

### Mensajes clave

| Mensaje | Objetivo | Etapa | CTA |
|---|---|---|---|
| «Descubre Honduras a tu manera.» | Inspirar y despertar curiosidad | Descubrimiento | Explorar destinos |
| «Compara destinos según tu presupuesto y tus días.» | Mostrar la utilidad del planificador | Consideración | Planear mi aventura |
| «Explora antes de viajar.» | Destacar 3D y realidad aumentada | Decisión | Probar la realidad aumentada |

Todas las piezas incluyen la aclaración de confianza: costos orientativos, ocupación simulada y origen visible de cada recomendación. Lema de campaña: «Viajar mejor comienza con curiosidad».

### Canales y justificación

Criterio: canales orgánicos y de bajo costo, donde el segmento ya descubre, comparte y decide sus viajes, y que permiten mostrar el producto funcionando.

| Canal | Rol | Justificación | CTA |
|---|---|---|---|
| Instagram | Descubrimiento visual | Público de 20 a 40 años que se inspira con imágenes; las fotos acreditadas son el gancho | Explorar destinos |
| TikTok y Reels | Alcance con video corto | Alto alcance orgánico; demuestra en segundos el planificador y la RA | Planear mi aventura |
| Facebook | Comunidad y familias | Llega a viajeros de 30 a 40 años y a grupos de turismo nacional | Probar el asistente |
| WhatsApp | Decisión en grupo | Donde se organiza el viaje; enlace directo y fácil de reenviar, sin automatizaciones | Abrir TourIA |
| Comunidad universitaria | Prueba en vivo | Público afín y accesible; permite demostrar la RA en persona | Escanear y probar |
| Portal web | Conversión | Destino de todas las piezas; convierte el interés en una recomendación | Generar recomendaciones |

### Acciones y contenidos propuestos (4 semanas)

| Semana | Tema | Piezas |
|---|---|---|
| 1 | Descubre | Carrusel «Destino de la semana» (Instagram y Facebook); reel «Planifica en 30 segundos» (TikTok y Reels) |
| 2 | Compara | Historias «¿Qué cabe en tu presupuesto?» con encuesta; publicación «Ruta para el próximo feriado» en grupos |
| 3 | Explora | «Reto RA TourIA» con el marcador Hiro; stand universitario con código QR |
| 4 | Decide | Carrusel «Datos con fuente»; mensaje «Comparte tu escapada» para WhatsApp |

Es un **plan propuesto**: no se han publicado campañas, no hay presupuesto pagado y no se reportan resultados.

### Cómo se atraen usuarios y qué acción se espera

| Etapa | Dónde | Acción esperada | Métrica propuesta |
|---|---|---|---|
| Descubrir | Redes sociales y campus | Ver una pieza y visitar el portal | Visitas al portal |
| Explorar | Catálogo de destinos | Abrir la ficha de un destino | Fichas abiertas |
| **Probar** | Planificador y asistente | **Generar una recomendación** (conversión principal) | Recomendaciones completadas |
| Vivir | Vista 3D y cámara RA | Explorar una maqueta | Aperturas del visor RA |
| Conectar | Formulario y WhatsApp | Solicitar información o compartir | Solicitudes recibidas |

El prototipo no incorpora analítica comercial; las métricas son una propuesta de medición.

### Coherencia entre portal, identidad y estrategia

| Mensaje | Dónde se cumple en el portal | Recurso de identidad | Canal principal |
|---|---|---|---|
| Descubre Honduras a tu manera | Portada y catálogo | Fotografías reales y titulares en Playfair | Instagram y Facebook |
| Compara según presupuesto y días | Planificador y asistente | Botón dorado «Planear mi aventura» | TikTok, Reels y grupos |
| Explora antes de viajar | Vista 3D y cámara RA | Sello ✺ y paleta verde y dorada | Comunidad universitaria |

## Solicitudes de información

`POST /api/contact` acepta `nombre`, `correo`, `perfil` (`viajero`, `operador`, `docente` u `otro`), `mensaje` y `consentimiento: true`. Valida con las mismas reglas que el formulario (`src/lib/contact-input.mjs`), descarta envíos con el campo trampa `sitio_web` y limita cada cliente a cinco envíos cada diez minutos. Respuestas: `201` registrada, `400` con el campo inválido, `405`, `429` y `503` sin detalles internos.

La tabla `solicitudes_contacto` guarda solo esos datos y la fecha de recepción, con consentimiento obligatorio. No es un sistema de cuentas ni de marketing automatizado. Para revisar las solicitudes en el equipo de exposición:

```powershell
docker compose -p touria-hn-local exec postgres sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -c "SELECT id, nombre, correo, perfil, creado_en FROM solicitudes_contacto ORDER BY creado_en DESC;"'
```

## 4.3 Evidencias

Capturas del despliegue Docker en `docs/evidencias/`, tomadas el 17 de diciembre de 2026 a 1440 × 1000 px (escritorio) y 390 × 844 px (móvil):

- [Botón «Nuestra propuesta» en el portal](evidencias/portal-boton-propuesta.png)
- [Video en la página](evidencias/propuesta-video.png), [video tras elegir el capítulo «Mercado objetivo»](evidencias/propuesta-video-capitulo.png) y [un fotograma de cada capítulo](evidencias/propuesta-video-escenas.png), decodificados del MP4 publicado
- [Misión, visión y valores](evidencias/propuesta-mision.png)
- [Estrategia: objetivo y segmento](evidencias/propuesta-estrategia.png), [mensajes](evidencias/propuesta-estrategia-mensajes.png), [canales](evidencias/propuesta-estrategia-canales.png), [plan y embudo](evidencias/propuesta-estrategia-plan.png)
- [Validación del formulario](evidencias/propuesta-contacto-validacion.png) y [envío confirmado](evidencias/propuesta-contacto-enviado.png). La solicitud de prueba se eliminó después de la captura.
- [Móvil: video](evidencias/propuesta-movil.png) y [móvil: estrategia](evidencias/propuesta-movil-estrategia.png)
- [Registro de validación](evidencias/propuesta-validacion.json): anchos sin desbordamiento, enlaces, video (duración, controles, capítulos), formulario y consola sin errores.
- [Video de presentación](../public/video/touria-propuesta.mp4).

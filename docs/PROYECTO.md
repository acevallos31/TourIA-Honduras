# TourIA Honduras: síntesis académica y técnica

## Resumen ejecutivo y pitch

TourIA Honduras es un prototipo universitario para explorar ocho destinos y elegir una experiencia según intereses, presupuesto y duración. Reúne un catálogo turístico, clima consultado, recomendaciones mediante IA generativa de OpenRouter o Nous Research cuando estén configurados y ocupación simulada de Copán. La exploración 3D y AR introduce elementos del patrimonio y del paisaje mediante maquetas conceptuales interactivas.

**Problema:** la información para organizar una escapada está dispersa; comparar destinos y condiciones exige consultar varias fuentes. **Público prioritario:** turistas nacionales de 20–40 años de San Pedro Sula, Tegucigalpa y La Ceiba, segmento propuesto en el avance de marketing. Esta segmentación es una hipótesis, no un resultado de entrevistas.

**Propuesta de valor:** comparar opciones hondureñas en un mismo portal, con criterios explícitos, fuentes identificadas y una exploración visual previa a la visita. El prototipo orienta decisiones; sus costos son estimaciones académicas.

**Pitch sugerido, 45 segundos:** «Planear una escapada implica comparar lugares, presupuesto, tiempo y condiciones. TourIA Honduras reúne esa información en un portal: exploras ocho destinos, indicas tus preferencias y recibes una recomendación apoyada en datos. El clima proviene de Open-Meteo y el piloto de Copán muestra ocupación simulada enviada por un ESP32 de Wokwi. Con realidad aumentada puedes explorar partes de una maqueta y conocer qué representan. Es un MVP académico demostrable, pensado para facilitar la elección del destino».

## Alcance real, simulado y excluido

| Componente | Estado y naturaleza |
|---|---|
| Portal React y ocho destinos | Funcional; fotografías reales locales con atribución |
| Página `/propuesta` y contacto | Funcional; video de presentación con capítulos, misión y visión, y estrategia de marketing propuesta. Las solicitudes de información se guardan en PostgreSQL |
| Catálogo y persistencia IoT | PostgreSQL real; catálogo académico y mediciones sintéticas |
| MQTT | Transporte real con broker público; dispositivos y aforo simulados, origen sin autenticar |
| ESP32 | Microcontrolador simulado en Wokwi; programa y circuito incluidos en `iot/wokwi/` |
| Planificador | Filtra por categoría, presupuesto y días; identifica alternativas incompatibles |
| Asistente | TourIA consulta OpenRouter o Nous Research directamente desde su API cuando tiene credenciales; la selección del modelo se valida contra el catálogo oficial de OpenRouter y la selección turística se valida contra el catálogo hondureño. Sin proveedor, aplica reglas explícitas. |
| Reglas | Alternativa identificada ante indisponibilidad; las preguntas para completar preferencias también se etiquetan por reglas |
| Clima | Consulta real Open-Meteo por backend, con fecha y fuente; puede no estar disponible |
| 3D y AR | Seguimiento real del patrón Hiro; maquetas geométricas conceptuales, no escaneos de monumentos |
| Fuera de alcance | Reservas, pagos, autenticación, rutas de transporte, aforo real, n8n/WAHA, campañas publicadas y analítica comercial |

## Arquitectura y tecnologías

```mermaid
flowchart LR
  Usuario[Usuario] --> Web[React / Nginx]
  Web -->|HTTP /api| API[Node.js]
  API --> PG[(PostgreSQL 17)]
  API --> Clima[Open-Meteo]
  API --> IA[OpenRouter o Nous Research / modelo seleccionado]
  ESP[ESP32 en Wokwi] -->|MQTT, datos simulados| Broker[test.mosquitto.org]
  Broker -->|suscripción| API
  Web --> AR[A-Frame + AR.js / Hiro]
  AR --> Recursos[Fotografías, fuentes, bibliotecas y geometrías locales]
```

| Tecnología | Función y justificación |
|---|---|
| React / Vite | Interfaz, filtros, formularios, conversación y actualización del panel; compilación de recursos estáticos |
| Node.js / HTTP | API, validación de entradas y coordinación de catálogo, clima, IA e IoT |
| PostgreSQL / pg | Catálogo y trazabilidad temporal de mediciones; restricciones y consultas parametrizadas |
| MQTT / mqtt.js | Recepción de eventos del piloto sin sondeo del microcontrolador |
| ESP32 / Wokwi / PubSubClient | Demostración reproducible de entradas y salidas sin instalar sensores físicos |
| OpenRouter y Nous Research | Proveedores independientes por HTTPS, con credenciales separadas y catálogos de modelos. El backend valida la salida y conserva fallback por reglas |
| Open-Meteo | Contexto meteorológico consultado a demanda y almacenado temporalmente durante diez minutos |
| A-Frame / AR.js / ARToolKit | Maquetas 3D y estimación de pose a partir del patrón visual Hiro |
| Docker Compose / Nginx | Aísla frontend, API y PostgreSQL; publica únicamente el portal en loopback |

Las integraciones de OpenRouter y Nous Research son independientes de IDP; no se utilizan sus servicios, credenciales ni datos. Su ejecución real requiere clave y modelo configurados en TourIA. La interfaz principal y los créditos están en React; los visores especializados se ejecutan en páginas HTML de A-Frame. No se afirma que estos visores sean componentes React.

## Modelo de datos

```mermaid
erDiagram
  destinos ||--o{ iot_dispositivos : contiene
  destinos ||--o{ iot_mediciones : recibe
  iot_dispositivos ||--o{ iot_mediciones : publica
```

| Tabla | Campos principales y propósito |
|---|---|
| `destinos` | ID, nombre, departamento, categoría, coordenadas, costo y días académicos, descripción, actividades JSONB y disponibilidad de AR |
| `iot_dispositivos` | ID, destino, estado activo y condición simulada. Registra el piloto `ESP32-COPAN-01` |
| `iot_mediciones` | ID, dispositivo/destino, evento, visitantes, capacidad, entradas, salidas, porcentaje, indicador simulado y fecha de recepción del servidor |
| `solicitudes_contacto` | ID, nombre, correo, perfil, mensaje, consentimiento obligatorio y fecha de recepción. Registra las solicitudes de información del formulario de `/propuesta` |
| `schema_migrations` | Versión y checksum para aplicación transaccional e idempotente de migraciones |

Se verifica `entradas - salidas = visitantes` y coherencia del porcentaje con la capacidad. No se limita artificialmente una medición superior al 100%. Sin medición se muestra «sin datos», no cero. Después de 300 segundos por defecto, un dato se identifica como desactualizado. El umbral es configurable para el receptor IoT.

No hay tablas de usuarios, reservas ni pagos. Las solicitudes de contacto guardan solo los datos necesarios para responder, con consentimiento explícito; no crean cuentas. La conversación se mantiene en la interfaz y se envía al backend para responder; no se persiste como historial en PostgreSQL. Fotografías y modelos se resuelven por ID de destino desde archivos locales.

## Integraciones y decisiones de calidad

Las herramientas del asistente consultan destinos, detalle, clima y ocupación. El backend reúne su contexto antes de invocar el modelo. La selección generada debe pertenecer al catálogo y sus actividades deben existir; no se aceptan destinos inventados. La respuesta muestra origen, proveedor, modelo y condiciones consultadas.

Los errores previsibles tienen estados visibles: catálogo local de demostración, respuesta por reglas, clima no disponible, recepción MQTT desconectada o dato antiguo. La cámara se inicia tras pulsar un botón; no se solicitan ubicación ni micrófono. Los secretos se configuran en `.env`, fuera de Git y del frontend.

## Estrategia de marketing propuesta

La versión completa (identidad, mercado, perfiles ilustrativos, posicionamiento, canales, plan de cuatro semanas, embudo y coherencia) se presenta en el video y la sección de estrategia de la página `/propuesta`, y en [PORTAL_Y_MARKETING.md](PORTAL_Y_MARKETING.md), que también recoge la misión, la visión y los valores. Esta sección resume lo esencial.

**Segmento y necesidad:** personas que planifican escapadas nacionales con restricciones de tiempo y presupuesto, interesadas en playa, cultura o naturaleza. **Posicionamiento:** un punto de partida visual y transparente para descubrir Honduras y comparar opciones.

**Mensajes:** «Descubre Honduras a tu manera», «Compara destinos según tu presupuesto y tus días» y «Explora antes de viajar». Deben acompañarse de las aclaraciones sobre costos académicos y ocupación simulada.

| Canal | Acción propuesta | Justificación y CTA |
|---|---|---|
| Instagram / Facebook | Carrusel de destinos con fotografías acreditadas | Descubrimiento visual; «Explorar destinos» |
| Reels / video corto | Mostrar preferencias, recomendación y experiencia AR | Enseñar utilidad; «Planear mi aventura» |
| Comunidades universitarias y turismo nacional | Compartir el enlace y una demostración breve | Público afín; «Probar el asistente» |
| Portal | Catálogo, propuesta de valor y navegación clara | Convertir interés en uso del planificador |

Recorrido propuesto: contenido de descubrimiento → portal → filtro → recomendación → exploración del destino. Las métricas propuestas son visitas, clics de CTA y recomendaciones completadas. No se declaran campañas ejecutadas, registros captados, presupuesto gastado ni resultados comerciales. Las piezas del avance de marketing existente pertenecen a la propuesta académica; no prueban publicaciones reales.

## Alineación con la rúbrica oficial

Referencia: `Requerimientos_Proyecto_Integrador_Tecnologias_Emergentes_CCC504.pdf`, nueve páginas, documento del responsable conservado fuera del repositorio.

| Fase | Puntos | Evidencia preparada |
|---|---:|---|
| Ideación y pitch | 5 | Problema, usuarios, propuesta de valor, pitch y arquitectura de este documento |
| Portal y marketing | 5 | Portal demostrable, página `/propuesta` con video de presentación, misión y visión, CTA, formulario de contacto, diseño responsive y estrategia propuesta ([detalle y evidencias](PORTAL_Y_MARKETING.md)) |
| Producto y Demo Day | 25 | Código, instrucciones reproducibles, integraciones, modelo de datos y comprobación del sistema desplegado |
| AR | 10 | Hiro imprimible, contenido 3D, selección explicativa de partes, giro, guía y evidencia de reconocimiento |

La sección 6.1 exige Image Tracking o un mecanismo equivalente aprobado por el docente. TourIA usa **seguimiento de marcador/patrón Hiro**, mediante `a-marker type="pattern"` y ARToolKit; no implementa reconocimiento de imágenes naturales NFT. El equipo debe confirmar con el docente la aceptación de este mecanismo equivalente y conservar su respuesta. La aprobación no se presume ni se inventa. Los diez puntos de AR se evalúan aparte de los veinticinco del producto.

La rúbrica permite datos sintéticos identificados. No obliga a añadir reservas, pagos, cuentas, analítica comercial ni una auditoría independiente. Integrantes, aportes individuales, aprobación docente, presentaciones anteriores y entrega en Aula Virtual deben ser acreditados por el equipo; este documento no les atribuye nombres, contribuciones ni resultados.

## Apoyo de IA y autoría

Se utilizó asistencia de IA para implementar, revisar y documentar el código de este cierre. OpenRouter es el proveedor opcional del producto; las pruebas de Ollama documentadas anteriormente pertenecen a otro entorno, no al despliegue objetivo de TourIA. El equipo debe revisar y comprender los cambios, adaptar el pitch y poder explicar las decisiones durante la defensa. No se inventa evidencia retrospectiva del uso de IA en la fase de ideación.

Las fuentes y licencias se detallan en [LICENCIAS.md](LICENCIAS.md). Ejecución en [README](../README.md), demostración en [DEMO_DAY.md](DEMO_DAY.md) y resultados verificables en [PRUEBAS_Y_EVIDENCIAS.md](PRUEBAS_Y_EVIDENCIAS.md).

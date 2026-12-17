# Evidencias de guías y diagramas

Capturas del **entorno local aislado**, 17/12/2026, rama `mejora/guias-turisticas-diagramas-interactivos`, base `fb8fa54`. No acreditan un nuevo despliegue en `touria.nocpbx.com`.

| Vista | Captura |
|---|---|
| Catálogo: ocho destinos y acceso a guías | [Escritorio](catalogo-escritorio.png) |
| Guía de Comayagua y sus cinco atractivos | [Guía completa](guia-comayagua-escritorio.png) |
| Guía y navegación responsive | [Móvil](guia-comayagua-movil.png), [atractivos](atractivos-movil.png) |
| Créditos separados de la guía | [Escritorio](creditos-comayagua.png), [móvil](creditos-movil.png) |
| Planificador con respuesta identificada por reglas | [Planificador](planificador.png) |
| Acceso discreto a los dos diagramas | [Sobre el proyecto](acceso-diagramas.png) |
| Diagrama de funcionamiento | [Flujo](flujo-funcionamiento.png) |
| Diagrama de arquitectura | [Arquitectura](arquitectura-touria.png) |

Comprobaciones esenciales: build de Vite correcto; **192 pruebas aprobadas, cero fallos/omisiones**, con Node 22 en contenedor temporal sin red y repositorio de solo lectura. Las pruebas incluyen la integridad de las fotografías nuevas, sus atribuciones y los enlaces de las ocho guías. El chequeo POSIX de SIGTERM se realizó en Linux, ya que Windows no reproduce esa señal de la misma forma.

En Chrome se comprobaron las ocho guías a 1440 y 390 px, carga de imágenes, ausencia de desbordamiento horizontal, los tres accesos desde cada tarjeta, créditos en pestaña separada, filtro de créditos y navegación desde una recomendación a su guía. Ambos diagramas pasaron `validate`, `deliver`, `check` y `browser-check` de Archify; además se abrieron con la red deshabilitada y se probaron selección y explicación de nodos.

La API de la vista aislada no usa PostgreSQL activo, MQTT ni claves de IA. El clima y la ocupación pueden aparecer como no disponibles; esas capturas no son una prueba de sensores, proveedores externos o cámara física. Se conservaron sus implementaciones existentes. No se generaron datos de aforo ni respuestas de un proveedor para decorar las capturas.

Los créditos de las fotografías mostradas se distribuyen en [FOTOGRAFIAS.md](../../FOTOGRAFIAS.md) y sus registros JSON, con autor, licencia y transformaciones. Para reproducir la interfaz y acceder a las fuentes, consulta [GUIAS_TURISTICAS.md](../../GUIAS_TURISTICAS.md).

# RA en ocho destinos

## Revisión de integración

Base 4a976f3. Los PR 1 y 3–9 ya estaban integrados. La rama de escenas múltiples coincidía con main y contenía los ajustes de fotogrametría, gestos y conservación de pose posteriores al PR 9. No hubo conflictos que resolver. Se excluyó el PR 2 cerrado.

Se mantienen los proveedores independientes de OpenRouter y Nous Research y sus pruebas de catálogo, autorización y errores. Las pruebas locales usan respuestas simuladas. No se requieren claves reales para la validación. El Dockerfile de API conserva COPY --chown y USER node. La CI comprueba lectura de los módulos dentro de la imagen.

## Recorrido de prueba

1. Abrir la sección RA y probar las vistas 3D y la cámara por HTTPS o localhost. Para Copán cambiar entre maqueta y estela sin reiniciar la cámara. El relieve es ilustrativo. Si existe public/ar/assets/altar_m_parque_arqueologico_copan_ruinas_hn.glb se ofrece como Altar M (sandma, Sketchfab, CC BY 4.0 según la atribución previa). El archivo no está en Git. Verificar procedencia antes de redistribuirlo.
2. Enfocar Hiro completo. Retirarlo brevemente y recuperarlo. Al superar cinco segundos sin marcador deben ocultarse el modelo y desactivarse los controles. Probar giro, escala y restablecimiento.
3. Comparar arrecife y peces en Roatán, lago y montañas en Yojoa, playa y palmeras en Tela, catedral y entorno en Comayagua y fuerte y entorno en Gracias. Probar también las murallas de Omoa y el relieve de Pico Bonito.
4. Denegar la cámara y comprobar el acceso a la alternativa 3D.

## Evidencia local

Chrome con cámara virtual y patrón Hiro del repositorio reconoció el marcador. Se comprobó el selector y se simuló la pérdida mediante evento. Pendiente prueba física móvil. En Windows la prueba POSIX de SIGTERM se omite porque el sistema termina directamente el proceso. Linux continúa ejecutándola. Compose se valida con docker compose --env-file .env.example config --quiet. No se desplegó.

## Relieves de los siete destinos fuera de Copán

La cámara y el visor 3D cargan únicamente el GLB del destino seleccionado. Una vez disponible, el selector permite volver a la maqueta y sus puntos interactivos. Si hay un error de carga se conserva la maqueta. Copán mantiene su selector propio.

Las mallas representan el entorno geográfico. No hay escaneos de fachadas ni fotogrametría submarina en estos siete GLB. Se amplía la altura según el destino y se aplica color y sombreado ilustrativo. La superficie del agua se aproxima por elevación. Las muestras no delimitan oficialmente los parques.

[Fuente, licencia y descarga de Copernicus GLO-30](https://registry.opendata.aws/copernicus-dem/). El crédito está en cada GLB y en public/ar/terrain/fuentes.html. Para regenerar, instalar numpy, tifffile, imagecodecs y trimesh y ejecutar python scripts/relieves.py RUTA_DE_CACHE. El script descarga las teselas ausentes y genera siete mallas cerradas. Solo se distribuyen los GLB derivados.

Validación manual en Chrome con cámara virtual y Hiro. Para cada destino comprobar el cambio de relieve a maqueta, seleccionar un punto y volver al relieve. Bloquear la descarga de un GLB y comprobar que sigue disponible la maqueta.

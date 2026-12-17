# Diagramas interactivos de TourIA Honduras

Solo hay dos diagramas principales:

| Diagrama | HTML autónomo | Fuente editable Archify |
|---|---|---|
| Recorrido del turista, guías, planificación, IoT y AR | [Flujo de funcionamiento](flujo-funcionamiento.html) | [Workflow JSON](flujo-funcionamiento.json) |
| Componentes, servicios, protocolos y límites | [Arquitectura tecnológica](arquitectura-touria.html) | [Architecture JSON](arquitectura-touria.json) |

Descarga el HTML y ábrelo con Chrome o Edge. Conserva toda su interacción sin conexión: selección de nodos, explicaciones, vistas de enfoque, ruta, zoom y tema claro/oscuro. Los enlaces a GitHub o a otros sitios sí necesitan Internet. En GitHub el HTML se muestra como código: usa **Download raw file** para abrirlo localmente. Puedes enviar ambos HTML por WhatsApp como documentos o compartir esta carpeta comprimida.

Selecciona un nodo para abrir su pasaporte y pulsa **Explicar** para leer qué hace. La explicación está incluida en el HTML; no consulta una IA ni necesita servidor.

Desde PowerShell, en la raíz del repositorio:

```powershell
Start-Process .\docs\diagramas\flujo-funcionamiento.html
Start-Process .\docs\diagramas\arquitectura-touria.html
```

En el portal se accede desde `/proyecto`. `npm run build` toma los originales de esta carpeta y genera `/diagramas/flujo-funcionamiento.html` y `/diagramas/arquitectura-touria.html` en `dist`; Vite también los sirve en desarrollo. La imagen frontend incluye esta carpeta durante la compilación. No hay copias de estos HTML en `public/`.

## Alcance y trazabilidad

Arquitectura vigente: React/Vite, Nginx, API Node.js, PostgreSQL 17, consumidor MQTT dentro de la API, broker externo, ESP32 simulado en Wokwi, OpenRouter o Nous Research opcionales, Open-Meteo y A-Frame/AR.js con Hiro. Vite es una herramienta de compilación; no se ejecuta como servidor de producción. React consulta ocupación por HTTP, no directamente al broker.

Las referencias Git incrustadas se verifican contra `4a976f37ebb9639b36dd5011f564ccbfc68b85db` de `origin/main`, consultado mediante `git show`. La rama local sigue en `fb8fa54`: no se realizó merge. Las guías, su consulta del catálogo de la API y su navegación son cambios locales de `mejora/guias-turisticas-diagramas-interactivos`, todavía sin commit; sus rutas se documentan en [GUIAS_TURISTICAS.md](../GUIAS_TURISTICAS.md). Los diagramas describen los cambios AR de esa referencia remota sin afirmar que ya estén integrados o desplegados localmente.

La URL pública observada por HTTPS fue `https://touria.nocpbx.com/`, con cabecera Cloudflare. El repositorio configura Nginx por HTTP en el puerto 80; no permite confirmar la ruta física de terminación TLS ni que esta mejora local esté desplegada.

### Comportamiento AR representado desde `origin/main`

La referencia `origin/main` está en `4a976f3`, ocho commits por delante de la base local; sus cambios afectan únicamente a `public/ar/camera.js`, `camera.html`, `preview.js` y `preview.html`. Aún no están integrados en la rama de guías. Ambos JSON y HTML se han actualizado para representar el código de ese commit, conservando distribución, nodos, conexiones y controles interactivos:

- Copán: carga del GLB fotogramétrico del Altar M en visor y cámara, conservando la maqueta conceptual si el archivo no carga. Omoa y Pico Bonito mantienen sus geometrías conceptuales e interacción por partes.
- Visor: giro horizontal y vertical, zoom y restablecimiento. Cámara AR: arrastre para girar en ambos ejes y gesto de pinza para cambiar la escala.
- Hiro: retención de la última pose al perder el marcador, durante un máximo de cinco segundos; la nueva detección actualiza el anclaje. Al vencer ese plazo se oculta el modelo y se deshabilitan los controles. Esa retención no equivale a seguimiento continuo sin marcador.

El código de `4a976f3` referencia `/ar/assets/altar_m_parque_arqueologico_copan_ruinas_hn.glb`, pero ese archivo no figura en su árbol Git. Durante la integración deberá verificarse su incorporación, disponibilidad y créditos/licencia antes de presentar la fotogrametría como reproducible desde el repositorio. Las explicaciones distinguen esa carga condicional del GLB, la descripción del Altar M y el resaltado por piezas de los modelos conceptuales de Omoa/Pico. No se ha modificado ni integrado la implementación AR en esta comprobación.

Para regenerarlos con una instalación existente de Archify 3.3.5, ejecuta desde la raíz, sustituyendo `<ruta-archify>` por su ubicación:

```text
node <ruta-archify>/bin/archify.mjs finalize workflow docs/diagramas/flujo-funcionamiento.json docs/diagramas/flujo-funcionamiento.html --repo-root . --quality showcase
node <ruta-archify>/bin/archify.mjs finalize architecture docs/diagramas/arquitectura-touria.json docs/diagramas/arquitectura-touria.html --repo-root . --quality showcase
```

No hace falta Archify para abrir los HTML ni para compilar el portal. Los recibos técnicos locales de generación se excluyen de Git. Archify: Apache-2.0; se incluyen [licencia](ARCHIFY-LICENSE.txt) y [avisos](ARCHIFY-NOTICE.txt). No se han incorporado marcas descargadas ni modelos de IA al diagrama.

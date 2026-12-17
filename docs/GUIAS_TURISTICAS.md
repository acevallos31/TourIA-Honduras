# Guías turísticas y navegación

La fotografía, el nombre y **Ver destino** abren una guía con URL propia. Las recomendaciones y el chat también llevan a esa guía. Incluye atractivos, contexto, ubicación, actividades, fuentes, acceso al planificador y consultas existentes de clima y ocupación. Las ocho guías enlazan a la vista 3D y a la cámara con Hiro. La disponibilidad de cada visor se consulta en el catálogo local de escenas, sin modificar los datos que devuelve PostgreSQL. Si el servicio retira un destino, la guía deja de mostrarlo.

| Destino | URL | Atractivos |
|---|---|---|
| Copán Ruinas | `/destinos/copan-ruinas` | Escalinata Jeroglífica, Gran Plaza y estelas, juego de pelota, Museo de Escultura Maya |
| Roatán | `/destinos/roatan` | West Bay, West End/Half Moon Bay, Gumbalimba, Punta Gorda |
| Lago de Yojoa | `/destinos/lago-de-yojoa` | Lago, Los Naranjos, Pulhapanzak, Cerro Azul Meámbar |
| Fortaleza de San Fernando | `/destinos/fortaleza-de-omoa` | Fortaleza, playa, parque central y plazas de Omoa, Rawacala |
| Pico Bonito | `/destinos/pico-bonito` | Bosque del parque, cuenca del Cangrejal, El Bejuco, río Zacate |
| Comayagua | `/destinos/comayagua` | Catedral, Plaza León Alvarado, Museo de Arqueología, La Merced, Caxa Real |
| Tela | `/destinos/tela` | Playa, Lancetilla, Punta Sal/Jeannette Kawas, Punta Izopo |
| Gracias | `/destinos/gracias` | Fuerte San Cristóbal, San Marcos/centro histórico, Casa Galeano, Celaque |

Son **33 atractivos**. Las excursiones cercanas se distinguen de los lugares del destino; no se presentan Pulhapanzak, PANACAM, Celaque ni los parques de la bahía como parte del casco urbano o del recinto principal. No se publican horarios, tarifas, tiempos de traslado ni disponibilidad sin verificar. Los costos y días orientativos siguen procediendo del catálogo didáctico existente.

## Contenido y fuentes

El contenido está en [destination-guides.mjs](../src/data/destination-guides.mjs), separado del catálogo de reglas. Sus referencias consultables incluyen [UNESCO](https://whc.unesco.org/en/list/129/), [IHAH](https://ihah.hn/parque-los-naranjos/), [Municipalidad de Comayagua](https://amcomayagua.com/mapa-turistico.htm), [Instituto Hondureño de Turismo](https://honduras.travel/aventura.php), [Roatan Tourism Bureau](https://roatantourismbureau.com/roatan-communities), [Gumbalimba](https://gumbalimbapark.com/), [Visita Atlántida](https://visitatlantida.com/en/location/atlantida-region/tela-city/punta-izopo-national-park/) y documentos institucionales de AECID, Gobernación y Fiocruz. Cada atractivo enlaza su fuente y la bibliografía de su guía incluye todas las referencias utilizadas. Consulta editorial: 17/12/2026. Los enlaces pueden cambiar; las condiciones de visita se confirman con los administradores.

Los datos de la ficha —incluidos presupuesto, duración, actividades y disponibilidad de AR— se recuperan del endpoint existente `/api/destinations`, igual que el catálogo del portal. `findDestino()` solo proporciona el respaldo local identificado si el servicio falla. Si un catálogo válido ya no contiene el destino, la guía informa su ausencia y no muestra sus valores locales antiguos como vigentes. El texto editorial y las fotografías permanecen separados de esos datos actualizables.

Las fotografías son locales: ocho principales existentes y 17 nuevas de atractivos registradas en [attraction-photos.json](../src/data/attraction-photos.json), 25 imágenes únicas en total. [FOTOGRAFIAS.md](FOTOGRAFIAS.md) reúne créditos y transformaciones. Nueve atractivos conservan su ficha informativa sin fotografía específica local verificada, sin atribuirles una imagen genérica: Punta Gorda, PANACAM, Rawacala, Bejuco, río Zacate, Punta Sal, Punta Izopo, San Marcos y Casa Galeano. Las fotografías históricas o de referencia no acreditan su estado actual.

Los créditos se consultan aparte en `/creditos-fotografias`; `?destino=comayagua` filtra una guía y `#comayagua-caxa` identifica una fotografía. La lista muestra miniaturas, autoría y licencia; los detalles técnicos se despliegan opcionalmente.

## Ejecución y alcance

```powershell
npm ci
npm run dev
```

Abre `http://localhost:5173/#explorar`. El desarrollo usa el proxy API existente de `http://127.0.0.1:8787`. Sin API, el catálogo y las guías están disponibles con sus fotografías; clima y ocupación informan su ausencia y el planificador conserva el respaldo local identificado.

Para revisar el producto compilado: `npm run build` y `npm run preview -- --host 127.0.0.1`. Consulta el README para ejecutar la API y el stack Docker con su configuración existente. El servidor que publique la SPA debe resolver `/destinos/<slug>`, `/proyecto` y `/creditos-fotografias` a `index.html`; Nginx ya lo hace.

No hay nuevas tablas, migraciones, dependencias de aplicación ni cambios al algoritmo de recomendaciones. Se conservan OpenRouter, Nous Research, políticas de modelos/precios, credenciales en servidor, validación de entradas y la implementación AR v2 integrada en main. Las guías se actualizan editando sus datos y recompilando. No se ejecutaron inferencias de pago ni despliegues remotos para esta mejora.

Los [dos diagramas Archify](diagramas/README.md) están en `docs/diagramas/`; el build los publica automáticamente en `dist/diagramas/`. El pie de página enlaza `/proyecto` para acceder a ambos.

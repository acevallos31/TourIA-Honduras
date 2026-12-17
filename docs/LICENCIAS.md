# Recursos y licencias

## Recursos distribuidos en el repositorio

| Ruta | Recurso y origen | Licencia / atribución conservada |
|---|---|---|
| `public/images/destinations/` | Ocho fotografías de Wikimedia Commons; 16 WebP derivados | Autores, URL individual, transformación y licencia en [FOTOGRAFIAS.md](FOTOGRAFIAS.md) y `src/data/destination-photos.json`; CC BY, CC BY-SA o dominio público según fotografía |
| `public/fonts/` | DM Sans y Playfair Display, subconjunto latino de Google Fonts | SIL OFL 1.1; textos y avisos de autor incluidos en `DM-Sans-OFL.txt` y `Playfair-Display-OFL.txt` |
| `public/vendor/aframe/` | A-Frame 1.6.0, distribución original | MIT, texto en `LICENSE`; [fuente de esa versión](https://github.com/aframevr/aframe/tree/v1.6.0) |
| `public/vendor/arjs/` | AR.js 3.4.8, compilación original `aframe-ar.js` | MIT, texto en `LICENSE`; [fuente de esa versión](https://github.com/AR-js-org/AR.js/tree/3.4.8) |
| `public/vendor/arjs/ARToolKit-LICENSE` | ARToolKit incorporado en AR.js | LGPLv3 con permiso adicional de enlace; se incluyen LGPL, GPL y excepción completas. [Código fuente](https://github.com/AR-js-org/artoolkit5-js) |
| `public/ar/assets/` | Hiro PNG, patrón `.patt` y calibración `camera_para.dat` del repositorio AR.js 3.4.8 | Avisos del repositorio de origen en `LICENSE`, y licencia del motor ARToolKit conservada en vendor. [Recursos originales](https://github.com/AR-js-org/AR.js/tree/3.4.8/data) |
| `public/ar/assets/marcador-hiro-a4.pdf` | Hoja imprimible creada para TourIA a partir del Hiro original | Conserva la atribución del marcador; el PDF no añade derechos sobre el patrón original |
| `public/ar/scenes.js` | Tres maquetas incluidas en el proyecto mediante primitivas geométricas | Recursos del proyecto; no se importaron modelos 3D externos ni escaneos. No se atribuye autoría individual no acreditada |
| `iot/wokwi/` | Copia del programa y circuito del proyecto TourIA aportado por el responsable | Se preserva el contenido y la referencia al proyecto original. PubSubClient es una dependencia externa, no código escrito por el equipo |

Las variantes CC BY-SA conservan su licencia individual. La publicación de estos archivos no convierte sus licencias en una licencia única del repositorio. Se conservan los avisos de las bibliotecas; los controles de TourIA están separados de las compilaciones originales. El README de AR.js distingue su código MIT del motor ARToolKit LGPL.

## Servicios, dependencias y modelos externos

- React, Vite, pg y mqtt.js se instalan según `package-lock.json`; no se versiona `node_modules`. Las imágenes oficiales de Node, Nginx y PostgreSQL se obtienen desde sus registros y mantienen sus propios avisos y licencias.
- Open-Meteo proporciona el clima y sus datos se atribuyen en pantalla. [Condiciones y atribución del proveedor](https://open-meteo.com/en/terms). La demostración es académica; no se afirma que exista un contrato comercial.
- Ollama ejecuta el modelo instalado en el equipo. El modelo `qwen2.5:3b-instruct` corresponde a Qwen2.5 3B Instruct y usa la [Qwen Research License](https://huggingface.co/Qwen/Qwen2.5-3B-Instruct/blob/main/LICENSE), no la licencia Apache de otras variantes. El uso y la distribución del modelo quedan sujetos a ese texto. Sus pesos no se incluyen en Git ni en las imágenes de TourIA.
- Wokwi es el simulador externo y `test.mosquitto.org` es el broker de prueba; no son servicios desarrollados ni operados por el equipo. La dependencia Arduino PubSubClient mantiene su [licencia MIT](https://github.com/knolleary/pubsubclient/blob/master/LICENSE.txt).
- OpenRouter es una integración alternativa; requiere cuenta, modelo y configuración del proveedor si se decide utilizarla. En este despliegue la IA emplea Ollama.

Las licencias de recursos de terceros no acreditan integrantes ni contribuciones al proyecto. El responsable conserva la decisión sobre la licencia general de su código y sobre su publicación. No se incluyen los documentos académicos personales ni el PDF oficial de la rúbrica en el repositorio público.

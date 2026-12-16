# Fotografías turísticas de TourIA Honduras

Ocho fotografías reales, seleccionadas y consultadas el 15 de diciembre de 2026 en Wikimedia Commons. Sus fichas individuales identifican autor y licencia; la ubicación se contrastó con la descripción y la imagen. No se utilizó generación de imágenes.

| Destino | Autor | Licencia conservada | Fuente | WebP 480 / 1280 (bytes) |
|---|---|---|---|---:|
| Copán Ruinas (copan) | ButteBag | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | [Archivo original](https://commons.wikimedia.org/wiki/File:Some_of_the_Copan_Ruins_further_from_the_entrance.jpg) | 51280 / 352842 |
| Roatán (roatan) | Adalberto Hernandez Vega | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0) | [Archivo original](https://commons.wikimedia.org/wiki/File:West_Bay_Beach_-Roatan_-Honduras-23May2009-g.jpg) | 18314 / 137014 |
| Lago de Yojoa (yojoa) | Frank Domínguez 15 | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) | [Archivo original](https://commons.wikimedia.org/wiki/File:Yojoa_Lake.jpg) | 10058 / 65080 |
| Fortaleza de San Fernando (omoa) | Dennis Garcia | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0) | [Archivo original](https://commons.wikimedia.org/wiki/File:Exterior_Fuerte_de_Omoa_Honduras.jpg) | 35844 / 286214 |
| Parque Nacional Pico Bonito (pico) | Denis Fournier | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0) | [Archivo original](https://commons.wikimedia.org/wiki/File:Pico-Bonito_(12122463094).jpg) | 27392 / 213050 |
| Comayagua colonial (comayagua) | Luis Alfredo Romero | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0) | [Archivo original](https://commons.wikimedia.org/wiki/File:Immaculate_concepction_Cathedral_of_Comayagua_Fa%C3%A7ade_2022.jpg) | 33756 / 228262 |
| Tela (tela) | Stefano Foggetti | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | [Archivo original](https://commons.wikimedia.org/wiki/File:Ciudad_de_tela_honduras_playa.jpg) | 37728 / 293844 |
| Gracias (lempira) | ETXEVERZ | [Dominio público](https://commons.wikimedia.org/wiki/File:Fuerte_de_San_Crist%C3%B3bal_en_Gracias,_Honduras.jpg#Licensing) | [Archivo original](https://commons.wikimedia.org/wiki/File:Fuerte_de_San_Crist%C3%B3bal_en_Gracias,_Honduras.jpg) | 18828 / 92910 |

## Archivos y atribución

- Archivos locales: public/images/destinations/{id}-480.webp y {id}-1280.webp; Gracias utiliza el ID existente lempira.
- Registro principal: src/data/destination-photos.json, con fuente, autor, licencia, transformación, dimensiones, tamaños y SHA-256.
- Créditos publicados en React: /creditos-fotografias, accesibles desde las tarjetas, los detalles y el pie de página; mantiene la instrucción académica de interfaz React.
- Las fotografías CC BY-SA y sus versiones WebP mantienen la misma licencia individual. La fotografía de Gracias está liberada al dominio público por su autor; se conserva el crédito voluntario y el enlace a esa declaración.
- Transformaciones: orientación normalizada, redimensión sin ampliar, compresión WebP calidad82/esfuerzo6 y eliminación de metadatos técnicos. El encuadre de tarjetas/miniaturas se ajusta mediante CSS; no se añadió ni eliminó contenido de las escenas.

## Uso en la exposición

Las tarjetas, la ficha y las recomendaciones resuelven imágenes por el ID de destino. No se agregaron campos a PostgreSQL ni se modificaron costos, categorías, duración o selección de recomendaciones. Las variantes responsivas usan srcset/sizes, dimensiones reservadas y carga diferida; la ficha prioriza su fotografía. Un fallo de imagen muestra una ilustración y un aviso, sin un icono de imagen rota.

Las fotografías y esta página de créditos se distribuyen con el build de Vite y Docker. No hay hotlinking ni solicitudes de imágenes a Wikimedia en ejecución. Los enlaces de fuente/licencia solo se abren si el visitante los elige. Otras integraciones previas (clima, fuentes tipográficas, RA) tienen su propio comportamiento de red y no se declaran disponibles sin conexión por esta mejora.

Los originales y evidencia de descarga/procesamiento se conservan únicamente en .contexto/, excluida de Git y Docker. La optimización utilizó Sharp0.34.5 existente en el entorno de herramientas, sin agregar dependencias a la aplicación ni modificar el lockfile.

# Evidencias y guion de demostración

Estado: código y pruebas unitarias preparados. No se debe declarar verificada una prueba de cámara, un despliegue público o una llamada LLM hasta ejecutar el escenario correspondiente.

| ID | Prueba | Paso | Evidencia esperada |
|---|---|---|---|
| T01 | React | `npm run dev` | Portada y catálogo renderizados |
| T02 | Filtros | Seleccionar Cultura | Se muestran solo destinos de cultura |
| T03 | Planificador | Presupuesto L 1200, 1 día, Cultura | Omoa o Comayagua recomendado |
| T04 | Consulta clima | Abrir ficha de destino | Dato Open-Meteo con hora y fuente o aviso de indisponibilidad |
| T05 | Vista 3D | Ir a Realidad aumentada, seleccionar Copán | Maqueta geométrica visible sin cámara |
| T06 | RA cámara | Abrir desde HTTPS con cámara, enfocar Hiro | Superposición y seguimiento del marcador |
| T07 | Estado de fuente | Comprobar mensaje | Identifica que es una maqueta ilustrativa |
| T08 | Proveedor LLM | Configurar OpenRouter y llamar la API | Respuesta generativa etiquetada como tal |
| T09 | Seguridad | Inspeccionar bundle frontend | Sin claves privadas |

**Guion para video (2-4 min):** presentar objetivo → filtrar destinos → generar recomendación → consultar clima → abrir vista 3D → enseñar marcador Hiro y activar RA real (si se validó en un teléfono) → mostrar pruebas y explicar limitaciones.

No editar filas para decir "aprobado" sin capturas, video o salida de prueba asociados.

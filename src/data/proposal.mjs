// Contenido de la página /propuesta (portal y estrategia de marketing).
// Segmentos, perfiles y acciones son propuestas académicas: no describen
// campañas ejecutadas, entrevistas realizadas ni resultados comerciales.

export const secciones = [
  {id: 'inicio', label: 'Inicio'},
  {id: 'propuesta', label: 'Propuesta'},
  {id: 'identidad', label: 'Identidad'},
];

export const problemas = [
  {titulo: 'Información dispersa', texto: 'Fotos, precios, clima y recomendaciones están repartidos entre redes sociales, blogs y chats.'},
  {titulo: 'Comparar cuesta tiempo', texto: 'Saber qué destino cabe en tu presupuesto y en tus días exige cálculos manuales y muchas pestañas.'},
  {titulo: 'Poca certeza', texto: 'Sin fuente ni fecha visibles, es difícil saber si un dato está vigente o es confiable.'},
];

export const soluciones = [
  {icono: '⌖', titulo: 'Un catálogo, ocho destinos', texto: 'Playa, cultura y naturaleza con fotografías acreditadas y costos orientativos por persona.'},
  {icono: '✦', titulo: 'Planificador con IA', texto: 'Filtra por interés, presupuesto y días. El asistente explica cada recomendación e indica si la generó la IA o las reglas.'},
  {icono: '☀', titulo: 'Condiciones con fuente', texto: 'Clima de Open-Meteo con fecha y ocupación del piloto IoT de Copán, identificada como simulada.'},
  {icono: '◈', titulo: 'Explora antes de ir', texto: 'Maquetas 3D y realidad aumentada con marcador Hiro para conocer el destino de forma visual.'},
];

export const propuestaValor = {
  antes: '«Compara destinos hondureños según tu presupuesto y tus días, con información transparente y una exploración visual',
  enfasis: 'antes de viajar.»',
};

export const beneficios = [
  {icono: '◔', titulo: 'Decide en minutos', texto: 'Todo lo necesario para elegir en un solo portal, sin saltar entre aplicaciones.'},
  {icono: '⇄', titulo: 'Hecho a tu medida', texto: 'Recomendaciones según tu interés, tu presupuesto por persona y los días que tienes.'},
  {icono: '✓', titulo: 'Información honesta', texto: 'Cada dato muestra su fuente y fecha; los costos se presentan como orientativos.'},
  {icono: '◈', titulo: 'Inspiración visual', texto: 'Fotografías reales, maquetas 3D y RA para imaginar tu viaje antes de salir.'},
];

export const paleta = [
  {nombre: 'Verde bosque', hex: '#103C32', uso: 'Confianza y naturaleza. Fondos principales.'},
  {nombre: 'Verde selva', hex: '#205945', uso: 'Acciones y botones primarios.'},
  {nombre: 'Dorado maya', hex: '#D7A663', uso: 'Patrimonio y calidez. Llamadas a la acción.'},
  {nombre: 'Terracota', hex: '#B9804C', uso: 'Cultura y énfasis en titulares.'},
  {nombre: 'Arena', hex: '#EFE8DA', uso: 'Playa y calma. Fondos secundarios.'},
];

export const tono = [
  {rasgo: 'Cercano', texto: 'Hablamos de tú, con frases cortas, como alguien que conoce el país y quiere ayudarte.',
    decimos: '«Cuéntanos qué buscas.»', evitamos: '«Ingrese sus parámetros de búsqueda.»'},
  {rasgo: 'Inspirador', texto: 'Invitamos a descubrir lo nuestro con imágenes reales y verbos de acción.',
    decimos: '«Descubre Honduras a tu manera.»', evitamos: '«Consulte el listado de destinos.»'},
  {rasgo: 'Transparente', texto: 'Aclaramos siempre qué es estimado, simulado o generado por IA.',
    decimos: '«Costo orientativo por persona.»', evitamos: '«El mejor precio garantizado.»'},
];

export const pasos = [
  {n: '01', titulo: 'Explora', texto: 'Recorre los destinos por categoría y abre su ficha con clima y actividades.'},
  {n: '02', titulo: 'Planifica', texto: 'Indica interés, presupuesto y días, o conversa con el asistente TourIA.'},
  {n: '03', titulo: 'Vive el destino', texto: 'Revisa tu recomendación y explora la maqueta en 3D o en realidad aumentada.'},
];

export const datosClave = [
  {valor: '08', texto: 'destinos con fotografías acreditadas'},
  {valor: '03', texto: 'experiencias 3D y de realidad aumentada'},
  {valor: '01', texto: 'piloto IoT de ocupación en Copán (simulado)'},
  {valor: '24/7', texto: 'acceso en línea, gratis y sin registro'},
];

// Contenido de la página /propuesta (portal y estrategia de marketing).
// Segmentos, perfiles y acciones son propuestas académicas: no describen
// campañas ejecutadas, entrevistas realizadas ni resultados comerciales.

export const secciones = [
  {id: 'inicio', label: 'Inicio'},
  {id: 'propuesta', label: 'Propuesta'},
  {id: 'identidad', label: 'Identidad'},
  {id: 'mercado', label: 'Mercado'},
  {id: 'posicionamiento', label: 'Posicionamiento'},
  {id: 'marketing', label: 'Marketing'},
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

export const segmento = {
  titulo: 'Turistas nacionales de 20 a 40 años',
  texto: 'Personas que viven en San Pedro Sula, Tegucigalpa o La Ceiba y planifican escapadas cortas dentro de Honduras, con tiempo y presupuesto definidos.',
  datos: [
    {k: 'Edad', v: '20 a 40 años'},
    {k: 'Ciudades', v: 'San Pedro Sula, Tegucigalpa y La Ceiba'},
    {k: 'Duración', v: 'Escapadas de 1 a 3 días'},
    {k: 'Presupuesto', v: 'L 850 a L 5,200 por persona*'},
  ],
};

export const caracteristicas = [
  'Viajan en fines de semana largos, feriados y vacaciones cortas.',
  'Organizan el viaje en pareja, con amigos o en familia, y deciden en grupo.',
  'Descubren destinos en redes sociales y comparten planes por mensajería.',
  'Usan principalmente el teléfono para buscar y comparar opciones.',
  'Les atraen la playa, la cultura y la naturaleza del país.',
];

export const necesidades = [
  {icono: '⇄', titulo: 'Comparar rápido', texto: 'Ver en un solo lugar qué opciones caben en su presupuesto y sus días.'},
  {icono: 'L', titulo: 'Estimar el costo', texto: 'Tener una referencia por persona antes de decidir con el grupo.'},
  {icono: '✓', titulo: 'Confiar en los datos', texto: 'Saber de dónde viene la información y qué tan actual es.'},
  {icono: '◈', titulo: 'Inspirarse', texto: 'Ver el destino antes de ir para entusiasmar a quienes los acompañan.'},
];

export const perfiles = [
  {iniciales: 'DM', nombre: 'Daniela', edad: 27, ciudad: 'San Pedro Sula', rol: 'Analista contable',
    cita: 'Quiero ver opciones reales para el feriado sin pasar horas revisando redes sociales.',
    busca: 'Playa o naturaleza para ir con amigas, con L 2,000 a L 3,000 por persona.',
    frena: 'Información dispersa y precios que no sabe si siguen vigentes.',
    ayuda: 'Filtra por presupuesto y días y comparte con su grupo el destino recomendado.'},
  {iniciales: 'CR', nombre: 'Carlos', edad: 35, ciudad: 'Tegucigalpa', rol: 'Docente y padre de familia',
    cita: 'Necesito saber cuánto nos costará y qué clima habrá antes de salir con mis hijos.',
    busca: 'Escapadas culturales de uno o dos días con su familia.',
    frena: 'Poco tiempo para investigar y temor a improvisar en el destino.',
    ayuda: 'Consulta el clima con fuente y explora Copán u Omoa en 3D antes de decidir.'},
];

export const segmentosSecundarios = [
  {etiqueta: 'Segmento secundario', titulo: 'Comunidades universitarias',
    texto: 'Estudiantes y docentes que buscan escapadas económicas y valoran probar tecnologías como IA y realidad aumentada.'},
  {etiqueta: 'A futuro', titulo: 'Operadores y oficinas de turismo',
    texto: 'Podrían aportar información verificada de horarios y precios. No forman parte del prototipo actual.'},
];

export const posicionamiento = [
  {texto: 'Para '},
  {texto: 'turistas nacionales que planifican escapadas con tiempo y presupuesto limitados', enfasis: true},
  {texto: ', TourIA Honduras es '},
  {texto: 'el portal de turismo inteligente', enfasis: true},
  {texto: ' que compara destinos y recomienda opciones según sus criterios. A diferencia de buscar en redes sociales o acudir a una agencia, TourIA reúne '},
  {texto: 'costos orientativos, clima con fuente y exploración 3D y RA', enfasis: true},
  {texto: ' en un solo lugar, e indica siempre si la recomendación proviene de la IA o de las reglas del catálogo.'},
];

export const pilares = [
  {icono: '✓', titulo: 'Transparente', texto: 'Fuente, fecha y origen de cada dato y recomendación.'},
  {icono: '⇄', titulo: 'Personalizado', texto: 'Resultados según interés, presupuesto y días.'},
  {icono: '◈', titulo: 'Visual', texto: 'Fotografías reales, 3D y realidad aumentada.'},
  {icono: '✺', titulo: 'Local', texto: 'Hecho en Honduras, para descubrir lo nuestro.'},
];

export const alternativas = ['Redes sociales', 'Buscadores y blogs', 'Agencias de viaje'];

export const comparacion = [
  {criterio: 'Destinos, costos y clima en un solo lugar', valores: ['no', 'parcial', 'si']},
  {criterio: 'Filtrar por presupuesto y días', valores: ['no', 'parcial', 'si']},
  {criterio: 'Fuente y fecha visibles en cada dato', valores: ['no', 'parcial', 'parcial']},
  {criterio: 'Exploración 3D y realidad aumentada', valores: ['no', 'no', 'no']},
  {criterio: 'Inspiración visual con fotografías', valores: ['si', 'parcial', 'parcial']},
  {criterio: 'Autoservicio 24/7 y sin registro', valores: ['si', 'si', 'no']},
];

export const mensajes = [
  {tipo: 'Mensaje principal', texto: 'Descubre Honduras a tu manera.', objetivo: 'Inspirar y despertar curiosidad por los destinos del país.',
    etapa: 'Descubrimiento', cta: 'Explorar destinos'},
  {tipo: 'Mensaje de valor', texto: 'Compara destinos según tu presupuesto y tus días.', objetivo: 'Mostrar la utilidad práctica del planificador.',
    etapa: 'Consideración', cta: 'Planear mi aventura'},
  {tipo: 'Mensaje diferenciador', texto: 'Explora antes de viajar.', objetivo: 'Destacar la experiencia 3D y de realidad aumentada.',
    etapa: 'Decisión', cta: 'Probar la realidad aumentada'},
];

export const criterioCanales = 'canales orgánicos y de bajo costo, donde el segmento ya descubre, comparte y decide sus viajes, y que permiten mostrar el producto en funcionamiento.';

export const canales = [
  {icono: '◎', nombre: 'Instagram', rol: 'Descubrimiento visual',
    justificacion: 'Vitrina natural para un público de 20 a 40 años que se inspira con imágenes; las fotografías acreditadas de cada destino son el gancho.',
    formatos: 'carruseles por destino, historias con encuestas y destacados.', cta: 'Explorar destinos'},
  {icono: '▶', nombre: 'TikTok y Reels', rol: 'Alcance con video corto',
    justificacion: 'El video corto tiene alto alcance orgánico y permite demostrar en segundos el planificador y la realidad aumentada.',
    formatos: 'demostraciones de 15 a 30 segundos y retos.', cta: 'Planear mi aventura'},
  {icono: '☷', nombre: 'Facebook', rol: 'Comunidad y familias',
    justificacion: 'Llega a viajeros de 30 a 40 años y a grupos de turismo nacional donde se piden y comparten recomendaciones.',
    formatos: 'publicaciones en grupos de viaje y álbumes de destinos.', cta: 'Probar el asistente'},
  {icono: '✆', nombre: 'WhatsApp', rol: 'Decisión en grupo',
    justificacion: 'Es donde amigos y familias organizan el viaje; un enlace directo facilita compartir la recomendación, sin automatizaciones.',
    formatos: 'enlace del portal, estados y mensajes listos para reenviar.', cta: 'Abrir TourIA'},
  {icono: '✎', nombre: 'Comunidad universitaria', rol: 'Prueba en vivo',
    justificacion: 'Público afín y accesible, con interés en tecnología; permite demostrar la realidad aumentada en persona.',
    formatos: 'Demo Day, stand con código QR y marcador Hiro impreso.', cta: 'Escanear y probar'},
  {icono: '⌂', nombre: 'Portal web', rol: 'Conversión',
    justificacion: 'Todas las piezas dirigen aquí: es donde el interés se convierte en una recomendación generada.',
    formatos: 'landing, planificador, asistente y fichas de destino.', cta: 'Generar recomendaciones'},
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

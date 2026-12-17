// Guion del video de presentación (public/video/touria-propuesta.mp4).
// La composición de scripts/video y los capítulos de /propuesta leen esta lista:
// al cambiar una duración, vuelve a generar el video con `npm run video`.

export const video = {
  src: '/video/touria-propuesta.mp4',
  poster: '/video/touria-propuesta-poster.jpg',
  ancho: 1280,
  alto: 720,
  fps: 30,
  transicion: 0.6,
};

export const capitulos = [
  {id: 'bienvenida', titulo: 'Bienvenida', resumen: 'Qué es TourIA Honduras.'},
  {id: 'mision', titulo: 'Misión, visión y valores', resumen: 'Lo que hacemos y hacia dónde vamos.'},
  {id: 'propuesta', titulo: 'Problema y solución', resumen: 'Por qué planear cuesta y cómo lo resolvemos.'},
  {id: 'identidad', titulo: 'Identidad visual', resumen: 'Marca, paleta y tono de voz.'},
  {id: 'mercado', titulo: 'Mercado objetivo', resumen: 'Segmento, necesidades y perfiles.'},
  {id: 'posicionamiento', titulo: 'Posicionamiento', resumen: 'Declaración y diferenciación.'},
  {id: 'comunicacion', titulo: 'Mensajes y canales', resumen: 'Qué decimos y dónde lo decimos.'},
  {id: 'acciones', titulo: 'Plan y embudo', resumen: 'Cuatro semanas de acciones y sus métricas.'},
  {id: 'cierre', titulo: 'Cierre', resumen: 'Llamada a la acción.'},
];

export const escenas = [
  {id: 'intro', capitulo: 'bienvenida', duracion: 6},
  {id: 'mision', capitulo: 'mision', duracion: 8},
  {id: 'vision', capitulo: 'mision', duracion: 7},
  {id: 'valores', capitulo: 'mision', duracion: 6.5},
  {id: 'problema', capitulo: 'propuesta', duracion: 7.5},
  {id: 'solucion', capitulo: 'propuesta', duracion: 8.5},
  {id: 'valor', capitulo: 'propuesta', duracion: 7},
  {id: 'pasos', capitulo: 'propuesta', duracion: 6.5},
  {id: 'identidad', capitulo: 'identidad', duracion: 8},
  {id: 'segmento', capitulo: 'mercado', duracion: 8.5},
  {id: 'perfiles', capitulo: 'mercado', duracion: 9},
  {id: 'posicionamiento', capitulo: 'posicionamiento', duracion: 9},
  {id: 'diferenciacion', capitulo: 'posicionamiento', duracion: 8},
  {id: 'mensajes', capitulo: 'comunicacion', duracion: 8},
  {id: 'canales', capitulo: 'comunicacion', duracion: 10},
  {id: 'plan', capitulo: 'acciones', duracion: 9},
  {id: 'embudo', capitulo: 'acciones', duracion: 8.5},
  {id: 'cierre', capitulo: 'cierre', duracion: 7},
];

export function lineaDeTiempo() {
  let inicio = 0;
  return escenas.map(e => {
    const escena = {...e, inicio};
    inicio += e.duracion;
    return escena;
  });
}

export const duracionTotal = escenas.reduce((suma, e) => suma + e.duracion, 0);

export function capitulosConTiempo() {
  const linea = lineaDeTiempo();
  return capitulos.map(c => {
    const propias = linea.filter(e => e.capitulo === c.id);
    return {...c, inicio: propias[0].inicio, fin: propias.at(-1).inicio + propias.at(-1).duracion};
  });
}

export function formatoTiempo(segundos) {
  const s = Math.max(0, Math.floor(segundos));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

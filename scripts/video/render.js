// Vista previa y codificación del video en el navegador (WebCodecs + H.264).
// scripts/video/grabar.mjs abre esta página en Chrome sin interfaz y llama a
// window.TourIAVideo.codificar(); también sirve para revisar la composición a mano.
import {preparar, dibujar, duracionTotal, ancho, alto} from './escenas.js';
import {crearMp4} from './mp4.mjs';
import {video, formatoTiempo, lineaDeTiempo} from '/src/data/video.mjs';

const lienzo = document.getElementById('lienzo');
const ctx = lienzo.getContext('2d', {alpha: false});
const control = document.getElementById('tiempo');
const marca = document.getElementById('marca');
const botonReproducir = document.getElementById('reproducir');
let archivo = null;

const CODECS = ['avc1.64001F', 'avc1.4D401F', 'avc1.42E01F'];

async function elegirConfiguracion(bitrate) {
  for (const codec of CODECS) {
    const config = {codec, width: ancho, height: alto, bitrate, framerate: video.fps, bitrateMode: 'variable',
      latencyMode: 'quality', hardwareAcceleration: 'prefer-software', avc: {format: 'avc'}};
    const {supported} = await VideoEncoder.isConfigSupported(config);
    if (supported) return config;
  }
  throw new Error('Este navegador no puede codificar H.264 con WebCodecs');
}

function copiarDescripcion(descripcion) {
  const vista = descripcion instanceof ArrayBuffer ? new Uint8Array(descripcion)
    : new Uint8Array(descripcion.buffer, descripcion.byteOffset, descripcion.byteLength);
  return vista.slice();
}

async function codificar({bitrate = 1_800_000, intervaloClave = 2} = {}) {
  const config = await elegirConfiguracion(bitrate);
  const total = Math.round(duracionTotal * video.fps);
  // Fotograma clave donde termina el fundido de cada escena: es el punto al que saltan
  // los capítulos de /propuesta, así se ve nítido aunque el video esté en pausa.
  const clavesEscena = new Set(lineaDeTiempo().map(e => Math.round((e.inicio + video.transicion) * video.fps)));
  const muestras = [];
  let avcC = null;
  let falla = null;
  const encoder = new VideoEncoder({
    output(chunk, meta) {
      if (meta?.decoderConfig?.description && !avcC) avcC = copiarDescripcion(meta.decoderConfig.description);
      const data = new Uint8Array(chunk.byteLength);
      chunk.copyTo(data);
      muestras.push({data, clave: chunk.type === 'key', ts: chunk.timestamp});
    },
    error(e) { falla = e; },
  });
  encoder.configure(config);
  const inicio = performance.now();
  for (let i = 0; i < total; i++) {
    if (falla) throw falla;
    dibujar(ctx, i / video.fps);
    const frame = new VideoFrame(lienzo, {timestamp: Math.round((i * 1e6) / video.fps), duration: Math.round(1e6 / video.fps)});
    encoder.encode(frame, {keyFrame: i % (video.fps * intervaloClave) === 0 || clavesEscena.has(i)});
    frame.close();
    while (encoder.encodeQueueSize > 6) await new Promise(r => setTimeout(r, 2));
    if (i % 300 === 0) console.log(`fotograma ${i} de ${total}`);
  }
  await encoder.flush();
  encoder.close();
  if (falla) throw falla;
  if (!avcC) throw new Error('El codificador no entregó la configuración avcC');
  if (muestras.length !== total) throw new Error(`Se esperaban ${total} muestras y llegaron ${muestras.length}`);
  for (let i = 1; i < muestras.length; i++) {
    if (muestras[i].ts <= muestras[i - 1].ts) throw new Error('El codificador produjo fotogramas fuera de orden');
  }
  archivo = crearMp4({ancho, alto, escalaTiempo: video.fps * 1000, duracionMuestra: 1000, avcC, muestras});
  return {
    bytes: archivo.length, fotogramas: total, duracion: duracionTotal, codec: config.codec,
    perfil: avcC[1], claves: muestras.filter(m => m.clave).length, segundos: Math.round((performance.now() - inicio) / 100) / 10,
  };
}

function aBase64(bytes) {
  let binario = '';
  for (let i = 0; i < bytes.length; i += 0x8000) binario += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(binario);
}

function fotograma(t, tipo = 'image/png', calidad) {
  dibujar(ctx, t);
  return lienzo.toDataURL(tipo, calidad).split(',')[1];
}

function mostrar(t) {
  dibujar(ctx, t);
  control.value = String(t);
  marca.textContent = formatoTiempo(t);
}

let reproduciendo = null;
function alternarReproduccion() {
  if (reproduciendo) {
    cancelAnimationFrame(reproduciendo.raf);
    reproduciendo = null;
    botonReproducir.textContent = 'Reproducir';
    return;
  }
  const desde = Number(control.value) >= duracionTotal - 0.1 ? 0 : Number(control.value);
  const origen = performance.now() - desde * 1000;
  const paso = ahora => {
    const t = (ahora - origen) / 1000;
    if (t >= duracionTotal) { alternarReproduccion(); mostrar(duracionTotal); return; }
    mostrar(t);
    reproduciendo.raf = requestAnimationFrame(paso);
  };
  reproduciendo = {raf: requestAnimationFrame(paso)};
  botonReproducir.textContent = 'Pausar';
}

window.TourIAVideo = {
  listo: false,
  duracion: duracionTotal,
  codificar,
  fotograma,
  tamano: () => archivo?.length ?? 0,
  leer: (inicio, largo) => aBase64(archivo.subarray(inicio, inicio + largo)),
};

await preparar();
control.max = String(duracionTotal);
control.addEventListener('input', () => mostrar(Number(control.value)));
botonReproducir.addEventListener('click', alternarReproduccion);
const inicial = Number(new URLSearchParams(location.search).get('t'));
mostrar(Number.isFinite(inicial) ? inicial : 0);
window.TourIAVideo.listo = true;

// Empaquetador MP4 mínimo para una pista de video H.264 (ISO/IEC 14496-12 y 14496-15).
// Recibe las muestras en formato AVC (NAL con prefijo de longitud) y el registro avcC
// que entrega WebCodecs. Escribe `moov` antes de `mdat` para que el video pueda
// reproducirse y adelantarse sin descargarse completo. No admite fotogramas B.

const ascii = new TextEncoder();

function bytes(n, valor) {
  const out = new Uint8Array(n);
  const dv = new DataView(out.buffer);
  if (n === 1) dv.setUint8(0, valor);
  else if (n === 2) dv.setUint16(0, valor);
  else if (n === 4) dv.setUint32(0, valor);
  else throw new Error(`Tamaño de entero no admitido: ${n}`);
  return out;
}
const u8 = v => bytes(1, v);
const u16 = v => bytes(2, v);
const u32 = v => bytes(4, v);
const ceros = n => new Uint8Array(n);

function unir(partes) {
  const total = partes.reduce((suma, p) => suma + p.length, 0);
  const out = new Uint8Array(total);
  let o = 0;
  for (const p of partes) { out.set(p, o); o += p.length; }
  return out;
}

function caja(tipo, ...partes) {
  const cuerpo = unir(partes.flat());
  return unir([u32(8 + cuerpo.length), ascii.encode(tipo), cuerpo]);
}

function cajaCompleta(tipo, version, banderas, ...partes) {
  return caja(tipo, u32((version << 24) | banderas), ...partes);
}

const matriz = () => [0x00010000, 0, 0, 0, 0x00010000, 0, 0, 0, 0x40000000].map(u32);

function validar({ancho, alto, escalaTiempo, duracionMuestra, avcC, muestras}) {
  for (const [nombre, v] of Object.entries({ancho, alto, escalaTiempo, duracionMuestra})) {
    if (!Number.isInteger(v) || v <= 0 || v > 0xffff_ffff) throw new TypeError(`${nombre} debe ser un entero positivo`);
  }
  if (ancho > 0xffff || alto > 0xffff) throw new RangeError('Dimensiones fuera de rango');
  if (!(avcC instanceof Uint8Array) || avcC.length < 7 || avcC[0] !== 1) throw new TypeError('avcC no es un registro AVCDecoderConfiguration válido');
  if (!Array.isArray(muestras) || muestras.length === 0) throw new TypeError('Se necesita al menos una muestra');
  if (!muestras[0].clave) throw new Error('La primera muestra debe ser un fotograma clave');
  for (const m of muestras) if (!(m.data instanceof Uint8Array) || m.data.length === 0) throw new TypeError('Muestra vacía o inválida');
}

/**
 * @param {{ancho:number, alto:number, escalaTiempo:number, duracionMuestra:number,
 *   avcC:Uint8Array, muestras:{data:Uint8Array, clave:boolean}[]}} opciones
 * @returns {Uint8Array} archivo MP4 completo
 */
export function crearMp4(opciones) {
  validar(opciones);
  const {ancho, alto, escalaTiempo, duracionMuestra, avcC, muestras} = opciones;
  const n = muestras.length;
  const duracion = n * duracionMuestra;
  const duracionPelicula = Math.round(duracion * 1000 / escalaTiempo);
  const tamDatos = muestras.reduce((suma, m) => suma + m.data.length, 0);
  if (8 + tamDatos > 0xffff_ffff) throw new RangeError('El video excede 4 GB');

  const ftyp = caja('ftyp', ascii.encode('isom'), u32(0x200), ascii.encode('isomiso2avc1mp41'));

  const construirMoov = desplazamiento => {
    const mvhd = cajaCompleta('mvhd', 0, 0, u32(0), u32(0), u32(1000), u32(duracionPelicula),
      u32(0x00010000), u16(0x0100), ceros(10), matriz(), ceros(24), u32(2));
    const tkhd = cajaCompleta('tkhd', 0, 0x000003, u32(0), u32(0), u32(1), u32(0), u32(duracionPelicula),
      ceros(8), u16(0), u16(0), u16(0), u16(0), matriz(), u32(ancho << 16 >>> 0), u32(alto << 16 >>> 0));
    const mdhd = cajaCompleta('mdhd', 0, 0, u32(0), u32(0), u32(escalaTiempo), u32(duracion), u16(0x55c4), u16(0));
    const hdlr = cajaCompleta('hdlr', 0, 0, u32(0), ascii.encode('vide'), ceros(12), ascii.encode('TourIA video\0'));
    const vmhd = cajaCompleta('vmhd', 0, 1, u16(0), ceros(6));
    const dinf = caja('dinf', cajaCompleta('dref', 0, 0, u32(1), cajaCompleta('url ', 0, 1)));
    const avc1 = caja('avc1', ceros(6), u16(1), u16(0), u16(0), ceros(12), u16(ancho), u16(alto),
      u32(0x00480000), u32(0x00480000), u32(0), u16(1), ceros(32), u16(0x0018), u16(0xffff),
      caja('avcC', avcC), caja('pasp', u32(1), u32(1)));
    const claves = muestras.flatMap((m, i) => m.clave ? [i + 1] : []);
    const stbl = caja('stbl',
      cajaCompleta('stsd', 0, 0, u32(1), avc1),
      cajaCompleta('stts', 0, 0, u32(1), u32(n), u32(duracionMuestra)),
      cajaCompleta('stss', 0, 0, u32(claves.length), claves.map(u32)),
      cajaCompleta('stsc', 0, 0, u32(1), u32(1), u32(n), u32(1)),
      cajaCompleta('stsz', 0, 0, u32(0), u32(n), muestras.map(m => u32(m.data.length))),
      cajaCompleta('stco', 0, 0, u32(1), u32(desplazamiento)));
    const minf = caja('minf', vmhd, dinf, stbl);
    return caja('moov', mvhd, caja('trak', tkhd, caja('mdia', mdhd, hdlr, minf)));
  };

  // El tamaño de moov no depende del desplazamiento: se calcula una vez y se reconstruye.
  const tamMoov = construirMoov(0).length;
  const moov = construirMoov(ftyp.length + tamMoov + 8);
  const mdat = unir([u32(8 + tamDatos), ascii.encode('mdat'), ...muestras.map(m => m.data)]);
  return unir([ftyp, moov, mdat]);
}

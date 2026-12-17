import test from 'node:test';
import assert from 'node:assert/strict';
import {crearMp4} from '../scripts/video/mp4.mjs';

const avcC = Uint8Array.from([1, 0x42, 0xe0, 0x1f, 0xff, 0xe1, 0, 4, 0x67, 0x42, 0xe0, 0x1f, 1, 0, 2, 0x68, 0xce]);
const muestra = (valor, largo, clave = false) => ({data: new Uint8Array(largo).fill(valor), clave});

function leerCajas(buf, inicio = 0, fin = buf.length) {
  const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  const cajas = [];
  for (let o = inicio; o < fin;) {
    const tam = dv.getUint32(o);
    assert.ok(tam >= 8 && o + tam <= fin, `caja con tamaño inválido en ${o}`);
    cajas.push({tipo: new TextDecoder().decode(buf.subarray(o + 4, o + 8)), inicio: o, tam, cuerpo: o + 8});
    o += tam;
  }
  return cajas;
}

function buscar(buf, ruta) {
  let cajas = leerCajas(buf);
  let actual;
  for (const tipo of ruta) {
    actual = cajas.find(c => c.tipo === tipo);
    assert.ok(actual, `no se encontró ${tipo}`);
    const salto = tipo === 'stsd' ? 8 : 0;
    cajas = ['moov', 'trak', 'mdia', 'minf', 'stbl', 'stsd'].includes(tipo)
      ? leerCajas(buf, actual.cuerpo + salto, actual.inicio + actual.tam) : [];
  }
  return actual;
}

const u32 = (buf, o) => new DataView(buf.buffer, buf.byteOffset).getUint32(o);

test('crearMp4 ordena ftyp, moov y mdat y apunta stco a la primera muestra', () => {
  const muestras = [muestra(0xaa, 50, true), muestra(0xbb, 20), muestra(0xcc, 30), muestra(0xdd, 40, true)];
  const mp4 = crearMp4({ancho: 1280, alto: 720, escalaTiempo: 30000, duracionMuestra: 1000, avcC, muestras});

  assert.deepEqual(leerCajas(mp4).map(c => c.tipo), ['ftyp', 'moov', 'mdat']);
  const stco = buscar(mp4, ['moov', 'trak', 'mdia', 'minf', 'stbl', 'stco']);
  const desplazamiento = u32(mp4, stco.cuerpo + 8);
  assert.equal(mp4[desplazamiento], 0xaa);
  assert.equal(mp4[desplazamiento + 50], 0xbb);
  assert.equal(mp4.at(-1), 0xdd);

  const stsz = buscar(mp4, ['moov', 'trak', 'mdia', 'minf', 'stbl', 'stsz']);
  assert.equal(u32(mp4, stsz.cuerpo + 8), 4);
  assert.deepEqual([0, 1, 2, 3].map(i => u32(mp4, stsz.cuerpo + 12 + i * 4)), [50, 20, 30, 40]);

  const stss = buscar(mp4, ['moov', 'trak', 'mdia', 'minf', 'stbl', 'stss']);
  assert.equal(u32(mp4, stss.cuerpo + 4), 2);
  assert.deepEqual([u32(mp4, stss.cuerpo + 8), u32(mp4, stss.cuerpo + 12)], [1, 4]);
});

test('crearMp4 declara dimensiones, duración y el registro avcC', () => {
  const muestras = Array.from({length: 90}, (_, i) => muestra(i, 10, i % 30 === 0));
  const mp4 = crearMp4({ancho: 1280, alto: 720, escalaTiempo: 30000, duracionMuestra: 1000, avcC, muestras});

  const mvhd = buscar(mp4, ['moov', 'mvhd']);
  assert.equal(u32(mp4, mvhd.cuerpo + 12), 1000, 'escala de tiempo de la película');
  assert.equal(u32(mp4, mvhd.cuerpo + 16), 3000, 'tres segundos en milisegundos');

  const tkhd = buscar(mp4, ['moov', 'trak', 'tkhd']);
  assert.equal(u32(mp4, tkhd.inicio + tkhd.tam - 8) >>> 16, 1280);
  assert.equal(u32(mp4, tkhd.inicio + tkhd.tam - 4) >>> 16, 720);

  const mdhd = buscar(mp4, ['moov', 'trak', 'mdia', 'mdhd']);
  assert.equal(u32(mp4, mdhd.cuerpo + 12), 30000);
  assert.equal(u32(mp4, mdhd.cuerpo + 16), 90000);

  const avc1 = buscar(mp4, ['moov', 'trak', 'mdia', 'minf', 'stbl', 'stsd', 'avc1']);
  const internas = leerCajas(mp4, avc1.cuerpo + 78, avc1.inicio + avc1.tam);
  const registro = internas.find(c => c.tipo === 'avcC');
  assert.deepEqual(mp4.subarray(registro.cuerpo, registro.inicio + registro.tam), avcC);
});

test('crearMp4 rechaza entradas inválidas', () => {
  const base = {ancho: 1280, alto: 720, escalaTiempo: 30000, duracionMuestra: 1000, avcC, muestras: [muestra(1, 4, true)]};
  assert.throws(() => crearMp4({...base, muestras: []}), /al menos una muestra/);
  assert.throws(() => crearMp4({...base, muestras: [muestra(1, 4, false)]}), /fotograma clave/);
  assert.throws(() => crearMp4({...base, avcC: new Uint8Array([0, 1, 2])}), /avcC/);
  assert.throws(() => crearMp4({...base, ancho: 0}), /ancho/);
  assert.throws(() => crearMp4({...base, muestras: [{data: new Uint8Array(0), clave: true}]}), /vacía/);
});

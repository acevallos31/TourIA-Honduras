import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {video, capitulos, escenas, lineaDeTiempo, capitulosConTiempo, duracionTotal, formatoTiempo} from '../src/data/video.mjs';

test('el guion asigna cada escena a un capítulo existente y en orden', () => {
  const ids = capitulos.map(c => c.id);
  for (const e of escenas) assert.ok(ids.includes(e.capitulo), `capítulo desconocido: ${e.capitulo}`);
  const orden = escenas.map(e => ids.indexOf(e.capitulo));
  assert.deepEqual(orden, [...orden].sort((a, b) => a - b), 'las escenas de un capítulo deben ser consecutivas');
  assert.equal(new Set(escenas.map(e => e.id)).size, escenas.length, 'ids de escena repetidos');
});

test('la línea de tiempo es continua y suma la duración total', () => {
  const linea = lineaDeTiempo();
  linea.forEach((e, i) => {
    assert.ok(e.duracion > video.transicion, `${e.id} es más corta que la transición`);
    if (i) assert.equal(e.inicio, linea[i - 1].inicio + linea[i - 1].duracion);
  });
  assert.equal(duracionTotal, linea.at(-1).inicio + linea.at(-1).duracion);
  const caps = capitulosConTiempo();
  assert.equal(caps[0].inicio, 0);
  caps.slice(1).forEach((c, i) => assert.equal(c.inicio, caps[i].fin));
  assert.equal(caps.at(-1).fin, duracionTotal);
});

test('cada escena del guion tiene su dibujo en la composición', async () => {
  const fuente = await readFile(new URL('../scripts/video/escenas.js', import.meta.url), 'utf8');
  const dibujadas = [...fuente.matchAll(/^ {2}(\w+): \{oscuro:/gm)].map(m => m[1]);
  assert.deepEqual(dibujadas.sort(), escenas.map(e => e.id).sort());
});

test('formatoTiempo escribe minutos y segundos', () => {
  assert.equal(formatoTiempo(0), '0:00');
  assert.equal(formatoTiempo(65.9), '1:05');
  assert.equal(formatoTiempo(142), '2:22');
  assert.equal(formatoTiempo(-3), '0:00');
});

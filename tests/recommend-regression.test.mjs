import test from 'node:test';
import assert from 'node:assert/strict';
import { sugerir } from '../src/lib/recommend.mjs';
import { destinos } from '../src/data/destinations.mjs';

test('Cultura solo devuelve destinos compatibles sin rellenar con otras categorías', () => {
  const result = sugerir({ interes: 'Cultura', presupuesto: 1200, dias: 1 });
  assert.equal(result.ajuste, true);
  assert.deepEqual(new Set(result.lugares.map(d => d.id)), new Set(['omoa', 'comayagua']));
  assert(result.lugares.every(d => d.compatible && d.categoria === 'Cultura'
    && d.costo <= 1200 && d.dias <= 1 && d.incumplimientos.length === 0));
});

test('Playa sin presupuesto suficiente muestra alternativas marcadas y prioriza Playa', () => {
  const result = sugerir({ interes: 'Playa', presupuesto: 1200, dias: 1 });
  assert.equal(result.ajuste, false);
  assert.equal(result.lugares.length, 3);
  assert(result.lugares.every(d => !d.compatible && d.incumplimientos.length > 0));
  assert(result.lugares.slice(0, 2).every(d => d.categoria === 'Playa'
    && d.incumplimientos.includes('presupuesto') && d.incumplimientos.includes('dias')));
  assert(result.lugares[2].incumplimientos.includes('categoria'));
});

test('Todas permite distintas categorías que sí cumplen costo y días', () => {
  const result = sugerir({ interes: 'Todas', presupuesto: 1200, dias: 1 });
  assert.equal(result.ajuste, true);
  assert.equal(result.lugares.length, 3);
  assert(new Set(result.lugares.map(d => d.categoria)).size > 1);
  assert(result.lugares.every(d => d.compatible && d.incumplimientos.length === 0));
});

test('Los destinos que requieren más días no se declaran compatibles', () => {
  const result = sugerir({ interes: 'Playa', presupuesto: 6000, dias: 1 });
  assert.equal(result.ajuste, false);
  assert(result.lugares.filter(d => d.categoria === 'Playa')
    .every(d => !d.compatible && d.incumplimientos.includes('dias')));
});

test('Sin presupuesto no se presenta ninguna alternativa como coincidencia', () => {
  const result = sugerir({ presupuesto: 0, dias: 1 });
  assert.equal(result.ajuste, false);
  assert(result.lugares.every(d => !d.compatible && d.incumplimientos.includes('presupuesto')));
});

test('Un catálogo vacío informa ausencia de coincidencias y alternativas', () => {
  const result = sugerir({ catalogo: [] });
  assert.equal(result.ajuste, false);
  assert.deepEqual(result.lugares, []);
});

test('La categoría explícita prevalece frente al texto libre', () => {
  const result = sugerir({ interes: 'Cultura', presupuesto: 6000, dias: 3, texto: 'playa y snorkel' });
  assert.equal(result.criterios.tipo, 'Cultura');
  assert.equal(result.criterios.interes, 'Cultura');
  assert(result.lugares.every(d => d.categoria === 'Cultura' && d.compatible));
});

test('La preferencia inferida ordena Todas sin restringir sus categorías', () => {
  const result = sugerir({ interes: 'Todas', presupuesto: 3000, dias: 2, texto: 'senderismo y bosque' });
  assert.equal(result.criterios.tipo, 'Naturaleza');
  assert.equal(result.criterios.interes, 'Todas');
  assert.equal(result.lugares[0].categoria, 'Naturaleza');
  assert(result.lugares.some(d => d.categoria !== 'Naturaleza'));
  assert(result.lugares.every(d => d.compatible));
});

test('El motor conserva el límite y no modifica el catálogo original', () => {
  const before = structuredClone(destinos);
  const result = sugerir({ presupuesto: 100000, dias: 30 });
  assert.equal(result.lugares.length, 3);
  assert.deepEqual(destinos, before);
});

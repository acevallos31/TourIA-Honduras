import test from 'node:test';
import assert from 'node:assert/strict';
import { createIotRepository } from '../server/iot/repository.mjs';
import { validateIotMessage } from '../server/iot/validation.mjs';
import { payload } from './fixtures/iot.mjs';

test('Repositorio IoT inserta con parámetros y verifica dispositivo activo', async () => {
  const data = validateIotMessage(payload());
  const repository = createIotRepository({ query: async (sql, values) => {
    assert(sql.includes('INSERT INTO iot_mediciones'));
    assert(sql.includes('activo = true AND simulado = true'));
    assert(!sql.includes(data.dispositivo));
    assert.deepEqual(values, ['ESP32-COPAN-01', 'copan', 'entrada', 1, 100, 2, 1, 1, true, '2026-12-15T04:00:00Z']);
    return { rowCount: 1, rows: [{ id: '1' }] };
  } });
  assert.deepEqual(await repository.saveMeasurement(data, '2026-12-15T04:00:00Z'), { id: '1' });
});

test('Repositorio IoT no informa persistencia exitosa si el dispositivo no está registrado/activo', async () => {
  const repository = createIotRepository({ query: async () => ({ rowCount: 0, rows: [] }) });
  await assert.rejects(repository.saveMeasurement(validateIotMessage(payload()), new Date()), /Dispositivo IoT no disponible/);
});

test('Repositorio IoT distingue destino inexistente de ausencia de mediciones', async () => {
  const missing = createIotRepository({ query: async () => ({ rows: [] }) });
  assert.equal(await missing.getLatest('desconocido'), null);
  const empty = createIotRepository({ query: async () => ({ rows: [
    { destino_id: 'copan', destino_nombre: 'Copán Ruinas', id: null, visitantes: null },
  ] }) });
  assert.deepEqual(await empty.getLatest('copan'), { destino: { id: 'copan', nombre: 'Copán Ruinas' }, medicion: null });
});

test('Repositorio IoT ordena última medición por recepción e ID numérico en empates', async () => {
  const repository = createIotRepository({ query: async (sql, values) => {
    assert(sql.includes('ORDER BY recibido_en DESC, iot_mediciones.id DESC LIMIT 1'));
    assert.deepEqual(values, ['copan']);
    return { rows: [{ destino_id: 'copan', destino_nombre: 'Copán Ruinas', id: '10', visitantes: 1 }] };
  } });
  assert.deepEqual((await repository.getLatest('copan')).medicion, { id: '10', visitantes: 1 });
});

test('Repositorio IoT limita historial con parámetro y conserva destino canónico', async () => {
  let queries = 0;
  const repository = createIotRepository({ query: async (sql, values) => {
    if (++queries === 1) {
      assert.deepEqual(values, ['copan']);
      return { rows: [{ id: 'copan', nombre: 'Copán Ruinas' }] };
    }
    assert(sql.includes('LIMIT $2'));
    assert(sql.includes('ORDER BY recibido_en DESC, iot_mediciones.id DESC'));
    assert.deepEqual(values, ['copan', 2]);
    return { rows: [{ id: '2' }, { id: '1' }] };
  } });
  const result = await repository.getHistory('copan', 2);
  assert.equal(result.destino.id, 'copan');
  assert.deepEqual(result.data.map(x => x.id), ['2', '1']);
});

test('Repositorio IoT historial inexistente no consulta mediciones', async () => {
  let queries = 0;
  const repository = createIotRepository({ query: async () => { queries++; return { rows: [] }; } });
  assert.equal(await repository.getHistory('desconocido', 20), null);
  assert.equal(queries, 1);
});

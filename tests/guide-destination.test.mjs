import test from 'node:test';
import assert from 'node:assert/strict';
import {destinos, findDestino} from '../src/data/destinations.mjs';
import {guideViewers, loadGuideDestination} from '../src/lib/guide-destination.mjs';

test('La guía conserva los datos actualizados del backend, incluidos costos, días, actividades y AR', async () => {
  const original = structuredClone(findDestino('copan'));
  const updated = {...original, nombre: 'Copán actualizado', costo: 9999, dias: 7, actividades: ['Actividad actualizada'], ar: false};
  const value = await loadGuideDestination('copan', {fetchImpl: async url => {
    assert.equal(url, '/api/destinations');
    return {ok: true, json: async () => ({data: [updated], origen: 'postgresql'})};
  }});
  assert.deepEqual(value, {destination: updated, origin: 'postgresql', state: 'ready'});
  assert.deepEqual(findDestino('copan'), original);
});

test('Una falla de red utiliza el catálogo local identificado como respaldo', async () => {
  const value = await loadGuideDestination('copan', {fetchImpl: async () => {throw new Error('Sin conexión');}});
  assert.equal(value.state, 'fallback');
  assert.equal(value.origin, 'catalogo_local');
  assert.deepEqual(value.destination, findDestino('copan'));
});

test('Una respuesta HTTP no disponible utiliza el respaldo sin fingir datos de PostgreSQL', async () => {
  const value = await loadGuideDestination('copan', {fetchImpl: async () => ({ok: false, status: 503})});
  assert.equal(value.state, 'fallback');
  assert.equal(value.origin, 'catalogo_local');
});

test('Un destino retirado de un catálogo válido no reaparece con sus antiguos datos locales', async () => {
  const value = await loadGuideDestination('copan', {fetchImpl: async () => ({ok: true, json: async () => ({data: [], origen: 'postgresql'})})});
  assert.deepEqual(value, {destination: null, origin: 'postgresql', state: 'not_found'});
});

test('Una consulta cancelada no publica un respaldo tardío', async () => {
  const abort = new AbortController();
  await assert.rejects(loadGuideDestination('copan', {signal: abort.signal, fetchImpl: async () => {
    abort.abort();
    throw new Error('Consulta cancelada');
  }}), /Consulta cancelada/);
});

test('Las ocho guías enlazan a sus visores aunque PostgreSQL conserve la bandera anterior', async () => {
  const rows = destinos.map(d => ({...d, ar: ['copan', 'omoa', 'pico'].includes(d.id)}));
  const fetchImpl = async () => ({ok: true, json: async () => ({data: rows, origen: 'postgresql'})});
  assert.equal(rows.length, 8);
  for (const row of rows) {
    const original = structuredClone(row);
    const {destination} = await loadGuideDestination(row.id, {fetchImpl});
    assert.deepEqual(guideViewers(destination), {
      preview: '/ar/preview.html?destino=' + row.id,
      camera: '/ar/camera.html?destino=' + row.id,
    });
    assert.deepEqual(destination, original);
    assert.deepEqual(row, original);
  }
});

test('Los destinos ausentes o sin escena instalada no ofrecen visores', () => {
  assert.equal(guideViewers(null), null);
  assert.equal(guideViewers({id: 'desconocido', ar: true}), null);
});

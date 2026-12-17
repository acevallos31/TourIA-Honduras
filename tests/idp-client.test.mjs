import { test } from 'node:test';
import assert from 'node:assert/strict';
import { idpConfiguration, selectionPayload, selectViaIdp } from '../server/idp-client.mjs';

const token = 'a'.repeat(64);
const env = {
  AI_PROVIDER: 'idp',
  IDP_TOURIA_TOKEN_FILE: '/run/secrets/idp-touria-token',
};
const destinations = [{
  id: 'copan', nombre: 'Copan Ruinas', costo_academico_hnl: 1800, dias: 2,
  actividades: ['Arqueologia', 'Historia maya'], compatible: true,
  clima: { estado: 'no_disponible' }, ocupacion: { estado: 'sin_medicion' },
}];

test('only IDP HTTPS integration endpoint is allowed', () => {
  assert.equal(idpConfiguration({ AI_PROVIDER: 'idp' }), null);
  assert.equal(idpConfiguration({ ...env, IDP_AI_ENDPOINT: 'http://idp.nocpbx.com/api/integrations/touria/select' }), null);
  assert.equal(idpConfiguration({ ...env, IDP_AI_ENDPOINT: 'https://evil.test/api/integrations/touria/select' }), null);
  assert.equal(idpConfiguration({ ...env, IDP_AI_ENDPOINT: 'https://idp.nocpbx.com/api/ai/chat' }), null);
  assert.equal(idpConfiguration(env).provider, 'idp');
});

test('tourist payload is restricted to catalog and explicit academic conditions', () => {
  const result = selectionPayload({ consulta: 'Cultura', origen: 'SPS',
    criterios: { dias: 2 }, destinos: destinations });
  assert.equal(result.destinos[0].id, 'copan');
  assert.equal(result.destinos[0].ocupacion, 'sin_datos_o_desactualizada');
  assert.equal(result.destinos[0].clima, 'no_disponible');
  assert.equal(result.destinos[0].costo_estimado_hnl, 1800);
});

test('service credential is used only in an authenticated backend request', async () => {
  const config = idpConfiguration(env);
  let calls = 0;
  const fetchStub = async (url, options) => {
    calls++;
    assert.equal(url, 'https://idp.nocpbx.com/api/integrations/touria/select');
    assert.equal(options.headers.Authorization, 'Bearer ' + token);
    assert.equal(options.method, 'POST');
    assert.equal(JSON.stringify(JSON.parse(options.body)).includes(token), false);
    return { ok: true, json: async () => ({
      destino_id: 'copan', orden_actividades: [1, 0],
      proveedor: 'openrouter', modelo: 'validated-model',
    }) };
  };
  const result = await selectViaIdp({ consulta: 'Cultura', destinos: destinations },
    config, fetchStub, async () => token);
  assert.equal(calls, 1);
  assert.equal(result.destino_id, 'copan');
});

test('invalid secrets never trigger an inference request', async () => {
  let invoked = false;
  await assert.rejects(selectViaIdp({ consulta: 'Hola', destinos: destinations },
    idpConfiguration(env), async () => { invoked = true; },
    async () => 'invalid'));
  assert.equal(invoked, false);
});

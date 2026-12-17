import test from 'node:test';
import assert from 'node:assert/strict';
import { enviarSolicitud } from '../src/lib/contact.mjs';
import { ErrorContacto } from '../src/lib/contact-input.mjs';

const entrada = { nombre: 'Ana', correo: 'ana@ejemplo.com', perfil: 'otro',
  mensaje: 'Me interesa conocer más del proyecto.', consentimiento: true, sitio_web: '' };
const respuesta = (status, body) => ({ status, json: async () => body });

test('Cliente de contacto envía los datos validados y devuelve el registro', async () => {
  let enviado;
  const result = await enviarSolicitud(entrada, { fetchImpl: async (url, options) => {
    enviado = { url, ...options, body: JSON.parse(options.body) };
    return respuesta(201, { ok: true, id: '3' });
  } });
  assert.equal(result.id, '3');
  assert.equal(enviado.url, '/api/contact');
  assert.equal(enviado.method, 'POST');
  assert.deepEqual(enviado.body, { nombre: 'Ana', correo: 'ana@ejemplo.com', perfil: 'otro',
    mensaje: 'Me interesa conocer más del proyecto.', consentimiento: true, sitio_web: '' });
});

test('Cliente de contacto valida antes de llamar al servicio', async () => {
  await assert.rejects(enviarSolicitud({ ...entrada, consentimiento: false },
    { fetchImpl: async () => assert.fail('no debe llamar al servicio') }),
  error => error instanceof ErrorContacto && error.campo === 'consentimiento');
});

test('Cliente de contacto conserva el campo indicado por la API', async () => {
  await assert.rejects(enviarSolicitud(entrada, { fetchImpl: async () => respuesta(400, { error: 'Correo inválido.', campo: 'correo' }) }),
    error => error.message === 'Correo inválido.' && error.campo === 'correo');
});

test('Cliente de contacto informa fallas de red y respuestas sin JSON', async () => {
  await assert.rejects(enviarSolicitud(entrada, { fetchImpl: async () => { throw new TypeError('offline'); } }),
    /No se pudo conectar/);
  await assert.rejects(enviarSolicitud(entrada, { fetchImpl: async () => ({ status: 503, json: async () => { throw new Error(); } }) }),
    /No pudimos registrar/);
});

import { ErrorContacto, validarContacto } from './contact-input.mjs';

export async function enviarSolicitud(entrada, { fetchImpl = globalThis.fetch } = {}) {
  const datos = validarContacto(entrada);
  let response;
  try {
    response = await fetchImpl('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...datos, consentimiento: true, sitio_web: String(entrada.sitio_web || '') }),
    });
  } catch {
    throw new ErrorContacto('No se pudo conectar con el servicio. Revisa tu conexión e inténtalo de nuevo.');
  }
  let body = {};
  try { body = await response.json(); } catch { /* Respuesta sin JSON: se usa el mensaje genérico. */ }
  if (response.status === 201 || response.status === 202) return body;
  throw new ErrorContacto(body.error || 'No pudimos registrar tu solicitud en este momento.', body.campo || null);
}

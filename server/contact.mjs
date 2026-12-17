import { readJsonBody, sendJson } from './http.mjs';
import { queryDatabase } from './db.mjs';
import { ErrorContacto, limitesContacto, validarContacto } from '../src/lib/contact-input.mjs';

export function createContactRepository({ query = queryDatabase } = {}) {
  return {
    async save(solicitud) {
      const result = await query(`INSERT INTO solicitudes_contacto (nombre, correo, perfil, mensaje, consentimiento)
        VALUES ($1, $2, $3, $4, true) RETURNING id::text AS id, creado_en`,
      [solicitud.nombre, solicitud.correo, solicitud.perfil, solicitud.mensaje]);
      return result.rows[0];
    },
  };
}

// Límite en memoria por cliente: suficiente para el entorno de demostración, que publica la API solo tras Nginx.
export function createRateLimiter({ max = 5, windowMs = 10 * 60 * 1000, now = () => Date.now() } = {}) {
  const hits = new Map();
  return key => {
    const current = now();
    const recent = (hits.get(key) || []).filter(time => current - time < windowMs);
    if (recent.length >= max) {
      hits.set(key, recent);
      return false;
    }
    recent.push(current);
    hits.set(key, recent);
    if (hits.size > 5000) {
      for (const [client, times] of hits) if (!times.some(time => current - time < windowMs)) hits.delete(client);
    }
    return true;
  };
}

export function createContactHandler({ repository = createContactRepository(), allow = createRateLimiter() } = {}) {
  return async (req, res, url = new URL(req.url || '/', 'http://localhost')) => {
    if (url.pathname !== '/api/contact') return false;
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST');
      sendJson(res, 405, { error: 'Método no permitido.' });
      return true;
    }
    let raw;
    try { raw = await readJsonBody(req, limitesContacto.cuerpoMaximoBytes); }
    catch (error) {
      sendJson(res, 400, { error: error.name === 'ErrorValidacion' ? error.message : 'No se pudo leer la solicitud.' });
      return true;
    }
    // Campo trampa: invisible para personas; si llega con contenido se responde sin guardar.
    if (raw && typeof raw === 'object' && typeof raw.sitio_web === 'string' && raw.sitio_web.trim()) {
      sendJson(res, 202, { ok: true });
      return true;
    }
    let solicitud;
    try { solicitud = validarContacto(raw); }
    catch (error) {
      if (!(error instanceof ErrorContacto)) throw error;
      sendJson(res, 400, { error: error.message, campo: error.campo });
      return true;
    }
    const client = String(req.headers['x-real-ip'] || req.socket.remoteAddress || 'desconocido');
    if (!allow(client)) {
      sendJson(res, 429, { error: 'Recibimos varias solicitudes seguidas. Intenta de nuevo en unos minutos.' });
      return true;
    }
    try {
      const saved = await repository.save(solicitud);
      sendJson(res, 201, { ok: true, id: saved.id, recibido_en: new Date(saved.creado_en).toISOString() });
    } catch {
      sendJson(res, 503, { error: 'No pudimos registrar tu solicitud en este momento. Intenta más tarde.' });
    }
    return true;
  };
}

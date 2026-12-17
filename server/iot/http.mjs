import { sendJson } from '../http.mjs';

const unavailable = { error: 'Datos IoT temporalmente no disponibles.', estado: 'no_disponible' };

export function measurementStatus(measurement, now, staleAfterSeconds) {
  if (!measurement) return { estado: 'sin_datos', antiguedad_segundos: null };
  const age = Math.max(0, Math.floor((now.getTime() - new Date(measurement.recibido_en).getTime()) / 1000));
  if (!Number.isFinite(age)) throw new Error('Fecha de medición inválida.');
  return { estado: age > staleAfterSeconds ? 'desactualizado' : 'vigente', antiguedad_segundos: age };
}

export function createIotHandler({ repository, status, now = () => new Date() }) {
  return async (req, res, url = new URL(req.url || '/', 'http://localhost')) => {
    const match = url.pathname.match(/^\/api\/destinations\/([^/]+)\/occupancy(\/history)?$/);
    const isStatus = url.pathname === '/api/iot/status';
    if ((!match && !isStatus) || req.method !== 'GET') return false;
    let destinationId;
    let limit = 20;
    try {
      if (isStatus) {
        if ([...url.searchParams].length) throw new Error();
      } else {
        destinationId = decodeURIComponent(match[1]);
        if (!/^[a-z0-9_-]{1,40}$/.test(destinationId)) throw new Error();
        const allowed = match[2] ? ['limite'] : [];
        if ([...url.searchParams.keys()].some(key => !allowed.includes(key)) ||
            url.searchParams.getAll('limite').length > 1) throw new Error();
        if (url.searchParams.has('limite')) {
          const value = url.searchParams.get('limite');
          if (!/^[1-9]\d{0,2}$/.test(value)) throw new Error();
          limit = Number(value);
          if (limit > 100) throw new Error();
        }
      }
    } catch {
      sendJson(res, 400, { error: 'Parámetros IoT inválidos; limite debe ser un entero entre 1 y 100.' });
      return true;
    }
    const reception = status();
    if (isStatus) {
      sendJson(res, 200, { ...reception, observado_en: now().toISOString() });
      return true;
    }
    try {
      const history = Boolean(match[2]);
      const result = history ? await repository.getHistory(destinationId, limit)
        : await repository.getLatest(destinationId);
      if (!result) sendJson(res, 404, { error: 'Destino no encontrado.' });
      else {
        const measurement = history ? result.data[0] ?? null : result.medicion;
        sendJson(res, 200, {
          ...result,
          ...measurementStatus(measurement, now(), reception.umbral_antiguedad_segundos),
          ...(history ? { total: result.data.length, limite: limit } : {}),
          fuente: 'postgresql',
          umbral_antiguedad_segundos: reception.umbral_antiguedad_segundos,
          recepcion: { habilitado: reception.habilitado, conectado: reception.conectado, suscrito: reception.suscrito },
          advertencia: 'Datos simulados recibidos por MQTT; el origen no está autenticado.',
        });
      }
    } catch { sendJson(res, 503, unavailable); }
    return true;
  };
}

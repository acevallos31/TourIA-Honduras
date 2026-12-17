import { readFile } from 'node:fs/promises';

const DEFAULT_ENDPOINT = 'https://idp.nocpbx.com/api/integrations/touria/select';

export function idpConfiguration(env = process.env) {
  if (env.AI_PROVIDER !== 'idp') return null;
  const tokenFile = env.IDP_TOURIA_TOKEN_FILE;
  const endpoint = env.IDP_AI_ENDPOINT || DEFAULT_ENDPOINT;
  try {
    const url = new URL(endpoint);
    if (url.protocol !== 'https:' || url.hostname !== 'idp.nocpbx.com' ||
        (url.port && url.port !== '443') ||
        url.pathname !== '/api/integrations/touria/select' ||
        url.username || url.password || url.search || url.hash || !tokenFile) return null;
    return { provider: 'idp', model: 'IDP / OpenRouter', url: url.toString(), tokenFile };
  } catch {
    return null;
  }
}

export function selectionPayload(compact) {
  return {
    consulta: String(compact.consulta || '').slice(0, 1200),
    origen_viaje: String(compact.origen || 'No indicado').slice(0, 100),
    criterios: JSON.stringify(compact.criterios || {}).slice(0, 800),
    destinos: (compact.destinos || []).slice(0, 8).map(d => ({
      id: d.id,
      nombre: d.nombre,
      costo_estimado_hnl: d.costo_academico_hnl,
      dias: d.dias,
      actividades: d.actividades,
      compatible: d.compatible !== false,
      clima: d.clima?.estado === 'disponible'
        ? `Open-Meteo: ${d.clima.temperatura} C, lluvia ${d.clima.lluvia_mm} mm, ${d.clima.fecha}`.slice(0,160)
        : 'no_disponible',
      ocupacion: d.ocupacion?.estado === 'vigente'
        ? `Ocupacion simulada: ${d.ocupacion.porcentaje}%`.slice(0,160)
        : 'sin_datos_o_desactualizada',
    })),
  };
}

export async function selectViaIdp(compact, config, fetchImpl = fetch, readSecret = readFile) {
  const token = String(await readSecret(config.tokenFile, 'utf8')).trim();
  if (!/^[a-fA-F0-9]{64}$/.test(token)) throw new Error('Servicio de IA no configurado.');
  const response = await fetchImpl(config.url, {
    method: 'POST',
    signal: AbortSignal.timeout(45000),
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + token,
    },
    body: JSON.stringify(selectionPayload(compact)),
  });
  if (!response.ok) throw new Error('Servicio de IA no disponible.');
  return response.json();
}

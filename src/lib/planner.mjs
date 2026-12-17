import { sugerir } from './recommend.mjs';
import { ErrorValidacion, validarSolicitud } from './recommend-input.mjs';

function recomendacionLocal(entrada, motivo) {
  return {
    ...sugerir(entrada),
    origen: 'reglas',
    fuente_catalogo: 'catalogo_local',
    mensaje: motivo + ' Se utiliza el catálogo local de demostración; no se consultó PostgreSQL.',
  };
}

export async function solicitarRecomendacion(entrada, { fetchImpl = globalThis.fetch, incluirCondiciones = false, modeloIA = '', proveedorIA = '' } = {}) {
  const datos = validarSolicitud(entrada);
  let response;
  try {
    response = await fetchImpl('/api/recommend', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({...datos,...(incluirCondiciones ? {incluir_condiciones:true,origen_viaje:String(entrada.origen_viaje||'').slice(0,100)} : {}),...(modeloIA?{modelo_ia:modeloIA}:{}),...(proveedorIA?{proveedor_ia:proveedorIA}:{})}),
    });
  } catch {
    return recomendacionLocal(datos, 'No se pudo contactar con el servicio.');
  }

  if ([502, 503, 504].includes(response.status)) {
    return recomendacionLocal(datos, 'El servicio no está disponible en este momento.');
  }

  let result;
  try {
    result = await response.json();
  } catch {
    throw new Error('El servidor devolvió una respuesta no válida.');
  }
  if (response.status === 400) {
    throw new ErrorValidacion(typeof result?.error === 'string'
      ? result.error : 'Revisa los datos del planificador.');
  }
  if (!response.ok) throw new Error('No se pudo procesar la recomendación en el servidor.');
  if (!result || !Array.isArray(result.lugares) || typeof result.ajuste !== 'boolean' ||
      !['reglas', 'llm'].includes(result.origen) ||
      !['postgresql', 'catalogo_local'].includes(result.fuente_catalogo)) {
    throw new Error('El servidor devolvió una recomendación no válida.');
  }
  const itemsValidos = result.lugares.every(d => d && typeof d.compatible === 'boolean'
    && Array.isArray(d.incumplimientos) && d.compatible === (d.incumplimientos.length === 0));
  if (!itemsValidos || (result.ajuste && (!result.lugares.length || result.lugares.some(d => !d.compatible)))
      || (!result.ajuste && result.lugares.some(d => d.compatible))) {
    throw new Error('La respuesta del servidor no identifica correctamente la compatibilidad.');
  }
  return result;
}

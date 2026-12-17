import {findDestino} from '../data/destinations.mjs';

// La ficha anterior recibía el registro de la API. La URL de la guía debe
// recuperar ese registro, sin sustituir sus valores por los de demostración.
export async function loadGuideDestination(id, {fetchImpl = globalThis.fetch, signal} = {}) {
  const local = findDestino(id);
  if (!local) return {destination: null, origin: 'catalogo_local', state: 'not_found'};
  try {
    const response = await fetchImpl('/api/destinations', {signal});
    if (!response.ok) throw new Error('Catálogo no disponible.');
    const catalog = await response.json();
    if (!Array.isArray(catalog?.data) || !['postgresql', 'catalogo_local'].includes(catalog.origen)) {
      throw new Error('Catálogo no válido.');
    }
    const destination = catalog.data.find(item => item?.id === id);
    // Un catálogo válido que ya no contiene el destino no autoriza a mostrar
    // sus antiguos presupuesto, actividades o acceso AR como datos vigentes.
    return {destination: destination || null, origin: catalog.origen, state: destination ? 'ready' : 'not_found'};
  } catch (error) {
    if (signal?.aborted) throw error;
    return {destination: local, origin: 'catalogo_local', state: 'fallback'};
  }
}

// OpenRouter catalog and allowlisted model selection for TourIA.
// Public metadata is safe to display; provider credentials never leave Node.js.
import { readFile } from 'node:fs/promises';
import { openRouterConfiguration } from './openrouter.mjs';

const URL = 'https://openrouter.ai/api/v1/models?output_modalities=text&input_modalities=text&endpoints=%2Fapi%2Fv1%2Fchat%2Fcompletions';
const MODEL_ID = /^[a-zA-Z0-9_./:@-]{1,200}$/;
const TTL = 5 * 60 * 1000;
let cached = null;
let cachedUntil = 0;
let inFlight = null;

const pricePerMillion = value => {
  if ((typeof value !== 'string' && typeof value !== 'number') || String(value).trim() === '') return null;
  const number = Number(value);
  return Number.isFinite(number) && number >= 0 ? Math.round(number * 1000000 * 10000) / 10000 : null;
};

export function normalizeModels(payload, { allowPaid = false } = {}) {
  if (!payload || !Array.isArray(payload.data)) throw new Error('Catalogo OpenRouter invalido.');
  const results = [];
  const seen = new Set();
  for (const item of payload.data) {
    if (!item || typeof item.id !== 'string' || !MODEL_ID.test(item.id) || seen.has(item.id)) continue;
    const input = item.architecture?.input_modalities;
    const output = item.architecture?.output_modalities;
    if (!Array.isArray(input) || !input.includes('text') ||
        !Array.isArray(output) || !output.includes('text')) continue;
    const parameters = item.supported_parameters;
    // Explicitly require JSON-capable completion models; no optimistic inference.
    if (!Array.isArray(parameters) ||
        !parameters.some(parameter => ['response_format', 'structured_outputs'].includes(parameter))) continue;
    const inputPrice = pricePerMillion(item.pricing?.prompt);
    const outputPrice = pricePerMillion(item.pricing?.completion);
    const requestPrice = pricePerMillion(item.pricing?.request ?? 0);
    const imagePrice = pricePerMillion(item.pricing?.image ?? 0);
    const free = [inputPrice, outputPrice, requestPrice, imagePrice].every(price => price === 0);
    // Unknown prices must not be silently treated as free.
    const priceKnown = inputPrice !== null && outputPrice !== null &&
      requestPrice !== null && imagePrice !== null;
    const allowed = priceKnown && (free || allowPaid);
    results.push({
      id: item.id,
      name: typeof item.name === 'string' ? item.name.slice(0, 140) : item.id,
      context_length: Number.isInteger(item.context_length) ? item.context_length : null,
      input_usd_million: inputPrice,
      output_usd_million: outputPrice,
      free,
      allowed,
    });
    seen.add(item.id);
  }
  return results.sort((a,b) =>
    Number(b.free) - Number(a.free) || a.name.localeCompare(b.name, 'es'));
}

export async function modelCatalog({
  env = process.env,
  fetchImpl = fetch,
  readSecret = readFile,
  now = Date.now(),
  cache = true,
} = {}) {
  const allowPaid = env.OPENROUTER_ALLOW_PAID_MODELS === 'true';
  if (cache && cached && now < cachedUntil) return normalizeModels(cached, { allowPaid });
  if (cache && inFlight) return normalizeModels(await inFlight, { allowPaid });
  async function load() {
    const config = openRouterConfiguration(env);
    const headers = {};
    // The API key is optional for a public catalog if the provider permits it.
    const secret = config.keyFile
      ? String(await readSecret(config.keyFile, 'utf8')).trim()
      : config.key;
    if (typeof secret === 'string' && secret.length >= 8) headers.Authorization = 'Bearer ' + secret;
    const response = await fetchImpl(URL, {
      headers,
      method: 'GET',
      signal: AbortSignal.timeout(12000),
      redirect: 'error',
    });
    if (!response.ok) throw new Error('Catalogo de OpenRouter no disponible.');
    const payload = await response.json();
    if (!payload || !Array.isArray(payload.data)) throw new Error('Catalogo OpenRouter invalido.');
    return payload;
  }
  const promise = load();
  if (cache) inFlight = promise;
  try {
    const result = await promise;
    if (cache) { cached = result; cachedUntil = Date.now() + TTL; }
    return normalizeModels(result, { allowPaid });
  } finally {
    if (cache && inFlight === promise) inFlight = null;
  }
}

export function clearModelCatalogCache() {
  cached = null; cachedUntil = 0; inFlight = null;
}

export async function chooseConfiguredModel(requested, {
  config = openRouterConfiguration(),
  loadCatalog = modelCatalog,
} = {}) {
  if (config.provider !== 'openrouter') return config;
  if (requested !== undefined && requested !== null &&
      (typeof requested !== 'string' || (requested && !MODEL_ID.test(requested)))) {
    throw new Error('Seleccion de modelo invalida.');
  }
  if (!requested && config.model) return config;
  const models = await loadCatalog();
  const allowed = models.filter(m => m.allowed);
  const chosen = requested
    ? allowed.find(m => m.id === requested)
    : allowed.find(m => m.id === config.model) || allowed[0];
  if (!chosen) throw new Error('Modelo no autorizado o no disponible.');
  return { ...config, model: chosen.id };
}

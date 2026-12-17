// Independent OpenRouter and Nous Research catalogs and allowlisted model selection.
// Public metadata is safe to display; provider credentials never leave Node.js.
import { readFile } from 'node:fs/promises';
import { providerConfiguration } from './openrouter.mjs';

const URLS = Object.freeze({
  openrouter: 'https://openrouter.ai/api/v1/models?output_modalities=text&input_modalities=text&endpoints=%2Fapi%2Fv1%2Fchat%2Fcompletions',
  nous: 'https://inference-api.nousresearch.com/v1/models',
});
const MODEL_ID = /^[a-zA-Z0-9_./:@-]{1,200}$/;
const TTL = 5 * 60 * 1000;
const cached = new Map();
const inFlight = new Map();

const pricePerMillion = value => {
  if ((typeof value !== 'string' && typeof value !== 'number') || String(value).trim() === '') return null;
  const number = Number(value);
  return Number.isFinite(number) && number >= 0 ? Math.round(number * 1000000 * 10000) / 10000 : null;
};

export function normalizeModels(payload, { provider = 'openrouter', allowPaid = false, allowUnpriced = false } = {}) {
  if (!Object.hasOwn(URLS, provider) || !payload || !Array.isArray(payload.data)) throw new Error('Catalogo de modelos invalido.');
  const results = [];
  const seen = new Set();
  for (const item of payload.data) {
    if (!item || typeof item.id !== 'string' || !MODEL_ID.test(item.id) || seen.has(item.id)) continue;
    const input = item.architecture?.input_modalities;
    const output = item.architecture?.output_modalities;
    // Nous /models is OpenAI-compatible and may omit architecture metadata.
    // Its documented chat API is text-only. OpenRouter needs explicit modality proof.
    if (provider === 'openrouter' &&
        (!Array.isArray(input) || !input.includes('text') ||
        !Array.isArray(output) || !output.includes('text'))) continue;
    if (provider === 'nous' &&
        ((Array.isArray(input) && !input.includes('text')) ||
         (Array.isArray(output) && !output.includes('text')))) continue;
    const parameters = item.supported_parameters;
    // Explicitly require JSON-capable completion models; no optimistic inference.
    // OpenRouter supports server-requested response_format.
    // Nous's official chat schema doesn't declare response_format; we ask for
    // JSON in the system prompt and validate the resulting text ourselves.
    if (provider === 'openrouter' &&
        (!Array.isArray(parameters) ||
        !parameters.some(parameter => ['response_format', 'structured_outputs'].includes(parameter)))) continue;
    const inputPrice = pricePerMillion(item.pricing?.prompt);
    const outputPrice = pricePerMillion(item.pricing?.completion);
    const requestPrice = pricePerMillion(item.pricing?.request ?? 0);
    const imagePrice = pricePerMillion(item.pricing?.image ?? 0);
    const free = [inputPrice, outputPrice, requestPrice, imagePrice].every(price => price === 0);
    // Unknown prices must not be silently treated as free.
    const priceKnown = inputPrice !== null && outputPrice !== null &&
      requestPrice !== null && imagePrice !== null;
    const allowed = priceKnown ? (free || allowPaid) : (provider === 'nous' && allowUnpriced);
    results.push({
      id: item.id,
      name: typeof item.name === 'string' ? item.name.slice(0, 140) : item.id,
      context_length: Number.isInteger(item.context_length) ? item.context_length : null,
      input_usd_million: inputPrice,
      output_usd_million: outputPrice,
      free,
      price_known: priceKnown,
      allowed,
    });
    seen.add(item.id);
  }
  return results.sort((a,b) =>
    Number(b.free) - Number(a.free) || a.name.localeCompare(b.name, 'es'));
}

export async function modelCatalog({
  provider = 'openrouter',
  env = process.env,
  fetchImpl = fetch,
  readSecret = readFile,
  now = Date.now(),
  cache = true,
} = {}) {
  if (!Object.hasOwn(URLS, provider)) throw new Error('Proveedor no autorizado.');
  const allowPaid = env[provider.toUpperCase() + '_ALLOW_PAID_MODELS'] === 'true';
  const allowUnpriced = provider === 'nous' && env.NOUS_ALLOW_UNPRICED_MODELS === 'true';
  const normalize = payload => normalizeModels(payload, { provider, allowPaid, allowUnpriced });
  const hit = cached.get(provider);
  if (cache && hit && now < hit.until) return normalize(hit.payload);
  if (cache && inFlight.has(provider)) return normalize(await inFlight.get(provider));
  async function load() {
    const config = providerConfiguration(env, provider);
    const headers = {};
    // The API key is optional for a public catalog if the provider permits it.
    const secret = config.keyFile
      ? String(await readSecret(config.keyFile, 'utf8')).trim()
      : config.key;
    if (typeof secret === 'string' && secret.length >= 8) headers.Authorization = 'Bearer ' + secret;
    const response = await fetchImpl(URLS[provider], {
      headers,
      method: 'GET',
      signal: AbortSignal.timeout(12000),
      redirect: 'error',
    });
    if (!response.ok) throw new Error('Catalogo del proveedor no disponible.');
    const payload = await response.json();
    if (!payload || !Array.isArray(payload.data)) throw new Error('Catalogo invalido.');
    return payload;
  }
  const promise = load();
  if (cache) inFlight.set(provider, promise);
  try {
    const result = await promise;
    if (cache) cached.set(provider, { payload: result, until: Date.now() + TTL });
    return normalize(result);
  } finally {
    if (cache && inFlight.get(provider) === promise) inFlight.delete(provider);
  }
}

export function clearModelCatalogCache() {
  cached.clear(); inFlight.clear();
}

export async function chooseConfiguredModel(requested, {
  config = providerConfiguration(),
  loadCatalog = modelCatalog,
} = {}) {
  if (config.provider === 'none') return config;
  if (requested !== undefined && requested !== null &&
      (typeof requested !== 'string' || (requested && !MODEL_ID.test(requested)))) {
    throw new Error('Seleccion de modelo invalida.');
  }
  const models = await loadCatalog({ provider: config.provider });
  const allowed = models.filter(m => m.allowed);
  const chosen = requested
    ? allowed.find(m => m.id === requested)
    : (config.model ? allowed.find(m => m.id === config.model) : allowed[0]);
  if (!chosen) throw new Error('Modelo no autorizado o no disponible.');
  return { ...config, model: chosen.id };
}

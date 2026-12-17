import { readFile } from 'node:fs/promises';

// Adapted from the IDP provider pattern: fixed provider, server-only credentials,
// bounded input/output, usage metadata and fail-closed errors.
const ENDPOINT = 'https://openrouter.ai/api/v1/chat/completions';
const MODEL_PATTERN = /^[a-zA-Z0-9_./:@-]{1,200}$/;

const PROVIDERS = Object.freeze({
  openrouter: { url: ENDPOINT, prefix: 'OPENROUTER' },
  nous: { url: 'https://inference-api.nousresearch.com/v1/chat/completions', prefix: 'NOUS' },
});

export function openRouterConfiguration(env = process.env, requestedProvider) {
  // Both providers are independent of IDP; the public UI never reads secrets.
  const defaultProvider = env.AI_PROVIDER || (env.OPENROUTER_API_KEY || env.OPENROUTER_API_KEY_FILE
    ? 'openrouter' : env.NOUS_API_KEY || env.NOUS_API_KEY_FILE ? 'nous' : '');
  const provider = requestedProvider || defaultProvider;
  const definition = PROVIDERS[provider];
  if (!definition) return { provider: 'none' };
  const model = String(env[definition.prefix + '_MODEL'] || '').trim();
  const key = String(env[definition.prefix + '_API_KEY'] || '').trim();
  const keyFile = String(env[definition.prefix + '_API_KEY_FILE'] || '').trim();
  if ((model && !MODEL_PATTERN.test(model)) || (!key && !keyFile)) {
    return { provider: 'none' };
  }
  return { provider, model, key, keyFile, url: definition.url };
}

export const providerConfiguration = openRouterConfiguration;

async function credential(config, readSecret) {
  const value = config.keyFile
    ? String(await readSecret(config.keyFile, 'utf8')).trim()
    : config.key;
  if (typeof value !== 'string' || value.length < 8 || value.length > 2048) {
    throw new Error('Proveedor de IA no configurado.');
  }
  return value;
}

export function parseSelection(text) {
  let selection;
  try {
    selection = JSON.parse(text);
  } catch {
    throw new Error('El proveedor no devolvio JSON valido.');
  }
  if (!selection || Array.isArray(selection) || typeof selection !== 'object' ||
      Object.keys(selection).sort().join(',') !== 'destino_id,orden_actividades' ||
      typeof selection.destino_id !== 'string' ||
      !Array.isArray(selection.orden_actividades)) {
    throw new Error('El proveedor devolvio una seleccion invalida.');
  }
  return selection;
}

export async function selectTourismWithOpenRouter(messages, {
  config = openRouterConfiguration(),
  fetchImpl = fetch,
  readSecret = readFile,
  logUsage = () => {},
  conversational = false,
} = {}) {
  if (!Object.hasOwn(PROVIDERS, config.provider) ||
      config.url !== PROVIDERS[config.provider].url ||
      !MODEL_PATTERN.test(config.model || '')) {
    throw new Error('OpenRouter no configurado.');
  }
  const apiKey = await credential(config, readSecret);
  const start = Date.now();
  let status = 'error';
  let usage = {};
  try {
    const response = await fetchImpl(config.url, {
      method: 'POST',
      headers: {
        'Authorization': 'Bearer ' + apiKey,
        'Content-Type': 'application/json',
        ...(config.provider === 'openrouter' ? { 'X-Title': 'TourIA Honduras' } : {}),
      },
      signal: AbortSignal.timeout(30000),
      body: JSON.stringify({
        model: config.model,
        temperature: conversational ? 0.5 : 0.1,
        max_tokens: conversational ? 1200 : 200,
        ...(!conversational && config.provider === 'openrouter' ? { response_format: { type: 'json_object' } } : {}),
        messages,
      }),
    });
    if (!response.ok) {
      // Do not automatically retry 429 with other keys/models to bypass quotas.
      status = response.status === 429 ? 'quota' : 'http_error';
      throw new Error('Proveedor de IA HTTP ' + response.status);
    }
    const body = await response.json();
    const text = body?.choices?.[0]?.message?.content;
    if (typeof text !== 'string' || !text.trim() || text.length > (conversational ? 12000 : 6000)) {
      throw new Error('Respuesta del proveedor no valida.');
    }
    const selection = conversational ? null : parseSelection(text);
    usage = {
      input_tokens: Number.isInteger(body.usage?.prompt_tokens) ? body.usage.prompt_tokens : null,
      output_tokens: Number.isInteger(body.usage?.completion_tokens) ? body.usage.completion_tokens : null,
    };
    status = 'success';
    return { selection, ...(conversational ? { text: text.trim() } : {}), model: config.model, usage };
  } finally {
    try {
      logUsage({ provider: config.provider, model: config.model, status,
        duration_ms: Date.now() - start, ...usage });
    } catch {
      // Telemetry failures must not affect tourist recommendations.
    }
  }
}

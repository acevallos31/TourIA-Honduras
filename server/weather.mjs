const cache = new Map();
export async function consultarPronostico(destino, { fetchImpl = fetch, now = () => Date.now() } = {}) {
  const key = destino.id;
  if (fetchImpl === fetch && cache.get(key)?.expires > now()) return cache.get(key).value;
  const url = new URL('https://api.open-meteo.com/v1/forecast');
  url.search = new URLSearchParams({ latitude: String(destino.lat), longitude: String(destino.lon),
    current: 'temperature_2m,precipitation,weather_code',
    daily: 'temperature_2m_max,temperature_2m_min,precipitation_probability_max',
    forecast_days: '7', timezone: 'America/Tegucigalpa' });
  const response = await fetchImpl(url, { signal: AbortSignal.timeout(5000) });
  if (!response.ok) throw new Error('Clima no disponible.');
  const data = await response.json();
  if (!Number.isFinite(data.current?.temperature_2m) || !Number.isFinite(data.current?.precipitation) ||
      typeof data.current.time !== 'string') throw new Error('Clima no disponible.');
  const value = { temperatura: data.current.temperature_2m, lluvia: data.current.precipitation,
    codigo: data.current.weather_code, fecha: data.current.time, fuente: 'Open-Meteo',
    consultado_en: new Date(now()).toISOString(),
    pronostico: (data.daily?.time || []).slice(0, 7).map((fecha, i) => ({ fecha,
      minima: data.daily.temperature_2m_min?.[i], maxima: data.daily.temperature_2m_max?.[i],
      probabilidad_lluvia: data.daily.precipitation_probability_max?.[i] })) };
  if (fetchImpl === fetch) cache.set(key, { expires: now() + 600000, value });
  return value;
}

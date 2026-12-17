import { ErrorValidacion } from '../src/lib/recommend-input.mjs';

const jsonHeaders = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
};

export function sendJson(res, status, value) {
  res.writeHead(status, jsonHeaders);
  res.end(JSON.stringify(value));
}

export async function readJsonBody(req, maximum) {
  const chunks = [];
  let bytes = 0;
  for await (const chunk of req) {
    bytes += chunk.length;
    if (bytes > maximum)
      throw new ErrorValidacion(`La solicitud supera el límite de ${maximum} bytes.`);
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8');
  try { return JSON.parse(raw || '{}'); }
  catch { throw new ErrorValidacion('El cuerpo de la solicitud contiene JSON inválido.'); }
}

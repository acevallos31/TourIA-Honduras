import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { destinos } from '../src/data/destinations.mjs';
import { sugerir, construirContexto } from '../src/lib/recommend.mjs';
import { dbHealth, loadDestinations } from './db.mjs';

const PORT = Number(process.env.PORT || 8787);
const HOST = process.env.HOST || '127.0.0.1';
const jsonHeaders = {
 'Content-Type': 'application/json; charset=utf-8',
 'Cache-Control': 'no-store',
 'X-Content-Type-Options': 'nosniff',
};
const send = (res, status, value) => {res.writeHead(status, jsonHeaders);res.end(JSON.stringify(value))};
async function readJson(req) {
 let raw = '';
 for await (const chunk of req) {
  raw += chunk;
  if (raw.length > 8192) throw new Error('Peticion demasiado grande');
 }
 try {return JSON.parse(raw || '{}')} catch {throw new Error('JSON invalido')}
}

export const server = http.createServer(async (req, res) => {
 const requestPath = new URL(req.url || '/', 'http://localhost').pathname;
 if (req.method === 'GET' && requestPath === '/api/health') {
  try {const db = await dbHealth(); return send(res,200,{ok:true,db,ai:!!(process.env.OPENROUTER_API_KEY&&process.env.OPENROUTER_MODEL)})}
  catch {return send(res,503,{ok:false,db:{configured:true,connected:false},ai:false})}
 }
 if (req.method === 'GET' && requestPath === '/api/destinations') {
  try {const rows=await loadDestinations(destinos);return send(res,200,{data:rows,total:rows.length,origen:process.env.PGHOST?'postgresql':'catalogo_local'})}
  catch {return send(res,503,{error:'Catalogo temporalmente no disponible'})}
 }
 if (requestPath !== '/api/recommend' || req.method !== 'POST') return send(res,404,{error:'No encontrado'});
 try {
  const data = await readJson(req);
  const texto = String(data.texto || '').slice(0,1200);
  const catalogo = await loadDestinations(destinos);
  const plan = sugerir({interes:data.interes,presupuesto:data.presupuesto,dias:data.dias,texto,catalogo});
  if (!process.env.OPENROUTER_API_KEY || !process.env.OPENROUTER_MODEL)
   return send(res,200,{...plan,origen:'reglas',mensaje:'Recomendacion demostrativa basada en criterios; no se ha configurado un proveedor LLM.'});
  const ac = new AbortController();
  const timeout = setTimeout(() => ac.abort(), 14000);
  let ai;
  try {
   const response = await fetch('https://openrouter.ai/api/v1/chat/completions',{
    method:'POST',signal:ac.signal,
    headers:{'Authorization':`Bearer ${process.env.OPENROUTER_API_KEY}`,'Content-Type':'application/json','X-Title':'TourIA Honduras PoC'},
    body:JSON.stringify({model:process.env.OPENROUTER_MODEL,temperature:0.2,max_tokens:280,
      messages:[
       {role:'system',content:'Eres TourIA Honduras. Usa SOLO el catalogo proporcionado. Los costos son estimaciones academicas, no precios reales. No inventes disponibilidad, horarios, seguridad ni trayectos. Responde en espanol en menos de 100 palabras, explicando las recomendaciones y sus limites.'},
       {role:'user',content:`Preferencias: ${JSON.stringify(plan.criterios)}. Consulta: ${texto}. Catalogo filtrado: ${construirContexto(plan.lugares)}`}
      ]})
   });
   if (!response.ok) throw new Error('Proveedor no disponible');
   const body = await response.json();
   ai = String(body.choices?.[0]?.message?.content || '').slice(0,1600);
   if (!ai) throw new Error('Respuesta de IA vacia');
  } finally {clearTimeout(timeout)}
  return send(res,200,{...plan,origen:'llm',mensaje:ai});
 } catch(err) {
  const message=String(err?.message||'Error en solicitud');
  const badRequest=message==='Peticion demasiado grande'||message==='JSON invalido';
  return send(res,badRequest?400:503,{error:badRequest?message:'No se pudo generar la recomendacion'});
 }
});
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
 server.listen(PORT,HOST,()=>console.log(`API TourIA: http://${HOST}:${PORT}`));
}

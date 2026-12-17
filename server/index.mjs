import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { destinos } from '../src/data/destinations.mjs';
import { sugerir, construirContexto } from '../src/lib/recommend.mjs';
import { ErrorValidacion, limitesPlanificador, validarSolicitud } from '../src/lib/recommend-input.mjs';
import { closeDatabase, dbHealth, loadDestinations } from './db.mjs';
import { sendJson as send } from './http.mjs';
import { createIotRepository } from './iot/repository.mjs';
import { createIotService } from './iot/service.mjs';
import { createIotHandler } from './iot/http.mjs';
import { consultarPronostico } from './weather.mjs';
import { aiConfiguration, answerConversation, enrichPlan, generateExplanation } from './assistant.mjs';

const PORT = Number(process.env.PORT || 8787);
const HOST = process.env.HOST || '127.0.0.1';
const iotRepository = createIotRepository();
const iotService = createIotService({ repository: iotRepository });
const handleIotRequest = createIotHandler({ repository: iotRepository, status: iotService.status });
async function readJson(req, maximum = limitesPlanificador.cuerpoMaximoBytes) {
 const chunks = [];
 let bytes = 0;
 for await (const chunk of req) {
  bytes += chunk.length;
  if (bytes > maximum)
   throw new ErrorValidacion(`La solicitud supera el límite de ${maximum} bytes.`);
  chunks.push(chunk);
 }
 const raw = Buffer.concat(chunks).toString('utf8');
 try {return JSON.parse(raw || '{}')}
 catch {throw new ErrorValidacion('El cuerpo de la solicitud contiene JSON inválido.')}
}

export function createApiServer({ iotHandler = handleIotRequest } = {}) {
 return http.createServer(async (req, res) => {
 const requestUrl = new URL(req.url || '/', 'http://localhost');
 const requestPath = requestUrl.pathname;
 if (await iotHandler(req, res, requestUrl)) return;
 if (req.method === 'GET' && requestPath === '/api/health') {
  try {const db = await dbHealth(); return send(res,200,{ok:true,db,ai:aiConfiguration().provider!=='none'})}
  catch {return send(res,503,{ok:false,db:{configured:true,connected:false},ai:false})}
 }
 if (req.method === 'GET' && requestPath === '/api/capabilities') {
  const ai = aiConfiguration();
  return send(res,200,{ia:{configurada:ai.provider!=='none',proveedor:ai.provider,modelo:ai.model||null},
   herramientas:['consultar_destinos','consultar_detalle_destino','consultar_clima','consultar_ocupacion']});
 }
 const weatherMatch = requestPath.match(/^\/api\/destinations\/([a-z0-9_-]{1,40})\/weather$/);
 if (req.method === 'GET' && weatherMatch) {
  try {
   const destination = (await loadDestinations(destinos)).find(d=>d.id===weatherMatch[1]);
   if (!destination) return send(res,404,{error:'Destino no encontrado.'});
   return send(res,200,{estado:'disponible',...await consultarPronostico(destination)});
  } catch {return send(res,503,{estado:'no_disponible',error:'Clima temporalmente no disponible.',fuente:'Open-Meteo'})}
 }
 if (requestPath === '/api/assistant' && req.method === 'POST') {
  try {return send(res,200,await answerConversation(await readJson(req,32768)))}
  catch(err) {return send(res,err instanceof ErrorValidacion?400:503,
   {error:err instanceof ErrorValidacion?err.message:'El asistente no está disponible en este momento.'})}
 }
 if (req.method === 'GET' && requestPath === '/api/destinations') {
  try {const rows=await loadDestinations(destinos);return send(res,200,{data:rows,total:rows.length,origen:process.env.PGHOST?'postgresql':'catalogo_local'})}
  catch {return send(res,503,{error:'Catalogo temporalmente no disponible'})}
 }
 if (requestPath !== '/api/recommend' || req.method !== 'POST') return send(res,404,{error:'No encontrado'});
 let data, raw;
 try {raw=await readJson(req);data = validarSolicitud(raw)}
 catch (err) {
  return send(res, err instanceof ErrorValidacion ? 400 : 500, {
   error: err instanceof ErrorValidacion ? err.message : 'No se pudo procesar la solicitud.',
  });
 }
 let catalogo;
 try {catalogo = await loadDestinations(destinos)}
 catch {return send(res,503,{error:'Catálogo temporalmente no disponible.'})}
 let plan;
 try {plan = sugerir({...data,catalogo})}
 catch {return send(res,500,{error:'No se pudo procesar la recomendación.'})}
 const { texto } = data;
 const fuente_catalogo = process.env.PGHOST ? 'postgresql' : 'catalogo_local';
 if (raw.incluir_condiciones === true || aiConfiguration().provider === 'idp') {
  plan = await enrichPlan(plan);
  let ai;
  try {ai=await generateExplanation({consulta:texto,origen_viaje:typeof raw.origen_viaje==='string'?raw.origen_viaje.slice(0,100):'No indicado',...plan})}
  catch { /* Se conserva el plan y se identifica la respuesta por reglas. */ }
  return send(res,200,{...plan,fuente_catalogo,...(ai||{origen:'reglas',mensaje:plan.ajuste
   ? 'Destinos compatibles según las reglas del catálogo. Revisa el clima y la ocupación disponibles. La IA generativa no está disponible.'
   : 'No hay coincidencias exactas. Las alternativas muestran qué criterios incumplen. IA generativa no disponible.'})});
 }
 if (process.env.AI_PROVIDER === 'idp' || !process.env.OPENROUTER_API_KEY || !process.env.OPENROUTER_MODEL)
  return send(res,200,{...plan,origen:'reglas',fuente_catalogo,mensaje:plan.ajuste
   ? 'Recomendación basada en reglas; los destinos cumplen los criterios indicados.'
   : 'No hay destinos que cumplan todos los criterios indicados.'});
 try {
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
  return send(res,200,{...plan,origen:'llm',fuente_catalogo,mensaje:ai});
 } catch {
  return send(res,503,{error:'El proveedor de recomendaciones no está disponible.'});
 }
});
}
export const server = createApiServer();
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
 server.listen(PORT,HOST,()=>{
  console.log(`API TourIA: http://${HOST}:${PORT}`);
  void iotService.start();
 });
 let shuttingDown = false;
 const shutdown = async () => {
  if (shuttingDown) return;
  shuttingDown = true;
  const timeout = setTimeout(() => process.exit(1), 20000);
  timeout.unref();
  try {
   await Promise.all([
    iotService.stop(),
    new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve())),
   ]);
   await closeDatabase();
  } catch {
   console.error('API TourIA: no se pudo completar el cierre.');
   process.exitCode = 1;
  } finally { clearTimeout(timeout); }
 };
 process.once('SIGINT', shutdown);
 process.once('SIGTERM', shutdown);
}

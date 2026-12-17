import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { destinos } from '../src/data/destinations.mjs';
import { sugerir } from '../src/lib/recommend.mjs';
import { ErrorValidacion, limitesPlanificador, validarSolicitud } from '../src/lib/recommend-input.mjs';
import { closeDatabase, dbHealth, loadDestinations } from './db.mjs';
import { readJsonBody, sendJson as send } from './http.mjs';
import { createIotRepository } from './iot/repository.mjs';
import { createIotService } from './iot/service.mjs';
import { createIotHandler } from './iot/http.mjs';
import { createContactHandler } from './contact.mjs';
import { consultarPronostico } from './weather.mjs';
import { aiConfiguration, answerNaturalConversation, validateConversation, enrichPlan, generateExplanation } from './assistant.mjs';
import { modelCatalog, chooseConfiguredModel } from './ai/catalog.mjs';
import { providerConfiguration } from './ai/openrouter.mjs';

const PROVIDERS = ['openrouter', 'nous'];
function selectedProvider(value) {
 if (value === undefined || value === null || value === '') return undefined;
 if (typeof value !== 'string' || !PROVIDERS.includes(value)) throw new ErrorValidacion('Proveedor de IA no autorizado.');
 return value;
}
async function selectedAIConfig(input) {
 const config = providerConfiguration(process.env, selectedProvider(input.proveedor_ia));
 return chooseConfiguredModel(input.modelo_ia, { config });
}

const PORT = Number(process.env.PORT || 8787);
const HOST = process.env.HOST || '127.0.0.1';
const iotRepository = createIotRepository();
const iotService = createIotService({ repository: iotRepository });
const handleIotRequest = createIotHandler({ repository: iotRepository, status: iotService.status });
const handleContactRequest = createContactHandler();
const readJson = (req, maximum = limitesPlanificador.cuerpoMaximoBytes) => readJsonBody(req, maximum);

export function createApiServer({ iotHandler = handleIotRequest, contactHandler = handleContactRequest } = {}) {
 return http.createServer(async (req, res) => {
 const requestUrl = new URL(req.url || '/', 'http://localhost');
 const requestPath = requestUrl.pathname;
 if (await iotHandler(req, res, requestUrl)) return;
 if (await contactHandler(req, res, requestUrl)) return;
 if (req.method === 'GET' && requestPath === '/api/health') {
  try {const db = await dbHealth(); return send(res,200,{ok:true,db,ai:aiConfiguration().provider!=='none'})}
  catch {return send(res,503,{ok:false,db:{configured:true,connected:false},ai:false})}
 }
 if (req.method === 'GET' && requestPath === '/api/ai/providers') {
  const defaultProvider = aiConfiguration().provider;
  return send(res,200,{
   predeterminado:defaultProvider==='none'?null:defaultProvider,
   proveedores:PROVIDERS.map(id=>({
    id,
    nombre:id==='nous'?'Nous Research':'OpenRouter',
    configurada:providerConfiguration(process.env,id).provider===id
   }))
  });
 }
 if (req.method === 'GET' && requestPath === '/api/ai/models') {
  const requested = requestUrl.searchParams.get('proveedor') || 'openrouter';
  if (!PROVIDERS.includes(requested)) return send(res,400,{error:'Proveedor de IA no autorizado.'});
  try {
   const models = await modelCatalog({provider:requested});
   return send(res,200,{
    proveedor:requested,
    configurada:providerConfiguration(process.env,requested).provider===requested,
    permitir_pago:process.env[requested.toUpperCase()+'_ALLOW_PAID_MODELS']==='true',
    permitir_precio_desconocido:requested==='nous'&&process.env.NOUS_ALLOW_UNPRICED_MODELS==='true',
    predeterminado:providerConfiguration(process.env,requested).model||null,
    total:models.length,
    modelos:models
   });
  } catch {
   return send(res,503,{error:'El catalogo de modelos no esta disponible.'});
  }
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
  try {
   const input = await readJson(req,32768);
   validateConversation(input);
   return send(res,200,await answerNaturalConversation(input,{config:await selectedAIConfig(input)}));
  }
  catch(err) {
   if (!(err instanceof ErrorValidacion)) console.warn('TourIA assistant failure', {name:err.name, status: /HTTP (\\d{3})/.exec(err.message)?.[1] || 'unavailable'});
   return send(res,err instanceof ErrorValidacion?400:503,
   {error:err instanceof ErrorValidacion?err.message:'La IA generativa no está disponible. Verifica el proveedor y modelo configurados.'})}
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
 if (raw.incluir_condiciones === true || aiConfiguration().provider !== 'none' || PROVIDERS.includes(raw.proveedor_ia)) {
  plan = await enrichPlan(plan);
  let ai;
  try {ai=await generateExplanation({consulta:texto,origen_viaje:typeof raw.origen_viaje==='string'?raw.origen_viaje.slice(0,100):'No indicado',...plan},{config:await selectedAIConfig(raw)})}
  catch { /* Se conserva el plan y se identifica la respuesta por reglas. */ }
  return send(res,200,{...plan,fuente_catalogo,...(ai||{origen:'reglas',mensaje:plan.ajuste
   ? 'Destinos compatibles según las reglas del catálogo. Revisa el clima y la ocupación disponibles. La IA generativa no está disponible.'
   : 'No hay coincidencias exactas. Las alternativas muestran qué criterios incumplen. IA generativa no disponible.'})});
 }
 return send(res,200,{...plan,origen:'reglas',fuente_catalogo,mensaje:plan.ajuste
   ? 'Recomendación basada en reglas; los destinos cumplen los criterios indicados.'
   : 'No hay destinos que cumplan todos los criterios indicados.'});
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

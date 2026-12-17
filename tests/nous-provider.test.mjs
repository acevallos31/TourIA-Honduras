import test from 'node:test';
import assert from 'node:assert/strict';
import { openRouterConfiguration, selectTourismWithOpenRouter } from '../server/ai/openrouter.mjs';
import { modelCatalog, normalizeModels, chooseConfiguredModel } from '../server/ai/catalog.mjs';

const hermes = { id:'Hermes-4-70B', name:'Hermes 4 70B', context_length:8192 };

test('Nous config is independent from OpenRouter and IDP', () => {
 const env={ AI_PROVIDER:'nous', NOUS_API_KEY_FILE:'/run/secrets/touria_nous_key' };
 const config=openRouterConfiguration(env);
 assert.equal(config.provider,'nous');
 assert.equal(config.model,'');
 assert.equal(config.url,'https://inference-api.nousresearch.com/v1/chat/completions');
 assert.equal(config.keyFile,'/run/secrets/touria_nous_key');
 assert.equal(openRouterConfiguration(env,'openrouter').provider,'none');
});

test('Nous models are not free by assumption when price metadata is missing', () => {
 const data={data:[hermes]};
 const locked=normalizeModels(data,{provider:'nous'});
 assert.equal(locked.length,1);
 assert.equal(locked[0].free,false);
 assert.equal(locked[0].price_known,false);
 assert.equal(locked[0].allowed,false);
 const approved=normalizeModels(data,{provider:'nous',allowUnpriced:true});
 assert.equal(approved[0].allowed,true);
});

test('Nous catalog reads its own key and allowlist separately from OpenRouter', async () => {
 let called=0;
 const env={AI_PROVIDER:'nous',NOUS_API_KEY_FILE:'/secret/nous',NOUS_ALLOW_UNPRICED_MODELS:'true'};
 const models=await modelCatalog({
  provider:'nous', env, cache:false, readSecret:async()=> 'nous-portal-key',
  fetchImpl:async(url,init)=>{
   called++;
   assert.equal(url,'https://inference-api.nousresearch.com/v1/models');
   assert.equal(init.headers.Authorization,'Bearer nous-portal-key');
   return {ok:true,json:async()=>({data:[hermes]})};
  }
 });
 assert.equal(called,1);
 assert.equal(models[0].allowed,true);
 assert.equal((await chooseConfiguredModel('Hermes-4-70B',{
  config:openRouterConfiguration(env),
  loadCatalog:async()=>models,
 })).model,'Hermes-4-70B');
 assert.equal(JSON.stringify(models).includes('nous-portal-key'),false);
});

test('Nous inference omits unsupported response_format and returns only validated selection',async()=>{
 const config={provider:'nous',model:'Hermes-4-70B',key:'nous-portal-key',keyFile:'',
   url:'https://inference-api.nousresearch.com/v1/chat/completions'};
 let calls=0;
 const result=await selectTourismWithOpenRouter([
  {role:'system',content:'Return JSON only'},
  {role:'user',content:'Visitar Copan'}
 ],{
  config,
  fetchImpl:async(url,options)=>{
   calls++;
   assert.equal(url,config.url);
   assert.equal(options.headers.Authorization,'Bearer nous-portal-key');
   const request=JSON.parse(options.body);
   assert.equal(request.model,'Hermes-4-70B');
   assert.equal(request.response_format,undefined);
   return {ok:true,json:async()=>({choices:[{message:{content:'{"destino_id":"copan","orden_actividades":[0]}'}}]})};
  }
 });
 assert.equal(calls,1);
 assert.equal(result.selection.destino_id,'copan');
 assert.equal(result.model,config.model);
});

test('Nous fails closed without retrying when provider refuses access',async()=>{
 const config={provider:'nous',model:'Hermes-4-70B',key:'nous-portal-key',keyFile:'',
   url:'https://inference-api.nousresearch.com/v1/chat/completions'};
 let calls=0;
 await assert.rejects(selectTourismWithOpenRouter([],{
  config,
  fetchImpl:async()=>{calls++;return {ok:false,status:401}},
 }));
 assert.equal(calls,1);
});

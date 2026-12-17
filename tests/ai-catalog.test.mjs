import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeModels, modelCatalog, chooseConfiguredModel, clearModelCatalogCache } from '../server/ai/catalog.mjs';
import { openRouterConfiguration } from '../server/ai/openrouter.mjs';

const row = (id, prompt='0', completion='0', parameters=['response_format'])=>({
 id, name:id, context_length:8192,
 architecture:{input_modalities:['text'],output_modalities:['text']},
 pricing:{prompt,completion,request:'0',image:'0'},supported_parameters:parameters,
});
const response = {data:[
 row('test/free'),
 row('test/paid','0.000002','0.000004'),
 row('test/unknown',null,null),
 row('test/nojson','0','0',['temperature']),
 {...row('test/visual'),architecture:{input_modalities:['image'],output_modalities:['text']}},
 row('bad space'),
]};

test('catalog: only text and JSON models are eligible; unknown price is never free',()=>{
 const list=normalizeModels(response);
 const free=list.find(m=>m.id==='test/free');
 const paid=list.find(m=>m.id==='test/paid');
 assert.equal(free.free,true);
 assert.equal(free.allowed,true);
 assert.equal(paid.free,false);
 assert.equal(paid.allowed,false);
 assert.equal(paid.input_usd_million,2);
 assert.equal(paid.output_usd_million,4);
 assert.equal(list.find(m=>m.id==='test/unknown').allowed,false);
 assert.equal(list.some(m=>m.id==='test/nojson'),false);
 assert.equal(list.some(m=>m.id==='test/visual'),false);
 assert.equal(list.some(m=>m.id==='bad space'),false);
});

test('catalog: paid models require explicit opt-in in backend configuration',()=>{
 const models=normalizeModels(response,{allowPaid:true});
 assert.equal(models.find(m=>m.id==='test/paid').allowed,true);
 assert.equal(models.find(m=>m.id==='test/unknown').allowed,false);
});

test('catalog fetch does not leak credential and respects price policy',async()=>{
 let requests=0;
 const env={AI_PROVIDER:'openrouter',OPENROUTER_API_KEY_FILE:'/run/secrets/test',OPENROUTER_ALLOW_PAID_MODELS:'false'};
 const models=await modelCatalog({env,cache:false,readSecret:async path=>{
  assert.equal(path,'/run/secrets/test');return 'sk-test-abcdef';
 },fetchImpl:async (url,opts)=>{
  requests++;
  assert.equal(new URL(url).hostname,'openrouter.ai');
  assert.equal(opts.headers.Authorization,'Bearer sk-test-abcdef');
  return {ok:true,json:async()=>response};
 }});
 assert.equal(requests,1);
 assert.equal(models.find(m=>m.id==='test/paid').allowed,false);
 assert.equal(JSON.stringify(models).includes('sk-test'),false);
});

test('catalog choice: model IDs are checked server-side; no arbitrary paid or unknown model',async()=>{
 const config=openRouterConfiguration({AI_PROVIDER:'openrouter',OPENROUTER_API_KEY_FILE:'/run/secrets/test'});
 assert.equal(config.provider,'openrouter');
 assert.equal(config.model,'');
 const loadCatalog=async()=>normalizeModels(response);
 assert.equal((await chooseConfiguredModel('test/free',{config,loadCatalog})).model,'test/free');
 assert.equal((await chooseConfiguredModel(undefined,{config,loadCatalog})).model,'test/free');
 await assert.rejects(chooseConfiguredModel('test/paid',{config,loadCatalog}));
 await assert.rejects(chooseConfiguredModel('not/in/catalog',{config,loadCatalog}));
 await assert.rejects(chooseConfiguredModel('bad model',{config,loadCatalog}));
 await assert.rejects(chooseConfiguredModel(['test/free'],{config,loadCatalog}));
 const paidConfigured = { ...config, model: 'test/paid' };
 await assert.rejects(chooseConfiguredModel(undefined,{config:paidConfigured,loadCatalog}));
 const freeConfigured = { ...config, model: 'test/free' };
 assert.equal((await chooseConfiguredModel(undefined,{config:freeConfigured,loadCatalog})).model,'test/free');
 clearModelCatalogCache();
});

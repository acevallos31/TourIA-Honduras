import test from 'node:test';
import assert from 'node:assert/strict';
import { openRouterConfiguration, parseSelection, selectTourismWithOpenRouter } from '../server/ai/openrouter.mjs';

const url = 'https://openrouter.ai/api/v1/chat/completions';
const config = { provider: 'openrouter', model: 'test/model', key: 'sk-test-abcdef', url };

test('OpenRouter is standalone and requires an explicitly configured provider', () => {
  assert.equal(openRouterConfiguration({}).provider, 'none');
  assert.equal(openRouterConfiguration({ AI_PROVIDER: 'ollama', OPENROUTER_MODEL: 'test/model', OPENROUTER_API_KEY: 'abc1234567' }).provider, 'none');
  assert.equal(openRouterConfiguration({ AI_PROVIDER: 'openrouter', OPENROUTER_MODEL: 'bad model', OPENROUTER_API_KEY: 'abc1234567' }).provider, 'none');
  assert.equal(openRouterConfiguration({ AI_PROVIDER: 'openrouter', OPENROUTER_MODEL: 'test/model', OPENROUTER_API_KEY: 'abc1234567' }).provider, 'openrouter');
});

test('Structured responses reject prose, unexpected fields and missing selections', () => {
  assert.deepEqual(parseSelection('{"destino_id":"copan","orden_actividades":[0,1]}'),{destino_id:'copan',orden_actividades:[0,1]});
  for (const malformed of ['no json', '[]', '{"destino_id":"copan"}',
    '{"destino_id":"copan","orden_actividades":[0],"sql":"SELECT *"}']) {
    assert.throws(()=>parseSelection(malformed));
  }
});

test('OpenRouter call uses fixed destination and bounded structured output', async () => {
  let calls=0, audit;
  const result=await selectTourismWithOpenRouter([{role:'user',content:'cultura'}], {
    config,
    fetchImpl:async (endpoint,opts)=>{
      calls++;
      assert.equal(endpoint,url);
      assert.equal(opts.headers.Authorization,'Bearer sk-test-abcdef');
      const request=JSON.parse(opts.body);
      assert.equal(request.model,'test/model');
      assert.equal(request.max_tokens,200);
      assert.deepEqual(request.response_format,{type:'json_object'});
      return {ok:true,json:async()=>({choices:[{message:{content:'{"destino_id":"copan","orden_actividades":[0]}'}}],
        usage:{prompt_tokens:20,completion_tokens:12}})};
    },
    logUsage:(entry)=>{audit=entry},
  });
  assert.equal(calls,1);
  assert.equal(result.selection.destino_id,'copan');
  assert.equal(audit.status,'success');
  assert.equal(audit.input_tokens,20);
  assert.equal(JSON.stringify(audit).includes('sk-test'),false);
});

test('HTTP 429 does not retry with another model or key', async () => {
  let calls=0,audit;
  await assert.rejects(selectTourismWithOpenRouter([],{
    config,
    fetchImpl:async()=>{calls++;return {ok:false,status:429}},
    logUsage:e=>{audit=e},
  }));
  assert.equal(calls,1);
  assert.equal(audit.status,'quota');
});

test('Secret-file mode reads the local file and never sends the key in the prompt', async () => {
  let seen;
  const secretConfig={ provider:'openrouter',model:'test/model',key:'',keyFile:'/run/secrets/touria_openrouter_key',url };
  await selectTourismWithOpenRouter([{role:'user',content:'visitar Copan'}],{
    config:secretConfig,
    readSecret:async path=>{assert.equal(path,'/run/secrets/touria_openrouter_key');return 'SECRET123456789';},
    fetchImpl:async(_url,options)=>{seen=options;return {ok:true,json:async()=>({choices:[{message:{content:'{"destino_id":"copan","orden_actividades":[0]}'}}]})}},
  });
  assert.equal(seen.headers.Authorization,'Bearer SECRET123456789');
  assert.equal(seen.body.includes('SECRET123456789'),false);
});

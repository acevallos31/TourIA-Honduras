import test from 'node:test';
import assert from 'node:assert/strict';
import { answerNaturalConversation } from '../server/assistant.mjs';
const config={provider:'openrouter',url:'https://openrouter.ai/api/v1/chat/completions',model:'test/model',key:'test-key-not-real'};
const tools={consultar_destinos:async()=>[]};
test('chat sends full history and accepts natural text without planner criteria',async()=>{
 const messages=[{role:'user',content:'Hola'},{role:'assistant',content:'Hola, ¿qué deseas conocer?'},{role:'user',content:'Cuéntame sobre Honduras'}];
 const result=await answerNaturalConversation({messages},{tools,config,fetchImpl:async(url,options)=>{
  const body=JSON.parse(options.body);
  assert.deepEqual(body.messages.slice(1),messages);
  assert.equal(body.response_format,undefined);
  return {ok:true,json:async()=>({choices:[{message:{content:'Honduras tiene una gran riqueza cultural.'}}]})};
 }});
 assert.equal(result.origen,'llm');
 assert.equal(result.mensaje,'Honduras tiene una gran riqueza cultural.');
});
test('provider failure does not become a rules response',async()=>{
 await assert.rejects(answerNaturalConversation({messages:[{role:'user',content:'Hola'}]},{tools,config,fetchImpl:async()=>({ok:false,status:429})}),/HTTP 429/);
});
test('unconfigured provider fails explicitly',async()=>{
 await assert.rejects(answerNaturalConversation({messages:[{role:'user',content:'Hola'}]},{tools,config:{provider:'none'}}),/no configurado/);
});

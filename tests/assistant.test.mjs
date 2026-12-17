import test from 'node:test';
import assert from 'node:assert/strict';
import {conversationPreferences,answerConversation,generateExplanation,createTourismTools} from '../server/assistant.mjs';
import {consultarPronostico} from '../server/weather.mjs';
import {destinos} from '../src/data/destinations.mjs';

test('La conversación conserva presupuesto y días al reunir preferencias por turnos',()=>{
 const messages=[{role:'user',content:'Quiero conocer Honduras'},{role:'assistant',content:'¿Cuál es tu presupuesto por persona en lempiras?'},
  {role:'user',content:'2500'},{role:'assistant',content:'¿Cuántos días tienes disponibles?'},{role:'user',content:'2'},
  {role:'assistant',content:'¿Prefieres playa, cultura, naturaleza o todas?'},{role:'user',content:'cultura'}];
 const p=conversationPreferences(messages);assert.equal(p.presupuesto,2500);assert.equal(p.dias,2);assert.equal(p.interes,'Cultura');
 const changed=conversationPreferences([...messages,{role:'user',content:'Ahora prefiero playa con L 1500 durante 1 dia'}]);
 assert.equal(changed.presupuesto,1500);assert.equal(changed.dias,1);assert.equal(changed.interes,'Playa');
});
test('El asistente conserva las reglas y marca los datos ausentes si falla IA o clima',async()=>{
 const tools=createTourismTools({catalog:async()=>destinos,weather:async()=>{throw Error()},repository:{getLatest:async()=>null}});
 const result=await answerConversation({messages:[{role:'user',content:'Cultura con L 1200 durante 1 dia'}]},
  {tools,generate:async()=>{throw Error()}});
 assert.equal(result.origen,'reglas');assert(result.lugares.every(d=>d.costo<=1200&&d.dias<=1&&d.categoria==='Cultura'));
 assert(result.condiciones.every(c=>c.clima.estado==='no_disponible'&&c.ocupacion.medicion===null));
});
test('OpenRouter valida la seleccion y no inventa respuestas ante errores',async()=>{
 let request,auth;
 const config={provider:'openrouter',model:'modelo/prueba',key:'sk-test-abcdef',url:'https://openrouter.ai/api/v1/chat/completions'};
 const context={consulta:'cultura',lugares:[destinos[0]]};
 const output=await generateExplanation(context,{config,
  fetchImpl:async(url,options)=>{request=JSON.parse(options.body);auth=options.headers.Authorization;
   return {ok:true,json:async()=>({choices:[{message:{content:JSON.stringify({destino_id:'copan',orden_actividades:[0,1,2]})}}]})}}});
 assert.equal(output.origen,'llm');assert.equal(output.proveedor,'openrouter');
 assert.equal(request.model,'modelo/prueba');assert.equal(request.max_tokens,200);
 assert.equal(auth,'Bearer sk-test-abcdef');
 assert.equal(JSON.parse(request.messages[1].content).consulta,'cultura');
 assert.match(output.mensaje,/1800/);assert.match(output.mensaje,/Día 2/);
 await assert.rejects(generateExplanation(context,{config,fetchImpl:async()=>({ok:false,status:429})}));
 await assert.rejects(generateExplanation(context,{config,fetchImpl:async()=>({ok:true,json:async()=>({choices:[{message:{content:'{"destino_id":"inventado","orden_actividades":[0]}'}}]})})}));
});
test('El clima del servidor usa las coordenadas del catálogo y conserva fecha y fuente',async()=>{
 let url;
 const weather=await consultarPronostico(destinos[0],{fetchImpl:async value=>{url=value;return {ok:true,json:async()=>({current:{temperature_2m:24,precipitation:1,time:'2026-12-15T12:00',weather_code:61}})}},now:()=>0});
 assert.equal(url.searchParams.get('latitude'),String(destinos[0].lat));assert.equal(weather.fuente,'Open-Meteo');assert.equal(weather.temperatura,24);
});

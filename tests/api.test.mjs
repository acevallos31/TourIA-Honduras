import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { server } from '../server/index.mjs';
test('API health y recomendacion estructurada',async()=>{
 server.listen(0,'127.0.0.1');await once(server,'listening');
 try{
  const base=`http://127.0.0.1:${server.address().port}`;
  const health=await fetch(base+'/api/health');assert.equal(health.status,200);assert.equal((await health.json()).ok,true);
  const result=await fetch(base+'/api/recommend',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({interes:'Cultura',presupuesto:1300,dias:1})});
  assert.equal(result.status,200);const d=await result.json();assert(Array.isArray(d.lugares));assert(d.lugares.length>0);
 }finally{await new Promise(r=>server.close(r))}
});

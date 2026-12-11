import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { server } from '../server/index.mjs';

test('API publica el catalogo sin backend persistente cuando PGHOST esta ausente', async () => {
 server.listen(0,'127.0.0.1');
 await once(server,'listening');
 try {
  const r = await fetch(`http://127.0.0.1:${server.address().port}/api/destinations`);
  assert.equal(r.status,200);
  const data=await r.json();
  assert.equal(data.total,8);
  assert.equal(data.origen,'catalogo_local');
  assert(data.data.some(x=>x.id==='copan'));
 } finally {await new Promise(resolve=>server.close(resolve))}
});

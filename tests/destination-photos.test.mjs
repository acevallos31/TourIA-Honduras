import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { destinos } from '../src/data/destinations.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const photos = JSON.parse(fs.readFileSync(path.join(root, 'src/data/destination-photos.json'), 'utf8'));

test('Cada destino conserva dos WebP locales íntegros y una atribución completa', () => {
  assert.deepEqual(Object.keys(photos).sort(), destinos.map(d => d.id).sort());
  for (const destination of destinos) {
    const photo = photos[destination.id];
    assert.equal(photo.destination, destination.nombre);
    assert(photo.author && photo.alt && photo.changes);
    assert.equal(new URL(photo.sourceUrl).hostname, 'commons.wikimedia.org');
    assert(/^CC BY(?:-SA)? [234]\.0$/.test(photo.license) || photo.license === 'Dominio público');
    assert(photo.licenseUrl.startsWith('https://'));
    for (const [variant, width] of [['small', 480], ['large', 1280]]) {
      const image = photo[variant];
      assert.equal(image.src, `/images/destinations/${destination.id}-${width}.webp`);
      const imagePath = path.resolve(root, 'public', '.' + image.src);
      assert(imagePath.startsWith(path.join(root, 'public', 'images', 'destinations') + path.sep));
      const bytes = fs.readFileSync(imagePath);
      assert.equal(bytes.toString('ascii', 0, 4), 'RIFF');
      assert.equal(bytes.toString('ascii', 8, 12), 'WEBP');
      assert.equal(bytes.length, image.bytes);
      assert.equal(createHash('sha256').update(bytes).digest('hex'), image.sha256);
      assert.equal(image.width, width);
      assert(image.height > 0);
    }
  }
});

test('El registro local conserva las fuentes y licencias de las ocho fotografías', () => {
  const document = fs.readFileSync(path.join(root, 'docs/FOTOGRAFIAS.md'), 'utf8');
  for (const [id, photo] of Object.entries(photos)) {
    assert(document.includes(`(${id})`));
    assert(document.includes(photo.author));
    assert(document.includes(photo.sourceUrl));
    assert(document.includes(photo.licenseUrl));
  }
  assert.equal(Object.keys(photos).length, 8);
});

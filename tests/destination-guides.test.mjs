import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {destinos} from '../src/data/destinations.mjs';
import {destinationGuides, destinationIdForSlug, guideHref, guideSources} from '../src/data/destination-guides.mjs';

test('Las ocho guías tienen rutas únicas y atractivos con ubicación y fuentes consultables', () => {
  assert.deepEqual(Object.keys(destinationGuides).sort(), destinos.map(d => d.id).sort());
  const slugs = Object.values(destinationGuides).map(g => g.slug);
  assert.equal(new Set(slugs).size, 8);
  for (const d of destinos) {
    const guide = destinationGuides[d.id];
    assert.equal(destinationIdForSlug(guide.slug), d.id);
    assert.equal(guideHref(d.id), `/destinos/${guide.slug}`);
    assert(guide.attractions.length >= 4 && guide.attractions.length <= 5);
    assert.equal(new Set(guide.attractions.map(a => a.id)).size, guide.attractions.length);
    for (const place of guide.attractions) {
      assert(place.location && place.description && place.activities.length && place.sources.length);
      assert.equal(typeof place.nearby, 'boolean');
      for (const key of place.sources) {
        assert(guide.sources.includes(key), `Fuente omitida de la bibliografía de ${d.id}: ${key}`);
        assert.equal(new URL(guideSources[key].url).protocol, 'https:');
      }
    }
  }
  assert.equal(destinationIdForSlug('__proto__'), undefined);
  assert.equal(guideHref('inexistente'), '/#explorar');
});

test('Las nuevas fotografías tienen licencia y archivos WebP locales íntegros, sin recursos huérfanos', () => {
  const photos = JSON.parse(fs.readFileSync(new URL('../src/data/attraction-photos.json', import.meta.url)));
  const used = new Set(Object.values(destinationGuides).flatMap(g => g.attractions.map(a => a.photo)));
  const files = new Set();
  for (const [id, photo] of Object.entries(photos)) {
    assert(used.has(id));
    assert(photo.author && photo.alt && photo.changes && photo.title);
    assert.equal(new URL(photo.sourceUrl).hostname, 'commons.wikimedia.org');
    assert(/^CC BY(?:-SA)? [234]\.(?:0|5)$/.test(photo.license) || ['CC0', 'Dominio público'].includes(photo.license));
    assert.equal(new URL(photo.licenseUrl).protocol, 'https:');
    for (const variant of ['small', 'large']) {
      const image = photo[variant];
      assert(/^\/images\/attractions\/[a-z0-9-]+\.webp$/.test(image.src));
      files.add(image.src.split('/').at(-1));
      const data = fs.readFileSync(new URL('../public' + image.src, import.meta.url));
      assert.equal(data.toString('ascii', 0, 4), 'RIFF');
      assert.equal(data.toString('ascii', 8, 12), 'WEBP');
      assert.equal(data.length, image.bytes);
      assert.equal(createHash('sha256').update(data).digest('hex'), image.sha256);
      assert(image.width > 0 && image.width <= 960 && image.height > 0);
    }
  }
  assert.deepEqual(fs.readdirSync(new URL('../public/images/attractions/', import.meta.url)).filter(f => f.endsWith('.webp')).sort(), [...files].sort());
});

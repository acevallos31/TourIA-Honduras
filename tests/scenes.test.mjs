import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

function element(tag) {
  return {
    tag, children: [], attributes: {},
    set innerHTML(value) { this.children = []; },
    setAttribute(name, value) { this.attributes[name] = value; },
    appendChild(child) { this.children.push(child); },
  };
}
const document = {
  createElement: element,
  querySelector: () => ({ textContent: '' }),
};
const sandbox = { document, window: {} };
vm.runInNewContext(readFileSync(new URL('../public/ar/scenes.js', import.meta.url), 'utf8'), sandbox);
const factory = sandbox.window.TourIAScene;

for (const [id, name, count] of [
  ['copan', 'Copán Ruinas', 9],
  ['omoa', 'Fortaleza de San Fernando', 10],
  ['pico', 'Parque Nacional Pico Bonito', 8],
]) {
  test('Se conserva la escena ' + id, () => {
    const target = element('target');
    const chosen = factory.createScene(target, id, true);
    assert.equal(chosen.name, name);
    assert.ok(target.children[0].children.length > count);
    assert.equal(target.children[0].children.length, chosen.parts.length);
  });
}

for (const id of ['__proto__', 'constructor', 'prototype', 'inexistente', '', null, undefined]) {
  test('ID 3D no permitido utiliza Copán sin excepciones: ' + String(id), () => {
    const target = element('target');
    const chosen = factory.createScene(target, id, false);
    assert.equal(chosen.name, 'Copán Ruinas');
    assert.equal(target.children[0].children.length, factory.scenes.copan.parts.length);
  });
}

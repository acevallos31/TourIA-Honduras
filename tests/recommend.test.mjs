import test from 'node:test';import assert from 'node:assert/strict';
import {sugerir} from '../src/lib/recommend.mjs';
import {destinos} from '../src/data/destinations.mjs';
test('Catalogo posee ocho destinos de Honduras',()=>assert.equal(destinos.length,8));
test('Recomienda destino cultural asequible',()=>{const x=sugerir({interes:'Cultura',presupuesto:1200,dias:1});assert(x.lugares.length>0);assert(x.lugares.some(z=>z.id==='omoa'||z.id==='comayagua'))});
test('Texto libre identifica turismo de naturaleza',()=>{const x=sugerir({interes:'Todas',presupuesto:3000,dias:2,texto:'Quiero senderismo y bosque'});assert.equal(x.criterios.tipo,'Naturaleza')});
test('No declara oferta compatible si presupuesto es insuficiente',()=>{const x=sugerir({interes:'Playa',presupuesto:50,dias:1});assert.equal(x.ajuste,false) });

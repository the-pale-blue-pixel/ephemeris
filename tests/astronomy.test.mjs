import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {parseInput,parseHorizons,relations,labels,ascendant,midheaven} from '../lib/astronomy.mjs';
const form={date:'31/12/2024',time:'23:59',offset:'-03:00',coords:'-33.4, -70.6',altitude:570};
test('UTC respeta fecha, hora, ubicación y cambio de año',()=>{const o=parseInput(form);assert.equal(o.utc,'2025-01-01T02:59:00.000Z');assert.equal(o.altitude,570);assert.equal(o.longitude,-70.6);});
test('rechaza fechas imposibles y coordenadas incompletas',()=>{for(const extra of [{date:'31/02/2024'},{time:'24:00'},{coords:',2'},{offset:'+14:01'},{date:'01/01/1950'}])assert.throws(()=>parseInput({...form,...extra}));});
test('parsea respuesta real y verifica identidad',()=>{const payload=JSON.parse(fs.readFileSync(new URL('./voyager1.json',import.meta.url))).response;assert.equal(parseHorizons(payload,'-31').lon,256.9314306);assert.throws(()=>parseHorizons(payload,'-32'));assert.equal(parseHorizons({error:'No ephemeris for target after A.D. 1969'},'-31'),null);});
test('aspectos circulares y separación esférica',()=>{const p=relations([{id:'a',lon:359,lat:60},{id:'b',lon:1,lat:-60}],2)[0];assert.equal(p.angle,0);assert.equal(p.deviation,2);assert.ok(p.sky>120);assert.equal(relations([{lon:0,lat:0},{lon:90,lat:0}],0)[0].angle,90);});
test('etiquetas densas no cambian coordenadas',()=>{const rows=Array.from({length:41},(_,i)=>({lon:i%2?.1:359.9}));const original=JSON.stringify(rows),p=labels(rows).sort((a,b)=>a-b);assert.equal(JSON.stringify(rows),original);for(let i=0;i<p.length;i++)assert.ok((p[(i+1)%p.length]+(i===p.length-1?360:0))-p[i]>7.999);});

test('desfase vacío usa UTC y los signos modifican correctamente el instante',()=>{assert.equal(parseInput({...form,offset:''}).utc,'2024-12-31T23:59:00.000Z');assert.equal(parseInput({...form,offset:'+06:00'}).utc,'2024-12-31T17:59:00.000Z');assert.equal(parseInput({...form,offset:'-06:00'}).utc,'2025-01-01T05:59:00.000Z');});

test('acepta signo menos tipográfico en coordenadas y desfase',()=>{const o=parseInput({date:'04/10/1965',time:'22:00',offset:'−06:00',coords:'22.7709, −102.5832',altitude:2500});assert.equal(o.longitude,-102.5832);assert.equal(o.utc,'1965-10-05T04:00:00.000Z');assert.equal(o.altitude,2500);});

test('ascendente y medio cielo coinciden con carta de referencia de Zacatecas',()=>{const utc='1990-06-18T12:40:00.000Z';assert.ok(Math.abs(ascendant(utc,22.78,-102.58)-94.0167)<.05);assert.ok(Math.abs(midheaven(utc,-102.58)-353.3667)<.05);});

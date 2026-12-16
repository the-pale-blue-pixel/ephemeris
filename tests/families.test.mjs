import test from 'node:test';
import assert from 'node:assert/strict';
import catalog from '../lib/catalog.json' with {type:'json'};
import {FAMILIES} from '../lib/families.mjs';
import {spacecraftLabels} from '../lib/label-layout.mjs';
test('cada nave tiene una familia válida; planetas no',()=>{for(const item of catalog){if(item.kind==='planet')assert.equal(item.family,undefined);else assert.ok(FAMILIES[item.family],item.name);}assert.equal(catalog.filter(x=>x.family).length,41);});
test('etiquetas densas quedan separadas y nunca cambian las coordenadas',()=>{const rows=catalog.filter(x=>x.family).map((x,i)=>({...x,lon:i*0.1}));const before=JSON.stringify(rows),positions=spacecraftLabels(rows);assert.equal(JSON.stringify(rows),before);for(const side of [-1,1]){const y=Object.values(positions).filter(p=>p.side===side).map(p=>p.y).sort((a,b)=>a-b);for(let i=1;i<y.length;i++)assert.ok(y[i]-y[i-1]>=19.999);assert.ok(y.every(n=>n>=44&&n<=866));}});

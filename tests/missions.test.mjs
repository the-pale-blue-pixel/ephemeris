import test from 'node:test';
import assert from 'node:assert/strict';
import catalog from '../lib/catalog.json' with {type:'json'};
import {MISSIONS} from '../lib/missions.mjs';
test('cada nave cuenta con ficha y fuente, los planetas quedan fuera',()=>{for(const r of catalog.filter(x=>x.kind!=='planet')){const m=MISSIONS[r.id];assert.ok(m,r.name);assert.ok(m.year&&m.goal&&m.countries&&m.status&&m.source,r.name);assert.ok(m.source.startsWith('https://'),r.name);}});

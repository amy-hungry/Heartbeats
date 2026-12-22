import assert from 'node:assert/strict';
import fs from 'node:fs';
import {calculateResult} from '../quiz/js/scoring.js';
const story=JSON.parse(fs.readFileSync(new URL('../quiz/data/story.json',import.meta.url))),types=JSON.parse(fs.readFileSync(new URL('../data/personality-types.json',import.meta.url)));
assert.equal(story.nodes.length,50);
assert.equal(new Set(story.nodes.map(n=>n.id)).size,50);
const codes=Object.keys(types.typeByCode);
for(const self of codes) for(const ideal of codes){
 const choices={};
 for(const n of story.nodes){const o=n.options.find(o=>o.profile);if(!o)continue;let k=types.dimensions.findIndex(d=>d.poles.some(p=>p.code===o.pole));choices[n.id]=n.options.find(o=>o.pole===(o.profile==='self'?self:ideal)[k]).id;}
 const r=calculateResult(story.nodes,choices,types.dimensions,'reflect');assert.equal(r.self.code,self);assert.equal(r.ideal.code,ideal);for(const s of [...r.self.spectra,...r.ideal.spectra])assert.equal(s.firstPercent+s.secondPercent,100);
}
assert.throws(()=>calculateResult(story.nodes,{},types.dimensions,'self'));
for(const code of codes){for(const g of ['male','female'])assert(fs.existsSync(new URL('../assets/portraits/'+code+'-'+g+'.png',import.meta.url)));assert(fs.existsSync(new URL('../assets/animals/'+code+'.png',import.meta.url)));}
for(const n of story.nodes){assert(fs.existsSync(new URL('../assets/backgrounds/'+n.background+'.webp',import.meta.url)));for(const o of n.options)assert(fs.existsSync(new URL('../assets/backgrounds/'+o.background+'.webp',import.meta.url)));}
console.log('PASS: 256 dual-personality combinations; incomplete answer rejection; 32 portraits, 16 animals, 50 nodes and all branch backgrounds.');

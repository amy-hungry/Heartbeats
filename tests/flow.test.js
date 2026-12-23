// 測試真實 game.js 事件及 localStorage 內容，不依賴瀏覽器渲染器。
import assert from 'node:assert/strict';
import fs from 'node:fs';
let handlers={}, store=new Map, html='',modalOpen=false, clickedFile='';
const el={focus(){},addEventListener(){},setAttribute(){},style:{setProperty(){}},classList:{toggle(){}},select(){}};
const app={...el,set innerHTML(v){html=v},get innerHTML(){return html},querySelector(){return el}};
const modal={...el,get open(){return modalOpen},showModal(){modalOpen=true},close(){modalOpen=false},querySelector(){return el}};
globalThis.document={querySelector(s){if(s==='#app')return app;if(s==='#modal')return modal;if(s==='#modal-body')return el;return el},documentElement:el,addEventListener(k,v){handlers[k]=v}};
globalThis.localStorage={getItem(k){return store.get(k)||null},setItem(k,v){store.set(k,v)},removeItem(k){store.delete(k)}};
globalThis.window={scrollTo(){}};
globalThis.fetch=async url=>({ok:true,json:async()=>JSON.parse(fs.readFileSync(new URL('../quiz/'+url,import.meta.url)))});
await import('../quiz/js/game.js');await new Promise(r=>setTimeout(r,0));
function click(action,id){handlers.click({target:{closest(){return {dataset:{action,id}}}}})}
const state=()=>JSON.parse(store.get('heartbeats.quiz.save.v2'));
const result=()=>JSON.parse(store.get('heartbeats.result.v1'));
const story=JSON.parse(fs.readFileSync(new URL('../quiz/data/story.json',import.meta.url)));
for(let route=0;route<3;route++){
 click(route?'restart':'start');if(route)click('confirmRestart');
 let count=0;
 while(count++<200){
   let s=state();let n=story.nodes[s.index];
   assert.ok(html.length>50);
   if(s.phase==='question'&&n.options.length){
      if(n.multi){click('choose','A');click('choose','D');click('multi')}
      else click('choose',n.options[Math.min(route,n.options.length-1)].id);
   }else if(s.phase==='outcome'||s.phase==='chapter'||n.id==='REVEAL'&&s.phase==='question'){
      if(s.index===2&&s.phase==='outcome'){click('home');click('resume');assert.equal(state().phase,'outcome')}
      click('next');
   }else if(s.phase==='ending'){assert.equal(s.ending,['together','reflect','self'][route]);click('epilogue')}
   else if(s.phase==='reveal'){assert(html.includes('我的戀愛人格'));click('results')}
   else if(s.phase==='result'){break}
   else throw Error('Unknown phase '+s.phase);
 }
 assert(count<200);const r=result();
 assert.equal(r.ending,['together','reflect','self'][route]);
 assert.equal(r.self.code,route?'GIBP':'FTCR');assert.equal(r.ideal.code,route?'GIBP':'FTCR');
 assert.equal(Object.keys(state().choices).length,49);
 assert.ok(html.includes('分享這次心動'));
 click('selfMale');assert.equal(state().selfGender,'male');assert.equal(result().self.code,r.self.code);
 assert(!('fields' in r));assert(!('gender' in r));
 console.log('PASS state flow: '+r.ending+' '+r.self.code+'/'+r.ideal.code);
}

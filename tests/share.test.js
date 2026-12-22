import assert from 'node:assert/strict';
import {buildResultURL,isLocalURL,socialShareURL} from '../quiz/js/share.js';
const page='https://demo.github.io/Heartbeats/quiz/index.html';
const own=buildResultURL(page,'FTCR');
const both=buildResultURL(page,'FTCR','GIBP');
assert.equal(own,'https://demo.github.io/Heartbeats/result/FTCR/');
assert.equal(both,own+'?ideal=GIBP');
assert.equal(buildResultURL('https://example.com/quiz/','GIBP'),'https://example.com/result/GIBP/');
assert.throws(()=>buildResultURL(page,'../bad'));
assert(isLocalURL('http://localhost:8000/quiz/'));
assert(isLocalURL('http://192.168.12.4:8000/quiz/'));
assert(isLocalURL('http://172.19.12.4:8000/quiz/'));
assert(isLocalURL('file:///test/quiz/index.html'));
assert(!isLocalURL(page));
assert.throws(()=>socialShareURL('threads','http://localhost:8000/result/FTCR/','hello'));
let text='我是 熱情黃金獵犬！你呢？ & ♥';
for(const platform of ['line','threads']){
 const u=new URL(socialShareURL(platform,both,text));
 assert.equal(u.searchParams.get('url'),both);
 assert.equal(u.searchParams.get('text'),text);
 assert.equal(u.hostname,platform==='line'?'social-plugins.line.me':'www.threads.com');
}
console.log('PASS: public result links on project subpaths, optional ideal code, unicode text encoding, LINE and Threads share intents, local URL guard.');

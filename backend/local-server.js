import http from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {chatMessages} from './chat-core.js';
const root=resolve('dist'), port=Number(process.env.PORT||8788);
const model=process.env.OLLAMA_MODEL||'qwen3:0.6b';
const ollama='http://127.0.0.1:11434';
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2','.mp3':'audio/mpeg'};
function send(res,status,data){res.writeHead(status,{'content-type':'application/json; charset=utf-8','cache-control':'no-store'});res.end(JSON.stringify(data))}
http.createServer(async(req,res)=>{
 const url=new URL(req.url,'http://127.0.0.1:'+port);
 if(url.pathname==='/api/chat'){
  if(req.method==='GET'){try{const r=await fetch(ollama+'/api/tags',{signal:AbortSignal.timeout(2000)});const d=await r.json();return send(res,200,{provider:'本機 Ollama · '+model,ready:r.ok&&d.models?.some(m=>m.name===model),needsCode:false})}catch{return send(res,200,{provider:'本機 Ollama · '+model,ready:false,needsCode:false})}}
  if(req.method!=='POST')return send(res,405,{error:'Method not allowed'});
  if(!['http://127.0.0.1:'+port,'http://localhost:'+port].includes(req.headers.origin))return send(res,403,{error:'請由本機網站操作。'});
  if(!req.headers['content-type']?.includes('application/json'))return send(res,400,{error:'請使用 JSON'});
  let messages;try{let raw='';for await(const chunk of req){raw+=chunk;if(raw.length>24000)return send(res,413,{error:'訊息過長'})}messages=chatMessages(JSON.parse(raw))}catch(e){return send(res,400,{error:e.message})}
  try{const r=await fetch(ollama+'/api/chat',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({model,messages,stream:false,think:false,options:{num_predict:240}}),signal:AbortSignal.timeout(90000)});if(!r.ok)throw Error('model');const d=await r.json();if(!d.message?.content)throw Error('empty');return send(res,200,{reply:d.message.content.trim().slice(0,1200)})}catch{return send(res,503,{error:'無法連線本機 Ollama。請先啟動 Ollama 並確認模型已下載。'})}
 }
 if(req.method!=='GET'&&req.method!=='HEAD')return send(res,405,{error:'Method not allowed'});
 try{let file=resolve(root,'.'+decodeURIComponent(url.pathname));if(file!==root&&!file.startsWith(root+sep))return send(res,403,{error:'Forbidden'});if((await stat(file)).isDirectory())file=resolve(file,'index.html');const bytes=await readFile(file);res.writeHead(200,{'content-type':types[extname(file)]||'application/octet-stream','x-content-type-options':'nosniff'});res.end(req.method==='HEAD'?undefined:bytes)}catch{send(res,404,{error:'Not found'})}
}).listen(port,'127.0.0.1',()=>console.log('Heartbeats: http://127.0.0.1:'+port+' | Ollama: '+model));

import {chatMessages,json,parseChat} from '../../backend/chat-core.js';
// Cloudflare Pages > Settings > Bindings > Workers AI (AI)；Secret: HB_DEMO_CODE
export async function onRequestGet({env}){return json({provider:'Cloudflare Workers AI',ready:Boolean(env.AI&&env.HB_DEMO_CODE),needsCode:true})}
export async function onRequestPost({request,env}){
 if(!env.AI||!env.HB_DEMO_CODE)return json({error:'雲端 AI 尚未設定，請設定 Workers AI 及課堂體驗碼。'},503);
 if(request.headers.get('origin')!==new URL(request.url).origin)return json({error:'請由網站內操作。'},403);
 if(request.headers.get('x-heartbeats-code')!==env.HB_DEMO_CODE)return json({error:'體驗碼不正確。'},403);
 let messages;try{messages=chatMessages(await parseChat(request))}catch(e){return json({error:e.message},400)}
 try{
  const answer=await env.AI.run('@cf/meta/llama-3.1-8b-instruct',{messages,max_tokens:240,temperature:0.7});
  const reply=answer?.response;if(typeof reply!=='string'||!reply.trim())throw Error('empty');
  return json({reply:reply.trim().slice(0,1200)});
 }catch{return json({error:'模型暫時無法回覆，請稍後再試。'},503)}
}

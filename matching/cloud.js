import {SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY} from './config.js';
function isPublicKey(key){
  if(typeof key!=='string')return false;
  if(key.startsWith('sb_publishable_'))return true;
  try{const parts=key.split('.');return parts.length===3&&JSON.parse(atob(parts[1].replace(/-/g,'+').replace(/_/g,'/'))).role==='anon'}catch{return false}
}
export const configured=Boolean(/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/.test(SUPABASE_URL)&&isPublicKey(SUPABASE_PUBLISHABLE_KEY));
let clientPromise;
async function client(){
  if(!configured)throw Error('尚未設定 Supabase');
  if(!clientPromise)clientPromise=import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm').then(({createClient})=>createClient(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY,{auth:{storageKey:'heartbeats.cloud.auth.v1',persistSession:true}})).catch(e=>{clientPromise=null;throw e});
  return clientPromise;
}
async function signedIn(create=false){const c=await client();let {data,error}=await c.auth.getSession();if(error)throw error;if(!data.session&&create){const r=await c.auth.signInAnonymously();if(r.error)throw r.error;data=r.data}if(!data.session)throw Error('請先同意並加入雲端媒合');return {c,uid:data.session.user.id}}
export async function join(nickname,profile){const {c,uid}=await signedIn(true);const {error}=await c.from('hb_profiles').upsert({user_id:uid,nickname,self_code:profile.code,counts:profile.counts,discoverable:true});if(error)throw error}
export async function withdraw(){const {c,uid}=await signedIn();const {error}=await c.from('hb_profiles').delete().eq('user_id',uid);if(error)throw error}
export async function list(){const {c,uid}=await signedIn();const {data,error}=await c.from('hb_profiles').select('user_id,nickname,self_code,counts').eq('discoverable',true).neq('user_id',uid).order('user_id').limit(100);if(error)throw error;return data}

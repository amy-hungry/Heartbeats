export const PAIRS=[['F','G'],['T','I'],['C','B'],['R','P']];
export function normalizeProfile(profile){
  const counts=profile?.counts;if(!counts||typeof counts!=='object')throw Error('缺少四維計分資料');
  const clean={};let code='';
  for(const [a,b] of PAIRS){for(const k of [a,b]){if(!Number.isInteger(counts[k])||counts[k]<0||counts[k]>5)throw Error('維度計分無效');clean[k]=counts[k]}if(clean[a]+clean[b]!==5)throw Error('每個維度必須恰好 5 題');code+=clean[a]>clean[b]?a:b}
  if(profile.code!==code)throw Error('人格代碼與計分不一致');
  return {code,counts:clean};
}
export function readResult(){try{const r=JSON.parse(localStorage.getItem('heartbeats.result.v1'));if(r?.schemaVersion!==1||r.project!=='Heartbeats')return null;return {self:normalizeProfile(r.self),ideal:normalizeProfile(r.ideal)}}catch{return null}}
export function encodeProfile(profile){return 'HB1.'+btoa(JSON.stringify(normalizeProfile(profile))).replace(/=+$/,'').replace(/\+/g,'-').replace(/\//g,'_')}
export function decodeProfile(code){if(typeof code!=='string'||code.length>1000||!/^HB1\.[A-Za-z0-9_-]+$/.test(code))throw Error('請貼上有效的 HB1. 比對碼');try{return normalizeProfile(JSON.parse(atob(code.slice(4).replace(/-/g,'+').replace(/_/g,'/'))))}catch{throw Error('比對碼格式錯誤')}}
export async function getTypes(){const response=await fetch('../data/personality-types.json');if(!response.ok)throw Error('人格資料未載入');return response.json()}

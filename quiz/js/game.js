import {calculateResult} from './scoring.js';
import {buildResultURL, isLocalURL, socialShareURL} from './share.js';
const app=document.querySelector('#app'), modal=document.querySelector('#modal'), modalBody=document.querySelector('#modal-body');
const SAVE='heartbeats.quiz.save.v2', RESULT='heartbeats.result.v1', SETTINGS='heartbeats.settings.v2';
const A='../assets/';
let story,types, state, screen='home', pending=new Set(), settings={size:'17',motion:true}, storageOK=true;
function load(key){try{return JSON.parse(localStorage.getItem(key))}catch{return null}}
function write(key,val){try{localStorage.setItem(key,JSON.stringify(val))}catch{storageOK=false}}
function erase(key){try{localStorage.removeItem(key)}catch{storageOK=false}}
function esc(x){return String(x??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]))}
const ptext=xs=>xs.map(p=>'<p>'+esc(p)+'</p>').join('');
const btn=(label,action,cls='',extra='')=>'<button type="button" class="'+cls+'" data-action="'+action+'" '+extra+'>'+esc(label)+'</button>';
const art=(bg)=>'<div class="visual" style="background-image:url('+A+'backgrounds/'+bg+'.webp)"></div><div class="grain"></div>';
const portrait=(code,g)=>A+'portraits/'+code+'-'+g+'.png';
const animal=code=>A+'animals/'+code+'.png';
async function init(){
  try{
    [story,types]=await Promise.all([fetch('data/story.json').then(r=>{if(!r.ok)throw Error('story');return r.json()}),fetch('../data/personality-types.json').then(r=>{if(!r.ok)throw Error('types');return r.json()})]);
    settings={...settings,...load(SETTINGS)};
    state=load(SAVE);if(!valid(state))state=null;
    applySettings();render();
  }catch(e){app.innerHTML='<div class="loading"><h2>預言書還沒準備好</h2><p>請使用 VS Code Live Server 或本機 HTTP 伺服器開啟專案，避免直接雙擊 HTML。</p><p>'+esc(e.message)+'</p></div>'}
}
function valid(s){return s?.version===2&&Number.isInteger(s.index)&&s.index>=0&&s.index<story.nodes.length&&['question','outcome','chapter','ending','reveal','result'].includes(s.phase)&&s.choices&&s.fields&&Array.isArray(s.visited)&&['male','female'].includes(s.gender)}
function fresh(){return {version:2,index:0,phase:'question',choices:{},fields:{},visited:['library'],gender:'male',selfGender:'female',note:'',completedAt:null,chapterText:'',ending:null}}
function start(){erase(RESULT);state=fresh();screen='game';pending.clear();save();render()}
function save(){if(state)write(SAVE,state)}
function progress(){return Object.keys(state?.choices||{}).length}
function scored(){return story.nodes.filter(n=>n.options.some(o=>o.profile)&&state.choices[n.id]).length}
function result(){return calculateResult(story.nodes,state.choices,types.dimensions,state.ending,state.completedAt)}
function publishResult(){state.completedAt=state.completedAt||new Date().toISOString();write(RESULT,result());save()}
function applySettings(){document.documentElement.style.setProperty('--text',settings.size+'px');document.documentElement.classList.toggle('no-motion',!settings.motion)}
function topbar(title,showProgress=true){let n=state&&story.nodes[state.index];return '<header class="topbar"><div><div class="brand">Heartbeats</div><div class="chaptermark">'+esc(title)+'</div></div><div class="top-actions">'+(screen==='game'?btn('校園地圖','map','small'):'')+btn('設定','settings','small')+btn('主選單','home','small')+'<a class="small site-link" href="../">網站首頁</a>'+'</div>'+(showProgress&&state?'<div class="progress" aria-label="故事進度"><i style="width:'+Math.round(scored()/40*100)+'%"></i></div>':'')+'</header>'}
function moveFocus(){window.scrollTo({top:0,behavior:'instant'});let el=app.querySelector('h1,h2');if(el){el.setAttribute('tabindex','-1');el.focus({preventScroll:true})}}
function render(){
  if(screen==='home')renderHome();
  else if(state.phase==='result')renderResult();
  else if(state.phase==='ending')renderEnding();
  else if(state.phase==='reveal')renderReveal();
  else if(state.phase==='chapter')renderChapter();
  else renderGame();
  moveFocus();
}
function renderHome(){
  app.innerHTML='<section class="screen home">'+art('library')+'<img class="hero-person" src="'+A+'characters/male-1.png" alt=""><div class="home-copy"><div class="eyebrow">校園 · 文字冒險</div><h1>Heartbeats</h1><h2>心動預言書</h2><p class="intro">你以為你正在尋找心動的那個人，\n卻在描繪對方的過程中，逐漸看清了自己。</p><div class="home-menu">'+btn(state?'重新開始':'開始故事',state?'restart':'start','primary')+(state?btn(state.phase==='result'?'查看我的結果':'繼續故事','resume'):'')+btn('遊戲設定','settings')+'<a class="site-link" href="../">返回 Heartbeats 首頁</a></div></div><div class="home-footer">原創像素戀愛冒險 · 不需登入'+(!storageOK?' · 本機存檔不可用':'')+'</div></section>';
}
function stage(n){return n.chapter<=1?1:n.chapter===2?2:n.chapter===3?3:4}
function chosen(n){let ids=state.choices[n.id];return n.options.filter(o=>Array.isArray(ids)?ids.includes(o.id):ids===o.id)}
function char(n,op){
  if(n.id==='P00'&&state.phase==='question')return '';
  if(n.id==='REVEAL'||n.id==='P02'){
    let r=result();return '<img class="scene-character portrait" src="'+portrait(r.ideal.code,state.gender)+'" alt="心動對象的完整立繪">';
  }
  let st=stage(n), g=state.gender, path=g+'-'+st;
  if(st>=3&&op&&op.emotion!=='neutral')path=g+'-'+op.emotion;
  if(st===2&&op&&op.emotion!=='neutral')path=g+'-2-'+op.emotion;
  return '<img class="scene-character" src="'+A+'characters/'+path+'.png" alt="心動對象'+(st===1?'的剪影':'')+'">';
}
function renderGame(){
  const n=story.nodes[state.index],out=state.phase==='outcome',ops=out?chosen(n):[],o=ops[0],bg=o?.background||n.background;
  let body=n.text.slice(); if(n.id==='I14'){const responses={public_tag:'你們依照之前的共識，自然地說起你們的關係。',public_no_tag:'你們簡單回應，沒有在社群標記彼此。',private:'你們沒有公開細節，照之前的約定保留私人空間。'};body[0]=body[0].replace('你們照之前約好的方式回應朋友。',responses[state.fields.socialDisclosure]||'你們照之前約好的方式回應朋友。')} if(n.conditionalIntro&&state.fields[n.conditionalIntro.field]===n.conditionalIntro.value)body.unshift(n.conditionalIntro.text);
  let inner='';
  if(out){
    const texts=n.multi?[o?.result||'你們交換了各自的想法。']:[o?.result||''];
    inner='<div class="story-text">'+ptext(texts[0].split('\n\n'))+'</div>'+(n.chapterEnd?'<div class="chapter-end">'+esc(n.chapterEnd)+'</div>':'')+'<div class="next-row">'+btn(n.id==='P02'?'翻到最後一頁':'繼續故事','next','primary')+'</div>';
  }else{
    inner='<div class="story-text">'+ptext(body)+'</div>';
    if(n.options.length){
      inner+='<div class="choices">'+n.options.map(op=>'<button type="button" class="choice'+(pending.has(op.id)?' selected':'')+'" data-action="choose" data-id="'+op.id+'" '+(n.multi?'aria-pressed="'+pending.has(op.id)+'"':'')+'><span class="key">'+(n.multi?(pending.has(op.id)?'✓':'＋'):op.id)+'</span><span>'+esc(op.text)+'</span></button>').join('')+'</div>';
      if(n.multi)inner+='<p class="fineprint">可以選擇多個符合想法的選項，也可以選擇視情境而定。</p><div class="next-row">'+btn('確認想法','multi','primary',pending.size?'':'disabled')+'</div>';
    }else inner+='<div class="next-row">'+btn('翻開最後一頁','next','primary')+'</div>';
  }
  app.innerHTML='<section class="screen '+(n.mode==='chat'?'chat':'')+'">'+art(bg)+topbar(story.chapters[n.chapter])+'<div class="game-body">'+char(n,o)+'<article class="dialogue"><div class="scene-label">'+esc(out&&o?.background!==n.background?story.locations[bg]:n.scene)+(n.mode==='chat'?' · 訊息':'')+'</div><h2>'+esc(n.title)+'</h2>'+inner+'</article></div></section>';
}
function choose(id){
  const n=story.nodes[state.index];if(state.phase!=='question'||!n.options.some(o=>o.id===id))return;
  if(n.multi){if(pending.has(id))pending.delete(id);else pending.add(id);renderGame();app.querySelector('[data-id="'+id+'"]')?.focus({preventScroll:true});return}
  commit([id])
}
function commit(ids){
  const n=story.nodes[state.index];if(state.phase!=='question'||!ids.length)return;
  const opts=ids.map(id=>n.options.find(o=>o.id===id));if(opts.some(o=>!o))return;
  state.choices[n.id]=n.multi?ids:ids[0];
  if(opts[0].field)state.fields[opts[0].field]=n.multi?opts.map(o=>o.value):opts[0].value;
  if(n.id==='P00'){let g=state.fields.genderPreference;state.gender=g==='any'?(Math.random()<.5?'male':'female'):g}
  if(n.id==='P02')state.ending=state.fields.ending;
  state.visited=[...new Set([...state.visited,...opts.map(o=>o.background)])];
  state.phase='outcome';pending.clear();save();render()
}
function next(){
  const n=story.nodes[state.index];
  if(state.phase==='outcome'&&n.id==='P02'){state.phase='ending';publishResult();render();return}
  if(state.phase==='chapter'){state.phase='question';save();render();return}
  if(state.phase!=='outcome'&&n.id!=='REVEAL')return;
  if(state.index+1>=story.nodes.length)return;
  state.index++;let next=story.nodes[state.index];state.visited=[...new Set([...state.visited,next.background])];state.phase=next.chapter!==n.chapter?'chapter':'question';
  save();render()
}
function renderChapter(){
  let n=story.nodes[state.index];app.innerHTML='<section class="screen">'+art(n.background)+topbar(story.chapters[n.chapter])+'<div class="center-screen"><div class="book"><div class="eyebrow">Chapter '+n.chapter+'</div><h2>'+esc(story.chapters[n.chapter].split('｜')[1])+'</h2><div class="buttons">'+btn('翻開下一頁','next','primary')+btn('看看校園','map')+'</div></div></div></section>';
}
function renderEnding(){let e=story.endings[state.ending];app.innerHTML='<section class="screen">'+art(e.background)+topbar('結局')+'<div class="center-screen"><div class="book"><div class="eyebrow">Ending</div><h2>'+esc(e.title)+'</h2><div class="story-text">'+ptext(e.text)+'</div><div class="buttons">'+btn('預言書的真相','epilogue','primary')+'</div></div></div></section>'}
function revealCard(profile,g,label){let t=types.typeByCode[profile.code];return '<div class="reveal-card"><img class="person" src="'+portrait(t.code,g)+'" alt="'+esc(t.name)+'擬人化角色"><img class="animal" src="'+animal(t.code)+'" alt="'+esc(t.animal)+'"><p>'+label+' · '+t.code+'</p><h3>'+esc(t.name)+'</h3></div>'}
function renderReveal(){let r=result();app.innerHTML='<section class="screen">'+art('library')+topbar('最終彩蛋')+'<div class="center-screen"><div class="book"><div class="eyebrow">The truth of the book</div><h2>預言書的真相</h2><div class="story-text">'+ptext(story.epilogue)+'</div><div class="reveal-grid">'+revealCard(r.self,state.selfGender,'我的戀愛人格')+revealCard(r.ideal,state.gender,'我的心動對象')+'</div><div class="buttons">'+btn('查看完整結果','results','primary')+'</div></div></div></section>'}
const behLabels={meeting:'相遇時',ambiguity:'曖昧時',dating:'交往後',conflict:'遇到衝突時'};
function profileHTML(profile,g,ideal=false){
  const t=types.typeByCode[profile.code], spect=profile.spectra.map((s,i)=>{
    let d=types.dimensions[i];return '<div class="spectrum"><div class="dimension">'+esc(d.name)+'</div><div class="ends"><span>'+esc(d.poles[0].name)+' '+s.firstPercent+'%</span><span>'+esc(d.poles[1].name)+' '+s.secondPercent+'%</span></div><div class="spect-bar" aria-label="'+esc(d.name)+' '+s.firstPercent+' 比 '+s.secondPercent+'"><i style="width:'+s.firstPercent+'%"></i></div></div>';
  }).join('');
  return '<article class="profile"><div class="eyebrow">'+(ideal?'我的心動對象':'我的戀愛人格')+'</div><h2>'+esc(t.name)+'</h2><div class="code">'+t.code+' · '+esc(t.animalEnglish)+'</div><div class="quote">「'+esc(t.quote)+'」</div><div class="portrait-box"><img class="person" src="'+portrait(t.code,g)+'" alt="'+esc(t.name)+'擬人化角色"><div><img class="animal" src="'+animal(t.code)+'" alt="'+esc(t.animal)+'"><p>'+esc(t.animal)+'</p></div></div>'+(!ideal?'<div class="buttons" style="margin-top:12px">'+btn('男性立繪','selfMale','small',g==='male'?'disabled':'')+btn('女性立繪','selfFemale','small',g==='female'?'disabled':'')+'</div>':'')+'<p class="description">'+esc(ideal?t.description.replace(/^你/,'這類型的人'):t.description)+'</p>'+spect+'<div class="detail"><h3>相處時的模樣</h3>'+Object.entries(t.relationshipBehavior).map(([k,v])=>'<p><b>'+behLabels[k]+'：</b>'+esc(v)+'</p>').join('')+'</div><div class="detail"><h3>在意的事情</h3><ul>'+t.needsAndTriggers.map(x=>'<li>'+esc(x.need)+'；可能在意'+esc(x.trigger)+'</li>').join('')+'</ul><h3>可以一起練習</h3><p>'+esc(t.blindSpot)+'</p><p>'+esc(t.growth)+'</p></div><div class="detail"><h3>動物靈感</h3><p>'+esc(t.animalInspiration.description)+'</p><p class="fineprint">動物習性為角色創作靈感，並非人格推論。</p></div></article>';
}
const pretty={public_tag:'可以公開並標記',public_no_tag:'可以公開但不標記',private:'先保留私人回憶',ambiguous_content:'曖昧意味的內容',late_private_emotion:'頻繁深夜私下情感交流',disclosure_agreement:'隱瞞或違反共識',uncertain:'視情境討論',notify_after_ok:'事後說明、補回原約定',coordinate_before:'先告知並協調',keep_agreement:'先保留原本的約定',private_conversations:'保留私人對話',context_with_consent:'說明情境，不展示完整對話',limited_voluntary_sharing:'同意後有限分享，尊重第三方隱私',ambiguous_interaction:'刻意發展曖昧互動',deception:'隱瞞或欺騙下的親密關係',broken_agreement:'違反共識或承諾'};
function displayField(k){const v=state.fields[k];return Array.isArray(v)?v.map(x=>pretty[x]||x).join('、'):pretty[v]||'未記錄'}
function boundaries(){
  let same=state.fields.partnerStandard===state.fields.selfStandard;
  return '<section class="section"><h2>我的感情界線</h2><p class="muted">這些是你可以與伴侶討論的偏好，不計入人格，也不是出軌或雙標指數。這個區塊只保存在本機。</p>'+[['socialDisclosure','社群公開'],['interactingBoundaries','交友界線'],['privacy','手機與隱私'],['commitmentBoundaries','感情承諾']].map(([k,l])=>'<div class="boundary-row"><b>'+l+'</b>'+esc(displayField(k))+'</div>').join('')+'<div class="boundary-row"><b>換個位置，再看一次</b><p>如果是對方：'+esc(displayField('partnerStandard'))+'</p><p>如果是自己：'+esc(displayField('selfStandard'))+'</p><p>'+ (same?'兩次選擇相同。你可以再想想，什麼情況會讓你的標準改變？':'兩次選擇不同。這不代表你有雙重標準；可以想想是哪些情境或感受使你採取不同做法。')+'</p><label for="private-note">想留下的補充（選填，不會分享）</label><textarea class="note" id="private-note" rows="3" maxlength="800" placeholder="我在意的是……">'+esc(state.note)+'</textarea></div></section>'
}
function renderResult(){
  const r=result(),t=types.typeByCode[r.self.code];
  app.innerHTML='<section class="result">'+topbar('你的預言書',false)+'<main class="result-main"><header class="result-header"><div class="eyebrow">Your Heartbeats</div><h1>你遇見了自己</h1><p>'+esc(story.endings[state.ending].title)+' · 每一種選擇，都可能是了解自己的開始。</p></header><div class="result-grid">'+profileHTML(r.self,state.selfGender)+profileHTML(r.ideal,state.gender,true)+'</div><p class="fineprint">四維比例來自各 5 題的選擇頻率，不代表準確率。理想伴侶結果反映你的偏好，並不預測誰真正適合你。</p>'+boundaries()+'<section class="section"><h2>讓心動延續</h2><p>使用這次測驗結果探索彼此的差異，或和理想人格進行 AI 對話。</p><div class="share-grid"><a href="../matching/" class="site-link">情侶比對／單身媒合</a><a href="../companion/" class="site-link">AI 雲端伴侶</a><a href="../" class="site-link">網站首頁</a></div></section><section class="section"><h2>分享這次心動</h2><div class="share-preview"><img src="'+animal(t.code)+'" alt=""><div><b>我是 '+esc(t.name)+'</b><p class="muted">邀請朋友也翻開自己的預言書。</p></div></div><label><input type="checkbox" id="share-ideal"> 同時分享理想伴侶類型</label><div class="share-grid">'+btn('下載限動圖卡（9:16）','imageStory','primary')+btn('下載貼文圖卡（4:5）','imagePost')+btn('分享到 LINE','shareLine')+btn('分享到 Threads','shareThreads')+btn('其他社群','share')+btn('複製連結','copy')+'</div><p class="share-status" id="share-status" role="status"></p><p class="fineprint">圖卡與連結只分享人格類型，預設不含理想伴侶、作答、性別偏好或私人界線。LINE 與 Threads 可開啟平台的分享畫面；Instagram 請下載圖卡後上傳並貼上連結。正式分享網址須先部署公開網站。</p></section><section class="section"><h3>想再寫一次故事嗎？</h3><p>重新開始會清除本機這次的測驗紀錄。</p>'+btn('重新開始','restart','primary')+'</section><p class="fineprint">'+esc(types.notice)+'</p></main></section>';
  document.querySelector('#private-note').addEventListener('input',e=>{state.note=e.target.value;save()});
}
function openModal(html){modalBody.innerHTML=html;if(!modal.open)modal.showModal()}
function closeModal(){if(modal.open)modal.close()}
function settingsDialog(){
  openModal('<h2>遊戲設定</h2><label>文字大小 <select id="size"><option value="15">小</option><option value="17">中</option><option value="20">大</option></select></label><label><input id="motion" type="checkbox" '+(settings.motion?'checked':'')+'> 顯示過場動畫</label><p class="fineprint">設定保存在目前瀏覽器。本作未附背景音樂。</p><div class="close-row">'+btn('完成','close','primary')+'</div>');
  const font=document.querySelector('#size');font.value=settings.size;font.onchange=()=>{settings.size=font.value;write(SETTINGS,settings);applySettings()};document.querySelector('#motion').onchange=e=>{settings.motion=e.target.checked;write(SETTINGS,settings);applySettings()};
}
const pins=[['library',25,22],['classroom',74,22],['cafe',25,48],['path',55,51],['dorm',23,77],['track',78,77]];
function mapDialog(){let n=story.nodes[state.index],bg=state.phase==='outcome'?chosen(n)[0]?.background||n.background:n.background;openModal('<h2>校園地圖</h2><p class="muted">目前場景：'+esc(story.locations[bg])+'</p><div class="map-wrap"><img src="'+A+'backgrounds/map.webp" alt="像素校園地圖">'+pins.map(([k,x,y])=>'<button class="map-dot '+(bg===k?'current':state.visited.includes(k)?'visited':'')+'" data-action="place" data-id="'+k+'" style="left:'+x+'%;top:'+y+'%">'+esc(story.locations[k])+'</button>').join('')+'</div><p id="map-location" class="map-log">已走過：'+state.visited.map(k=>story.locations[k]).filter(Boolean).join('、')+'</p><div class="close-row">'+btn('回到故事','close','primary')+'</div>')}
function status(s){let e=document.querySelector('#share-status');if(e)e.textContent=s}
function shared(){let r=result(),dual=!!document.querySelector('#share-ideal')?.checked;let url=buildResultURL(location.href,r.self.code,dual?r.ideal.code:null);return {r,dual,url,text:'我是 '+types.typeByCode[r.self.code].name+'（'+r.self.code+'）'+(dual?'，我的心動對象是 '+types.typeByCode[r.ideal.code].name+'（'+r.ideal.code+'）':'')+'！你呢？一起翻開《心動預言書》。'}}
async function copyLink(){let {url}=shared();try{await navigator.clipboard.writeText(url);status('連結已複製。'+(isLocal()?' 目前是本機網址，部署後才能分享給其他人。':''))}catch{openModal('<h2>複製分享連結</h2><textarea class="note" readonly rows="3">'+esc(url)+'</textarea><p>請選取並複製。'+(isLocal()?'此為本機測試網址。':'')+'</p><div class="close-row">'+btn('完成','close')+'</div>');modal.querySelector('textarea').select()}}
function isLocal(){return isLocalURL(location.href)}
function shareDirect(platform){
  const {text,url}=shared();
  if(isLocal()){status('目前是本機測試網址，部署後即可分享到 '+(platform==='line'?'LINE':'Threads')+'。');return}
  const link=socialShareURL(platform,url,text);
  openModal('<h2>分享到 '+(platform==='line'?'LINE':'Threads')+'</h2><p>即將開啟分享頁面，貼文或訊息須由你確認送出。</p><p class="muted">'+esc(text)+'</p><p><a class="note" href="'+esc(link)+'" target="_blank" rel="noopener noreferrer">開啟 '+(platform==='line'?'LINE 分享選單':'Threads 發文畫面')+' ↗</a></p><div class="close-row">'+btn('取消','close')+'</div>');
}
async function nativeShare(){const {text,url}=shared();if(isLocal()){status('目前是本機測試網址，請先部署到公開網站；你仍可下載圖片或複製連結測試。');return}try{if(navigator.share){await navigator.share({title:'Heartbeats｜心動預言書',text,url});status('已開啟分享流程。')}else await copyLink()}catch(e){if(e.name!=='AbortError')status('無法開啟分享選單，可使用複製連結或下載圖卡。')}}
function img(src){return new Promise((resolve,reject)=>{let i=new Image();i.onload=()=>resolve(i);i.onerror=reject;i.src=src})}
function wrapText(ctx,text,x,y,max,line,limit=99){let row='',n=0;for(const c of text){if(ctx.measureText(row+c).width>max&&row){ctx.fillText(row,x,y);y+=line;n++;row='';if(n>=limit)return y;}row+=c;}if(row)ctx.fillText(row,x,y);return y+line}
function fit(ctx,img,x,y,w,h){let s=Math.min(w/img.width,h/img.height);let dw=img.width*s,dh=img.height*s;ctx.drawImage(img,x+(w-dw)/2,y+(h-dh)/2,dw,dh)}
async function downloadCard(h){
  status('正在製作圖卡……');try{
    const {r,dual}=shared(),c=document.createElement('canvas');c.width=1080;c.height=h;let ctx=c.getContext('2d');ctx.imageSmoothingEnabled=false;
    const g=ctx.createLinearGradient(0,0,0,h);g.addColorStop(0,'#25162e');g.addColorStop(.50,'#60374e');g.addColorStop(1,'#1c1429');ctx.fillStyle=g;ctx.fillRect(0,0,1080,h);ctx.strokeStyle='#d5a18e';ctx.lineWidth=4;ctx.strokeRect(37,37,1006,h-74);
    ctx.fillStyle='#f6bf9b';ctx.textAlign='center';ctx.font='bold 64px Georgia, serif';ctx.fillText('Heartbeats',540,124);ctx.font='34px sans-serif';ctx.fillText('心動預言書',540,180);
    const profiles=dual?[[r.self,state.selfGender,'我的戀愛人格'],[r.ideal,state.gender,'我的心動對象']]:[[r.self,state.selfGender,'我的戀愛人格']];
    let y=h===1920?360:258;let ww=dual?435:680,hh=dual?580:(h===1920?940:675);let x=dual?85:200;
    for(const [p,sex,label] of profiles){
      const t=types.typeByCode[p.code], im=await img(portrait(p.code,sex)),an=await img(animal(p.code));ctx.fillStyle='#ffd7b2';ctx.font='28px sans-serif';ctx.fillText(label,x+ww/2,y-24);ctx.strokeStyle='#d6a28a';ctx.strokeRect(x,y,ww,hh);fit(ctx,im,x,y,ww,hh);fit(ctx,an,x+ww-145,y+hh-145,145,145);ctx.fillStyle='#f8d0ab';ctx.font='bold '+(dual?37:52)+'px sans-serif';wrapText(ctx,t.name,x+ww/2,y+hh+55,ww-8,43,2);ctx.fillStyle='#e8b3a7';ctx.font='30px Georgia';ctx.fillText(t.code,x+ww/2,y+hh+126);
      if(!dual){ctx.fillStyle='#ffdfc5';ctx.font='31px sans-serif';wrapText(ctx,'「'+t.quote+'」',540,y+hh+180,870,44,2)}else if(h===1920){ctx.fillStyle='#ffdfc5';ctx.font='27px sans-serif';wrapText(ctx,t.quote,x+ww/2,y+hh+200,ww-25,39,4);ctx.fillStyle='#d9b6c8';ctx.font='23px sans-serif';wrapText(ctx,t.description,x+ww/2,y+hh+385,ww-25,34,6)}
      x+=ww+40;
    }
    ctx.fillStyle='#edc7b1';ctx.font='25px sans-serif';ctx.fillText('你會是什麼樣的戀人？',540,h-91);ctx.font='18px sans-serif';ctx.fillText('Heartbeats  ·  原創情境探索',540,h-57);let blob=await new Promise(ok=>c.toBlob(ok,'image/png'));if(!blob)throw Error('canvas');let u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download='Heartbeats-'+r.self.code+(dual?'-'+r.ideal.code:'')+'-'+(h===1920?'story':'post')+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);status('已生成圖卡，下載後即可上傳 IG、Threads 或 LINE。');
  }catch(e){status('圖卡製作失敗，請確認本機圖片可以正常載入。');console.error(e)}
}
document.addEventListener('click',e=>{
  let b=e.target.closest('button[data-action]');if(!b||b.disabled)return;
  let action=b.dataset.action;
  switch(action){
    case 'start':start();break;
    case 'restart':openModal('<h2>重新開始？</h2><p>將清除這次故事與測驗結果，無法復原。</p><div class="close-row">'+btn('取消','close')+btn('重新開始','confirmRestart','primary')+'</div>');break;
    case 'confirmRestart':closeModal();start();break;
    case 'resume':screen='game';pending.clear();render();break;
    case 'home':save();screen='home';pending.clear();render();break;
    case 'settings':settingsDialog();break;
    case 'close':closeModal();break;
    case 'map':mapDialog();break;
    case 'place':document.querySelector('#map-location').textContent=story.locations[b.dataset.id]+(state.visited.includes(b.dataset.id)?' · 已經走訪':' · 尚未走訪');break;
    case 'choose':choose(b.dataset.id);break;
    case 'multi':if(pending.size)commit([...pending]);break;
    case 'next':next();break;
    case 'epilogue':state.phase='reveal';save();render();break;
    case 'results':state.phase='result';save();render();break;
    case 'selfMale':case 'selfFemale':state.selfGender=action==='selfMale'?'male':'female';save();renderResult();app.querySelector('[data-action="'+(action==='selfMale'?'selfFemale':'selfMale')+'"]').focus({preventScroll:true});break;
    case 'copy':copyLink();break;
    case 'share':nativeShare();break;
    case 'shareLine':shareDirect('line');break;
    case 'shareThreads':shareDirect('threads');break;
    case 'imageStory':downloadCard(1920);break;
    case 'imagePost':downloadCard(1350);break;
  }
});
init();

const {chromium}=require('playwright'), {spawn}=require('child_process'), assert=require('assert/strict'), fs=require('fs');
const server=spawn('python',['-m','http.server','8765','--bind','127.0.0.1'],{stdio:'ignore'});
const root='http://127.0.0.1:8765';
(async()=>{
let browser;try{
 await new Promise(r=>setTimeout(r,500));
 browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),headless:true,args:['--no-sandbox']});
 for(let route=0;route<3;route++){
  let ctx=await browser.newContext({viewport:route===2?{width:390,height:844}:{width:1280,height:800},acceptDownloads:true});let page=await ctx.newPage(), errors=[]; page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(r.status()>=400) errors.push(r.status()+' '+r.url())});
  await page.goto(root+'/quiz/');await page.locator('[data-action="start"]').waitFor();if(route===0) await page.screenshot({path:'/tmp/heart-home.png'});
  await page.locator('[data-action="start"]').click();
  let loops=0;
  while(loops++<180){
   if(await page.locator('[data-action="results"]').count()){await page.locator('[data-action="results"]').click();break;}
   if(await page.locator('[data-action="epilogue"]').count()){await page.locator('[data-action="epilogue"]').click();continue;}
   let s=await page.evaluate(()=>JSON.parse(localStorage.getItem('heartbeats.quiz.save.v2')));
   if(route===0&&s.index===2&&s.phase==='question')await page.screenshot({path:'/tmp/heart-game.png'});
   if(route===0&&s.index===2&&s.phase==='outcome'){await page.reload();await page.locator('[data-action="resume"]').click();assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('heartbeats.quiz.save.v2')).phase),'outcome');}
   if(await page.locator('[data-action="choose"]').count()){
    const choices=page.locator('[data-action="choose"]');
    if(await page.locator('[data-action="multi"]').count()){await choices.first().click();await choices.last().click();await page.locator('[data-action="multi"]').click();}
    else {let i=route===0?0:route===1?1:Math.min(2,(await choices.count())-1);await choices.nth(i).click();}
   } else if(await page.locator('[data-action="next"]').count())await page.locator('[data-action="next"]').click();
   else throw Error('dead end '+JSON.stringify(s));
  }
  assert(loops<180);
  await page.locator('#private-note').waitFor();
  let r=await page.evaluate(()=>JSON.parse(localStorage.getItem('heartbeats.result.v1')));
  assert.equal(r.ending,['together','reflect','self'][route]);assert.equal(r.self.code,route===0?'FTCR':'GIBP');assert.equal(r.ideal.code,route===0?'FTCR':'GIBP');
  if(route===0){await page.screenshot({path:'/tmp/heart-result.png',fullPage:true});await page.locator('[data-action="selfMale"]').click();let dl=page.waitForEvent('download');await page.locator('[data-action="imagePost"]').click();let file=await dl;assert(file.suggestedFilename().includes('FTCR'));await file.saveAs('/tmp/heart-share.png');await page.locator('#share-ideal').check();let dual=page.waitForEvent('download');await page.locator('[data-action="imageStory"]').click();await (await dual).saveAs('/tmp/heart-share-dual.png');}
  if(route===2){await page.screenshot({path:'/tmp/heart-mobile.png',fullPage:true});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));}
  assert.deepEqual(errors,[]);await ctx.close();console.log('PASS route '+r.ending+' '+r.self.code+' / '+r.ideal.code)
 }
 let page=await browser.newPage();await page.goto(root+'/result/FTCR/?ideal=GIBP');await page.locator('#ideal a').waitFor();assert((await page.locator('#ideal a').textContent()).includes('GIBP')); console.log('PASS public result page');
 }finally{await browser?.close();server.kill();}})().catch(e=>{console.error(e);process.exitCode=1});

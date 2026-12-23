const {execFileSync}=require('child_process'), fs=require('fs'), path=require('path');
const source=process.argv[2]||'../generated_images'; 
function file(id){return path.join(source,fs.readdirSync(source).find(f=>f.startsWith('exec-'+id)));}
function grid(id,cols,rows,names,folder,ext='png',pad=3){let src=file(id);let [w,h]=execFileSync('magick',[src,'-format','%w %h','info:'],{encoding:'utf8'}).trim().split(' ').map(Number);for(let i=0;i<names.length;i++){let c=i%cols,r=Math.floor(i/cols),x=Math.round(c*w/cols)+pad,y=Math.round(r*h/rows)+pad,ww=Math.round((c+1)*w/cols)-x-pad,hh=Math.round((r+1)*h/rows)-y-pad;execFileSync('magick',[src,'-crop',ww+'x'+hh+'+'+x+'+'+y,'+repage',...(ext==='webp'?['-quality','88']:[]),folder+'/'+names[i]+'.'+ext]);}}
let codes=Object.keys(require('../data/personality-types.json').typeByCode);
grid('4119dafa',4,4,codes,'assets/animals');
['7df9cc17','6953b467','08b6c956','06db67a1'].forEach((id,i)=>grid(id,4,2,['male','female'].flatMap(g=>codes.slice(i*4,i*4+4).map(c=>c+'-'+g)),'assets/portraits'));
grid('f6d3b184',4,2,['male','female'].flatMap(g=>[1,2,3,4].map(s=>g+'-'+s)),'assets/characters');
grid('7cbbbbd7',3,4,['male','female'].flatMap(g=>['neutral','happy','shy','confused','sad','comfort'].map(s=>g+'-'+s)),'assets/characters');
for(let [id,names] of [['db2c54bb',['library','classroom','canteen','dorm']],['850a5b64',['corridor','rain','path','track']],['7ab5b043',['cafe','cafe-night','market','photobooth']],['c199cf15',['restaurant','street','store','cinema']],['6bdf9284',['roof','gate','exhibition','club']]]) grid(id,2,2,names,'assets/backgrounds','webp',4);
execFileSync('magick',[file('45765839'),'-quality','88','assets/backgrounds/map.webp']);
// 匿名輪廓的嘴型變體，避免第二章提前顯露眼睛及服裝。
for(const g of ['male','female']){
  const src='assets/characters/'+g+'-2.png', dy=g==='female'?8:0;
  for(const em of ['happy','shy','confused','sad','comfort']){
    const target='assets/characters/'+g+'-2-'+em+'.png';
    if(em==='happy'||em==='comfort'){fs.copyFileSync(src,target);continue;}
    const points=em==='sad'?[[185,200],[192,195],[200,193],[207,194],[214,198]]:em==='confused'?[[187,198],[197,198],[205,198],[213,196]]:[[191,198],[198,200],[205,198]];
    const draw='polyline '+points.map(([x,y])=>x+','+(y+dy)).join(' ');
    execFileSync('magick',[src,'+antialias','-fill','#201029','-stroke','none','-draw','rectangle 176,'+(186+dy)+' 222,'+(205+dy),'-fill','none','-stroke','#75465e','-strokewidth','3','-draw',draw,target]);
  }
}

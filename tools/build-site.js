import {cp,rm,mkdir,writeFile} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
const build=spawnSync(process.execPath,['tools/build-result-pages.cjs'],{stdio:'inherit',env:{...process.env,PUBLIC_BASE_URL:process.env.PUBLIC_BASE_URL||'https://heartbeats-cuv.pages.dev'}});
if(build.status!==0)process.exit(1);
await rm('dist',{recursive:true,force:true});await mkdir('dist',{recursive:true});
for(const item of ['assets','data','quiz','result','matching','companion','shared','src/memberB','index.html'])await cp(item,'dist/'+item,{recursive:true});
await writeFile('dist/_routes.json',JSON.stringify({version:1,include:['/api/*'],exclude:[]}));
console.log('Static site built at dist/; source, secrets and SQL excluded.');

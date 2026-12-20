import {mkdirSync,copyFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
execFileSync(process.execPath,['--test','test.mjs'],{stdio:'inherit'});
mkdirSync('public',{recursive:true});
for(const file of ['index.html','404.html','home.css','base.css','cards.css','cards.js','mark.svg','robots.txt']) copyFileSync('site/'+file,'public/'+file);
for(const route of ['gifts','print']) {
  mkdirSync('public/'+route,{recursive:true});
  copyFileSync('site/cards.html','public/'+route+'/index.html');
}
copyFileSync('worker.mjs','public/_worker.js');
writeFileSync('public/_routes.json',JSON.stringify({version:1,include:['/*'],exclude:[]}));

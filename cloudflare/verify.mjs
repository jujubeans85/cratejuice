// Run on the address assigned by the Pages deployment. No cookies or mutations.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const base=new URL(process.argv[2]||'https://cratejuice.pages.dev/');
async function load(path,status=200,headers={}){
  const response=await fetch(new URL(path,base),{redirect:'manual',headers,signal:AbortSignal.timeout(30000)});
  assert.equal(response.status,status,path+' returned '+response.status);
  return response;
}
for (const [key,marker] of Object.entries({'':'Crate Juice',os:'JUICE OS',watch:'Little Buddy',listen:'Juice Radio',print:'Card Press',gifts:'Card Press',chloe:'Clobo',mimi:'MIMI 21',jimbo:'redirect'})){
 if(key){
  const sub=await load('/'+key+'?src=check',308);
  assert.equal(new URL(sub.headers.get('Location'),base).href,new URL('/'+key+'/?src=check',base).href);
 }
 const res=await load(key?'/'+key+'/':'/',key==='jimbo'?302:200);
 if(key==='jimbo')assert.equal(res.headers.get('Location'),'https://jimbo-film-drop.xntfsstt5z.chatgpt.site/');
 else assert.ok((await res.text()).includes(marker),'Unexpected page at '+key);
 if(['chloe','mimi','jimbo'].includes(key))assert.match(res.headers.get('X-Robots-Tag'),/noindex/);
 console.log('PASS',key||'home');
}
for(const item of ['/watch/Little-Buddy-V10.mp4','/audio/jetty.mp3','/audio/spool.mp3','/audio/gravels.mp3','/audio/servo.mp3']){
 const r=await load(item,206,{Range:'bytes=0-255'});
 assert.equal((await r.arrayBuffer()).byteLength,256);
}
console.log('PASS five range reads');
const sw=await (await load('/os/sw.js')).text();
const files=Object.entries(JSON.parse(sw.split('const assets = ')[1].split(';')[0]));
assert.ok(files.length>0);
const original=files.length;
await Promise.all(Array.from({length:4},async()=>{
  while(files.length){
    const [file,hash]=files.pop();
    const bytes=await (await load('/os/'+file)).arrayBuffer();
    assert.equal(createHash('sha256').update(new Uint8Array(bytes)).digest('hex'),hash,file);
  }
}));
console.log('PASS',original,'offline assets');

import test from 'node:test';
import assert from 'node:assert/strict';
import {handle,source} from './worker.mjs';
import {readFileSync} from 'node:fs';
const host='https://example.pages.dev';
const req=(path,init)=>new Request(host+path,init);
const pages='https://jujubeans85.github.io';
const paths=['os','watch','listen','gifts','print','jimbo','chloe','mimi'];
test('all eight paths preserve the query on slash normalisation',async()=>{
 for(const key of paths){
   const r=await handle(req('/'+key+'?slot=12&set=21_v2'));
   assert.equal(r.status,308);
   assert.equal(r.headers.get('location'),host+'/'+key+'/?slot=12&set=21_v2');
 }
});
test('known published sources and shared audio dependencies',()=>{
 for (const [path,expected] of Object.entries({
  '/os/':'/juice-os/', '/os/apps/extract/index.html':'/juice-os/apps/extract/index.html',
  '/listen/':'/ios/juice-j-fm/listen/','/tunnel.jpg':'/ios/juice-j-fm/tunnel.jpg',
  '/audio/servo.mp3':'/ios/juice-j-fm/audio/servo.mp3','/watch/':'/little-buddy-v10/',
  '/chloe/':'/clobo/', '/mimi/':'/FONT_JUICE/mimi21/', '/mimi/countdown/':'/FONT_JUICE/birthday-countdown/',
  '/jimbo/':'/ios/jimbo-drop/'}))assert.equal(source(path),expected);
});
test('only the five studio links appear on the public home',()=>{
 const text=readFileSync(new URL('site/index.html',import.meta.url),'utf8');
 const links=Array.from(text.matchAll(/<a [^>]*href="([^"]+)"/g),m=>m[1]);
 assert.deepEqual(links.sort(),['/gifts/','/listen/','/os/','/print/','/watch/']);
});
test('static routes delivered by Pages',async()=>{
 for(const p of ['/','/print/','/gifts/']){
  const r=await handle(req(p),{ASSETS:{fetch:r=>new Response(r.url)}});
  assert.equal(await r.text(),host+p);
  if(p!=='/')assert.match(r.headers.get('X-Robots-Tag'),/noindex/);
 }
});
test('preserves media byte ranges without forwarding identity or search data',async()=>{
 const r=await handle(req('/watch/Little-Buddy-V10.mp4?q=one',{headers:{Cookie:'not-forwarded',Authorization:'not-forwarded',Range:'bytes=4-7'}}),{},async(u,opts)=>{
  assert.equal(u,pages+'/little-buddy-v10/Little-Buddy-V10.mp4');
  assert.deepEqual([...opts.headers],[['range','bytes=4-7']]);
  return new Response('four',{status:206,headers:{'Content-Range':'bytes 4-7/8','Set-Cookie':'not-forwarded','Content-Type':'video/mp4'}});
 });
 assert.equal(r.status,206);assert.equal(r.headers.get('Content-Range'),'bytes 4-7/8');assert(!r.headers.has('Set-Cookie'));assert.equal(await r.text(),'four');
});
test('restricts sources, methods, redirects and file types',async()=>{
 for (const p of ['/other','/os/test%2fthing','/mimi/PUBLISH_NOTE.txt','/chloe/daily.json','/clobo/','/ios/','/watch/other.mp4','/os/.git/config','/os//offsite.example/index.html']){
  assert.equal((await handle(req(p),{},()=>{throw Error('unexpected upstream')})).status,404);
 }
 assert.equal((await handle(req('/os/',{method:'POST'}),{})).status,405);
 assert.equal((await handle(req('/os/'),{},()=>Response.redirect('https://example.org/'))).status,502);
});
test('personal routes and publication boundaries',async()=>{
 const j=await handle(req('/jimbo/'),{},()=>new Response('<a href="https://jimbo-film-drop.xntfsstt5z.chatgpt.site/">'));
 assert.equal(j.status,302);assert.equal(j.headers.get('location'),'https://jimbo-film-drop.xntfsstt5z.chatgpt.site/');
 for(const p of ['/mimi/','/chloe/','/mimi/countdown/']){
   const res=await handle(req(p),{},()=>new Response('test'));
   assert.match(res.headers.get('Cache-Control'),/no-store/);assert.match(res.headers.get('X-Robots-Tag'),/noindex/);
 }
});

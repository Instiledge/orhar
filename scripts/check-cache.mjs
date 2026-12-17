import assert from 'node:assert/strict';
import {readFileSync, statSync, mkdtempSync, mkdirSync, writeFileSync, cpSync, rmSync} from 'node:fs';
import {resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {spawnSync} from 'node:child_process';
import vm from 'node:vm';

const root=resolve(import.meta.dirname,'..');
const origin='https://orhar.test';
const {release}=JSON.parse(readFileSync(resolve(root,'asset-release.json'),'utf8'));
const listeners={}, stores=new Map(), fetched=[];
let offline=false;
const key=value=>new URL(typeof value==='string'?value:value.url,origin).href;
const caches={
  async open(name){
    if(!stores.has(name))stores.set(name,new Map());
    const data=stores.get(name);
    return {put:async(k,v)=>data.set(key(k),v),match:async k=>data.get(key(k))?.clone(),keys:async()=>[...data.keys()].map(url=>new Request(url)),delete:async k=>data.delete(key(k))};
  },
  keys:async()=>[...stores.keys()],delete:async name=>stores.delete(name)
};
const context={URL,Response,Object,Request:class extends Request{constructor(url,options){super(key(url),options);}},caches,
  fetch:async request=>{fetched.push(key(request));if(offline)throw Error('offline');const response=new Response('OK');Object.defineProperty(response,'type',{value:'basic'});return response;},
  self:{location:{origin},addEventListener:(name,handler)=>listeners[name]=handler,skipWaiting:async()=>{},clients:{claim:async()=>{}}}
};
vm.runInNewContext(readFileSync(resolve(root,'service-worker.js'),'utf8'),context);
await caches.open('another-app-cache');await caches.open('orhar-cache-v58');
async function lifecycle(name){const pending=[];listeners[name]({waitUntil:p=>pending.push(p)});await Promise.all(pending);}
await lifecycle('install');await lifecycle('activate');
const streamed=new Response('consumed immediately');
Object.defineProperty(streamed,'type',{value:'basic'});
await Promise.all([context.save(new Request(origin+'/fr/streamed'),streamed),streamed.text()]);
assert.equal(await (await (await caches.open(`orhar-cache-${release}`)).match('/fr/streamed')).text(),'consumed immediately','Cache must clone before the browser consumes the response');
assert(stores.has('another-app-cache'),'Unrelated caches must survive activation');
assert(!stores.has('orhar-cache-v58'),'Obsolete ORHAR caches must be removed');
assert.equal(fetched.length,5,'Install must fetch only the five shell resources');
let shellBytes=0;
for(const url of fetched){const path=new URL(url).pathname;assert(!/screenshots|\/(fr|en|de|es|it|pt|pl)\//.test(path));shellBytes+=statSync(resolve(root,'.'+path)).size;assert.equal(new URL(url).searchParams.get('v'),release);}
assert(shellBytes<500_000,'Offline shell must stay below 500 KB');
async function dispatch(path,{navigate=false,method='GET',range=false}={}){
  const request=new Request(origin+path,{method,headers:range?{range:'bytes=0-10'}:{}});
  if(navigate)Object.defineProperty(request,'mode',{value:'navigate'});
  const pending=[];let response;
  listeners.fetch({request,waitUntil:p=>pending.push(p),respondWith:p=>response=Promise.resolve(p)});
  const result=await response;await Promise.all(pending);return result;
}
await dispatch('/fr/quest',{navigate:true});
offline=true;
assert.equal(await (await dispatch('/fr/quest',{navigate:true})).text(),'OK','Visited page must work offline');
for(const code of ['en','fr','es','de','it','pt','pl']){
  const result=await dispatch(`/${code}/not-visited`,{navigate:true});
  assert.equal(result.status,503);assert((await result.text()).includes(`lang="${code}"`));
}
offline=false;
await dispatch('/action?oobCode=private',{navigate:true});
const cache=await caches.open(`orhar-cache-${release}`);
assert.equal(await cache.match('/action?oobCode=private'),undefined,'Account action tokens must never be saved');
assert.equal(await dispatch('/api/profile',{method:'POST'}),undefined);
assert.equal(await dispatch('/assets/videos/fr/teaser.mp4'),undefined);
assert.equal(await dispatch('/site.css',{range:true}),undefined);
assert.equal(await dispatch('/assets/private.json?v='+release),undefined);
await dispatch('/data/site-chrome.json?v='+release);
offline=true;
assert.equal(await (await dispatch('/data/site-chrome.json?v='+release)).text(),'OK','Shared utility navigation must survive offline');
offline=false;
for(let i=0;i<70;i++)await dispatch('/en/page-'+i,{navigate:true});
assert((await cache.keys()).length<=65,'Runtime cache must remain bounded');
for(const url of fetched.slice(0,5))assert(await cache.match(url),'Core shell must survive eviction');

// Test the versioning build independently, without changing the working tree.
const fixture=mkdtempSync(resolve(tmpdir(),'orhar-assets-'));
try{
  mkdirSync(resolve(fixture,'scripts'));mkdirSync(resolve(fixture,'assets'));
  cpSync(resolve(root,'scripts/build-assets.mjs'),resolve(fixture,'scripts/build-assets.mjs'));
  writeFileSync(resolve(fixture,'site.css'),'body{background:url("/assets/art.webp")}');
  writeFileSync(resolve(fixture,'site.js'),"fetch('/data.json');");
  writeFileSync(resolve(fixture,'data.json'),'{}');
  writeFileSync(resolve(fixture,'assets/art.webp'),'original-art');
  writeFileSync(resolve(fixture,'index.html'),'<link href="/site.css?v=old"><script src="/site.js?v=old"></script><a href="/fr/">FR</a>');
  const build=()=>{const result=spawnSync(process.execPath,[resolve(fixture,'scripts/build-assets.mjs')],{encoding:'utf8'});assert.equal(result.status,0,result.stderr);return JSON.parse(readFileSync(resolve(fixture,'asset-release.json'),'utf8')).release;};
  const first=build();assert.equal(build(),first,'An unchanged build must preserve its release');
  assert(readFileSync(resolve(fixture,'index.html'),'utf8').includes(`site.css?v=${first}`));
  assert(readFileSync(resolve(fixture,'site.js'),'utf8').includes(`/data.json?v=${first}`),'JSON resource URLs must be versioned too');
  writeFileSync(resolve(fixture,'assets/art.webp'),'updated-art');
  const second=build();assert.notEqual(first,second,'Changing art must invalidate its URL and dependencies');
  assert(readFileSync(resolve(fixture,'site.css'),'utf8').includes(`art.webp?v=${second}`));
  assert(readFileSync(resolve(fixture,'index.html'),'utf8').includes('href="/fr/"'),'Navigation routes must remain clean');
}finally{rmSync(fixture,{recursive:true,force:true});}
console.log(`Cache checks passed: offline in 7 languages, no token/media/API caching, bounded storage, stable release URLs; shell ${shellBytes} bytes.`);

import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
const root=resolve(import.meta.dirname,'..');
const {release}=JSON.parse(readFileSync(resolve(root,'asset-release.json'),'utf8'));
const origin=process.env.ORHAR_PUBLIC_URL || 'https://orhar.com';
const checks=[];
for(const language of ['en','fr','es','de','it','pt','pl'])for(const page of ['','bible','quest','tts','app','videos','preview','appdemo','actuality']){
  const url=`${origin}/${language}/${page}`;
  try{
    const response=await fetch(url,{signal:AbortSignal.timeout(20000)}),body=await response.text();
    const cacheControl=response.headers.get('cache-control')||'';
    const maxAge=Number(/(?:^|[, ])max-age=(\d+)/i.exec(cacheControl)?.[1]||0);
    checks.push({url,status:response.status,cacheControl,ok:maxAge<=600&&response.ok&&body.includes(`/site.js?v=${release}`)&&body.includes(`/site.css?v=${release}`),cache:response.headers.get('cf-cache-status'),age:response.headers.get('age')});
  }catch(error){checks.push({url,ok:false,error:String(error)});}
}
for(const asset of [`/service-worker.js?v=${release}`,`/site.css?v=${release}`,`/site.js?v=${release}`,...Object.values(JSON.parse(readFileSync(resolve(root,'media-variants.json'),'utf8'))).filter(item=>item.background).flatMap(item=>item.variants.map(v=>`${v.path}?v=${release}`))]){
  const url=origin+asset;
  try{
    const response=await fetch(url,{signal:AbortSignal.timeout(20000)});
    let ok=response.ok;
    if(asset.startsWith('/service-worker.js'))ok=ok&&/(?:no-store|no-cache|max-age=0(?:\D|$))/.test(response.headers.get('cache-control')||'')&&(await response.text()).includes(`const RELEASE = '${release}'`);
    else await response.arrayBuffer();
    checks.push({url,status:response.status,ok,cache:response.headers.get('cf-cache-status'),cacheControl:response.headers.get('cache-control')});
  }catch(error){checks.push({url,ok:false,error:String(error)});}
}
mkdirSync(resolve(root,'test-results'),{recursive:true});
writeFileSync(resolve(root,'test-results/public-report.json'),JSON.stringify({release,checks},null,2)+'\n');
const failures=checks.filter(check=>!check.ok);
console.log(`Public release ${release}: ${checks.length-failures.length}/${checks.length} checks passed.`);
if(failures.length){console.error(JSON.stringify(failures,null,2));process.exitCode=1;}

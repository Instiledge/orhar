import { readFileSync, existsSync } from 'node:fs';
import { resolve, extname } from 'node:path';
import { languages, registry } from './site-shell.mjs';
const root=resolve(import.meta.dirname,'..');
const pages=['index','bible','quest','tts','app','videos','preview','appdemo','actuality'];
let checks=0;
const assert=(condition,message)=>{if(!condition)throw new Error(message);checks++;};
const htmlFile=pathname=>{
  let file=resolve(root,'.'+pathname);
  if(pathname.endsWith('/'))return resolve(file,'index.html');
  if(!extname(file))file+='.html';
  return file;
};
for(const code of languages)for(const page of pages){
  const file=resolve(root,code,`${page}.html`),html=readFileSync(file,'utf8');
  const expected=`https://orhar.com/${code}/${page==='index'?'':page}`;
  const footer=html.match(/<footer[^>]*>([\s\S]*?)<\/footer>/)?.[1]||'';
  assert(footer.includes('class="footer-verse"') && footer.includes('119'),`${code}/${page}: footer verse lost`);
  assert(footer.includes('The Mountain of Light') && footer.includes('אוֹר הַר'),`${code}/${page}: footer signature lost`);
  assert((footer.match(/<svg\b/g)||[]).length>=10,`${code}/${page}: footer navigation icons missing`);
  assert(html.includes(`<link rel="canonical" href="${expected}">`),`${code}/${page}: canonical mismatch`);
  for(const lang of [...languages,'x-default'])assert(html.includes(`hreflang="${lang}"`),`${code}/${page}: missing alternate ${lang}`);
  for(const match of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)){
    const schema=JSON.parse(match[1]);assert(schema['@context']==='https://schema.org',`${code}/${page}: invalid schema`);
  }
  const primary=html.match(/<nav class="nav"[^>]*>([\s\S]*?)<\/nav>/)?.[1]||'';
  const top=primary.replace(/<details[\s\S]*?<\/details>/g,'');
  assert(!top.includes('/quest'),`${code}/${page}: Quest is isolated in the primary navigation`);
  for(const app of registry.apps)assert(primary.includes(app.name),`${code}/${page}: application absent from dropdown`);
  for(const match of html.matchAll(/(?:href|src)="(\/(?!\/)[^"]+)"/g)){
    const url=new URL(match[1].replaceAll('&amp;','&'),'https://orhar.com');
    const target=htmlFile(url.pathname);
    assert(existsSync(target),`${code}/${page}: missing local resource ${url.pathname}`);
    if(url.hash&&target.endsWith('.html')){
      const targetHtml=readFileSync(target,'utf8'),id=decodeURIComponent(url.hash.slice(1));
      assert(targetHtml.includes(`id="${id}"`)||targetHtml.includes(`id='${id}'`),`${code}/${page}: missing anchor ${url.pathname}${url.hash}`);
    }
  }
  for(const match of html.matchAll(/href="(#[^"]+)"/g)){
    const id=match[1].slice(1);assert(html.includes(`id="${id}"`),`${code}/${page}: missing local anchor ${match[1]}`);
  }
}
console.log(`ORHAR navigation/SEO checks passed: ${checks} assertions across ${pages.length*languages.length} pages.`);

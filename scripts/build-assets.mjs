import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve, relative, extname } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const variantsPath = resolve(root,'media-variants.json');
const variants = existsSync(variantsPath) ? JSON.parse(readFileSync(variantsPath,'utf8')) : {};
for(const [source,info] of Object.entries(variants)) {
  if(info.sourceHash && createHash('sha256').update(readFileSync(resolve(root,'.'+source))).digest('hex')!==info.sourceHash) throw new Error(`Image changed: ${source}. Run npm run optimize:media first.`);
}
// Add responsive sources before calculating the release so rerunning is stable.
function enhance(directory) {
  for (const entry of readdirSync(directory,{withFileTypes:true})) {
    if (entry.name.startsWith('.') || ['node_modules','scripts','docs','tests','assets','test-results'].includes(entry.name)) continue;
    const path=resolve(directory,entry.name);
    if(entry.isDirectory()) { enhance(path); continue; }
    if(!path.endsWith('.html')) continue;
    const original=readFileSync(path,'utf8');
    const html=original.replace(/<img\b[^>]*>/g,tag=>{
      const source=tag.match(/\bsrc="([^"?]+)(?:\?[^"]*)?"/)?.[1], info=variants[source];
      if(!info || info.background || tag.includes('srcset='))return tag;
      const sources=[...info.variants,{path:source,width:info.sourceWidth}];
      const unique=[...new Map(sources.map(item=>[item.width,item])).values()];
      return tag.replace(/>$/,` srcset="${unique.map(item=>`${item.path} ${item.width}w`).join(', ')}" sizes="(max-width: 580px) 90vw, (max-width: 900px) 45vw, 360px" decoding="async">`);
    });
    if(html!==original)writeFileSync(path,html);
  }
}
enhance(root);
for(const name of ['site.css','legacy-layout.css']) {
  const path=resolve(root,name);if(!existsSync(path))continue;
  let css=readFileSync(path,'utf8').replace(/\n\/\* Responsive backgrounds \*\/[\s\S]*?\/\* End responsive backgrounds \*\//g,'');
  for(const [source,info] of Object.entries(variants).filter(([,info])=>info.background)) {
    css=css.replaceAll(source+'?',info.variants.at(-1).path+'?').replaceAll(source+'"',info.variants.at(-1).path+'"').replaceAll(source+"'",info.variants.at(-1).path+"'");
  }
  const selectors={'/assets/background_light.webp':':root, .bible-page','/assets/background_dark.webp':'html[data-theme="dark"], html[data-theme="dark"] .bible-page','/assets/quest/galilee-light.webp':'.quest-page','/assets/quest/galilee-dark.webp':'html[data-theme="dark"] .quest-page','/assets/tts/orhar-tts-web-light.webp':'.tts-page','/assets/tts/orhar-tts-web-dark.webp':'html[data-theme="dark"] .tts-page','/assets/brand/orhar-bandeau-light.webp':'.brand-home','/assets/brand/orhar-bandeau-dark.webp':'html[data-theme="dark"] .brand-home'};
  const mobile=Object.entries(variants).filter(([source,info])=>info.background&&selectors[source]).map(([source,info])=>`${selectors[source]} { --orhar-bg-art: url('${info.variants[0].path}'); }`).join('\n');
  if(mobile)css+=`\n/* Responsive backgrounds */\n@media (max-width: 768px) {\n${mobile}\n}\n/* End responsive backgrounds */`;
  writeFileSync(path,css);
}
const files = [];
function walk(directory) {
  for (const entry of readdirSync(directory, {withFileTypes:true})) {
    if (entry.name.startsWith('.') || ['node_modules','scripts','docs','tests','test-results'].includes(entry.name)) continue;
    const path = resolve(directory, entry.name);
    if (entry.isDirectory()) walk(path);
    else if (/\.(html|css|js|json|webp|png|jpe?g|svg|ico)$/.test(path) && entry.name !== 'asset-release.json') files.push(path);
  }
}
walk(root);
const textFile = path => /\.(html|css|js|json)$/.test(path);
const normalize = text => text.replace(/\?v=[\w-]+/g, '').replace(/const RELEASE = '[^']+';/, "const RELEASE = '__RELEASE__';");
const hash = createHash('sha256');
for (const path of files.sort()) {
  hash.update(relative(root,path));
  hash.update(textFile(path) ? normalize(readFileSync(path,'utf8')) : readFileSync(path));
}
const release = hash.digest('hex').slice(0,16);
// Match only files that exist on this origin. Routes, external URLs, API calls,
// fragments and functional query parameters are left untouched.
const asset = /\/[\w./%-]+\.(?:css|json|js|webp|png|jpe?g|svg|ico)(?![\w])(?:\?v=[\w-]+)?/g;
for (const path of files.filter(textFile)) {
  if (path === variantsPath) continue;
  const original = readFileSync(path,'utf8');
  let text = original.replace(asset, match => {
    const pathname = match.split('?')[0];
    return existsSync(resolve(root, '.'+pathname)) ? `${pathname}?v=${release}` : match;
  });
  if (path === resolve(root,'service-worker.js')) text = text.replace(/const RELEASE = '[^']+';/, `const RELEASE = '${release}';`);
  if (text !== original) writeFileSync(path,text);
}
writeFileSync(resolve(root,'asset-release.json'), JSON.stringify({release},null,2)+'\n');
console.log(`Versioned local resources: ${release}`);

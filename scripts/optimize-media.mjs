import sharp from 'sharp';
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync,mkdirSync,statSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
const root=resolve(import.meta.dirname,'..');
const backgrounds=['assets/background_light.webp','assets/background_dark.webp',...['light','dark'].flatMap(mode=>[`assets/brand/orhar-bandeau-${mode}.webp`,`assets/quest/galilee-${mode}.webp`,`assets/tts/orhar-tts-web-${mode}.webp`])];
const cards=['quest-seasons','quest-chapters'].flatMap(name=>JSON.parse(readFileSync(resolve(root,`data/${name}.json`),'utf8')).map(item=>item.image.split('?')[0].slice(1)));
const manifest={};let originalBytes=0, variantBytes=0;
for(const source of [...new Set([...backgrounds,...cards])]){
  const file=resolve(root,source), metadata=await sharp(file).metadata();
  const background=backgrounds.includes(source);
  const widths=background?[Math.min(768,metadata.width),Math.min(1440,metadata.width)]:[Math.min(360,metadata.width),Math.min(720,metadata.width)];
  const variants=[];
  for(const width of [...new Set(widths)]){
    const path='/assets/responsive/'+source.slice('assets/'.length).replace(/\.webp$/,`-${width}.webp`);
    const target=resolve(root,'.'+path);mkdirSync(dirname(target),{recursive:true});
    await sharp(file).resize({width,withoutEnlargement:true}).webp({quality:82,effort:6}).toFile(target);
    variants.push({path,width});
  }
  manifest['/'+source]={sourceHash:createHash('sha256').update(readFileSync(file)).digest('hex'),sourceWidth:metadata.width,background,variants};
  originalBytes+=statSync(file).size;variantBytes+=statSync(resolve(root,'.'+variants[0].path)).size;
}
writeFileSync(resolve(root,'media-variants.json'),JSON.stringify(manifest,null,2)+'\n');
console.log(`Prepared ${Object.keys(manifest).length} responsive images; smallest variants ${variantBytes} bytes vs ${originalBytes} original bytes. Originals preserved.`);

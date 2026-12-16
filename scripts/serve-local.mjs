import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const port = Number(process.env.ORHAR_PREVIEW_PORT || 8098);
const mime = { '.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.xml':'application/xml; charset=utf-8','.txt':'text/plain; charset=utf-8','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.ico':'image/x-icon','.mp4':'video/mp4','.webm':'video/webm','.m4a':'audio/mp4','.mp3':'audio/mpeg','.woff2':'font/woff2' };
createServer(async (req,res) => {
  try {
    if (!['GET','HEAD'].includes(req.method)) { res.writeHead(405);res.end();return; }
    const url = new URL(req.url,'http://127.0.0.1');
    let path = resolve(root, '.' + decodeURIComponent(url.pathname));
    if (!path.startsWith(root.endsWith(sep) ? root : root+sep) && path !== resolve(root)) throw new Error('Invalid path');
    let info;
    try { info = await stat(path); } catch { path += '.html';info = await stat(path); }
    if (info.isDirectory()) { path = resolve(path,'index.html');info = await stat(path); }
    const headers = { 'Content-Type':mime[extname(path)] || 'application/octet-stream','Cache-Control':'no-store','Accept-Ranges':'bytes' };
    const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || '');
    let start=0,end=info.size-1,status=200;
    if (range) {
      start=Number(range[1]);end=range[2] ? Math.min(Number(range[2]),end) : end;status=206;
      if (start>end) {res.writeHead(416,{'Content-Range':`bytes */${info.size}`});res.end();return;}
      headers['Content-Range']=`bytes ${start}-${end}/${info.size}`;
    }
    headers['Content-Length']=end-start+1;
    res.writeHead(status,headers);
    if(req.method==='HEAD') res.end(); else createReadStream(path,{start,end}).pipe(res);
  } catch {
    // Like GitHub Pages: unknown paths get 404.html (also hosts the /family/invite/<token> landing).
    const page = resolve(root, '404.html');
    res.writeHead(404,{'Content-Type':'text/html; charset=utf-8'});
    createReadStream(page).on('error',()=>res.end('Not found')).pipe(res);
  }
}).listen(port,'127.0.0.1',()=>console.log(`ORHAR local preview: http://127.0.0.1:${port}/fr/`));

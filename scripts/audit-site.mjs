// Audit helper: broken internal links/assets, SEO basics, accessibility basics, page weight.
// Usage: node scripts/audit-site.mjs [--verbose]
import { readFileSync, existsSync, statSync, readdirSync } from 'node:fs';
import { resolve, join } from 'node:path';

const root = resolve(new URL('..', import.meta.url).pathname);
const verbose = process.argv.includes('--verbose');
const skipDirs = new Set(['node_modules', '.git', 'assets', 'screenshots', 'backups', 'licenses-text', 'voice-licenses']);
const htmlFiles = [];
(function walk(d) { for (const e of readdirSync(d, { withFileTypes: true })) { if (e.isDirectory()) { if (!skipDirs.has(e.name) && !e.name.startsWith('.')) walk(join(d, e.name)); } else if (e.name.endsWith('.html')) htmlFiles.push(join(d, e.name)); } })(root);

const exists = path => {
  const p = decodeURIComponent(path.split('#')[0].split('?')[0]);
  if (!p || p === '/') return true;
  const f = resolve(root, '.' + p);
  return existsSync(f) && statSync(f).isFile() || existsSync(f + '.html') || (existsSync(f) && existsSync(join(f, 'index.html')));
};
const issues = { link: [], asset: [], seo: [], a11y: [], weight: [] };
const titles = new Map();
for (const file of htmlFiles) {
  const rel = file.slice(root.length + 1);
  const html = readFileSync(file, 'utf8');
  const clean = html.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<style[\s\S]*?<\/style>/gi, '');
  for (const m of clean.matchAll(/\b(?:href|src)="(\/[^"#?][^"]*|\/(?=[#?"]))"/g)) {
    const url = m[1];
    if (url.startsWith('//')) continue;
    if (!exists(url)) (/\.(png|jpe?g|webp|svg|css|js|json|m4a|mp3|mp4|woff2?|ico|txt)(\?|$)/i.test(url) ? issues.asset : issues.link).push(`${rel} -> ${url}`);
  }
  const size = Buffer.byteLength(html);
  if (size > 400000) issues.weight.push(`${rel}: ${(size / 1024).toFixed(0)} KB of HTML`);
  if (rel.includes('/') && /^(en|fr|es|de|it|pt|pl)\//.test(rel)) {
    const lang = rel.slice(0, 2);
    if (!new RegExp(`<html[^>]*lang="${lang}"`).test(html)) issues.seo.push(`${rel}: <html lang> is not ${lang}`);
    if (!/<title>[^<]{5,}/.test(html)) issues.seo.push(`${rel}: missing/short <title>`);
    if (!/<meta name="description" content="[^"]{40,}/.test(html)) issues.seo.push(`${rel}: missing/short meta description`);
    if (!/<link rel="canonical" href="https:\/\/orhar\.com\//.test(html)) issues.seo.push(`${rel}: missing canonical`);
    const hl = [...html.matchAll(/<link rel="alternate" hreflang="/g)].length;
    if (hl < 7) issues.seo.push(`${rel}: only ${hl} hreflang links`);
    if (!/property="og:image"/.test(html)) issues.seo.push(`${rel}: missing og:image`);
    const h1 = [...clean.matchAll(/<h1[\s>]/g)].length;
    if (h1 !== 1) issues.seo.push(`${rel}: ${h1} <h1>`);
    const t = (html.match(/<title>([^<]*)/) || [])[1];
    if (t) { const k = `${lang}|${t}`; titles.set(k, [...(titles.get(k) || []), rel]); }
  }
  for (const m of clean.matchAll(/<img\b[^>]*>/g)) {
    if (!/\balt=/.test(m[0])) issues.a11y.push(`${rel}: <img> without alt: ${m[0].slice(0, 80)}`);
    if (!/\b(width|height)=/.test(m[0]) && !/class="[^"]*(logo|brand|icon)/.test(m[0])) { /* layout shift hint, informational only */ }
  }
  for (const m of clean.matchAll(/<a\b[^>]*target="_blank"[^>]*>/g)) if (!/rel="[^"]*noopener/.test(m[0])) issues.a11y.push(`${rel}: target=_blank without noopener`);
  for (const m of clean.matchAll(/<button\b[^>]*>\s*<\/button>/g)) if (!/aria-label/.test(m[0])) issues.a11y.push(`${rel}: empty <button> without aria-label`);
}
for (const [k, v] of titles) if (v.length > 1) issues.seo.push(`duplicate title in ${k.split('|')[0]}: "${k.split('|')[1].slice(0, 60)}" -> ${v.join(', ')}`);
let total = 0;
for (const [k, v] of Object.entries(issues)) { total += v.length; console.log(`${k.toUpperCase()}: ${v.length}`); if (verbose || v.length <= 8) v.slice(0, 400).forEach(x => console.log('   -', x)); }
console.log(`\n${htmlFiles.length} HTML files audited, ${total} findings.`);

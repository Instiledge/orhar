// Audit helper: finds visible text that is identical across languages (likely untranslated / hard-coded).
// Usage: node scripts/audit-i18n.mjs [--min=12] [--verbose]
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(new URL('..', import.meta.url).pathname);
const langs = ['en', 'fr', 'es', 'de', 'it', 'pt', 'pl'];
const min = Number((process.argv.find(a => a.startsWith('--min=')) || '--min=12').split('=')[1]);
const verbose = process.argv.includes('--verbose');

const decode = s => s.replace(/&amp;/g, '&').replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&rarr;|&#8594;/g, '→');
function texts(html) {
  const out = new Set();
  const body = html.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<!--[\s\S]*?-->/g, ' ');
  for (const m of body.matchAll(/>([^<>]+)</g)) { const t = decode(m[1]).replace(/\s+/g, ' ').trim(); if (t) out.add(t); }
  for (const m of body.matchAll(/\b(?:alt|title|aria-label|placeholder|content)="([^"]+)"/g)) { const t = decode(m[1]).replace(/\s+/g, ' ').trim(); if (t && !/^(https?:|\/|#|width=|[\d.,;\s-]+$)/.test(t)) out.add(t); }
  return out;
}
// Words that are legitimately identical in every language.
const allow = /^(Garden of God|Dietrich Bonhoeffer|ORHAR|Orhar (Bible|Quest|TTS)|Android|iOS|Google Play|YouTube|Meditbrary|ParoBible|SianAQuiz|Masterpieces|Piper|Qwen|Firebase|RevenueCat)\b/i;

const pages = readdirSync(resolve(root, 'en')).filter(f => f.endsWith('.html'));
let total = 0;
for (const page of pages) {
  const en = texts(readFileSync(resolve(root, 'en', page), 'utf8'));
  for (const lang of langs.slice(1)) {
    const p = resolve(root, lang, page);
    if (!existsSync(p)) { console.log(`MISSING ${lang}/${page}`); total++; continue; }
    const other = texts(readFileSync(p, 'utf8'));
    const same = [...other].filter(t => en.has(t) && t.length >= min && /[a-zà-ÿ]{3,}\s+[a-zà-ÿ]{2,}/i.test(t) && !allow.test(t));
    if (same.length) { total += same.length; console.log(`${lang}/${page}: ${same.length} identical to EN`); if (verbose) same.slice(0, 30).forEach(t => console.log('   -', t.slice(0, 110))); }
  }
}
console.log(total ? `\n${total} suspicious strings (review; some are legitimate brand/technical terms)` : 'No identical-to-English strings found.');

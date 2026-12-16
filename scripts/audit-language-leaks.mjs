// Audit helper: flags visible text blocks written in a different language than their page (stop-word scoring).
// Usage: node scripts/audit-language-leaks.mjs [--verbose]   (checks <lang>/*.html)
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(new URL('..', import.meta.url).pathname);
const verbose = process.argv.includes('--verbose');
const SW = {
  en: 'the and of to in for with your you is are that this from on by or as at an be it can will not',
  fr: 'le la les des du de et en un une pour avec vos votre vous est sont que qui dans sur par ou au aux ce cette ne pas plus',
  es: 'el la los las de del y en un una para con tu tus su es son que se por al lo como más no',
  de: 'der die das den dem des und in ein eine für mit dein deine ist sind dass zu von auf nicht auch oder sich wie',
  it: 'il lo la gli le di del della e in un una per con tuo tua è sono che si da su non anche o come più',
  pt: 'o a os as de do da dos das e em um uma para com teu tua é são que se por não também ou como mais',
  pl: 'i w z na do się nie to jest że dla od po jak oraz lub przez czy tak już też'
};
const sets = Object.fromEntries(Object.entries(SW).map(([k, v]) => [k, new Set(v.split(' '))]));
const decode = s => s.replace(/&amp;/g, '&').replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&nbsp;/g, ' ');
function blocks(html) {
  const body = html.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<!--[\s\S]*?-->/g, ' ');
  const out = [];
  for (const m of body.matchAll(/>([^<>]{30,})</g)) out.push(decode(m[1]).replace(/\s+/g, ' ').trim());
  for (const m of body.matchAll(/\b(?:alt|aria-label|content)="([^"]{30,})"/g)) if (!/^https?:/.test(m[1])) out.push(decode(m[1]).trim());
  return out;
}
function guess(text) {
  const words = text.toLowerCase().match(/[a-zà-ÿąćęłńóśźż']+/g) || [];
  const score = {};
  for (const [k, set] of Object.entries(sets)) score[k] = words.filter(w => set.has(w)).length;
  const ranked = Object.entries(score).sort((a, b) => b[1] - a[1]);
  return { best: ranked[0][0], n: ranked[0][1], second: ranked[1][1], words: words.length };
}
let total = 0;
for (const lang of Object.keys(SW)) {
  for (const f of readdirSync(resolve(root, lang)).filter(x => x.endsWith('.html'))) {
    const bad = blocks(readFileSync(resolve(root, lang, f), 'utf8')).filter(t => { const g = guess(t); return g.words >= 6 && g.n >= 3 && g.n > g.second && g.best !== lang; });
    if (bad.length) { total += bad.length; console.log(`${lang}/${f}: ${bad.length} block(s) look like another language`); if (verbose) bad.slice(0, 8).forEach(t => console.log(`   [${guess(t).best}] ${t.slice(0, 120)}`)); }
  }
}
console.log(total ? `\n${total} suspicious blocks (verify manually: quotes, names and verses may be legitimately in another language)` : 'No language leaks detected.');

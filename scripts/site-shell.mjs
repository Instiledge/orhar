import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

export const registry = JSON.parse(readFileSync(new URL('../data/apps.json', import.meta.url), 'utf8'));
export const languages = ['en', 'fr', 'es', 'de', 'it', 'pt', 'pl'];
export const escapeHtml = value => String(value ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const words = {
  en: ['Applications','All applications','Videos','News','Contact','Overview','Gallery','Demo','Seasons','Trailer','Questions','Language','Footer','Privacy','Terms','Licenses','The Mountain of Light — Scripture, prayer and discovery.','All rights reserved.','Our flagship app','In development'],
  fr: ['Applications','Toutes les applications','Vidéos','Actualités','Contact','Présentation','Galerie','Démo','Saisons','Trailer','Questions','Langue','Pied de page','Confidentialité','Conditions','Licences','La Montagne de Lumière — Écriture, prière et découverte.','Tous droits réservés.','Notre application phare','En développement'],
  es: ['Aplicaciones','Todas las aplicaciones','Vídeos','Novedades','Contacto','Presentación','Galería','Demo','Temporadas','Tráiler','Preguntas','Idioma','Pie de página','Privacidad','Condiciones','Licencias','La Montaña de Luz — Escritura, oración y descubrimiento.','Todos los derechos reservados.','Nuestra aplicación principal','En desarrollo'],
  de: ['Apps','Alle Apps','Videos','Neuigkeiten','Kontakt','Überblick','Galerie','Demo','Staffeln','Trailer','Fragen','Sprache','Fußbereich','Datenschutz','Bedingungen','Lizenzen','Der Berg des Lichts — Schrift, Gebet und Entdeckung.','Alle Rechte vorbehalten.','Unsere Haupt-App','In Entwicklung'],
  it: ['Applicazioni','Tutte le applicazioni','Video','Novità','Contatto','Presentazione','Galleria','Demo','Stagioni','Trailer','Domande','Lingua','Piè di pagina','Privacy','Condizioni','Licenze','La Montagna di Luce — Scrittura, preghiera e scoperta.','Tutti i diritti riservati.','La nostra app principale','In sviluppo'],
  pt: ['Aplicações','Todas as aplicações','Vídeos','Novidades','Contato','Apresentação','Galeria','Demo','Temporadas','Trailer','Perguntas','Idioma','Rodapé','Privacidade','Termos','Licenças','A Montanha de Luz — Escritura, oração e descoberta.','Todos os direitos reservados.','A nossa aplicação principal','Em desenvolvimento'],
  pl: ['Aplikacje','Wszystkie aplikacje','Filmy','Aktualności','Kontakt','Prezentacja','Galeria','Demo','Sezony','Zwiastun','Pytania','Język','Stopka','Prywatność','Warunki','Licencje','Góra Światła — Pismo, modlitwa i odkrywanie.','Wszelkie prawa zastrzeżone.','Nasza główna aplikacja','W przygotowaniu']
};
const howWords = {"en": "How it works", "fr": "Comment ça marche", "es": "Cómo funciona", "de": "So funktioniert es", "it": "Come funziona", "pt": "Como funciona", "pl": "Jak to działa"};
const keys = ['apps','allApps','videos','news','contact','overview','gallery','demo','seasons','trailer','faq','language','footer','privacy','terms','licenses','signature','copyright','flagship','development'];
export const labels = Object.fromEntries(languages.map(code => [code, { ...Object.fromEntries(keys.map((key, index) => [key, words[code][index]])), howItWorks: howWords[code] }]));
export const appRoute = (app, code) => app.routes.home.replace('{lang}', code).replace(/\.html$/, '');
export const brandMark = '/assets/brand/orhar-mark.webp';
// App pages carry their app's logo; every other page carries the ORHAR mark.
export const appForPage = page => registry.apps.find(app => app.id.replace('orhar-', '') === (['preview', 'appdemo'].includes(page) ? 'bible' : page));
export const brand = page => `<img src="${appForPage(page)?.icon ?? brandMark}" alt=""><img class="brand-wordmark" src="/assets/brand/orhar-wordmark.webp" alt="ORHAR" width="768" height="134">`;
const footerVerses = {
  en:['Your word is a lamp to my feet, a light on my path.','Psalm 119:105'],
  fr:['Ta parole est une lampe à mes pieds, une lumière sur mon sentier.','Psaume 119:105'],
  es:['Tu palabra es una lámpara a mis pies y una luz en mi camino.','Salmo 119:105'],
  de:['Dein Wort ist meines Fußes Leuchte und ein Licht auf meinem Weg.','Psalm 119,105'],
  it:['La tua parola è lampada ai miei passi, luce sul mio cammino.','Salmo 119,105'],
  pt:['Tua palavra é lâmpada para os meus pés e luz para o meu caminho.','Salmo 119:105'],
  pl:['Twoje słowo jest lampą dla moich stóp i światłem na mojej ścieżce.','Psalm 119,105']
};
// Translation of the Hebrew name shown in the footer (אוֹר הַר = Mountain of Light).
const mountainOfLight = {
  en:'The Mountain of Light', fr:'La Montagne de Lumière', es:'La Montaña de Luz', de:'Der Berg des Lichts',
  it:'La Montagna di Luce', pt:'A Montanha de Luz', pl:'Góra Światła'
};
const footerSignatures = {
  en:'The Mountain of Light — Scripture, prayer and growth in one place.',
  fr:'La Montagne de Lumière — Écriture, prière et cheminement en un seul lieu.',
  es:'La Montaña de Luz — Escritura, oración y crecimiento en un solo lugar.',
  de:'Der Berg des Lichts — Schrift, Gebet und Wachstum an einem Ort.',
  it:'La Montagna di Luce — Scrittura, preghiera e crescita in un solo luogo.',
  pt:'A Montanha de Luz — Escritura, oração e crescimento em um só lugar.',
  pl:'Góra Światła — Pismo, modlitwa i rozwój w jednym miejscu.'
};
const footerIcons = {
  bible:'<path d="M12 5v16M3 3c4 0 7 1 9 3 2-2 5-3 9-3v16c-4 0-7 0-9 2-2-2-5-2-9-2Z"/>',
  tts:'<path d="M4 9v6M8 6v12M12 3v18M16 7v10M20 10v4"/>',
  quest:'<path d="m12 3 2 6 6 2-6 2-2 6-2-6-6-2 6-2Z"/>',
  apps:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  gallery:'<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/>',
  play:'<path d="m5 3 16 9-16 9Z"/>',
  youtube:'<rect x="2" y="5" width="20" height="14" rx="4"/><path d="m10 9 5 3-5 3Z"/>',
  news:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 8h7M7 12h7M7 16h10M17 8h1v4h-1"/>',
  contact:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m3 6 9 7 9-7"/>',
  privacy:'<path d="M12 2 4 5v6c0 5 3.5 8.5 8 11 4.5-2.5 8-6 8-11V5l-8-3Z"/><path d="m9 12 2 2 4-4"/>',
  document:'<path d="M8 3h8l4 4v14H4V3h4Zm8 0v4h4M8 12h8M8 16h8"/>'
};
const footerIcon = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${footerIcons[name]}</svg>`;

export function navigation(code, current = '') {
  const l = labels[code];
  const active = page => current === page ? ' aria-current="page"' : '';
  return `<details class="nav-apps" data-app-menu><summary>${l.apps}<span aria-hidden="true"></span></summary><div class="nav-apps-panel">${registry.apps.map(app => `<a href="${appRoute(app, code)}"${active(app.id.replace('orhar-',''))}><img src="${app.icon}" alt="" width="36" height="36"><span>${escapeHtml(app.name)}${app.featured ? `<small>${l.flagship}</small>` : ''}</span></a>`).join('')}<a class="nav-apps-all" href="/${code}/app"${active('app')}>${l.allApps}<span aria-hidden="true">→</span></a></div></details><a href="/${code}/videos"${active('videos')}>${l.videos}</a><a href="/${code}/actuality"${active('actuality')}>${l.news}</a><a href="/contact">${l.contact}</a>`;
}
export function header(code, current = '') {
  const l = labels[code];
  const navLabel = {en:'Main navigation',fr:'Navigation principale',es:'Navegación principal',de:'Hauptnavigation',it:'Navigazione principale',pt:'Navegação principal',pl:'Nawigacja główna'}[code];
  const flags = { en:'🇬🇧',fr:'🇫🇷',es:'🇪🇸',de:'🇩🇪',it:'🇮🇹',pt:'🇵🇹',pl:'🇵🇱' };
  return `<header class="site-header"><div class="header-inner"><a class="brand" href="/${code}/">${brand(current)}</a><nav class="nav" data-nav data-shared-navigation aria-label="${navLabel}">${navigation(code, current)}</nav><select class="language" data-language aria-label="${l.language}">${languages.map(lang => `<option value="${lang}"${code === lang ? ' selected' : ''}>${flags[lang]} ${lang.toUpperCase()}</option>`).join('')}</select><button class="mode-toggle" data-mode-toggle type="button"><span aria-hidden="true">☾</span></button></div></header>`;
}
export function footerContent(code, page = '') {
  const l = labels[code];
  const [verse,reference]=footerVerses[code];
  const links = [...registry.apps.map(app => [appRoute(app, code), app.name, app.id.replace('orhar-','')]), [`/${code}/preview`,l.gallery,'gallery'], [`/${code}/appdemo`,l.demo,'play'], [`/${code}/app`,l.allApps,'apps'], [`/${code}/videos`,l.videos,'play'], [registry.universe.youtubeUrl,'YouTube · @orharapp','youtube'], [`/${code}/actuality`,l.news,'news'], ['/contact',l.contact,'contact'], ['/privacy',l.privacy,'privacy'], ['/terms',l.terms,'document'], ['/licenses',l.licenses,'document']];
  return `<div class="section-inner"><div class="footer-grid"><div class="footer-brand"><a class="brand" href="/${code}/">${brand(page)}</a><p>${footerSignatures[code]}</p><p class="footer-verse">« ${verse} »<span class="footer-verse-ref">— ${reference}</span></p><span class="footer-script"><span lang="he" dir="rtl">אוֹר הַר</span> · ${mountainOfLight[code] ?? mountainOfLight.en}</span></div><nav class="footer-links" aria-label="${l.footer}">${links.map(([href,text,icon]) => `<a href="${href}"${href.startsWith('https:') ? ' target="_blank" rel="noopener noreferrer"' : ''}>${footerIcon(icon)}<span>${text}</span></a>`).join('')}</nav></div><div class="footer-bottom"><span>© ${new Date().getFullYear()} ORHAR. ${l.copyright}</span><span lang="he" dir="rtl">אוֹר הַר</span></div></div>`;
}
export function footer(code, page = '') {
  return `<footer class="site-footer" data-static-footer>${footerContent(code, page)}</footer>`;
}
export function productNavigation(code, app, page = '') {
  const l = labels[code];
  const chapters={en:'Chapters',fr:'Chapitres',es:'Capítulos',de:'Kapitel',it:'Capitoli',pt:'Capítulos',pl:'Rozdziały'}[code];
  const links = app === 'bible' ? [[`/${code}/bible`,l.overview],[`/${code}/preview`,l.gallery],[`/${code}/appdemo`,l.demo],[`/${code}/bible#faq`,l.faq]]
    : app === 'tts' ? [[`/${code}/tts`,l.overview],[`/${code}/tts#tts-how`,l.howItWorks],[`/${code}/tts#tts-gallery`,l.gallery]]
    : [[`/${code}/quest`,l.overview],[`/${code}/quest#quest-seasons`,l.seasons],[`/${code}/quest#quest-chapters`,chapters],[`/${code}/quest#quest-gallery`,l.gallery],[`/${code}/quest#quest-trailer`,l.trailer]];
  const name = app === 'bible' ? 'Bible' : app === 'tts' ? 'TTS' : 'Quest';
  return `<nav class="product-nav" aria-label="Orhar ${name}"><div class="section-inner"><a class="product-nav-name" href="/${code}/${app}">Orhar ${name}</a><div>${links.map(([href,text])=>`<a href="${href}"${href === `/${code}/${page}` ? ' aria-current="page"' : ''}>${text}</a>`).join('')}</div></div></nav>`;
}
export function applyChrome(html, code, page) {
  if (!html.includes('rel="alternate"')) html = html.replace('</head>', `${languages.map(lang => `<link rel="alternate" hreflang="${lang}" href="https://orhar.com/${lang}/${page}">`).join('')}<link rel="alternate" hreflang="x-default" href="https://orhar.com/en/${page}"></head>`);
  html = html.replace(/<header class="site-header">[\s\S]*?<\/header>/, header(code, page));
  html = html.replace(/<footer class="site-footer"[^>]*>[\s\S]*?<\/footer>/, footer(code, page));
  const app = appForPage(page);
  if (app) {
    html = html.replace(/<link\b[^>]*href="\/(?:favicon\.ico|favicon-96x96\.png|apple-touch-icon\.png|safari-pinned-tab\.svg)"[^>]*>/g, '');
    html = html.replace('</head>', `<link rel="icon" href="${app.icon}"><link rel="apple-touch-icon" href="${app.icon}"></head>`);
  }
  if (['bible','preview','appdemo','quest','tts'].includes(page)) {
    html = html.replace('</header>', `</header>${productNavigation(code, page === 'quest' ? 'quest' : page === 'tts' ? 'tts' : 'bible', page)}`);
  }
  return html;
}
export function writeChromeData(root) {
  writeFileSync(resolve(root, 'data/site-chrome.json'), JSON.stringify(Object.fromEntries(languages.map(code => [code,{navigation:navigation(code),footer:footerContent(code)}])))+'\n');
}

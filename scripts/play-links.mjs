import { readFileSync } from 'node:fs';

// Single place to switch the Google Play buttons from "coming soon" to real links (data/play-links.json).
const links = JSON.parse(readFileSync(new URL('../data/play-links.json', import.meta.url), 'utf8'));
const soon = {
  en: 'Coming soon on Google Play', fr: 'Bientôt sur Google Play', es: 'Próximamente en Google Play',
  de: 'Demnächst bei Google Play', it: 'Presto su Google Play', pt: 'Em breve no Google Play', pl: 'Wkrótce w Google Play'
};
const live = {
  en: 'Download on Google Play', fr: 'Télécharger sur Google Play', es: 'Descargar en Google Play',
  de: 'Bei Google Play herunterladen', it: 'Scarica da Google Play', pt: 'Baixar no Google Play', pl: 'Pobierz z Google Play'
};

export const playUrl = appId => links[appId]?.url || null;

export const playButton = (appId, code, secondary = true) => {
  const url = playUrl(appId);
  const kind = secondary ? 'secondary' : 'primary';
  if (url) return `<a class="button button-${kind}" href="${url}" rel="noopener">${live[code] ?? live.en} ↗</a>`;
  return `<span class="button button-${kind} play-soon" role="link" aria-disabled="true" style="opacity:.72;cursor:default;pointer-events:none">${soon[code] ?? soon.en}</span>`;
};

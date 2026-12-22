// ORHAR: a small shared shell, then cache only pages the visitor actually opens.
const RELEASE = '54d57120625301f8';
const CACHE_NAME = `orhar-cache-${RELEASE}`;
const CORE_ASSETS = [
  '/site.css?v=54d57120625301f8', '/navigation.css?v=54d57120625301f8', '/site.js?v=54d57120625301f8',
  '/assets/brand/orhar-mark.webp?v=54d57120625301f8', '/assets/brand/orhar-wordmark.webp?v=54d57120625301f8'
];
const MAX_ENTRIES = 60;
const offlineMessages = {
  en: ['You are offline', 'This page is not saved on your device yet. Reconnect and try again.', 'Try again'],
  fr: ['Vous êtes hors ligne', 'Cette page n’est pas encore enregistrée sur votre appareil. Reconnectez-vous puis réessayez.', 'Réessayer'],
  es: ['No tienes conexión', 'Esta página aún no está guardada en tu dispositivo. Vuelve a conectarte e inténtalo de nuevo.', 'Reintentar'],
  de: ['Du bist offline', 'Diese Seite ist noch nicht auf deinem Gerät gespeichert. Verbinde dich erneut und versuche es noch einmal.', 'Erneut versuchen'],
  it: ['Sei offline', 'Questa pagina non è ancora salvata sul tuo dispositivo. Riconnettiti e riprova.', 'Riprova'],
  pt: ['Está sem ligação', 'Esta página ainda não está guardada no seu dispositivo. Volte a ligar-se e tente novamente.', 'Tentar novamente'],
  pl: ['Jesteś offline', 'Ta strona nie została jeszcze zapisana na urządzeniu. Połącz się z internetem i spróbuj ponownie.', 'Spróbuj ponownie']
};
const sensitivePage = url => /^\/(?:action|newsletter-confirm|unsubscribe)(?:\.html)?\/?$/.test(url.pathname);
async function save(request, response) {
  if (!response.ok || response.type !== 'basic') return;
  // Clone before yielding: the browser can consume the returned body immediately.
  const copy = response.clone();
  const cache = await caches.open(CACHE_NAME);
  await cache.put(request, copy);
  const keys = await cache.keys();
  // Keep the small shared shell; evict the oldest runtime entries only.
  const runtime = keys.filter(key => !CORE_ASSETS.some(asset => new URL(asset, self.location.origin).href === key.url));
  while (runtime.length > MAX_ENTRIES) await cache.delete(runtime.shift());
}
function offlinePage(request) {
  const url = new URL(request.url);
  const language = url.pathname.match(/^\/(en|fr|es|de|it|pt|pl)(?:\/|$)/)?.[1] || url.searchParams.get('lang') || 'en';
  const [title, body, retry] = offlineMessages[language] || offlineMessages.en;
  const safeLanguage = Object.hasOwn(offlineMessages, language) ? language : 'en';
  return new Response(`<!doctype html><html lang="${safeLanguage}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} — ORHAR</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0b182a;color:#faf8f0;font:18px/1.6 system-ui}main{max-width:36rem;padding:2rem}h1{font:2.5rem Georgia}a{display:inline-block;background:#d5b77d;color:#0b182a;border-radius:2rem;padding:.7rem 1.4rem;font-weight:bold}a:focus-visible{outline:3px solid white;outline-offset:5px}</style><main><p>ORHAR</p><h1>${title}</h1><p>${body}</p><a href="">${retry}</a></main></html>`, {status:503,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}});
}
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    // One optional asset failure must not discard the entire offline shell.
    await Promise.allSettled(CORE_ASSETS.map(async asset => {
      const response = await fetch(new Request(asset, {cache:'reload'}));
      if (response.ok) await cache.put(asset, response);
    }));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    await Promise.all((await caches.keys()).filter(name => name.startsWith('orhar-cache-') && name !== CACHE_NAME).map(name => caches.delete(name)));
    // Claim new requests without reloading pages or interrupting an active form/video.
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const request = event.request, url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || request.headers.has('range') || /\.(mp4|webm|m4a|mp3)$/i.test(url.pathname)) return;
  if (request.mode === 'navigate') {
    if (sensitivePage(url)) {
      event.respondWith(fetch(request, {cache:'no-store'}).catch(() => offlinePage(request)));
      return;
    }
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response.ok) event.waitUntil(save(request, response));
        return response;
      } catch {
        return (await (await caches.open(CACHE_NAME)).match(request)) || offlinePage(request);
      }
    })());
    return;
  }
  // Only release-addressed static resources are immutable. Never cache API responses.
  const staticResource = /\.(css|js|webp|png|jpe?g|svg|ico)$/i.test(url.pathname) || url.pathname === '/data/' + 'site-chrome.json';
  if (url.searchParams.get('v') !== RELEASE || !staticResource) return;
  event.respondWith((async () => {
    const cached = await (await caches.open(CACHE_NAME)).match(request);
    if (cached) return cached;
    const response = await fetch(request);
    if (response.ok) event.waitUntil(save(request, response));
    return response;
  })());
});

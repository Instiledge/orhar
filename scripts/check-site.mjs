import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { localizedScreenshotPaths } from './secondary-pages.mjs';

const root = resolve(import.meta.dirname, '..');
const languages = ['en','fr','es','de','it','pt','pl'];
const serviceWorker = readFileSync(resolve(root,'service-worker.js'),'utf8');
const sharedScript = readFileSync(resolve(root,'site.js'),'utf8');
const headers = readFileSync(resolve(root,'_headers'),'utf8');
const release = JSON.parse(readFileSync(resolve(root,'asset-release.json'),'utf8')).release;
const unversion = text => text.replace(/\?v=[\w-]+/g, '');
const oldShots = ['bible-reader.jpg','bible-versions.jpg','home-daily-verse.jpg','notes.jpg','quiz.jpg','random-verse.jpg','reading-plan.jpg','spiritual-books.jpg'];
const questSeasons = JSON.parse(readFileSync(resolve(root, 'data/quest-seasons.json'), 'utf8'));
const questChapters = JSON.parse(readFileSync(resolve(root, 'data/quest-chapters.json'), 'utf8'));
const questGallery = JSON.parse(readFileSync(resolve(root, 'data/quest-gallery.json'), 'utf8'));
const questApp = JSON.parse(readFileSync(resolve(root, 'data/apps.json'), 'utf8')).apps.find(app => app.id === 'orhar-quest');
const playLinks = JSON.parse(readFileSync(resolve(root, 'data/play-links.json'), 'utf8'));
const newsCount = JSON.parse(readFileSync(resolve(root,'actuality-data.json'),'utf8')).updates.length;
let checks = 0;
function assert(condition, message) { if (!condition) throw new Error(message); checks++; }
for (const code of languages) {
  for (const page of ['index.html','bible.html','videos.html','quest.html','tts.html','preview.html','app.html','actuality.html','appdemo.html']) {
    const fullPath = resolve(root, code, page);
    const html = readFileSync(fullPath, 'utf8');
    assert(html.includes(`<html lang="${code}">`), `${code}/${page}: language missing`);
    assert(html.includes(`/site.css?v=${release}`), `${code}/${page}: current stylesheet version missing`);
    assert(html.includes(`/site.js?v=${release}`), `${code}/${page}: shared header/footer script missing`);
    assert(html.includes('<img class="brand-wordmark"'), `${code}/${page}: original icon and image lettering missing`);
    assert(html.includes('data-shared-navigation'), `${code}/${page}: shared application navigation missing`);
    assert(html.includes(`href="/${code}/bible"`) && html.includes(`href="/${code}/quest"`) && html.includes(`href="/${code}/tts"`), `${code}/${page}: application hierarchy incomplete`);
    if (page !== 'app.html') assert(html.includes(`/${code}/app`), `${code}/${page}: app link missing`);
    assert(!oldShots.some(name => html.includes(name)), `${code}/${page}: old screenshot linked`);
    for (const image of html.matchAll(/src="(\/screenshots\/[^"?]+)(?:\?[^"]*)?"/g)) {
      assert(existsSync(resolve(root, image[1].slice(1))), `${code}/${page}: missing ${image[1]}`);
    }
  }
  const appdemo = readFileSync(resolve(root,code,'appdemo.html'),'utf8');
  assert(appdemo.includes(`/assets/videos/${code}/teaser.mp4`), `${code}/appdemo.html: localized mp4 teaser missing`);
  assert(appdemo.includes(`/assets/videos/${code}/reader.mp4`), `${code}/appdemo.html: localized mp4 reader missing`);
  assert(appdemo.includes(`/assets/videos/${code}/reader.webm`), `${code}/appdemo.html: localized webm reader missing`);
  assert(appdemo.includes('id="quizCard"'), `${code}/appdemo.html: quizCard widget missing`);
  assert(appdemo.includes('AudioObject'), `${code}/appdemo.html: AudioObject schema missing`);
  assert(appdemo.includes('VideoObject'), `${code}/appdemo.html: VideoObject schema missing`);
  assert(appdemo.includes('BreadcrumbList'), `${code}/appdemo.html: BreadcrumbList schema missing`);
  assert(appdemo.includes('google-play-app'), `${code}/appdemo.html: google-play-app meta missing`);
  assert(appdemo.includes('/assets/audio/garden_of_god_ambient.m4a'), `${code}/appdemo.html: Garden of God audio missing`);
  assert(appdemo.includes('/assets/audio/piano_sacre_ambient.m4a'), `${code}/appdemo.html: Piano Sacre audio missing`);
  assert(!appdemo.includes('/assets/audio/evening_prayer_ambient.mp3'), `${code}/appdemo.html: legacy short loop retained`);
  assert(!appdemo.includes('/assets/audio/romantic_piano_masterpiece.mp3'), `${code}/appdemo.html: legacy piano demo retained`);
  assert((appdemo.match(/class="soundscape-app-usage reveal"/g)||[]).length===1, `${code}/appdemo.html: shared intensity notice must appear exactly once`);
  assert(appdemo.includes('id="demo-spiritual-books"'), `${code}/appdemo.html: spiritual books module missing`);
  assert((appdemo.match(/data-spiritual-book-panel=/g)||[]).length===4, `${code}/appdemo.html: spiritual-book traditions incomplete`);
  assert(appdemo.includes('data-spiritual-book-view="chapter"'), `${code}/appdemo.html: chapter 1 view missing`);
  assert(!appdemo.includes('other_christian_traditions'), `${code}/appdemo.html: excluded other-traditions tab found`);
  for (const cover of ['interior_castle_teresa','imitation_of_christ','way_of_a_pilgrim','life_together_bonhoeffer']) {
    assert(existsSync(resolve(root,'assets','spiritual-books',`${cover}.webp`)), `${code}/appdemo.html: missing ${cover} cover`);
    assert(appdemo.includes(`/assets/spiritual-books/${cover}.webp`), `${code}/appdemo.html: ${cover} cover not referenced`);
  }
  const home = readFileSync(resolve(root,code,'index.html'),'utf8');
  assert(home.includes('id="faq"'), `${code}: FAQ section missing`);
  const bible = readFileSync(resolve(root,code,'bible.html'),'utf8');
  assert(bible.includes('href="#faq"') || bible.includes(`/bible#faq`), `${code}: Bible FAQ link missing`);
  assert(home.includes('FAQPage'), `${code}: FAQPage JSON-LD schema missing`);
  assert(home.includes('google-play-app'), `${code}: google-play-app meta missing`);
  assert(bible.includes(`/assets/videos/${code}/teaser.mp4`), `${code}: localized mp4 teaser missing`);
  assert(bible.includes(`/assets/videos/${code}/teaser.webm`), `${code}: localized webm teaser missing`);
  assert(existsSync(resolve(root, 'assets', 'videos', code, 'teaser.mp4')), `${code}: teaser.mp4 missing on disk`);
  assert(existsSync(resolve(root, 'assets', 'videos', code, 'teaser.webm')), `${code}: teaser.webm missing on disk`);
  assert(existsSync(resolve(root, 'assets', 'videos', code, 'reader.mp4')), `${code}: reader.mp4 missing on disk`);
  assert(existsSync(resolve(root, 'assets', 'videos', code, 'reader.webm')), `${code}: reader.webm missing on disk`);
  assert((bible.match(/class="feature reveal"/g)||[]).length===13, `${code}: module grid incomplete`);
  const gallery = readFileSync(resolve(root,code,'preview.html'),'utf8');
  assert((gallery.match(/class="shot reveal"/g)||[]).length===Object.keys(localizedScreenshotPaths[code]).length, `${code}: localized gallery incomplete`);
  for (const [module, path] of Object.entries(localizedScreenshotPaths[code])) {
    assert(path.startsWith(`/screenshots/locales/${code}/`), `${code}: ${module} image not localized`);
    assert(unversion(gallery).includes(`src="${unversion(path)}"`), `${code}: ${module} image missing from gallery`);
    assert(!serviceWorker.includes(path.split('?')[0]), `${code}: screenshots must load on demand, not during worker installation`);
  }
  assert(Object.hasOwn(localizedScreenshotPaths[code], 'quiz'), `${code}: quiz screenshot missing`);
  assert(Object.hasOwn(localizedScreenshotPaths[code], 'plan'), `${code}: reading-plan screenshot missing`);
  assert(Object.hasOwn(localizedScreenshotPaths[code], 'home'), `${code}: home screenshot missing`);
  assert(Object.hasOwn(localizedScreenshotPaths[code], 'mypath'), `${code}: mypath screenshot missing`);
  assert(Object.hasOwn(localizedScreenshotPaths[code], 'meditbrary'), `${code}: meditbrary screenshot missing`);
  assert(!Object.hasOwn(localizedScreenshotPaths[code], 'prayers'), `${code}: prayers should not appear in the gallery`);
  assert(!gallery.includes('/screenshots/app-home-2026.webp'), `${code}: shared Home image found in localized gallery`);
  assert(!gallery.includes('/screenshots/app-quiz-2026.webp'), `${code}: account-specific quiz image found`);
  assert(home.includes('id="universe"'), `${code}: ORHAR Universe section missing`);
  assert(home.indexOf('class="brand-featured-app') < home.indexOf('id="quest-discovery"'), `${code}: Bible must precede Quest`);
  assert(!/<video\b|autoplay/.test(home), `${code}: brand entrance must not autoplay media`);
  assert((home.match(/<audio controls preload="none"/g) || []).length === 2, `${code}: audio must wait for interaction`);
  assert(!/amazon\.|amzn\.to/i.test(home), `${code}: unapproved external publishing link in brand entrance`);
  assert(home.includes('id="spirit"') && home.includes('id="newsletter"'), `${code}: brand story/newsletter missing`);
  assert(bible.includes(`href="https://orhar.com/${code}/bible"`), `${code}: Bible canonical incorrect`);
  assert(bible.includes('"name":"Orhar Bible"'), `${code}: Bible application schema missing`);
  const videos = readFileSync(resolve(root,code,'videos.html'),'utf8');
  const bibleId = { en: 'fNi7sGjaggc', fr: 'P_6lkrU7Kgw', es: 'tCtuZihGFKA', de: 'KvmigNRf0yo', it: 'X7C1r_L2hdc', pt: 'OZ6VVpJZ-zY', pl: 'VLoYJcnnE-c' }[code];
  const questId = code === 'fr' ? 'EB7XIiti0sY' : 'M1YNMJeorsU';
  assert(videos.includes(`data-video-id="${bibleId}"`) && videos.includes(`data-video-id="${questId}"`) && (videos.match(/data-video-id=/g) || []).length === 2, `${code}: videos page does not follow the site language`);
  assert(readFileSync(resolve(root,code,'bible.html'),'utf8').includes(`data-video-id="${bibleId}"`), `${code}/bible.html: trailer missing`);
  assert(videos.includes('/assets/videos/bible-trailer-thumb.webp') && existsSync(resolve(root,'assets/videos/bible-trailer-thumb.webp')), `${code}: Bible trailer thumbnail missing`);
  assert(!/<iframe\b/i.test(videos), `${code}: video catalogue loaded a player before interaction`);
  assert(home.includes('https://www.youtube.com/@orharapp'), `${code}: YouTube link missing`);
  const questPage = readFileSync(resolve(root,code,'quest.html'),'utf8');
  assert(questPage.includes('/assets/quest/quest-logo-text.webp'), `${code}/quest.html: Quest logo-text missing`);
  assert(questPage.includes('/assets/quest/quest-trailer-thumb.webp'), `${code}/quest.html: trailer thumb missing`);
  assert(questPage.includes('https://www.youtube.com/@orharapp'), `${code}/quest.html: YouTube link missing`);
  const trailerId = questApp.trailers[code] || questApp.trailers.en;
  assert(/^[\w-]{11}$/.test(trailerId), `${code}/quest.html: invalid trailer ID`);
  assert(questPage.includes(`data-video-id="${trailerId}"`), `${code}/quest.html: incorrect trailer language`);
  assert(questPage.includes('href="#quest-trailer" data-trailer-open'), `${code}/quest.html: hero must open the inline trailer`);
  assert(questPage.includes(`href="https://www.youtube.com/watch?v=${trailerId}"`), `${code}/quest.html: no-JavaScript video fallback missing`);
  assert(!/<iframe\b/i.test(questPage), `${code}/quest.html: third-party player must wait for a click`);
  assert(questPage.includes('data-season-carousel'), `${code}/quest.html: season carousel missing`);
  assert(questPage.includes('class="quest-page"'), `${code}/quest.html: themed Galilee background scope missing`);
  assert(questPage.includes('data-season-toggle'), `${code}/quest.html: full season collection toggle missing`);
  assert((questPage.match(/class="quest-banner-card quest-journey-card"/g) || []).length === questSeasons.length, `${code}/quest.html: season journey maps incomplete`);
  assert((questPage.match(/class="quest-banner-card quest-chapter-card"/g) || []).length === questChapters.length, `${code}/quest.html: chapter banners incomplete`);
  assert((questPage.match(/data-season-carousel data-loop="true"/g) || []).length === 2, `${code}/quest.html: both collections must loop independently`);
  assert((questPage.match(/data-autoplay-delay="7000"/g) || []).length === 2, `${code}/quest.html: both collections must advance every seven seconds`);
  assert((questPage.match(/data-season-autoplay aria-controls=/g) || []).length === 2, `${code}/quest.html: both collections need independent pause controls`);
  for (const season of questSeasons) {
    assert(questPage.includes(`src="${season.image}"`) && existsSync(resolve(root, season.image.split('?')[0].slice(1))), `${code}/quest.html: missing banner ${season.id}`);
    assert(season.image.startsWith('/assets/quest/journeys/') && season.height > season.width, `${code}/quest.html: season must use its portrait journey map`);
    assert(questPage.includes(season.titles[code].replaceAll('&', '&amp;')), `${code}/quest.html: season title not localized: ${season.id}`);
  }
  for (const chapter of questChapters) {
    assert(chapter.chapterNumber === (chapter.seasonOrder - 1) % 15 + 1, `${code}: incorrect chapter progression for ${chapter.seasonId}`);
    assert(questPage.includes(`data-chapter-id="${chapter.chapterId}"`) && questPage.includes(`src="${chapter.image}"`), `${code}: chapter mapping missing`);
    assert(existsSync(resolve(root,chapter.image.split('?')[0].slice(1))), `${code}: chapter artwork missing`);
    assert(questPage.includes(chapter.titles[code].replaceAll('&','&amp;').replaceAll('"','&quot;')), `${code}: chapter title not localized`);
  }
  assert((questPage.match(/<figcaption><h2>/g) || []).length === questGallery.length, `${code}/quest.html: mockup captions incomplete`);
  assert(!/\/screenshots\/quest\/\w+\/(06|08)\.webp/.test(questPage), `${code}/quest.html: duplicate mockups retained`);
  for (const shot of questGallery) {
    assert(questPage.includes(`/screenshots/quest/${code}/${shot.id}.webp`), `${code}/quest.html: incorrect screenshot locale for ${shot.id}`);
    assert(questPage.includes(shot.translations[code][0]), `${code}/quest.html: localized caption missing for ${shot.id}`);
  }
  const news = readFileSync(resolve(root,code,'actuality.html'),'utf8');
  assert((news.match(/class="news-card reveal"/g)||[]).length===newsCount, `${code}: news incomplete`);
  assert(news.includes('BreadcrumbList'), `${code}/actuality.html: BreadcrumbList schema missing`);
  assert(news.includes('google-play-app'), `${code}/actuality.html: google-play-app meta missing`);
  // Published apps must offer their Google Play link; Orhar Bible never shows a version number.
  const ttsPage = readFileSync(resolve(root,code,'tts.html'),'utf8'), appsPage = readFileSync(resolve(root,code,'app.html'),'utf8');
  assert(playLinks['orhar-bible'].url && [bible, appsPage].every(html => html.includes(`href="${playLinks['orhar-bible'].url}"`) && !html.includes('play-soon')), `${code}: Google Play link missing for orhar-bible`);
  for (const [app, page] of [['orhar-quest', questPage], ['orhar-tts', ttsPage]]) {
    const url = playLinks[app].url;
    assert(url && [page, home, appsPage].every(html => html.includes(`href="${url}"`)), `${code}: Google Play link missing for ${app}`);
    assert(!page.includes('play-soon'), `${code}: ${app} still announced as coming soon`);
  }
  for (const html of [home, bible, gallery, news, appdemo, appsPage]) assert(!/ORHAR 1\.\d|(?:Version|Versión|Versione|Versão|Wersja) 1\.\d|<strong>1\.\d/.test(html), `${code}: Orhar Bible version number displayed`);
  if (code !== 'en') assert(!home.includes('A home shaped around today'), `${code}: English fallback found`);
}
for (const name of oldShots) assert(!existsSync(resolve(root,'screenshots',name)), `Old screenshot retained: ${name}`);
for (const page of ['404.html','action.html','contact.html','privacy.html','terms.html','licenses.html']) {
  const html = readFileSync(resolve(root,page),'utf8');
  assert(html.includes('/legacy-layout.css'), `${page}: shared layout missing`);
  assert(/\/site\.js\?v=[a-f0-9]{16}/.test(html), `${page}: shared header/footer script missing`);
  assert(html.includes('class="logo-container"'), `${page}: brand link missing`);
}
assert(readFileSync(resolve(root,'updates.html'),'utf8').includes('/actuality'), 'Updates route does not lead to current news');
const rootIndex = readFileSync(resolve(root,'index.html'),'utf8');
assert(rootIndex.includes('http-equiv="refresh"'), 'root index.html: meta refresh missing');
assert(rootIndex.includes('google-play-app'), 'root index.html: google-play-app meta missing');
const sitemap = readFileSync(resolve(root,'sitemap.xml'),'utf8');
assert(sitemap.includes('/appdemo'), 'sitemap.xml: appdemo missing');
assert(!sitemap.includes('.html'), 'sitemap.xml: redirecting .html URL retained');
assert(existsSync(resolve(root,'assets/audio/garden_of_god_ambient.m4a')), 'Garden of God audio file missing');
assert(existsSync(resolve(root,'assets/audio/piano_sacre_ambient.m4a')), 'Piano Sacre audio file missing');
assert(existsSync(resolve(root,'data/apps.json')), 'data/apps.json missing');
assert(existsSync(resolve(root,'assets/quest/quest-logo.webp')), 'Quest logo missing');
assert(existsSync(resolve(root,'assets/quest/quest-logo-text.webp')), 'Quest logo-text missing');
assert(existsSync(resolve(root,'assets/quest/quest-trailer-thumb.webp')), 'Quest trailer thumb missing');
for (const mode of ['light', 'dark']) {
  assert(existsSync(resolve(root, `assets/quest/galilee-${mode}.webp`)), `Quest ${mode} background missing`);
  assert(!serviceWorker.includes(`/assets/quest/galilee-${mode}.webp`), `Quest ${mode} background should load on demand`);
}
assert(existsSync(resolve(root,'assets/brand/orhar-wordmark.webp')), 'ORHAR image lettering missing');
assert(serviceWorker.includes('/assets/brand/orhar-wordmark.webp'), 'ORHAR lettering not cached');
assert(serviceWorker.includes(`const RELEASE = '${release}'`), 'Service worker release must match its resources');
assert(sharedScript.includes(`/service-worker.js?v=${release}`), 'Service worker URL must match its release');
assert(sharedScript.includes("updateViaCache: 'none'"), 'Service worker update must bypass HTTP cache');
assert(!sharedScript.includes("window.location.reload()"), 'Service worker must not interrupt an active form or video');
assert(headers.includes('/service-worker.js') && headers.includes('no-cache, no-store, must-revalidate'), 'Service worker cache headers are not strict enough');
console.log(`ORHAR static checks passed: ${checks} assertions across 7 languages.`);

import { readFileSync } from 'node:fs';
import { escapeHtml as e } from './site-shell.mjs';
const seasons=JSON.parse(readFileSync(new URL('../data/quest-seasons.json',import.meta.url),'utf8'));
const chapters=JSON.parse(readFileSync(new URL('../data/quest-chapters.json',import.meta.url),'utf8'));
const strings={
  en:['Seasons & journeys','Explore the seasons','Each season has its own path. Discover the illustrated journey maps.','Chapter stories','Stories along the way','A chapter from each season: discover the scenes that bring the journey to life.','Season','Chapter','Show all maps','Show all chapters','Back to carousel','Previous','Next','Open the full map'],
  fr:['Saisons & chemins','Explorez les saisons','Chaque saison possède son propre chemin. Découvrez les cartes illustrées du voyage.','Récits & chapitres','Une histoire à chaque étape','Un chapitre de chaque saison : découvrez les scènes qui donnent vie au voyage.','Saison','Chapitre','Voir toutes les cartes','Voir tous les chapitres','Revenir au carrousel','Précédent','Suivant','Ouvrir la carte complète'],
  es:['Temporadas y caminos','Explora las temporadas','Cada temporada tiene su propio camino. Descubre los mapas ilustrados del viaje.','Relatos y capítulos','Una historia en cada etapa','Un capítulo de cada temporada: descubre las escenas que dan vida al viaje.','Temporada','Capítulo','Ver todos los mapas','Ver todos los capítulos','Volver al carrusel','Anterior','Siguiente','Abrir el mapa completo'],
  de:['Staffeln und Wege','Entdecke die Staffeln','Jede Staffel hat ihren eigenen Weg. Entdecke die illustrierten Reisekarten.','Geschichten und Kapitel','Eine Geschichte auf jeder Etappe','Ein Kapitel aus jeder Staffel: Entdecke die Szenen, die die Reise lebendig machen.','Staffel','Kapitel','Alle Karten anzeigen','Alle Kapitel anzeigen','Zurück zum Karussell','Zurück','Weiter','Vollständige Karte öffnen'],
  it:['Stagioni e cammini','Esplora le stagioni','Ogni stagione ha il suo cammino. Scopri le mappe illustrate del viaggio.','Racconti e capitoli','Una storia a ogni tappa','Un capitolo per ogni stagione: scopri le scene che danno vita al viaggio.','Stagione','Capitolo','Mostra tutte le mappe','Mostra tutti i capitoli','Torna al carosello','Precedente','Successivo','Apri la mappa completa'],
  pt:['Temporadas e caminhos','Explore as temporadas','Cada temporada tem o seu caminho. Descubra os mapas ilustrados da viagem.','Histórias e capítulos','Uma história em cada etapa','Um capítulo de cada temporada: descubra as cenas que dão vida à viagem.','Temporada','Capítulo','Ver todos os mapas','Ver todos os capítulos','Voltar ao carrossel','Anterior','Seguinte','Abrir o mapa completo'],
  pl:['Sezony i drogi','Odkryj sezony','Każdy sezon ma własną drogę. Poznaj ilustrowane mapy podróży.','Opowieści i rozdziały','Opowieść na każdym etapie','Jeden rozdział z każdego sezonu: odkryj sceny, które ożywiają podróż.','Sezon','Rozdział','Pokaż wszystkie mapy','Pokaż wszystkie rozdziały','Wróć do karuzeli','Poprzednie','Następne','Otwórz pełną mapę']
};
const autoplayCopy={
  en:['Pause','Resume','Pause automatic scrolling','Resume automatic scrolling'],
  fr:['Pause','Reprendre','Mettre le défilement automatique en pause','Reprendre le défilement automatique'],
  es:['Pausar','Reanudar','Pausar el desplazamiento automático','Reanudar el desplazamiento automático'],
  de:['Pause','Fortsetzen','Automatischen Bildlauf anhalten','Automatischen Bildlauf fortsetzen'],
  it:['Pausa','Riprendi','Metti in pausa lo scorrimento automatico','Riprendi lo scorrimento automatico'],
  pt:['Pausar','Retomar','Pausar o deslocamento automático','Retomar o deslocamento automático'],
  pl:['Pauza','Wznów','Wstrzymaj automatyczne przewijanie','Wznów automatyczne przewijanie']
};
function carousel(id,title,items,allLabel,words,journeys=false,code='en'){
  const auto=autoplayCopy[code];
  return `<div class="quest-seasons" data-season-carousel data-loop="true" data-autoplay-delay="7000" data-expanded="false" role="region" aria-label="${e(title)}"><div class="quest-banners-grid${journeys?' quest-journeys-grid':''}" id="${id}-track" data-season-track tabindex="0" aria-label="${e(title)}">${items}</div><div class="quest-season-controls" data-season-controls hidden><div class="quest-season-actions"><button type="button" class="quest-season-toggle" data-season-toggle aria-expanded="false" aria-controls="${id}-track" data-expand-label="${e(allLabel)}" data-collapse-label="${e(words[10])}">${e(allLabel)}</button><button type="button" class="quest-season-toggle quest-autoplay-toggle" data-season-autoplay aria-controls="${id}-track" aria-pressed="false" aria-label="${e(auto[2])}" data-pause-label="${e(auto[0])}" data-resume-label="${e(auto[1])}" data-pause-description="${e(auto[2])}" data-resume-description="${e(auto[3])}"><span data-autoplay-icon aria-hidden="true">Ⅱ</span><span data-autoplay-label>${e(auto[0])}</span></button></div><div class="quest-season-navigation"><button type="button" class="quest-season-arrow" data-season-prev aria-label="${e(words[11]+' · '+title)}" aria-controls="${id}-track">←</button><span class="quest-season-count" data-season-count role="status" aria-live="polite" aria-atomic="true">${seasons.length}</span><button type="button" class="quest-season-arrow" data-season-next aria-label="${e(words[12]+' · '+title)}" aria-controls="${id}-track">→</button></div></div></div>`;
}
export function questCollections(code){
  const w=strings[code];
  const maps=seasons.map(season=>{
    const label=`${w[6]} ${season.order} · ${season.titles[code]}`;
    return `<figure class="quest-banner-card quest-journey-card" data-season-id="${season.id}"><a class="quest-map-visual" href="${season.image}" target="_blank" rel="noopener noreferrer" aria-label="${e(w[13]+' · '+label)}"><img src="${season.image}" alt="${e(label)}" width="${season.width}" height="${season.height}" loading="lazy"></a><figcaption><span>${w[6]} ${season.order}</span><strong>${e(season.titles[code])}</strong><a class="quest-map-full" href="${season.image}" target="_blank" rel="noopener noreferrer">${e(w[13])} ↗</a></figcaption></figure>`;
  }).join('');
  const banners=chapters.map(chapter=>{
    const label=`${w[6]} ${chapter.seasonOrder} · ${w[7]} ${chapter.chapterNumber}`;
    return `<figure class="quest-banner-card quest-chapter-card" data-season-id="${chapter.seasonId}" data-chapter-id="${chapter.chapterId}" data-chapter-number="${chapter.chapterNumber}"><img src="${chapter.image}" alt="${e(label+' · '+chapter.titles[code])}" width="${chapter.width}" height="${chapter.height}" loading="lazy"><figcaption><span>${e(label)}</span><strong>${e(chapter.titles[code])}</strong></figcaption></figure>`;
  }).join('');
  return `<section class="section" id="quest-seasons"><div class="section-inner"><div class="section-heading center reveal"><p class="eyebrow">${e(w[0])}</p><h2 class="section-title">${e(w[1])}</h2><p class="section-intro">${e(w[2])}</p></div>${carousel('quest-seasons',w[1],maps,w[8],w,true,code)}</div></section><section class="section quest-chapters-section" id="quest-chapters"><div class="section-inner"><div class="section-heading center reveal"><p class="eyebrow">${e(w[3])}</p><h2 class="section-title">${e(w[4])}</h2><p class="section-intro">${e(w[5])}</p></div>${carousel('quest-chapters',w[4],banners,w[9],w,false,code)}</div></section>`;
}

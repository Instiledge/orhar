// Free guided prayer of Season 1 (voices of the released Quest audio catalogue:
// Pierre and Anne), in the site language. Family+ audio is never published here.
const text = {
  en: ['Guided prayer', 'Jesus looks up', 'A free 7:30 meditation on John 6:1–15, to listen to with a man’s or a woman’s voice.', 'Man’s voice — Pierre', 'Woman’s voice — Anne', 'Free', 'Family+ adds further versions of the meditations, with organ accompaniment, inside the app.'],
  fr: ['Prière guidée', 'Jésus lève les yeux', 'Une méditation gratuite de 7 min 30 sur Jean 6, 1–15, à écouter avec une voix d’homme ou de femme.', 'Voix d’homme — Pierre', 'Voix de femme — Anne', 'Gratuit', 'Famille+ ajoute dans l’application d’autres versions des méditations, accompagnées à l’orgue.'],
  es: ['Oración guiada', 'Jesús levanta los ojos', 'Una meditación gratuita de 7:30 sobre Juan 6, 1–15, con voz de hombre o de mujer.', 'Voz de hombre — Pierre', 'Voz de mujer — Anne', 'Gratis', 'Familia+ añade en la aplicación otras versiones de las meditaciones, con órgano.'],
  de: ['Geführtes Gebet', 'Jesus erhebt die Augen', 'Eine kostenlose Meditation von 7:30 Minuten über Johannes 6,1–15, mit Männer- oder Frauenstimme.', 'Männerstimme — Pierre', 'Frauenstimme — Anne', 'Kostenlos', 'Familie+ ergänzt in der App weitere Fassungen der Meditationen mit Orgelbegleitung.'],
  it: ['Preghiera guidata', 'Gesù alza gli occhi', 'Una meditazione gratuita di 7:30 su Giovanni 6, 1–15, con voce maschile o femminile.', 'Voce maschile — Pierre', 'Voce femminile — Anne', 'Gratis', 'Famiglia+ aggiunge nell’app altre versioni delle meditazioni, con accompagnamento d’organo.'],
  pt: ['Oração guiada', 'Jesus levanta os olhos', 'Uma meditação gratuita de 7:30 sobre João 6, 1–15, com voz de homem ou de mulher.', 'Voz de homem — Pierre', 'Voz de mulher — Anne', 'Gratuito', 'O Família+ acrescenta na aplicação outras versões das meditações, com órgão.'],
  pl: ['Modlitwa prowadzona', 'Jezus podnosi oczy', 'Bezpłatne rozważanie (7:30) do J 6, 1–15, czytane głosem męskim lub żeńskim.', 'Głos męski — Pierre', 'Głos żeński — Anne', 'Bezpłatnie', 'Rodzina+ dodaje w aplikacji inne wersje rozważań, z akompaniamentem organów.']
};

export function questPrayer(code) {
  const lang = text[code] ? code : 'en';
  const [eyebrow, title, intro, man, woman, free, family] = text[lang];
  const players = [[man, 'man'], [woman, 'woman']].map(([label, voice]) => `<article class="brand-audio-card reveal"><span class="brand-audio-icon"><i class="fa-solid fa-hands-praying" aria-hidden="true"></i></span><h3>${label}</h3><span class="status-pill">${free}</span><audio controls preload="none" aria-label="${title} — ${label}" src="/assets/quest/prayer/${lang}-${voice}.m4a"></audio></article>`).join('');
  return `<section class="section" id="quest-prayer"><div class="section-inner"><div class="section-heading center reveal"><p class="eyebrow">${eyebrow}</p><h2 class="section-title">${title}</h2><p class="section-intro">${intro}</p></div><div class="quest-prayer-grid">${players}</div><p class="quest-prayer-note reveal">${family}</p></div></section>`;
}

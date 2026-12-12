const fields = ['mountain','title','intro','discoverBible','exploreApps','read','play','listen','appsEyebrow','appsTitle','bibleTitle','questTitle','audioTitle','audioIntro','audioMore','videosTitle','videosIntro','allVideos','playVideo','spiritTitle','spiritIntro','newsTitle','allNews','faqTitle','faqWhat','faqAnswer','faqAvailable','faqAvailability'];
const translations = {
  fr: [
    'La Montagne de Lumière','La Parole au cœur du quotidien.',
    'Des applications et des créations pour lire, prier, découvrir et transmettre la foi. Seul ou en famille, à votre rythme.',
    'Découvrir Orhar Bible','Explorer nos applications','Lire et prier','Jouer et transmettre','Écouter et contempler',
    'Nos applications','Une même lumière, trois chemins.','Un compagnon pour votre vie de foi.','Les récits bibliques prennent vie entre vos mains.',
    'Faire une place au silence.','Des compositions instrumentales pour accompagner la lecture, la prière ou un moment de recueillement. Choisissez une œuvre et prenez le temps d’écouter.',
    'Explorer la démo sonore','Des histoires à voir et à partager.','Découvrez Orhar Quest à travers sa bande-annonce. La vidéo se lit ici, quand vous le souhaitez.','Toutes les vidéos','Lire la vidéo',
    'Une lumière pour chaque pas.','ORHAR réunit la lumière et la montagne. La Bible ouverte, le chemin doré et le sommet de son emblème expriment une conviction : la Parole peut éclairer chaque étape du quotidien.',
    'L’univers ORHAR avance.','Toutes les actualités','Quelques repères avant de commencer.',
    'Qu’est-ce qu’ORHAR ?','ORHAR est une marque indépendante qui développe des applications et des créations pour lire la Bible, prier et découvrir les récits bibliques.',
    'Les applications sont-elles déjà disponibles ?','Orhar Quest est en test interne. Orhar Bible et Orhar TTS sont prêtes et passent bientôt en test interne. Inscrivez-vous aux nouvelles d’ORHAR pour être informé de leur lancement.'
  ],
  en: [
    'The Mountain of Light','The Word at the heart of everyday life.',
    'Applications and creations to read, pray, discover, and share faith. On your own or as a family, at your own pace.',
    'Discover Orhar Bible','Explore our applications','Read and pray','Play and share','Listen and reflect',
    'Our applications','One light, three journeys.','A companion for your life of faith.','Bible stories come to life in your hands.',
    'Make room for stillness.','Instrumental compositions to accompany reading, prayer, or a quiet moment. Choose a piece and take time to listen.',
    'Explore the audio demo','Stories to watch and share.','Discover Orhar Quest through its official trailer. Play the video here whenever you are ready.','All videos','Play video',
    'A light for every step.','ORHAR brings light and mountain together. The open Bible, golden path, and summit in its emblem express a conviction: the Word can illuminate every step of everyday life.',
    'The ORHAR universe is growing.','All news','A few things to know before you begin.',
    'What is ORHAR?','ORHAR is an independent brand developing applications and creations for reading the Bible, praying, and discovering Bible stories.',
    'Are the applications available yet?','Orhar Quest is in internal testing. Orhar Bible and Orhar TTS are ready and moving into internal testing soon. Subscribe to ORHAR news to hear about their launch.'
  ],
  es: [
    'La Montaña de Luz','La Palabra en el corazón de cada día.',
    'Aplicaciones y creaciones para leer, orar, descubrir y transmitir la fe. A solas o en familia, a tu ritmo.',
    'Descubrir Orhar Bible','Explorar nuestras aplicaciones','Leer y orar','Jugar y transmitir','Escuchar y contemplar',
    'Nuestras aplicaciones','Una misma luz, tres caminos.','Un compañero para tu vida de fe.','Los relatos bíblicos cobran vida en tus manos.',
    'Haz espacio para el silencio.','Composiciones instrumentales para acompañar la lectura, la oración o un momento de recogimiento. Elige una obra y tómate tiempo para escuchar.',
    'Explorar la demo sonora','Historias para ver y compartir.','Descubre Orhar Quest en su tráiler oficial. Reproduce el vídeo aquí cuando quieras.','Todos los vídeos','Reproducir vídeo',
    'Una luz para cada paso.','ORHAR reúne la luz y la montaña. La Biblia abierta, el sendero dorado y la cumbre de su emblema expresan una convicción: la Palabra puede iluminar cada paso del día a día.',
    'El universo ORHAR crece.','Todas las novedades','Algunas respuestas antes de empezar.',
    '¿Qué es ORHAR?','ORHAR es una marca independiente que desarrolla aplicaciones y creaciones para leer la Biblia, orar y descubrir los relatos bíblicos.',
    '¿Ya están disponibles las aplicaciones?','Orhar Quest está en pruebas internas. Orhar Bible y Orhar TTS están listas y pasarán pronto a pruebas internas. Suscríbete a las novedades de ORHAR para conocer su lanzamiento.'
  ],
  de: [
    'Der Berg des Lichts','Das Wort im Herzen des Alltags.',
    'Apps und Werke zum Lesen, Beten, Entdecken und Weitergeben des Glaubens. Allein oder als Familie, im eigenen Tempo.',
    'Orhar Bible entdecken','Unsere Apps entdecken','Lesen und beten','Spielen und weitergeben','Hören und innehalten',
    'Unsere Apps','Ein Licht, drei Wege.','Ein Begleiter für dein Glaubensleben.','Biblische Geschichten werden in deinen Händen lebendig.',
    'Raum für Stille schaffen.','Instrumentale Kompositionen begleiten das Lesen, das Gebet oder einen stillen Moment. Wähle ein Werk und nimm dir Zeit zum Zuhören.',
    'Die Klangdemo entdecken','Geschichten zum Anschauen und Teilen.','Entdecke Orhar Quest im offiziellen Trailer. Spiele das Video hier ab, wenn du bereit bist.','Alle Videos','Video abspielen',
    'Ein Licht für jeden Schritt.','ORHAR verbindet Licht und Berg. Die offene Bibel, der goldene Weg und der Gipfel im Zeichen stehen für eine Überzeugung: Das Wort kann jeden Schritt im Alltag erhellen.',
    'Das ORHAR-Universum wächst.','Alle Neuigkeiten','Ein paar Antworten vor dem Start.',
    'Was ist ORHAR?','ORHAR ist eine unabhängige Marke, die Apps und Werke zum Bibellesen, Beten und Entdecken biblischer Geschichten entwickelt.',
    'Sind die Apps schon verfügbar?','Orhar Quest befindet sich im internen Test. Orhar Bible und Orhar TTS sind fertig und gehen bald in den internen Test. Abonniere die ORHAR-Neuigkeiten, um vom Start zu erfahren.'
  ],
  it: [
    'La Montagna di Luce','La Parola al cuore di ogni giorno.',
    'Applicazioni e creazioni per leggere, pregare, scoprire e trasmettere la fede. Da soli o in famiglia, al proprio ritmo.',
    'Scopri Orhar Bible','Esplora le nostre applicazioni','Leggere e pregare','Giocare e trasmettere','Ascoltare e contemplare',
    'Le nostre applicazioni','Una stessa luce, tre cammini.','Un compagno per la tua vita di fede.','I racconti biblici prendono vita nelle tue mani.',
    'Fare spazio al silenzio.','Composizioni strumentali per accompagnare la lettura, la preghiera o un momento di raccoglimento. Scegli un’opera e prenditi il tempo di ascoltare.',
    'Esplora la demo sonora','Storie da guardare e condividere.','Scopri Orhar Quest nel trailer ufficiale. Guarda il video qui quando desideri.','Tutti i video','Riproduci il video',
    'Una luce per ogni passo.','ORHAR unisce la luce e la montagna. La Bibbia aperta, il sentiero dorato e la vetta del suo emblema esprimono una convinzione: la Parola può illuminare ogni passo quotidiano.',
    'L’universo ORHAR cresce.','Tutte le novità','Qualche risposta prima di iniziare.',
    'Che cos’è ORHAR?','ORHAR è un marchio indipendente che sviluppa applicazioni e creazioni per leggere la Bibbia, pregare e scoprire i racconti biblici.',
    'Le applicazioni sono già disponibili?','Orhar Quest è in test interno. Orhar Bible e Orhar TTS sono pronte e passeranno presto al test interno. Iscriviti alle novità ORHAR per essere informato del lancio.'
  ],
  pt: [
    'A Montanha de Luz','A Palavra no coração de cada dia.',
    'Aplicações e criações para ler, rezar, descobrir e transmitir a fé. A sós ou em família, ao seu ritmo.',
    'Descobrir Orhar Bible','Explorar as nossas aplicações','Ler e rezar','Jogar e transmitir','Ouvir e contemplar',
    'As nossas aplicações','Uma mesma luz, três caminhos.','Um companheiro para a sua vida de fé.','As histórias bíblicas ganham vida nas suas mãos.',
    'Dar espaço ao silêncio.','Composições instrumentais para acompanhar a leitura, a oração ou um momento de recolhimento. Escolha uma obra e reserve tempo para ouvir.',
    'Explorar a demo sonora','Histórias para ver e partilhar.','Descubra Orhar Quest no trailer oficial. Veja o vídeo aqui quando quiser.','Todos os vídeos','Reproduzir vídeo',
    'Uma luz para cada passo.','ORHAR une a luz e a montanha. A Bíblia aberta, o caminho dourado e o cume do seu emblema exprimem uma convicção: a Palavra pode iluminar cada passo do quotidiano.',
    'O universo ORHAR cresce.','Todas as novidades','Algumas respostas antes de começar.',
    'O que é ORHAR?','ORHAR é uma marca independente que desenvolve aplicações e criações para ler a Bíblia, rezar e descobrir as histórias bíblicas.',
    'As aplicações já estão disponíveis?','Orhar Quest está em teste interno. Orhar Bible e Orhar TTS estão prontas e passam em breve a teste interno. Subscreva as novidades ORHAR para ser informado do lançamento.'
  ],
  pl: [
    'Góra Światła','Słowo w sercu codzienności.',
    'Aplikacje i dzieła, które pomagają czytać, modlić się, odkrywać i przekazywać wiarę. Samemu lub z rodziną, we własnym tempie.',
    'Odkryj Orhar Bible','Poznaj nasze aplikacje','Czytać i modlić się','Grać i przekazywać','Słuchać i kontemplować',
    'Nasze aplikacje','Jedno światło, trzy drogi.','Towarzysz twojego życia w wierze.','Biblijne opowieści ożywają w twoich rękach.',
    'Zrób miejsce na ciszę.','Kompozycje instrumentalne towarzyszą czytaniu, modlitwie lub chwili skupienia. Wybierz utwór i znajdź czas na słuchanie.',
    'Odkryj demo dźwiękowe','Historie do oglądania i dzielenia się.','Poznaj Orhar Quest w oficjalnym zwiastunie. Odtwórz film tutaj, kiedy zechcesz.','Wszystkie filmy','Odtwórz film',
    'Światło na każdy krok.','ORHAR łączy światło i górę. Otwarta Biblia, złota ścieżka i szczyt w jego znaku wyrażają przekonanie: Słowo może rozświetlać każdy krok codzienności.',
    'Uniwersum ORHAR się rozwija.','Wszystkie aktualności','Kilka odpowiedzi na początek.',
    'Czym jest ORHAR?','ORHAR to niezależna marka tworząca aplikacje i dzieła do czytania Biblii, modlitwy i odkrywania biblijnych opowieści.',
    'Czy aplikacje są już dostępne?','Orhar Quest jest w testach wewnętrznych. Orhar Bible i Orhar TTS są gotowe i wkrótce trafią do testów wewnętrznych. Zapisz się na wiadomości ORHAR, aby poznać datę ich premiery.'
  ]
};
const ttsTitle = {"fr": "Votre téléphone lit à voix haute.", "en": "Your phone, reading aloud.", "es": "Tu teléfono, leyendo en voz alta.", "de": "Dein Telefon liest vor.", "it": "Il tuo telefono legge ad alta voce.", "pt": "O teu telemóvel a ler em voz alta.", "pl": "Twój telefon czyta na głos."};
export const brandContent = Object.fromEntries(Object.entries(translations).map(([code, values]) => {
  if (values.length !== fields.length) throw new Error(`Incomplete brand translation: ${code}`);
  return [code, {...Object.fromEntries(fields.map((key,index) => [key,values[index]])), ttsTitle: ttsTitle[code]}];
}));

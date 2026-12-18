(function () {
  let sharedChromeData = null;
  const supportedLanguages = ['en','fr','es','de','it','pt','pl'];
  const languageNames = { en:'🇬🇧 EN', fr:'🇫🇷 FR', es:'🇪🇸 ES', de:'🇩🇪 DE', it:'🇮🇹 IT', pt:'🇵🇹 PT', pl:'🇵🇱 PL' };
  const uiStrings = {
    skip: { en: 'Skip to content', fr: 'Aller au contenu', es: 'Ir al contenido', de: 'Zum Inhalt springen', it: 'Vai al contenuto', pt: 'Ir para o conteúdo', pl: 'Przejdź do treści' },
    language: { en: 'Language', fr: 'Langue', es: 'Idioma', de: 'Sprache', it: 'Lingua', pt: 'Idioma', pl: 'Język' },
    menu: { en: 'Menu', fr: 'Menu', es: 'Menú', de: 'Menü', it: 'Menu', pt: 'Menu', pl: 'Menu' }
  };
  const ui = (key, code) => (uiStrings[key] && (uiStrings[key][code] || uiStrings[key].en)) || '';
  const initialLocale = (() => {
    const pathLocale = location.pathname.match(/^\/(en|fr|es|de|it|pt|pl)\//)?.[1];
    const actionLocale = /^\/action(?:\.html)?$/.test(location.pathname) ? new URLSearchParams(location.search).get('lang') : null;
    const stored = localStorage.getItem('orhar_lang');
    const browser = navigator.language.slice(0,2);
    return (supportedLanguages.includes(actionLocale) ? actionLocale : null) || pathLocale || (supportedLanguages.includes(stored) ? stored : supportedLanguages.includes(browser) ? browser : 'en');
  })();
  const themeModeLabels = {
    en: ['Switch to dark mode', 'Switch to light mode'],
    fr: ['Passer en mode sombre', 'Passer en mode clair'],
    es: ['Cambiar a modo oscuro', 'Cambiar a modo claro'],
    de: ['In den Dunkelmodus wechseln', 'In den Hellmodus wechseln'],
    it: ['Passa alla modalità scura', 'Passa alla modalità chiara'],
    pt: ['Mudar para modo escuro', 'Mudar para modo claro'],
    pl: ['Przełącz na tryb ciemny', 'Przełącz na tryb jasny']
  };
  const storedThemeMode = localStorage.getItem('orhar_theme_mode');
  const preferredThemeMode = storedThemeMode || (window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  function syncThemeModeButton(button, mode) {
    const code = document.documentElement.lang || initialLocale;
    const labels = themeModeLabels[code] || themeModeLabels.en;
    button.setAttribute('aria-label', mode === 'dark' ? labels[1] : labels[0]);
    button.setAttribute('aria-pressed', String(mode === 'dark'));
    const icon = button.querySelector('span') || button;
    icon.textContent = mode === 'dark' ? '☀' : '☾';
  }
  function setThemeMode(mode, persist = true) {
    const safeMode = mode === 'dark' ? 'dark' : 'light';
    document.documentElement.dataset.theme = safeMode;
    if (persist) localStorage.setItem('orhar_theme_mode', safeMode);
    document.querySelectorAll('[data-mode-toggle]').forEach(button => syncThemeModeButton(button, safeMode));
  }
  function createThemeModeButton() {
    const button = document.createElement('button');
    button.className = 'mode-toggle';
    button.dataset.modeToggle = '';
    button.type = 'button';
    button.innerHTML = '<span aria-hidden="true">☾</span>';
    return button;
  }
  setThemeMode(preferredThemeMode, false);

  // Bring the legacy utility pages onto the same header structure as the localized site.
  const legacyHeader = document.querySelector('body > header:not(.site-header)');
  if (legacyHeader) {
    const brand = legacyHeader.querySelector('.logo-container');
    const nav = legacyHeader.querySelector('nav');
    let languageSelect = legacyHeader.querySelector('select');
    if (brand && nav) {
      if (!languageSelect) {
        languageSelect = document.createElement('select');
        languageSelect.id = 'langSwitch';
        languageSelect.className = 'lang-select';
        languageSelect.setAttribute('aria-label', ui('language', initialLocale));
        languageSelect.innerHTML = supportedLanguages.map(code => `<option value="${code}">${languageNames[code]}</option>`).join('');
        languageSelect.value = initialLocale;
        languageSelect.addEventListener('change', () => {
          localStorage.setItem('orhar_lang', languageSelect.value);
          if (/^\/action(?:\.html)?$/.test(location.pathname)) {
            const params = new URLSearchParams(location.search);
            params.set('lang', languageSelect.value);
            location.search = params.toString();
          } else {
            translateNotFound(languageSelect.value);
            renderFooter();
          }
        });
      }
      brand.classList.add('brand');
      const logo = brand.querySelector('img');
      if (logo) logo.alt = '';
      const brandLabel = brand.querySelector('.logo-text');
      if (brandLabel) brandLabel.classList.add('brand-name');
      nav.classList.add('nav');
      nav.dataset.nav = '';
      languageSelect.classList.add('language');
      languageSelect.setAttribute('aria-label', ui('language', initialLocale));
      const inner = document.createElement('div');
      inner.className = 'header-inner';
      const menuButton = document.createElement('button');
      menuButton.className = 'menu-button';
      menuButton.dataset.menu = '';
      menuButton.setAttribute('aria-label', ui('menu', initialLocale));
      menuButton.setAttribute('aria-expanded', 'false');
      menuButton.type = 'button';
      menuButton.textContent = '☰';
      const modeButton = createThemeModeButton();
      legacyHeader.className = 'site-header';
      legacyHeader.replaceChildren(inner);
      inner.append(brand, nav, languageSelect, modeButton, menuButton);
      const main = document.querySelector('main');
      if (main && !main.id) main.id = 'main';
      if (!document.querySelector('.skip-link') && main) {
        const skip = document.createElement('a');
        skip.className = 'skip-link'; skip.href = '#main';
        skip.textContent = ui('skip', initialLocale);
        document.body.prepend(skip);
      }
    }
  }

  document.querySelectorAll('[data-mode-toggle]').forEach(button => {
    syncThemeModeButton(button, document.documentElement.dataset.theme || preferredThemeMode);
  });
  document.addEventListener('click', event => {
    const button = event.target.closest?.('[data-mode-toggle]');
    if (!button) return;
    event.preventDefault();
    const current = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
    setThemeMode(current === 'dark' ? 'light' : 'dark');
  });

  const menu = document.querySelector('[data-menu]');
  const nav = document.querySelector('[data-nav]');
  if (menu && nav) {
    menu.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      menu.setAttribute('aria-expanded', String(open));
    });
    nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
      nav.classList.remove('open');
      menu.setAttribute('aria-expanded', 'false');
    }));
  }

  const language = document.querySelector('[data-language]');
  if (language) {
    language.addEventListener('change', event => {
      const code = event.target.value;
      localStorage.setItem('orhar_lang', code);
      const current = window.location.pathname.match(/^\/(en|fr|es|de|it|pt|pl)\/(preview|app|actuality|appdemo|quest|bible|tts|videos)(?:\.html)?\/?$/);
      window.location.href = current ? `/${code}/${current[2]}` : `/${code}/`;
    });
  }

  document.addEventListener('click', event => {
    document.querySelectorAll('[data-app-menu][open]').forEach(menu => {
      if (!menu.contains(event.target) || event.target.closest('a')) menu.open = false;
    });
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    document.querySelectorAll('[data-app-menu][open]').forEach(menu => {
      menu.open = false;
      menu.querySelector('summary').focus();
    });
  });
  if (document.body.classList.contains('brand-home') && /^#(experience|daily|features|story|anchors)$/.test(location.hash)) {
    location.replace(`/${initialLocale}/bible${location.hash}`);
  }

  document.querySelectorAll('[data-season-carousel]').forEach(carousel => {
    const track = carousel.querySelector('[data-season-track]');
    const cards = [...track.children];
    const prev = carousel.querySelector('[data-season-prev]');
    const next = carousel.querySelector('[data-season-next]');
    const toggle = carousel.querySelector('[data-season-toggle]');
    const count = carousel.querySelector('[data-season-count]');
    const loop = carousel.dataset.loop === 'true';
    const autoplay = carousel.querySelector('[data-season-autoplay]');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const delay = Number(carousel.dataset.autoplayDelay) || 7000;
    let timer = null;
    let inView = !('IntersectionObserver' in window);
    let hovered = false;
    let interacting = false;
    let userPaused = reducedMotion.matches;
    const motion = () => reducedMotion.matches ? 'instant' : 'smooth';
    const stride = () => cards[0].getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap);
    const pageSize = () => Math.max(1, Math.round((track.clientWidth + parseFloat(getComputedStyle(track).columnGap)) / stride()));
    function updateSeasonControls() {
      const expanded = carousel.dataset.expanded === 'true';
      const first = Math.min(cards.length - 1, Math.round(track.scrollLeft / stride()));
      const last = Math.min(cards.length, first + pageSize());
      const visible = first + 1 === last ? `${last}` : `${first + 1}–${last}`;
      const label = expanded ? `${cards.length} / ${cards.length}` : `${visible} / ${cards.length}`;
      if (count.textContent !== label) count.textContent = label;
      prev.disabled = expanded || (!loop && track.scrollLeft <= 2);
      next.disabled = expanded || (!loop && track.scrollLeft + track.clientWidth >= track.scrollWidth - 2);
    }
    function moveSeasons(direction, step = pageSize()) {
      const maximum = track.scrollWidth - track.clientWidth;
      if (loop && direction > 0 && track.scrollLeft >= maximum - 2) { track.scrollTo({ left: 0, behavior: 'auto' }); return; }
      if (loop && direction < 0 && track.scrollLeft <= 2) { track.scrollTo({ left: maximum, behavior: 'auto' }); return; }
      track.scrollBy({ left: direction * stride() * step, behavior: motion() });
    }
    function canAutoplay() {
      const focused = carousel.contains(document.activeElement) && document.activeElement !== autoplay;
      return autoplay && !userPaused && inView && !document.hidden && !hovered && !interacting && !focused && carousel.dataset.expanded !== 'true' && track.scrollWidth > track.clientWidth + 2;
    }
    function syncAutoplay() {
      clearTimeout(timer);
      timer = null;
      const running = Boolean(canAutoplay());
      carousel.dataset.autoplayState = running ? 'playing' : 'paused';
      count.setAttribute('aria-live', running ? 'off' : 'polite');
      if (autoplay) {
        autoplay.setAttribute('aria-pressed', String(userPaused));
        autoplay.setAttribute('aria-label', userPaused ? autoplay.dataset.resumeDescription : autoplay.dataset.pauseDescription);
        autoplay.querySelector('[data-autoplay-label]').textContent = userPaused ? autoplay.dataset.resumeLabel : autoplay.dataset.pauseLabel;
        autoplay.querySelector('[data-autoplay-icon]').textContent = userPaused ? '▶' : 'Ⅱ';
        autoplay.disabled = carousel.dataset.expanded === 'true';
      }
      if (running) timer = setTimeout(() => {
        if (canAutoplay()) moveSeasons(1, 1);
        syncAutoplay();
      }, delay);
    }
    autoplay?.addEventListener('click', () => { userPaused = !userPaused; syncAutoplay(); });
    prev.addEventListener('click', () => { moveSeasons(-1); syncAutoplay(); });
    next.addEventListener('click', () => { moveSeasons(1); syncAutoplay(); });
    toggle.addEventListener('click', () => {
      const expanded = carousel.dataset.expanded !== 'true';
      carousel.dataset.expanded = String(expanded);
      toggle.setAttribute('aria-expanded', String(expanded));
      toggle.textContent = expanded ? toggle.dataset.collapseLabel : toggle.dataset.expandLabel;
      track.scrollLeft = 0;
      updateSeasonControls();
      syncAutoplay();
    });
    track.addEventListener('keydown', event => {
      if (carousel.dataset.expanded === 'true' || event.target !== track) return;
      if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) {
        event.preventDefault();
        if (event.key === 'Home' || event.key === 'End') {
          track.scrollTo({ left: event.key === 'Home' ? 0 : track.scrollWidth, behavior: motion() });
        } else moveSeasons(event.key === 'ArrowLeft' ? -1 : 1);
        syncAutoplay();
      }
    });
    track.addEventListener('scroll', updateSeasonControls, { passive: true });
    track.addEventListener('pointerenter', event => { if (event.pointerType !== 'touch') { hovered = true; syncAutoplay(); } });
    track.addEventListener('pointerleave', () => { hovered = false; syncAutoplay(); });
    track.addEventListener('pointerdown', () => { interacting = true; syncAutoplay(); }, { passive: true });
    const endInteraction = () => { if (interacting) { interacting = false; syncAutoplay(); } };
    window.addEventListener('pointerup', endInteraction, { passive: true });
    window.addEventListener('pointercancel', endInteraction, { passive: true });
    track.addEventListener('wheel', syncAutoplay, { passive: true });
    carousel.addEventListener('focusin', syncAutoplay);
    carousel.addEventListener('focusout', () => queueMicrotask(syncAutoplay));
    document.addEventListener('visibilitychange', syncAutoplay);
    reducedMotion.addEventListener('change', () => { if (reducedMotion.matches) userPaused = true; syncAutoplay(); });
    if ('IntersectionObserver' in window) new IntersectionObserver(entries => {
      inView = entries[0].isIntersecting && entries[0].intersectionRatio >= .15;
      syncAutoplay();
    }, { threshold: [0, .15] }).observe(carousel);
    new ResizeObserver(() => { updateSeasonControls(); syncAutoplay(); }).observe(track);
    carousel.querySelector('[data-season-controls]').hidden = false;
    updateSeasonControls();
    syncAutoplay();
  });

  // Keep the preview local; create the third-party player only after a click.
  document.querySelectorAll('[data-youtube-trigger]').forEach(trigger => {
    const videoId = trigger.dataset.videoId;
    if (!/^[\w-]{11}$/.test(videoId || '')) return;
    trigger.addEventListener('click', event => {
      event.preventDefault();
      const player = trigger.closest('[data-youtube-player]');
      if (!player || player.querySelector('iframe')) return;
      const iframe = document.createElement('iframe');
      const params = new URLSearchParams({ autoplay: '1', playsinline: '1', rel: '0', hl: document.documentElement.lang || 'en' });
      iframe.src = `https://www.youtube-nocookie.com/embed/${videoId}?${params}`;
      iframe.title = trigger.dataset.playerTitle || 'Orhar Quest';
      iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      iframe.allowFullscreen = true;
      iframe.referrerPolicy = 'strict-origin-when-cross-origin';
      player.replaceChildren(iframe);
      iframe.focus({ preventScroll: true });
    });
  });
  document.querySelectorAll('[data-trailer-open]').forEach(link => {
    link.addEventListener('click', event => {
      const section = document.getElementById('quest-trailer');
      if (!section) return;
      event.preventDefault();
      section.querySelector('[data-youtube-trigger]')?.click();
      const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';
      section.scrollIntoView({ behavior, block: 'center' });
    });
  });

  const preview = document.querySelector('[data-theme-preview]');
  const themeLabel = document.querySelector('[data-theme-label]');
  const paletteButtons = document.querySelectorAll('.palette button');
  paletteButtons.forEach(button => {
    button.addEventListener('click', () => {
      paletteButtons.forEach(item => item.setAttribute('aria-pressed', 'false'));
      button.setAttribute('aria-pressed', 'true');
      const color = button.dataset.themeColor || button.dataset.theme;
      if (preview && color) preview.style.setProperty('--theme', color);
      if (themeLabel) themeLabel.textContent = button.getAttribute('aria-label') || '';
    });
  });



  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: .1 });
    document.querySelectorAll('.reveal').forEach(item => observer.observe(item));
  } else {
    document.querySelectorAll('.reveal').forEach(item => item.classList.add('visible'));
  }

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker
        .register('/service-worker.js?v=6e90345b27c7794d', { scope: '/', updateViaCache: 'none' })
        .then(registration => registration.update())
        .catch(() => {});
    });
  }

  // Utility pages translate in-place. Keep accessible names in sync with their text.
  const supportCopy = {"en": {"app": "Application", "all": "All ORHAR apps"}, "fr": {"app": "Application", "all": "Toutes les applications ORHAR"}, "es": {"app": "Aplicación", "all": "Todas las aplicaciones ORHAR"}, "de": {"app": "Anwendung", "all": "Alle ORHAR-Apps"}, "it": {"app": "Applicazione", "all": "Tutte le applicazioni ORHAR"}, "pt": {"app": "Aplicação", "all": "Todas as aplicações ORHAR"}, "pl": {"app": "Aplikacja", "all": "Wszystkie aplikacje ORHAR"}};
  const utilityTitles = {"en": ["Contact & Support", "Privacy Policy", "Terms of Use", "Licenses", "Delete account", "Voice credits"], "fr": ["Contact et assistance", "Politique de confidentialité", "Conditions d’utilisation", "Licences", "Supprimer le compte", "Crédits des voix"], "es": ["Contacto y asistencia", "Política de privacidad", "Condiciones de uso", "Licencias", "Eliminar la cuenta", "Créditos de las voces"], "de": ["Kontakt und Hilfe", "Datenschutzerklärung", "Nutzungsbedingungen", "Lizenzen", "Konto löschen", "Stimmen und Lizenzen"], "it": ["Contatti e assistenza", "Informativa sulla privacy", "Condizioni d’uso", "Licenze", "Elimina account", "Crediti delle voci"], "pt": ["Contacto e apoio", "Política de privacidade", "Termos de utilização", "Licenças", "Eliminar conta", "Créditos das vozes"], "pl": ["Kontakt i pomoc", "Polityka prywatności", "Warunki użytkowania", "Licencje", "Usuń konto", "Autorzy głosów"]};
  const syncLanguageLabels = () => {
    const code = document.documentElement.lang || initialLocale;
    document.querySelectorAll('#langSwitch').forEach(select => select.setAttribute('aria-label', ui('language', code)));
    document.querySelectorAll('[data-mode-toggle]').forEach(button => syncThemeModeButton(button, document.documentElement.dataset.theme));
    const support = supportCopy[code] || supportCopy.en;
    const appLabel = document.querySelector('[data-support-app-label]');
    if (appLabel) appLabel.textContent = support.app;
    const allApps = document.querySelector('#formApp option[value=all]');
    if (allApps) allApps.textContent = support.all;
    const utility = ['contact','privacy','terms','licenses','delete-account','voice-credits'].indexOf(location.pathname.replace(/^\//,'').replace(/\.html$/,''));
    if (utility >= 0) {
      document.title = `${(utilityTitles[code] || utilityTitles.en)[utility]} — ORHAR`;
      document.querySelectorAll('meta[property="og:title"],meta[name="twitter:title"]').forEach(meta => meta.content = document.title);
    }
    const skip = document.querySelector('.skip-link');
    if (skip) skip.textContent = ui('skip', code);
    document.querySelectorAll('[data-menu]').forEach(button => button.setAttribute('aria-label', ui('menu', code)));
  };
  new MutationObserver(syncLanguageLabels).observe(document.documentElement, {attributes:true, attributeFilter:['lang']});
  syncLanguageLabels();

  // Seamless AJAX submission for homepage newsletter forms
  // Cloudflare Turnstile (anti-bot), loaded only when a visitor touches a newsletter form.
  const TURNSTILE_SITE_KEY = '0x4AAAAAAFMVt8uD6diwsjV6';
  let turnstileScript;
  function loadTurnstile() {
    if (window.turnstile) return Promise.resolve();
    if (!turnstileScript) {
      turnstileScript = new Promise((resolve, reject) => {
        const el = document.createElement('script');
        el.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
        el.async = true; el.onload = resolve; el.onerror = reject;
        document.head.appendChild(el);
      });
    }
    return turnstileScript;
  }
  function ensureTurnstile(form) {
    if (form.dataset.tsReady) return;
    form.dataset.tsReady = '1';
    const box = document.createElement('div');
    box.className = 'home-turnstile';
    box.style.cssText = 'margin:10px 0;';
    const btn = form.querySelector('button[type="submit"]');
    form.insertBefore(box, btn || null);
    loadTurnstile().then(() => {
      form.dataset.tsId = window.turnstile.render(box, {
        sitekey: TURNSTILE_SITE_KEY, theme: 'auto',
        callback: token => { form.dataset.tsToken = token; },
        'expired-callback': () => { form.dataset.tsToken = ''; },
        'error-callback': () => { form.dataset.tsToken = ''; }
      });
    }).catch(() => { form.dataset.tsReady = ''; });
  }

  async function submitNewsletterToFirebase(email, language = 'en', source = 'homepage', turnstileToken = '') {
    const endpoint = 'https://us-central1-parobible-app.cloudfunctions.net/subscribeNewsletter';
    const payload = {
      email: email.trim().toLowerCase().slice(0, 150),
      language: (language || 'en').slice(0, 10),
      source: source.slice(0, 50),
      turnstileToken: String(turnstileToken || '').slice(0, 2048)
    };
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err?.error || `HTTP ${res.status}`);
    }
    return await res.json();
  }

  document.querySelectorAll('.home-newsletter-form').forEach(form => {
    const requestedApp = new URLSearchParams(location.search).get('app');
    const app = form.elements.namedItem('app');
    if (app && ['orhar-bible','orhar-quest','orhar-tts'].includes(requestedApp)) app.value = requestedApp;
    form.addEventListener('focusin', () => ensureTurnstile(form), { once: true });
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const submitBtn = form.querySelector('button[type="submit"]');
      const originalBtnText = submitBtn ? submitBtn.textContent : '';
      const lang = form.querySelector('input[name="language"]')?.value || 'en';
      const emailInput = form.querySelector('input[name="email"]');
      const email = emailInput ? emailInput.value.trim() : '';
      
      const sendingLabels = {
        en: 'Sending...', fr: 'Envoi en cours...', es: 'Enviando...',
        de: 'Wird gesendet...', it: 'Invio in corso...', pt: 'Enviando...', pl: 'Wysyłanie...'
      };
      const successLabels = {
        en: '✓ Subscribed! A confirmation email is on its way.',
        fr: '✓ Inscription enregistrée ! Un e-mail de confirmation vous a été envoyé.',
        es: '✓ ¡Suscripción registrada! Te hemos enviado un correo de confirmación.',
        de: '✓ Angemeldet! Eine Bestätigungs-E-Mail ist unterwegs.',
        it: '✓ Iscrizione registrata! Ti abbiamo inviato un’e-mail di conferma.',
        pt: '✓ Subscrição registada! Enviámos-lhe um e-mail de confirmação.',
        pl: '✓ Zapisano! Wysłaliśmy wiadomość z potwierdzeniem.'
      };
      const verifyLabels = {
        en: 'Please complete the anti-bot check, then try again.',
        fr: 'Veuillez valider la vérification anti-robot, puis réessayer.',
        es: 'Completa la verificación antirrobot y vuelve a intentarlo.',
        de: 'Bitte schließen Sie die Roboter-Prüfung ab und versuchen Sie es erneut.',
        it: 'Completa la verifica anti-robot e riprova.',
        pt: 'Conclua a verificação anti-robô e tente novamente.',
        pl: 'Wykonaj weryfikację antybotową i spróbuj ponownie.'
      };
      const errorLabels = {
        en: 'Error. Please try again.',
        fr: 'Erreur. Veuillez réessayer.',
        es: 'Error. Inténtelo de nuevo.',
        de: 'Fehler. Bitte versuchen Sie es erneut.',
        it: 'Errore. Riprova.',
        pt: 'Erro. Tente novamente.',
        pl: 'Błąd. Spróbuj ponownie.'
      };

      if (!email) return;

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = sendingLabels[lang] || sendingLabels.en;
      }

      try {
        ensureTurnstile(form);
        if (!form.dataset.tsToken) {
          if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = originalBtnText; }
          alert(verifyLabels[lang] || verifyLabels.en);
          return;
        }
        const app = form.elements.namedItem('app')?.value || 'all';
        const platform = form.elements.namedItem('platform')?.value || 'all';
        await submitNewsletterToFirebase(email, lang, `web:${app}:${platform}`, form.dataset.tsToken);
        form.innerHTML = `<div class="newsletter-success" role="status" style="padding:12px 18px;background:rgba(213,183,125,.18);border:1px solid rgba(213,183,125,.45);border-radius:12px;color:inherit;font-weight:600;font-size:.95rem;text-align:center;">${successLabels[lang] || successLabels.en}</div>`;
      } catch (err) {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = originalBtnText;
        }
        alert(errorLabels[lang] || errorLabels.en);
      }
    });
  });

  // SianAQuiz Interactive Demo Controller (Multi-question from real bundle)
  (function initQuizDemo() {
    const card = document.getElementById('quizCard');
    const bundleEl = document.getElementById('quizBundleData');
    if (!card || !bundleEl) return;

    let questions = [];
    try {
      questions = JSON.parse(bundleEl.textContent);
    } catch (_) {
      return;
    }
    if (!questions.length) return;

    const lang = card.getAttribute('data-lang') || 'en';
    const sectionNameEl = document.getElementById('quizSectionName');
    const themeNameEl = document.getElementById('quizThemeName');
    const subThemeNameEl = document.getElementById('quizSubThemeName');
    const idBadgeEl = document.getElementById('quizIdBadge');
    const diffBadgeEl = document.getElementById('quizDiffBadge');
    const refBadgeEl = document.getElementById('quizRefBadge');
    const counterEl = document.getElementById('quizCounter');
    const questionEl = document.getElementById('quizQuestion');
    const optionsListEl = document.getElementById('quizOptionsList');
    const feedbackEl = document.getElementById('quizFeedback');
    const scoreBadgeEl = document.getElementById('quizScoreBadge');
    const feedbackHeaderEl = document.getElementById('quizFeedbackHeader');
    const feedbackScorePillEl = document.getElementById('quizFeedbackScorePill');
    const feedbackExpEl = document.getElementById('quizFeedbackExp');
    const nextBtn = document.getElementById('quizNextBtn');
    const soundBtn = document.getElementById('quizSoundToggle');
    const soundIcon = document.getElementById('quizSoundIcon');

    let currentIndex = 0;
    let answered = false;
    let soundEnabled = true;
    let correctCount = 0;
    let answeredCount = 0;
    const answeredIndices = new Set();

    const scoreLabels = {
      fr: 'Note :',
      en: 'Score:',
      es: 'Nota:',
      de: 'Note:',
      it: 'Voto:',
      pt: 'Nota:',
      pl: 'Wynik:'
    };
    const scoreLabel = scoreLabels[lang] || scoreLabels.en;

    const diffNames = {
      fr: { beginner: 'Débutant', intermediate: 'Intermédiaire', advanced: 'Avancé' },
      en: { beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced' },
      es: { beginner: 'Principiante', intermediate: 'Intermedio', advanced: 'Avanzado' },
      de: { beginner: 'Anfänger', intermediate: 'Mittelstufe', advanced: 'Fortgeschritten' },
      it: { beginner: 'Principiante', intermediate: 'Intermedio', advanced: 'Avanzato' },
      pt: { beginner: 'Iniciante', intermediate: 'Intermediário', advanced: 'Avançado' },
      pl: { beginner: 'Początkujący', intermediate: 'Średniozaawansowany', advanced: 'Zaawansowany' }
    };
    const diffMap = diffNames[lang] || diffNames.en;

    let correctAudio = null;
    let wrongAudio = null;
    try {
      correctAudio = new Audio('/assets/sounds/correct.mp3');
      wrongAudio = new Audio('/assets/sounds/wrong.mp3');
      correctAudio.preload = 'auto';
      wrongAudio.preload = 'auto';
    } catch (_) {}

    if (soundBtn) {
      soundBtn.addEventListener('click', function () {
        soundEnabled = !soundEnabled;
        soundBtn.classList.toggle('is-muted', !soundEnabled);
        if (soundIcon) {
          soundIcon.className = soundEnabled ? 'fa-solid fa-volume-high' : 'fa-solid fa-volume-xmark';
        }
      });
    }

    function renderCurrentQuestion() {
      const q = questions[currentIndex];
      answered = false;

      if (sectionNameEl) sectionNameEl.textContent = q.sectionName || q.sectionCode;
      if (themeNameEl) themeNameEl.textContent = q.themeName || q.themeCode;
      if (subThemeNameEl) subThemeNameEl.textContent = q.subThemeName || q.subThemeCode;
      if (idBadgeEl) idBadgeEl.textContent = `Quiz #${q.id}`;
      if (diffBadgeEl) diffBadgeEl.textContent = diffMap[q.difficulty] || q.difficulty;
      if (counterEl) counterEl.textContent = `${currentIndex + 1} / ${questions.length}`;
      if (questionEl) questionEl.textContent = q.question;

      if (feedbackEl) feedbackEl.style.display = 'none';

      if (optionsListEl) {
        optionsListEl.innerHTML = q.answers.map((ans, idx) => `
          <button type="button" class="quiz-option-btn" data-correct="${ans.correct}" data-index="${idx}">
            <span class="quiz-option-badge">${String.fromCharCode(65 + idx)}</span>
            <span class="quiz-option-text">${ans.text}</span>
            <span class="quiz-option-icon" aria-hidden="true"><i class="fa-solid fa-check"></i></span>
          </button>
        `).join('');

        const btns = optionsListEl.querySelectorAll('.quiz-option-btn');
        btns.forEach(btn => {
          btn.addEventListener('click', () => handleChoice(btn, btns, q));
        });
      }
    }

    function handleChoice(btn, allBtns, q) {
      if (answered) return;
      answered = true;

      allBtns.forEach(b => b.disabled = true);
      const isCorrect = btn.getAttribute('data-correct') === 'true';

      if (!answeredIndices.has(currentIndex)) {
        answeredIndices.add(currentIndex);
        answeredCount++;
        if (isCorrect) correctCount++;
      }

      const isGood = answeredCount > 0 ? (correctCount / answeredCount >= 0.5) : true;
      const scoreIconClass = isGood ? 'fa-trophy' : 'fa-seedling';

      if (scoreBadgeEl) {
        scoreBadgeEl.style.display = 'inline-flex';
        scoreBadgeEl.className = 'quiz-score-badge ' + (isGood ? 'is-good' : 'is-grow');
        scoreBadgeEl.innerHTML = `<span>${scoreLabel}</span> <strong>${correctCount}/${answeredCount}</strong> <i class="fa-solid ${scoreIconClass}"></i>`;
      }

      if (feedbackScorePillEl) {
        feedbackScorePillEl.className = 'quiz-feedback-score-pill ' + (isGood ? 'is-good' : 'is-grow');
        feedbackScorePillEl.innerHTML = `<span>${scoreLabel} <strong>${correctCount}/${answeredCount}</strong></span> <i class="fa-solid ${scoreIconClass}"></i>`;
      }

      if (isCorrect) {
        btn.classList.add('is-correct');
        if (soundEnabled && correctAudio) {
          correctAudio.currentTime = 0;
          correctAudio.play().catch(() => {});
        }
        if (feedbackHeaderEl && feedbackEl) {
          feedbackHeaderEl.textContent = feedbackEl.getAttribute('data-correct-title') || '✨ Excellente réponse !';
        }
      } else {
        btn.classList.add('is-wrong');
        allBtns.forEach(b => {
          if (b.getAttribute('data-correct') === 'true') {
            b.classList.add('is-revealed');
          }
        });
        if (soundEnabled && wrongAudio) {
          wrongAudio.currentTime = 0;
          wrongAudio.play().catch(() => {});
        }
        if (feedbackHeaderEl && feedbackEl) {
          feedbackHeaderEl.textContent = feedbackEl.getAttribute('data-wrong-title') || '💡 Regardons la réponse :';
        }
      }

      if (feedbackExpEl) {
        const exactRef = q.verseExactRef || (q.verseBookName ? `${q.verseBookName} (${q.reference})` : q.reference);
        const verseText = q.verseText ? `« ${q.verseText} »` : '';
        feedbackExpEl.innerHTML = `
          <div class="quiz-verse-card">
            <div class="quiz-verse-header">
              <span class="quiz-verse-badge"><i class="fa-solid fa-quote-left"></i> ${exactRef}</span>
            </div>
            ${verseText ? `<blockquote class="quiz-verse-text">${verseText}</blockquote>` : ''}
          </div>
        `;
      }

      if (feedbackEl) feedbackEl.style.display = 'block';
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        currentIndex = (currentIndex + 1) % questions.length;
        renderCurrentQuestion();
      });
    }

    renderCurrentQuestion();
  })();

  // Compact spiritual-books demo: one tradition and one reading view at a time.
  document.querySelectorAll('[data-spiritual-books-demo]').forEach(demo => {
    const traditionTabs = [...demo.querySelectorAll('[data-spiritual-book-select]')];
    const bookPanels = [...demo.querySelectorAll('[data-spiritual-book-panel]')];

    function activateReadingView(panel, viewName) {
      const viewTabs = [...panel.querySelectorAll('[data-spiritual-book-view]')];
      const views = [...panel.querySelectorAll('[data-spiritual-book-view-panel]')];
      viewTabs.forEach(tab => {
        const selected = tab.dataset.spiritualBookView === viewName;
        tab.setAttribute('aria-selected', String(selected));
        tab.tabIndex = selected ? 0 : -1;
      });
      views.forEach(view => { view.hidden = view.dataset.spiritualBookViewPanel !== viewName; });
    }

    function activateBook(index, moveFocus = false) {
      traditionTabs.forEach((tab, tabIndex) => {
        const selected = tabIndex === index;
        tab.setAttribute('aria-selected', String(selected));
        tab.tabIndex = selected ? 0 : -1;
        if (selected && moveFocus) tab.focus();
      });
      bookPanels.forEach((panel, panelIndex) => {
        panel.hidden = panelIndex !== index;
        if (panelIndex === index) activateReadingView(panel, 'details');
      });
    }

    traditionTabs.forEach((tab, index) => {
      tab.addEventListener('click', () => activateBook(index));
      tab.addEventListener('keydown', event => {
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
        event.preventDefault();
        const last = traditionTabs.length - 1;
        const next = event.key === 'Home' ? 0 : event.key === 'End' ? last :
          event.key === 'ArrowRight' ? (index + 1) % traditionTabs.length : (index - 1 + traditionTabs.length) % traditionTabs.length;
        activateBook(next, true);
      });
    });

    bookPanels.forEach(panel => {
      const viewTabs = [...panel.querySelectorAll('[data-spiritual-book-view]')];
      viewTabs.forEach((tab, index) => {
        tab.addEventListener('click', () => activateReadingView(panel, tab.dataset.spiritualBookView));
        tab.addEventListener('keydown', event => {
          if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
          event.preventDefault();
          const next = event.key === 'ArrowRight' ? (index + 1) % viewTabs.length : (index - 1 + viewTabs.length) % viewTabs.length;
          activateReadingView(panel, viewTabs[next].dataset.spiritualBookView);
          viewTabs[next].focus();
        });
      });
    });
  });

  const footerCopy = {
    en: ['The Mountain of Light — Scripture, prayer and growth in one place.','Footer','Gallery','News','Get the app','Contact','Privacy','Terms','Licenses','All rights reserved.'],
    fr: ['La Montagne de Lumière — Écriture, prière et cheminement en un seul lieu.','Pied de page','Galerie','Actualité','Obtenir l’app','Contact','Confidentialité','Conditions','Licences','Tous droits réservés.'],
    es: ['La Montaña de Luz — Escritura, oración y crecimiento en un solo lugar.','Pie de página','Galería','Novedades','Descargar la app','Contacto','Privacidad','Condiciones','Licencias','Todos los derechos reservados.'],
    de: ['Der Berg des Lichts — Schrift, Gebet und Wachstum an einem Ort.','Fußzeile','Galerie','Neuigkeiten','App herunterladen','Kontakt','Datenschutz','Bedingungen','Lizenzen','Alle Rechte vorbehalten.'],
    it: ['La Montagna di Luce — Scrittura, preghiera e crescita in un solo luogo.','Piè di pagina','Galleria','Novità','Scarica l’app','Contatto','Privacy','Condizioni','Licenze','Tutti i diritti riservati.'],
    pt: ['A Montanha da Luz — Escritura, oração e crescimento em um só lugar.','Rodapé','Galeria','Novidades','Baixar o app','Contato','Privacidade','Termos','Licenças','Todos os direitos reservados.'],
    pl: ['Góra Światła — Pismo, modlitwa i rozwój w jednym miejscu.','Stopka','Galeria','Aktualności','Pobierz aplikację','Kontakt','Prywatność','Warunki','Licencje','Wszelkie prawa zastrzeżone.']
  };
  const notFoundCopy = {
    en: ['Home','Gallery','Contact','Page Not Found','The path you are looking for does not exist on this mountain. Perhaps it has been moved, or perhaps it was never here. Either way, the Word remains.','Return Home','Contact Us','Your word is a lamp to my feet and a light to my path.','Psalm 119:105'],
    fr: ['Accueil','Galerie','Contact','Page introuvable','Le chemin que vous cherchez n’existe pas sur cette montagne. Il a peut-être été déplacé, ou n’a jamais existé. Quoi qu’il en soit, la Parole demeure.','Retour à l’accueil','Nous contacter','Ta parole est une lampe à mes pieds et une lumière sur mon sentier.','Psaume 119:105'],
    es: ['Inicio','Galería','Contacto','Página no encontrada','El camino que buscas no existe en esta montaña. Quizá se haya movido o quizá nunca estuvo aquí. En cualquier caso, la Palabra permanece.','Volver al inicio','Contactar','Tu palabra es una lámpara a mis pies y una luz en mi camino.','Salmo 119:105'],
    de: ['Startseite','Galerie','Kontakt','Seite nicht gefunden','Der gesuchte Weg existiert auf diesem Berg nicht. Vielleicht wurde er verschoben oder war nie hier. Das Wort bleibt.','Zur Startseite','Kontakt aufnehmen','Dein Wort ist meines Fußes Leuchte und ein Licht auf meinem Weg.','Psalm 119,105'],
    it: ['Inizio','Galleria','Contatto','Pagina non trovata','Il percorso che cerchi non esiste su questa montagna. Forse è stato spostato o forse non è mai stato qui. In ogni caso, la Parola rimane.','Torna all’inizio','Contattaci','La tua parola è lampada ai miei passi e luce sul mio cammino.','Salmo 119,105'],
    pt: ['Início','Galeria','Contato','Página não encontrada','O caminho que você procura não existe nesta montanha. Talvez tenha sido movido ou talvez nunca tenha estado aqui. De qualquer forma, a Palavra permanece.','Voltar ao início','Fale conosco','A tua palavra é lâmpada para os meus pés e luz para o meu caminho.','Salmo 119:105'],
    pl: ['Strona główna','Galeria','Kontakt','Nie znaleziono strony','Ścieżka, której szukasz, nie istnieje na tej górze. Być może została przeniesiona albo nigdy jej tu nie było. Słowo pozostaje.','Wróć na stronę główną','Skontaktuj się z nami','Twoje słowo jest lampą dla moich stóp i światłem na mojej ścieżce.','Psalm 119,105']
  };
  function translateNotFound(code) {
    const page = document.querySelector('.error-container');
    if (!page) return;
    const t = notFoundCopy[code] || notFoundCopy.en;
    const links = document.querySelector('header .nav')?.querySelectorAll('a');
    if (links?.length >= 3 && !document.querySelector('header .nav[data-shared-navigation]')) {
      [0,1,2].forEach(i => links[i].textContent = t[i]);
      links[0].href = `/${code}/`; links[1].href = `/${code}/preview`; links[2].href = '/contact';
    }
    const logo = document.querySelector('header .logo-container');
    if (logo) logo.href = `/${code}/`;
    const actions = page.querySelectorAll('.button-group a');
    const heading = page.querySelector('h1');
    const paragraphs = page.querySelectorAll('p');
    if (heading) heading.textContent = t[3];
    if (paragraphs[0]) paragraphs[0].textContent = t[4];
    if (actions[0]) { actions[0].href = `/${code}/`; actions[0].lastChild.textContent = ` ${t[5]}`; }
    if (actions[1]) { actions[1].href = '/contact'; actions[1].lastChild.textContent = ` ${t[6]}`; }
    if (paragraphs[1]) paragraphs[1].innerHTML = `“${t[7]}”<br>— ${t[8]}`;
    const skip = document.querySelector('.skip-link');
    if (skip) skip.textContent = ui('skip', code);
    document.documentElement.lang = code;
  }
  if (document.querySelector('.error-container')) translateNotFound(initialLocale);
  const iconPaths = {
    gallery: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/>',
    demo: '<polygon points="5 3 19 12 5 21 5 3"/>',
    news: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 8h7M7 12h7M7 16h10M17 8h1v4h-1"/>',
    app: '<path d="M12 3v12m0 0 4-4m-4 4-4-4M4 17v3h16v-3"/>',
    contact: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m3 6 9 7 9-7"/>',
    privacy: '<path d="M12 2 4 5v6c0 5 3.5 8.5 8 11 4.5-2.5 8-6 8-11V5l-8-3Z"/><path d="m9 12 2 2 4-4"/>',
    terms: '<path d="M8 3h8l4 4v14H4V3h4Zm8 0v4h4M8 12h8M8 16h8"/>',
    licenses: '<path d="M7 3h10l3 3v15H4V3h3Zm10 0v4h3M8 12h8M8 16h6"/>',
    github: '<path d="M9 19c-4 1-4-2-6-2m12 4v-3.9a3.4 3.4 0 0 0-.9-2.6c3-.3 6.2-1.5 6.2-6.8a5.3 5.3 0 0 0-1.5-3.7 4.9 4.9 0 0 0-.1-3.7S17.5 0 15 2a13 13 0 0 0-6 0C6.5 0 5.3.3 5.3.3a4.9 4.9 0 0 0-.1 3.7 5.3 5.3 0 0 0-1.5 3.7c0 5.3 3.2 6.5 6.2 6.8A3.4 3.4 0 0 0 9 17.1V21"/>',
  };
  const svg = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${iconPaths[name]}</svg>`;
  const localeFromPath = location.pathname.match(/^\/(en|fr|es|de|it|pt|pl)\//)?.[1];
  const footerVerseCopy = {
    en: ['Your word is a lamp to my feet, a light on my path.', 'Psalm 119:105'],
    fr: ['Ta parole est une lampe à mes pieds, une lumière sur mon sentier.', 'Psaume 119:105'],
    es: ['Tu palabra es una lámpara a mis pies y una luz en mi camino.', 'Salmo 119:105'],
    de: ['Dein Wort ist meines Fußes Leuchte und ein Licht auf meinem Weg.', 'Psalm 119:105'],
    it: ['La tua parola è lampada ai miei passi, luce sul mio cammino.', 'Salmo 119:105'],
    pt: ['Tua palavra é lâmpada para os meus pés e luz para o meu caminho.', 'Salmo 119:105'],
    pl: ['Twoje słowo jest lampą dla moich stóp i światłem na mojej ścieżce.', 'Psalm 119:105']
  };
  const demoNavCopy = {
    en: 'Demo', fr: 'Démo', es: 'Demo', de: 'Demo', it: 'Demo', pt: 'Demo', pl: 'Demo'
  };
  function buildFooterMarkup() {
    const selectedLocale = document.querySelector('#langSwitch')?.value;
    const sharedSelector = document.querySelector('[data-language]')?.value;
    const preferredLocale = localeFromPath || selectedLocale || sharedSelector || localStorage.getItem('orhar_lang') || navigator.language.slice(0, 2);
    const footerLocale = footerCopy[preferredLocale] ? preferredLocale : 'en';
    const f = footerCopy[footerLocale];
    const v = footerVerseCopy[footerLocale] || footerVerseCopy.en;
    const footerLinks = [
      [`/${footerLocale}/preview`, f[2], 'gallery'],
      [`/${footerLocale}/appdemo`, demoNavCopy[footerLocale] || 'Demo', 'demo'],
      [`/${footerLocale}/actuality`, f[3], 'news'],
      [`/${footerLocale}/app`, f[4], 'app'],
      ['/contact', f[5], 'contact'],
      ['/privacy', f[6], 'privacy'],
      ['/terms', f[7], 'terms'],
      ['/licenses', f[8], 'licenses']
    ];
    return `<div class="section-inner"><div class="footer-grid"><div class="footer-brand"><a class="brand" href="/${footerLocale}/"><img src="/assets/brand/orhar-mark.webp?v=6e90345b27c7794d" alt=""><img class="brand-wordmark" src="/assets/brand/orhar-wordmark.webp?v=6e90345b27c7794d" alt="ORHAR" width="768" height="134"></a><p>${f[0]}</p><p class="footer-verse">« ${v[0]} » <span class="footer-verse-ref">— ${v[1]}</span></p><span class="footer-script">אוֹר הַר · The Mountain of Light</span></div><nav class="footer-links" aria-label="${f[1]}">${footerLinks.map(([url,label,icon]) => `<a href="${url}">${svg(icon)}<span>${label}</span></a>`).join('')}</nav></div><div class="footer-bottom"><span>© 2026 ORHAR. ${f[9]}</span><span>אוֹר הַר</span></div></div>`;
  }
  const footerContainer = document.querySelector('#footer-container');
  const footerElement = document.querySelector('.site-footer') || document.querySelector('body > footer');
  function renderFooter() {
    if (footerElement?.hasAttribute('data-static-footer')) return;
    const code = document.querySelector('#langSwitch')?.value || initialLocale;
    const sharedFooter = sharedChromeData?.[code]?.footer;
    if (sharedFooter) {
      if (footerContainer) footerContainer.innerHTML = `<footer class="site-footer unified-footer" data-unified-footer>${sharedFooter}</footer>`;
      else if (footerElement) { footerElement.className = 'site-footer unified-footer'; footerElement.innerHTML = sharedFooter; }
      return;
    }
    if (footerContainer) {
      footerContainer.innerHTML = `<footer class="site-footer unified-footer" data-unified-footer>${buildFooterMarkup()}</footer>`;
    } else if (footerElement) {
      footerElement.className = 'site-footer unified-footer';
      footerElement.dataset.unifiedFooter = '';
      footerElement.innerHTML = buildFooterMarkup();
    }
  }
  if (footerContainer) {
    new MutationObserver(() => {
      if (footerContainer.children.length !== 1 || !footerContainer.firstElementChild?.hasAttribute('data-unified-footer')) renderFooter();
    }).observe(footerContainer, { childList: true });
  }
  document.querySelector('#langSwitch')?.addEventListener('change', renderFooter);
  document.querySelector('[data-language]')?.addEventListener('change', renderFooter);
  renderFooter();

  // Utility pages keep their forms and translations; use the same public navigation.
  if (legacyHeader && !/^\/action(?:\.html)?$/.test(location.pathname)) {
    function applySharedChrome() {
      const code = document.querySelector('#langSwitch')?.value || initialLocale;
      const markup = sharedChromeData?.[code];
      const nav = legacyHeader.querySelector('[data-nav]');
      if (markup && nav) {
        nav.innerHTML = markup.navigation;
        nav.dataset.sharedNavigation = '';
        nav.classList.remove('nav-links');
      }
      renderFooter();
    }
    const chromeReady = fetch('/data/site-chrome.json?v=6e90345b27c7794d').then(response => response.ok ? response.json() : null).then(data => {
      sharedChromeData = data;
      if (data) applySharedChrome();
    }).catch(() => {});
    document.querySelector('#langSwitch')?.addEventListener('change', () => chromeReady.then(applySharedChrome));
  }

  // Accordion exclusive behavior: close other open items when one is opened
  document.addEventListener('toggle', function(e) {
    if (e.target && e.target.tagName === 'DETAILS' && e.target.classList.contains('faq-item') && e.target.open) {
      const container = e.target.closest('.faq-accordion') || e.target.parentElement;
      if (container) {
        container.querySelectorAll('details.faq-item[open]').forEach(function(item) {
          if (item !== e.target) item.removeAttribute('open');
        });
      }
    }
  }, true);
})();

// Keep the sticky application sub-navigation right under the header, whatever its height.
(() => {
  const header = document.querySelector('.site-header');
  const productNav = document.querySelector('.product-nav');
  if (!header || !productNav) return;
  const place = () => {
    document.documentElement.style.setProperty('--site-header-height', `${header.offsetHeight}px`);
    document.documentElement.style.scrollPaddingTop = `${header.offsetHeight + productNav.offsetHeight + 14}px`;
  };
  place();
  new ResizeObserver(place).observe(header);
})();

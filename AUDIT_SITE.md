# Audit complet du site orhar.com — 17/12/2026

Auteur : Claude (session du 17/12). Dépôt : `OrharWebsite/repo` (branche `main` = site publié, GitHub Pages, remote `Instiledge/orhar`).
Document destiné à la reprise par Codex. Lire avec `PASSATION_CODEX_2026-12-17.md` (règles, état) et `RAPPORT_PROGRESSION_2026-12-17.md` (historique).

## 1. Architecture (à connaître avant de modifier)
- Site statique, 7 langues : `en fr es de it pt pl`. Dossiers `<lang>/` **générés** — ne jamais éditer à la main `<lang>/*.html` (écrasés à la régénération).
- Génération : `node scripts/build-homepages.mjs` (appelle brand-pages, secondary-pages, build-news, site-shell, sitemap, normalisation des URLs propres).
- Sources de contenu : `scripts/brand-content.mjs` (accueil), `quest-content.mjs`, `tts-content.mjs`, `faq-content.mjs`, `quest-collections.mjs`, `quest-prayer.mjs`, `locale-overrides.mjs`, `site-shell.mjs` (header/footer/labels), `secondary-pages.mjs` (galerie, démo, Quest/TTS), `build-homepages.mjs` (page Bible).
- Données : `data/apps.json` (registre des apps), `data/play-links.json` (liens Google Play), `data/quest-chapters.json`, `quest-gallery.json`, `quest-seasons.json`, `videos.json`, `audio.json`, `site-chrome.json` (généré : header/footer partagés avec les pages legacy).
- Pages « legacy » à la racine (HTML éditable à la main, traduites par JS) : `contact`, `privacy`, `terms`, `delete-account`, `action`, `unsubscribe`, `licenses`, `voice-credits`, `404`, `footer`. Elles lisent `orhar_lang` (localStorage) ou `?lang=`.
- `site.js` (comportement, chaînes d'interface via `uiStrings`), `site.css`, `service-worker.js` (cache `orhar-cache-vNN`).
- **Versions de cache** : à chaque changement de `site.css`/`site.js`, incrémenter `?v=` (build-homepages, build-news, secondary-pages `cssVersion`, brand-pages, service-worker `ASSETS_TO_CACHE`, `check-site.mjs`) ET `CACHE_NAME` du service worker. Actuel : css v43, js v42, cache v50. (Piège : `secondary-pages.mjs` a sa propre constante `cssVersion`.)

## 2. Outils de contrôle (tous doivent passer avant publication)
| Commande | Rôle | État au 17/12 |
|---|---|---|
| `node scripts/check-site.mjs` | assertions structure/versions/médias (7 langues) | ✅ 2434 |
| `node scripts/check-navigation.mjs` | navigation, SEO, liens (63 pages) | ✅ 4900 |
| `node scripts/audit-site.mjs [--verbose]` | **nouveau** : liens/assets cassés, SEO (title, description, canonical, hreflang, og:image, h1 unique), accessibilité (alt, noopener, boutons sans libellé), poids | ✅ 0 constat sur 78 pages |
| `node scripts/audit-i18n.mjs [--verbose]` | **nouveau** : textes identiques à l'anglais dans les autres langues (non traduits / codés en dur) | ✅ aucun (noms propres autorisés) |
| `node scripts/audit-language-leaks.mjs [--verbose]` | **nouveau** : blocs écrits dans une autre langue que celle de la page (score de mots-outils) | 2 faux positifs (italien) |
| `node scripts/serve-local.mjs` | aperçu local http://127.0.0.1:8098/fr/ (sert `404.html` comme GitHub Pages) | — |

## 3. Audit des langues et du texte codé en dur — résultats et corrections
Corrigé :
1. **Titres de 14 chapitres Quest** (`data/quest-chapters.json`, S03→S16) : le français était recopié dans les 7 langues. Remplacés par des traductions (S03 repris du référentiel de l'app `tools/seasons_content_data.py`; S04→S16 traduits à la main car absents de l'app — **à faire relire par un locuteur / comparer avec les libellés de l'app Quest**).
2. **Pied de page** : « · The Mountain of Light » était en anglais dans toutes les langues → traduit (`mountainOfLight` dans `site-shell.mjs`; l'assertion de `check-navigation.mjs` ne teste plus que l'hébreu).
3. **site.js** : libellés « Langue/Language », « Menu », « Aller au contenu/Skip to content » ne connaissaient que FR/EN → dictionnaire `uiStrings` 7 langues.
4. **Boutons « Être prévenu des annonces »** (Quest, TTS, Bible) et phrase d'intro de la page Applications harmonisés (7 langues).
5. `unsubscribe.html` : prend maintenant la langue du site (`orhar_lang`) avant celle du navigateur.
6. `voice-credits.html` : 147 liens `target="_blank"` sans `rel="noopener noreferrer"` corrigés.

Constaté, laissé tel quel (voulu) :
- `voice-credits.html` : lignes techniques de licence en anglais (« Voice model: … rhasspy/piper-voices, revision … ») — attributions légales/techniques, volontairement non traduites.
- Noms propres : « Garden of God » (titre d'une ambiance sonore), « Dietrich Bonhoeffer ».
- Pages `privacy`/`terms` : traduites en 7 langues dans le HTML (vérifié par chargement dans chaque langue).
- Extraits bibliques / citations peuvent être dans la langue de la source.

À surveiller à chaque nouvelle app : ajouter ses chaînes dans les 7 langues, relancer `audit-i18n` + `audit-language-leaks`, ne jamais mettre de texte visible en dur dans un script sans passer par un dictionnaire `{en,fr,es,de,it,pt,pl}`.

## 4. Audit technique — résultats
- Liens internes et assets : 0 cassé (78 pages). Sitemap : 68 URLs (`scripts/build-sitemap.mjs`).
- SEO : toutes les pages de langue ont `<html lang>`, title, meta description, canonical, 7 hreflang, og:image, un seul h1 ; aucun titre dupliqué.
- Accessibilité de base : toutes les images ont un `alt`, liens externes sécurisés, lien d'évitement traduit, boutons nommés.
- Poids HTML : aucune page > 400 Ko.
- Sécurité : en-têtes via `_headers` (X-Frame-Options, nosniff, HSTS, etc.) — pris en compte seulement si l'hébergeur les applique (GitHub Pages ignore `_headers`; voir risques).
- App Links Android : `.well-known/assetlinks.json` contient les empreintes de la clé de signature Google Play de Bible (classique 82:20:19:46… et post-quantique EA:90:91:3E…) + 2 empreintes précédentes.
- Page d'invitation Famille : `404.html` (bloc « Family invitation landing ») affiche l'invitation pour `/family/invite/<jeton>` dans le layout du site, 7 langues, noindex, no-referrer.

## 5. Risques et points ouverts (priorisés)
1. **Liens Google Play** : `data/play-links.json` → `url: null` pour les 3 apps (boutons « Bientôt sur Google Play »). À renseigner à la mise en production de chaque app, puis régénérer. L'ancienne page Bible renvoyait vers une fiche inexistante (404) tant que non publiée.
2. **Relecture des traductions** des 14 titres de chapitres Quest (voir §3.1).
3. **GitHub Pages ne lit pas `_headers`** : les en-têtes de sécurité ne sont pas appliqués (CSP, HSTS…). Pour les imposer : Cloudflare devant le site, ou balises `<meta>` équivalentes. Non traité.
4. **Dépendance CDN** : Font Awesome (cdnjs) et Google Fonts chargés depuis des CDN externes (vie privée/RGPD, performance). Option : héberger localement. Non traité.
5. **Erreurs console locales** : « Failed to load resource / fetching the script » et Turnstile (Cloudflare) sur `127.0.0.1` — attendus en local (domaine non autorisé), à ne pas confondre avec un bug en production ; non reproduits en ligne (non vérifié).
6. **Formulaires** (newsletter, contact) : non testés en envoi réel (anti-bot Turnstile, backend externe).
7. Mention légale micro-entreprise et captures Quest localisées : voir `TODO_LIST.md`.
8. `README.md` du dépôt à relire (peut décrire l'ancienne structure).
9. Images de QR (`qr-subscribe*.png`) : lisibles (testé au lecteur macOS), pointent vers `orhar.com/<lang>/#newsletter` ; régénérables par `scripts/generate_styled_qrcodes.py`.
10. Le champ « bloc newsletter » n'existe plus que sur l'accueil (et la page Contact) ; les pages Quest/TTS/Bible y renvoient.

## 6. Procédure de publication (rappel)
1. Modifier les sources (pas les `<lang>/*.html`). 2. `node scripts/build-homepages.mjs`. 3. `check-site`, `check-navigation`, `audit-site`, `audit-i18n`, `audit-language-leaks`. 4. Aperçu local. 5. Commit (fin de message : `Co-Authored-By: …` selon l'agent). 6. `git push origin main` **seulement avec l'accord d'Alain**. 7. Attendre ~1–2 min (build GitHub Pages), vérifier en ligne.
Sauvegardes : tags `main-avant-promotion-refonte-2026-12-17`, `main-final-2026-12-17`, `refonte-avant-promotion-2026-12-17`; bundle `backups/main_final_2026-12-17.bundle`.

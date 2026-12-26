# ORHAR — The Mountain of Light ⛰️✨

The localized entrance now presents the **ORHAR brand**. **Orhar Bible** is the flagship application at `/[lang]/bible`; **Orhar Quest** is at `/[lang]/quest` and **Orhar TTS** at `/[lang]/tts`; both are available on Google Play. Orhar Bible is in internal testing. Their galleries, demos, audio previews and trailers remain accessible through the shared application hierarchy.

Local preview with production-style clean URLs and audio/video range requests:

```bash
node scripts/serve-local.mjs
# http://127.0.0.1:8098/fr/
```

Build and verify:

```bash
npm ci --ignore-scripts
npm run build
npm run check
npx playwright install chromium
npm run check:browser
```

Cache publication requirements and public smoke checks: [docs/cache-deployment.md](docs/cache-deployment.md). The browser suite covers all seven languages, both themes, mobile/desktop views, keyboard navigation and offline behavior. It isolates third-party services and does not send real forms.

Shared navigation and footers are rendered by `scripts/site-shell.mjs`. Application metadata and localized descriptions live in `data/apps.json`; `data/audio.json` and `data/videos.json` select public media. The brand entrance is authored in `scripts/brand-content.mjs` and `scripts/brand-pages.mjs`. `data/site-chrome.json` is generated for the existing utility pages.

Use only approved brand assets in website data registries.

<div align="center">
  <img src="logo.png" alt="ORHAR Logo" width="130" />
  <br />
  <h3>אוֹר הַר</h3>
  <p><em>Where God's Word and the human soul meet on the heights</em></p>
  <p>
    <a href="https://orhar.com"><strong>orhar.com</strong></a> • 
    <a href="#-languages">7 Languages</a> • 
    <a href="#-features">Features</a> • 
    <a href="LICENSE">MIT License</a>
  </p>
</div>

---

## 📖 About ORHAR

**ORHAR** is a Christian faith-based mobile application designed for the daily spiritual ascent through Scripture.
- **OR** (אוֹר) means *Light* — God's first gift to creation (*Genesis 1:3*).
- **HAR** (הַר) means *Mountain* — the biblical place of divine encounter, prayer, and revelation.

Together, **ORHAR is the Mountain of Light**. This repository contains the **official website** for ORHAR — a fast, responsive, and multilingual showcase, support hub, and companion for the mobile application.

---

## 🌍 Website Pages & Architecture

The website is structured with dedicated localized sections and centralized support/legal pages:

| Section / Page | Route | Description |
| :--- | :--- | :--- |
| **🏠 Brand homepage** | `/[lang]/` | ORHAR vision, flagship Bible application, Quest, listening previews, video spotlight, news and newsletter. |
| **📖 Orhar Bible** | `/[lang]/bible` | Dedicated presentation with the existing Scripture carousel, features, reading tools, themes and FAQ. |
| **🔊 Orhar TTS** | `/[lang]/tts` | Offline speech engine for Android: how it works, pillars, screenshots and link to the voice credits. |
| **📱 Applications** | `/[lang]/app` | Catalogue of applications and their current development status. |
| **🎬 Videos** | `/[lang]/videos` | Official FR/EN trailers, loaded only after a click. |
| **🖼️ Gallery Showcase** | `/[lang]/preview.html` | Interactive showcase displaying real, high-resolution application screenshots in each language. |
| **📰 News & Updates** | `/[lang]/actuality.html` | Dynamic feed of new releases, feature announcements, and updates powered by `actuality-data.json`. |
| **💌 Contact & Support** | `contact.html` | Support center with contact form, FAQ, volunteer contribution info, and donation details. |
| **🔒 Privacy Policy** | `privacy.html` | Complete GDPR-compliant legal privacy notice. |
| **📜 Terms of Service** | `terms.html` | Complete terms and conditions of use. |
| **⚖️ Open Source Licenses**| `licenses.html` | Full third-party software attributions and Bible text copyrights. |
| **🔐 Account Actions** | `action.html` | Firebase Auth actions handler (password reset, email verification). |
| **🚫 404 Fallback** | `404.html` | Custom branded error page with smart language redirection. |

---

## 🌐 Languages & Internationalization

The website is fully translated into **7 languages** with 100% feature and screenshot parity:

| Flag | Code | Language | Native Name | Status |
| :---: | :---: | :--- | :--- | :---: |
| 🇬🇧 | `en` | English | English | ✅ 100% |
| 🇫🇷 | `fr` | French | Français | ✅ 100% |
| 🇪🇸 | `es` | Spanish | Español | ✅ 100% |
| 🇩🇪 | `de` | German | Deutsch | ✅ 100% |
| 🇮🇹 | `it` | Italian | Italiano | ✅ 100% |
| 🇵🇹 | `pt` | Portuguese | Português | ✅ 100% |
| 🇵🇱 | `pl` | Polish | Polski | ✅ 100% |

- **Smart Language Routing**: The root files (`index.html`, `app.html`, `preview.html`, `actuality.html`) automatically detect the browser's language or restore the user's saved preference from `localStorage`.
- **Language Switcher**: Present in the header of every page with national flags for instant switching while preserving the current route.

---

## ✨ Key Features

- **📖 Scripture & Daily Verse Carousel**: Interactive Bible verse carousel with copy-to-clipboard, native social sharing, and read-tracking checkmarks.
- **🎨 Dark / Light Theme & 4 Color Palettes**: Smooth theme engine with persistent user preferences saved across visits.
- **🔔 Live Actuality Banner**: Dynamic top notification banner on the homepage linked to the latest release notes.
- **🖼️ Localized 9:20 WebP Galleries**: Authentic captures of the app in English, French, Spanish, German, Italian, Portuguese, and Polish.
- **⚡ PWA & Offline Support**: Progressive Web App with `manifest.json` and `service-worker.js` Cache-First strategy.
- **🚀 SEO & Social Sharing Optimized**: Complete OpenGraph, Twitter Cards, Schema.org `SoftwareApplication` JSON-LD structured data, and multilingual `hreflang` XML sitemap.
- **🔗 Android App Deep Linking**: Cryptographic App Links verification via `/.well-known/assetlinks.json`.
- **🛡️ Secure Contact & Newsletter Forms**: FormSubmit integration with invisible honeypot anti-spam protection.

---

## 🏗️ Tech Stack

| Component | Technology | Description |
| :--- | :--- | :--- |
| **Frontend** | HTML5, Modern CSS3, ES6+ JavaScript | Ultra-fast vanilla stack, zero heavy frameworks, zero runtime dependencies. |
| **Typography** | Cormorant Garamond & Work Sans | Elegant display serif for sacred Scripture and clean sans-serif for UI readability. |
| **Build System** | Node.js (`scripts/`) | Fast automated static site generation and multi-language compilation. |
| **Testing Suite** | Custom Node.js test runner | 550+ automated validation assertions verifying routes, links, SEO, and images. |
| **Hosting & CDN** | GitHub Pages (`orhar.com`) | Deployed on GitHub Pages with custom domain binding and SSL. |

---

## 🚀 Local Development & Build Workflow

### 1. Local Preview

Start a local static server from the repository directory:

```bash
python3 -m http.server 8080
```

Open `http://localhost:8080/fr/index.html` (or any other language route) in your web browser.

### 2. Regenerating Static Pages

When updating translations, navigation headers, or templates, re-run the build generator:

```bash
# Rebuilds the 8 localized page types in all 7 languages
node scripts/build-homepages.mjs
```

### 3. Running Automated Integrity Checks

Before pushing any changes, run the validation test suite (550+ assertions):

```bash
node scripts/check-site.mjs
```

### 4. Audio & Media Optimization (HIGHLY Recommended)

To keep the GitHub repository and GitHub Pages site lightweight and fast:
- **Audio (`Profile B — AAC-LC .m4a`)**: **HIGHLY recommended** for all ambient tracks, meditations, and long-form audio instead of `.mp3` (reduces file size by ~60% with clean mobile/web playback).
  ```bash
  ffmpeg -y -i input.mp3 -c:a aac_at -b:a 40k -ar 32000 -ac 2 -movflags +faststart output.m4a
  ```
- **Images (`WebP`)**: **HIGHLY recommended** for all screenshots, banners, and illustrations instead of raw PNG/JPG (drastically reduces page weight and repo size).
- **Videos**: Host new trailers and long videos on **YouTube (`@orharapp`)** rather than adding heavy `.mp4` files to the repository.

---

## 📁 Repository Structure

```
├── CNAME                         # Production domain binding (orhar.com)
├── _headers                      # HTTP security & cache headers
├── robots.txt                    # Search crawler indexing rules
├── sitemap.xml                   # Multilingual XML sitemap with hreflang tags
├── manifest.json                 # PWA Web App Manifest
├── service-worker.js             # Service Worker for offline asset caching
├── site.css                      # Global design system & theme CSS variables
├── site.js                       # Interactive carousel, theme switcher & form handlers
├── actuality-data.json           # News & release updates feed
├── .well-known/
│   ├── assetlinks.json           # Android Digital Asset Links (App Links)
│   └── security.txt              # RFC 9116 security contact policy
├── scripts/
│   ├── build-homepages.mjs       # Static homepages generator
│   ├── secondary-pages.mjs       # Gallery (/preview.html) & download (/app.html) generator
│   ├── build-news.mjs            # Actuality (/actuality.html) pages generator
│   ├── locale-overrides.mjs      # Translation dictionaries for 5 secondary languages
│   └── check-site.mjs            # 550+ validation test assertions
├── screenshots/
│   ├── locales/                  # Localized WebP app screenshots by language
│   └── *.webp                    # Generic WebP screenshots & UI assets
├── [en|fr|es|de|it|pt|pl]/        # Localized website directories
│   ├── index.html                # Localized homepage
│   ├── preview.html              # Localized screenshot gallery
│   ├── app.html                  # Localized app download page
│   ├── actuality.html            # Localized news & releases
│   └── qr-subscribe-*.png        # Localized newsletter QR codes
├── contact.html                  # Support & contact form (honeypot protected)
├── privacy.html                  # Privacy policy
├── terms.html                    # Terms of service
├── licenses.html                 # Third-party open source licenses
└── 404.html                      # 404 error page
```

---

## 📱 Mobile Application

- [Orhar Quest](https://play.google.com/store/apps/details?id=com.orhar.quest) (`com.orhar.quest`) and [Orhar TTS](https://play.google.com/store/apps/details?id=org.orhar.tts) (`org.orhar.tts`) are available on Google Play.
- Orhar Bible (`com.orhar.bible`) is in internal testing.

Store links are set in `data/play-links.json`.

---

## 📄 License & Legal

- **Code**: The website source code is open source and available under the [MIT License](LICENSE).
- **Brand & Assets**: The ORHAR name, logo, iconography, and spiritual art assets are proprietary.
- **Attributions**: Third-party libraries, icon credits, and Bible translation copyrights are listed on the [Licenses Page](licenses.html).

---

## 📬 Contact & Community

| Channel | Link |
| :--- | :--- |
| 🌐 **Official Website** | [orhar.com](https://orhar.com) |
| 📧 **Contact & Support** | [contact@orhar.com](mailto:contact@orhar.com) |
| 🔒 **Security Inquiries** | [contact@orhar.com](mailto:contact@orhar.com) |
| 📱 **Applications** | Orhar Quest and Orhar TTS on Google Play; Orhar Bible in internal testing. |

---

<div align="center">
  <p><em>« Ta parole est une lampe à mes pieds, une lumière sur mon sentier. »</em></p>
  <p><strong>— Psaume 119:105</strong></p>
</div>

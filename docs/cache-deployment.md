# Publication et cache ORHAR

Le site est servi par GitHub Pages (`main`, racine), derrière Cloudflare.
GitHub Pages ne lit pas `_headers` : ce fichier indique la politique souhaitée,
mais ne prouve pas qu’elle est appliquée au public.

## Avant publication

```sh
npm ci --ignore-scripts
npm run build
npm run check
npm run check:browser
```

Les fichiers HTML, CSS, JS, JSON et `asset-release.json` générés doivent être
publiés ensemble. Le build ajoute `?v=<empreinte>` aux ressources locales et au
service worker ; une nouvelle empreinte évite les anciennes réponses du CDN.
Ne pas configurer Cloudflare pour ignorer la query string dans la clé de cache.
Les médias originaux sont conservés. Si une illustration source est modifiée,
exécuter `npm run optimize:media` pour régénérer ses variantes WebP.

Exception e-mails : conserver les images de `email/` en JPEG ou PNG pour les
clients mail. Ne pas les convertir en WebP ni remplacer leurs références par
des variantes WebP. Le script d’optimisation vise uniquement les illustrations
WebP sélectionnées dans `assets/` et ne convertit pas les images de `email/`.

Le worker installe cinq ressources partagées (~200 Ko), puis enregistre seulement
les pages et ressources consultées. Il garde au plus 60 entrées supplémentaires,
ne recharge pas la page à l’activation et exclut les actions de compte, API,
requêtes POST, vidéos, pistes audio et requêtes Range. Les pages non visitées
affichent un message hors ligne traduit.

## Réglages Cloudflare à appliquer dans la zone orhar.com

Examiner d’abord les règles existantes : ne pas écraser le ruleset complet.
L’audit a trouvé des réponses 404 et plusieurs versions du worker conservées
31 jours, alors que les fichiers d’origine existent.

1. Supprimer l’effet de toute règle « cache tout pendant 31 jours » sur les pages
   HTML, le service worker et les ressources sans version. Donner priorité à
   « Bypass cache » pour `/service-worker.js` (toutes ses query strings), les
   actions de compte et les routes HTML, y compris les routes sans `.html`.
   En-tête navigateur souhaité pour le worker :
   `Cache-Control: no-cache, no-store, must-revalidate`.
2. Garder la query string `v` dans la clé de cache. Autoriser le cache long pour
   les ressources statiques versionnées uniquement ; laisser les ressources
   sans version se revalider. Ne pas imposer un cache navigateur de 31 jours
   aux pages HTML ou au worker.
3. Régler la durée des erreurs : ne pas stocker les réponses 404/410 et 5xx.
   Utiliser les réglages TTL par code de statut disponibles dans la zone.
4. Purger les anciennes pages, CSS, JS et variantes du worker ; les anciennes
   URL des fonds `/assets/brand/orhar-bandeau-light.webp` et
   `/assets/brand/orhar-bandeau-dark.webp` sont concernées aussi. Une purge
   globale de la zone est possible si une purge ciblée ne couvre pas toutes
   les variantes, avec un coût temporaire de réchauffement du cache.

Ne jamais publier un jeton API Cloudflare dans le dépôt ou le chat.
La configuration de la zone et la purge exigent un accès Cloudflare ; elles ne
sont pas effectuées par le build ni par GitHub Pages.

### Configuration concrète dans le tableau de bord

Dans la zone `orhar.com` :

1. Dans **Caching > Configuration**, utiliser **Standard** pour le niveau de
   cache et **Respect Existing Headers** pour **Browser Cache TTL**. Désactiver
   les anciennes Page Rules/Cache Rules qui imposent 31 jours ou ignorent la
   query string, pour les chemins concernés par ce site.
2. Dans **Caching > Cache Rules** (ou **Rules > Overview**), créer une règle
   « ORHAR — HTML et worker sans cache », avec **Custom filter expression** :

   ```text
   (http.host in {"orhar.com" "www.orhar.com"} and
     (http.request.uri.path eq "/service-worker.js" or
      ends_with(http.request.uri.path, ".html") or
      not (http.request.uri.path contains ".")))
   ```

   Choisir **Cache eligibility > Bypass cache**. Placer cette règle **après**
   les règles de cache générales : en cas de conflit, la dernière règle
   correspondante l’emporte. Elle couvre les pages sans `.html` des sept
   langues, les pages utilitaires et toutes les variantes du worker, sans
   désactiver le cache des images, CSS et JS.
3. Dans **Rules > Overview > Create rule > Response Header Transform Rule**,
   réutiliser cette même expression. Choisir **Set static**, nom
   `Cache-Control`, valeur `no-cache, no-store, must-revalidate`. Cette règle
   empêche un cache long dans le navigateur ; elle complète la règle de bypass
   CDN et ne la remplace pas. Vérifier qu’aucune règle suivante ne réécrit cet
   en-tête avec une durée longue.
4. Conserver la query string complète dans la clé de cache (**Standard**, ne
   pas choisir **Ignore Query String**). Si une règle de cache statique utilise
   **Status Code TTL**, mettre 404, 410 et 500–599 sur **Do not cache / no-store**
   (valeur API `-1`), pas sur une durée de 31 jours.
5. Une fois ces règles enregistrées et la publication GitHub terminée, aller
   dans **Caching > Configuration > Purge Cache > Purge Everything**. Cette
   purge ponctuelle enlève toutes les anciennes variantes à la fois ; les
   premiers accès devront recharger les ressources depuis GitHub Pages.

La purge CDN ne vide pas le cache déjà présent sur les appareils des visiteurs.
Pour un contrôle immédiat, ouvrir une fenêtre privée après la purge.

Références : [paramètres des Cache Rules](https://developers.cloudflare.com/cache/how-to/cache-rules/settings/),
[TTL par code de statut](https://developers.cloudflare.com/cache/how-to/configure-cache-status-code/),
[ordre des règles](https://developers.cloudflare.com/cache/how-to/cache-rules/order/),
[en-têtes de réponse](https://developers.cloudflare.com/rules/transform/response-header-modification/),
[purge globale](https://developers.cloudflare.com/cache/how-to/purge-cache/purge-everything/).

## Vérification après publication et purge

```sh
npm run check:public
```

Ce contrôle utilise les URL publiques ordinaires des 63 pages, sans paramètre
de contournement ajouté aux pages. Il exige l’empreinte du build local, vérifie
le contenu du worker versionné et la présence des fonds WebP clairs/sombres.
Le rapport est écrit dans `test-results/public-report.json`.

La suite navigateur isole les tiers et n’envoie aucun formulaire réel. La
validation du CAPTCHA, l’envoi des messages et la délivrabilité des e-mails
doivent être vérifiés séparément avec des comptes de test autorisés.

# Parcours e-mail (site + apps) — audit de conformité et mise à niveau — 17/12/2026

Périmètre : formulaire de contact, inscription newsletter, désabonnement, campagnes newsletter, envois depuis les apps.
Backend commun : projet Firebase `parobible-app` (fonctions dans `OrharAppProject/OrharBibleApp/functions`), envoi via collection `mail` (Trigger Email / Zoho), campagnes préparées par `ORHAR_DASHBOARD/contactAndNewsletterManager`.

## 1. État avant (constats)
| Parcours | Constat |
|---|---|
| Inscription site | Statut `active` immédiat, **sans confirmation** (pas de double opt-in), aucune preuve de consentement, une personne désinscrite pouvait être réinscrite par un tiers, aucun e-mail envoyé |
| Contact | Notification interne seulement ; **aucun accusé de réception** ; pas de mention de traitement des données sur le formulaire |
| Désabonnement | OK : lien signé HMAC, POST un clic, `List-Unsubscribe` + `List-Unsubscribe-Post`, page de confirmation traduite 7 langues |
| Campagnes | Contenu sans habillage Orhar ; pied de page avec motif + désabonnement ; pas de lien confidentialité ni identité d'expéditeur ; `List-Unsubscribe` sans repli mailto |
| Apps | Seule Bible propose l'abonnement (réglage + carte d'accueil), écrit directement dans `newsletter_subscribers` (statut `active`, userId) ; Quest et TTS : aucun abonnement. Règle Firestore : exige un compte connecté avec e-mail, **pas e-mail vérifié** |

## 2. Fait (code prêt, NON DÉPLOYÉ)
**Fonctions (`OrharBibleApp/functions`, tests 10/10 + eslint OK)**
- `newsletterMail.js` (nouveau) : e-mails confirmation d'inscription + accusé de réception contact, 7 langues, gabarit commun Orhar (logo + bandeau), échappement HTML, lien signé HMAC (`newsletter-confirm:<email>`).
- `subscribeNewsletter` : **double opt-in** → statut `pending` + preuve (date, méthode `website_double_opt_in_v1`, empreinte IP salée), e-mail de confirmation ; réponse identique quel que soit l'état de l'adresse (pas de fuite) ; au plus 1 e-mail de confirmation/heure/adresse ; limite 5 requêtes/h/IP conservée ; une adresse `active` n'est pas modifiée.
- `confirmNewsletter` (nouvelle) : POST signé, lien valable 7 jours, passe `pending`→`active` (`consentConfirmedAt`).
- `onContactSubmissionCreated` : accusé de réception à l'expéditeur (langue du formulaire, référence courte, extrait du message, rappel de ne pas envoyer d'infos sensibles), **limité à 1 par adresse/24 h** (anti-utilisation du formulaire pour spammer un tiers).
- `newsletterBackend.buildMailDocument` : `List-Unsubscribe` avec repli `mailto:contact@orhar.com?subject=unsubscribe`.

**Campagnes (`ORHAR_DASHBOARD/contactAndNewsletterManager/service.js`, tests 3/3)** : contenu enveloppé dans le gabarit Orhar (`orharEmailLayout.js` copié), pied de page : motif d'envoi, désabonnement en un clic, lien confidentialité, **identité de l'expéditeur** lue dans `newsletter-sender-identity.txt` (à créer, voir §4).

**Site (`OrharWebsite/repo`, commit local `eff1864`, NON POUSSÉ)** : page `newsletter-confirm.html` (7 langues, noindex, confirmation par bouton pour résister aux scanners de liens), messages « consultez votre boîte mail pour confirmer », mention de consentement + lien politique de confidentialité sur les formulaires d'abonnement (accueil et Contact), mention de traitement des données sous le formulaire de contact (7 langues).

## 3. Ordre de mise en ligne (important)
1. Déployer les fonctions : `firebase deploy --only functions:subscribeNewsletter,functions:confirmNewsletter,functions:onContactSubmissionCreated --project parobible-app` (nécessite l'accord d'Alain).
2. Pousser le site (`git push origin main`) — **jamais avant l'étape 1** : la page de confirmation appelle `confirmNewsletter` et les formulaires annoncent un e-mail de confirmation.
3. Test réel de bout en bout avec une adresse de test d'Alain (inscription → e-mail → clic → statut `active` dans `newsletter_subscribers`), puis contact → accusé de réception.
4. Vérifier que `https://orhar.com/email/orhar-email-bandeau.jpg` répond 200 sans paramètre (au 17/12 le cache GitHub Pages renvoyait encore un 404 mis en cache ; se résorbe seul).

## 4. À fournir / décider par Alain (bloquants conformité)
- **Identité de l'expéditeur** (RGPD art. 13/14, CAN-SPAM) : raison sociale / nom commercial, n° SIRET, adresse postale (ou domiciliation) → à écrire dans `ORHAR_DASHBOARD/contactAndNewsletterManager/newsletter-sender-identity.txt` ; même mention à faire figurer dans les mentions légales du site (point déjà ouvert dans `TODO_LIST.md`).
- **Politique de confidentialité** : vérifier qu'elle décrit la newsletter (double opt-in, base légale = consentement, durée de conservation, désinscription, sous-traitants Firebase/Google, Zoho, Cloudflare Turnstile), le formulaire de contact (durée de conservation proposée : 12 mois après clôture) et les droits d'accès/suppression. Texte juridique : relecture par un professionnel recommandée.
- **Abonnés existants** (collectés en inscription simple, sans preuve) : décider entre (a) les conserver s'ils se sont inscrits eux-mêmes (source `website`/app) et que la politique le disait, (b) une campagne de re-confirmation unique.

## 5. Recommandations non implémentées (priorisées)
1. **Règle Firestore** `newsletter_subscribers` : exiger `request.auth.token.email_verified == true` pour les abonnements faits depuis l'app (aujourd'hui : e-mail non vérifié accepté). À déployer avec l'app prête à afficher l'erreur (utilisateurs non vérifiés) ; plus propre : faire passer l'abonnement app par une fonction.
2. **Vérification Turnstile côté serveur** (secret Cloudflare à créer) pour `subscribeNewsletter` et le contact ; aujourd'hui la protection = limite par IP + double opt-in (neutralise l'inscription par un tiers, mais pas l'envoi de confirmations).
3. **TTL Firestore** à activer sur `contactAckLimits.expireAt` et `newsletterSubscriptionRateLimits.expireAt` ; **purge** des abonnés `pending` de plus de 30 jours et des `contact_submissions` selon la durée de conservation retenue.
4. **Contact sans authentification** : écriture publique Firestore (règles limitent la forme, pas le débit) → envisager App Check / passage par une fonction avec Turnstile.
5. Droit à l'effacement : procédure documentée pour supprimer abonné + contacts + utilisateur à la demande (e-mail à contact@orhar.com).
6. Quest/TTS : aucune newsletter in-app (rien à faire). Si ajoutée un jour : même schéma (consentement explicite, fonction serveur, double opt-in si e-mail non vérifié).

## 6. Bonnes pratiques marché déjà respectées
Désinscription un clic (RFC 8058) + en-têtes `List-Unsubscribe`, lien signé, double opt-in avec preuve, e-mails multilingues, texte brut en alternative, expéditeur identifié, aucune donnée sensible dans les e-mails, limitation du débit, réponse neutre (pas d'énumération d'adresses).

---
## Mise à jour du 17/12/2026 (soir) — inscription en un clic

- **Double opt-in abandonné** au profit d'un clic unique + e-mail de bienvenue (notification, pas vérification). Preuve de consentement conservée (date, méthode `website_single_opt_in_notified_v1`, empreinte d'IP, source).
- **Anti-doublon** : adresse déjà active → aucune modification, aucun e-mail, réponse identique (pas de fuite d'information). Adresse précédemment désinscrite ou en attente → e-mail « confirmez » (1 par heure), la réinscription exige un clic (empêche un tiers de réinscrire quelqu'un qui s'est désabonné). Limite 5 inscriptions/heure/IP conservée.
- **Fonctions déployées sur `parobible-app`** : `subscribeNewsletter`, `confirmNewsletter`, `onContactSubmissionCreated` (accusé de réception, 1/adresse/24 h), `purgeStaleNewsletterAndContactData` (quotidienne : inscriptions « pending » > 30 j, compteurs expirés, demandes de contact traitées > 12 mois).
- **Règles Firestore déployées** : un abonnement actif depuis l'app exige un e-mail vérifié (`email_verified`). Index `newsletter_subscribers(status, consentRequestedAt)` et `contact_submissions(status, createdAt)` ajoutés.
- **Pages** `unsubscribe` et `newsletter-confirm` : en-tête et pied de page du site.
- **Bandeau e-mail** : nouvelle adresse `/email/orhar-email-bandeau-v2.jpg` (l'ancienne reste en 404 dans le cache du CDN GitHub Pages pour 31 jours). Mise à jour faite dans les 5 copies de `orharEmailLayout.js` ; seules les fonctions Bible d'inscription/contact sont déployées avec la v2.
- **Non couvert** : vérification anti-robot Turnstile côté serveur (nécessite une clé secrète Cloudflare à créer par le propriétaire) ; abonnés historiques conservés tels quels (base légale : consentement donné dans l'app/sur le site avant ce changement).

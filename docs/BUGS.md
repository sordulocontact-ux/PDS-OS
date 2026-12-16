# Bugs et problèmes connus

Problèmes constatés, ouverts ou résolus. Un bloc par problème : date, symptôme, ce qui est vérifié,
cause, correctif. Les pièges déjà compris et à ne pas redécouvrir restent dans `docs/ARCHITECTURE.md` § 12.

---

## Ouvert

### 16/12/2026 — Inscription en prod : « Trop de tentatives. Réessayez dans quelques minutes. »

- **Symptôme** : sur `/signup` en prod, dès la première tentative de Sacha, le formulaire affiche le
  message `fr.auth.errors.rateLimit`. Aucun mail de confirmation n'arrive.
- **Ce que dit le code** : ce message n'apparaît que pour les codes Supabase `over_email_send_rate_limit`
  et `over_request_rate_limit` (`lib/auth/errors.ts`). Un refus de Gmail (`535 BadCredentials`) donnerait
  le message générique « Une erreur est survenue », pas celui-ci.
- **Vérifié** : le mot de passe d'application Gmail de po@ de `.env.local` passe `nodemailer.verify()`
  (smtp.gmail.com:465). Celui des réglages SMTP du projet Supabase de prod n'a pas pu être lu.
- **Cause probable (non confirmée)** : la limite d'envoi de mails par heure du projet Supabase de prod est
  atteinte. Elle est partagée par tous les utilisateurs (inscriptions, réinitialisations, tests), donc une
  première tentative peut être refusée sans que la personne ait rien essayé. Les logs Auth n'étaient pas
  lisibles (MCP Supabase : permission refusée, API de gestion en 403).
- **À vérifier dans le dashboard Supabase de la prod** :
  1. Authentication → Rate Limits → « Rate limit for sending emails » : monter à 100 environ si c'est 2 ou 30.
  2. Logs → Auth au moment de la tentative : `over_email_send_rate_limit` confirme la piste ; `535 BadCredentials`
     veut dire que le mot de passe Gmail du SMTP Supabase est périmé (voir `docs/ARCHITECTURE.md` § 12 et
     recoller `EMAIL_SMTP_PASSWORD`).
  3. Authentication → Emails → SMTP Settings : le SMTP personnalisé doit être activé, sinon le SMTP intégré de
     Supabase est limité à 2 mails par heure sur tout le projet.
- **Piste annexe, en local seulement** : `supabase/config.toml` fixe `[auth.rate_limit] email_sent = 2`
  (la boîte Mailpit locale était vide le 16/12, donc ce n'est pas la cause ici). À monter si le même message
  apparaît sur la pile Docker.

## Résolu

### 16/12/2026 — App Mac : les pastilles du Planning Finance ne se glissent pas ; un clic ouvre le jour

- **Symptôme** : dans `PDS OS.app` (build du 16/12, 16:54), une pastille de `/app/finance/planning` ne se
  déplace pas d'un jour à l'autre (« ça marche sur le site mais pas sur l'application », Ibé, 09/12). Cliquer
  une dépense ouvre le panneau du **jour**, pas la dépense.
- **Vérifié dans le code source** (`~/.cargo/registry`, versions du `Cargo.lock`) : wry 0.57.2 sous-classe
  WKWebView (`WryWebView`) et surcharge `draggingEntered:` / `draggingUpdated:` / `performDragOperation:` /
  `draggingExited:` (`wkwebview/class/wry_web_view.rs:77-107`). Avec `disable_drag_drop_handler()`, le
  gestionnaire vaut `|_| false` (`wkwebview/mod.rs:347-350`) et chaque méthode rappelle `super` : le glisser
  arrive bien à WebKit, **mais** `draggingUpdated:` remplace une réponse « aucune opération » de la page par
  `NSDragOperation::Copy` (`wkwebview/drag_drop.rs:96-110`), alors que la page n'autorise que `move`
  (`effectAllowed = "move"`) : le glisser natif passe par AppKit et reste fragile dans une app Tauri. Aucune
  zone `data-tauri-drag-region` ne recouvre le calendrier (seulement l'en-tête de la barre latérale).
- **Clic** : `PlanningGrid` lisait bien la pastille cliquée (`data-move`) mais `PlanningBoard.onOpen`
  n'ouvrait que le jour, la pastille seulement surlignée (`focus`) : la fiche de la dépense demandait un
  second clic. Sans rapport avec le glisser (la pastille recevait bien `dragstart`, c'est le dépôt qui échouait).
- **Non vérifié** : le glisser dans WKWebView à l'écran (pas de session connectée), ni la version déployée sur
  `pds-os.vercel.app` (Vercel de l'équipe `ibepds`, inaccessible) : si la prod est antérieure au 09/12, le
  glisser n'y existe pas du tout.
- **Correctif** : le glisser du Planning n'utilise plus le glisser-déposer HTML5 mais les **événements
  pointeur** (`components/finance/planning/use-planning-drag.ts`) : appui sur une pastille déplaçable, au-delà
  de 5 px une copie suit le pointeur, le jour sous le pointeur (`data-day`, à partir d'aujourd'hui) s'allume,
  au relâcher mise à jour optimiste puis `moveToDay`, retour + toast si refus ; Échap annule ; souris et
  stylet seulement. Le clic qui suit un glisser est avalé ; un appui sans mouvement reste un clic, qui ouvre
  désormais **la fiche de la pastille** (« Retour » mène au jour), dans la grille comme dans la liste mobile
  (`planning-board.tsx`, `planning-list.tsx`). Indépendant de WKWebView : rien à reconstruire côté `desktop/`,
  mais la page doit être **déployée sur Vercel** (l'app charge la prod).

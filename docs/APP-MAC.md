# App Mac de PDS OS (`desktop/`)

Décision d'Ibé à la réunion du 30/11/2026 (`docs/reunions/2026-11-30-ibe.md` § 3), précisée par Sacha le
01/12 : **Mac seulement pour l'instant**. Raison première : enregistrer et transcrire les calls sans
partage d'écran (Workspace Business Starter ne transcrit pas Meet). Demande de Sacha du 01/12 : une carte
qui apparaît « à la Notion ou Sordulo OS » pour enregistrer une réunion, et un raccourci pour dicter
partout « comme Wispr Flow ».

## Ce que fait l'app

- **PDS OS dans une fenêtre** : la fenêtre charge le site en ligne, rien n'est embarqué, sans barre de titre ni
  logo dans la barre latérale (la fenêtre et le Dock le portent : `html[data-desktop-app]`, posé par l'app). Comme
  Notion, Teams ou Outlook, l'en-tête de la barre latérale est la barre de titre : une bande de 56 px fermée par un trait
  au niveau de celui du bandeau des pages, avec les trois boutons de la fenêtre (`TRAFFIC_LIGHTS`, centrés à 28 px,
  mesuré), « replier » épinglé après eux, le nom « PDS OS » et « + » ; elle déplace la fenêtre (`data-tauri-drag-region`).
  Repliée, la barre d'icônes garde la bande ; à côté, l'en-tête d'une colonne de section la continue (`docs/DESIGN.md`,
  « Barre de titre de l'app Mac »).
  Règles : `[data-sidebar-head]` (`app/globals.css`). Vérifié par mesure dans la fenêtre, ouverte, repliée, rouverte. La fermer la cache,
  l'app reste dans la barre des menus : monogramme « po » en image modèle, blanc sur une barre sombre comme les
  icônes voisines (« Enregistrer une réunion », « Ouvrir PDS OS », raccourci de dictée, « Quitter »).
- **Réunion détectée** : quand une app d'appel prend le micro (Zoom, Teams, Slack, WhatsApp, FaceTime…) ou
  qu'un navigateur le prend avec un onglet de réunion (titre de l'onglet affiché, ou adresse d'une salle Meet, Zoom web,
  Whereby ou Jitsi dans n'importe quel onglet, lues en bloc : la fenêtre sans onglet d'Arc faisait échouer une lecture
  fenêtre par fenêtre) ou en jouant du son, ou qu'une app de plus prend le micro alors qu'une autre le tient déjà,
  une carte apparaît en haut à droite de l'écran, sans voler le focus : « Réunion détectée · Google Meet »,
  le call à rattacher (mes calls en cours ou à venir dans la demi-heure, sans enregistrement, dont je suis
  le responsable ; sinon « Nouvelle réunion », créée à l'heure du clic) et « Enregistrer ». La croix l'écarte
  jusqu'à la fin de cet appel.
- **Enregistrement** : micro + son de l'ordinateur (la voix des autres) en MP3. La carte devient une
  **pastille sombre comme celle de Notion** (Sacha, 03/12/2026) : 42 px de haut, gris très sombre (`--surface-floating`
  #262626, filet `--border-floating` à 6 %), en tête **le logo du service détecté** (Google Meet, Discord, Zoom, Teams…,
  `CallServiceMark`, tracés Simple Icons CC0 ; aucun service ou FaceTime/Whereby : le monogramme), blanc sans fond,
  le son en points (toujours visibles, même en silence ou en pause), **Pause** et **Arrêter** en rouge (arrête et
  envoie). La capture démarre **au clic sur « Enregistrer »**, pendant que la réunion se rattache : rien n'est perdu,
  et Pause répond tout de suite. Les calls à rattacher sont chargés dès le lancement de l'app puis à chaque carte :
  « Enregistrer » n'attend plus. **Aucun son pendant 10 minutes** (niveau sous 0,04, hors pause) : « Toujours là ? »
  (« Arrêter et envoyer » / « Je suis là », `use-silence.ts`), comme Notion. En pause, l'app capte toujours mais n'écrit rien dans le MP3
  (`recording_pause`, intervalles de pause du mixeur, `platform/recorder.rs`) ; le compteur exclut les pauses.
  **Sur un côté** (milieu du bord gauche ou droit), elle se met **en colonne** : logo, onde, Pause, Arrêter (l'app
  envoie son point, `recorder_placement` / `pds://placement`, `usePlacement`) ; une question reste sur une ligne.
  **On la glisse n'importe où** : lâchée, elle file au plus proche des **huit points** de l'écran (quatre coins,
  milieu de chaque bord) et y reste, d'un appel et d'un lancement à l'autre (`placement.rs`, fichier
  `recorder-position` du dossier de configuration). La carte « Réunion détectée » apparaît au même point.
  Quand l'app d'appel lâche le micro, la pastille s'agrandit (`PillQuestion`, la même que pour le silence) : « L'appel
  semble terminé » (« Arrêter et envoyer » / « Continuer »). Une réunion créée par la carte (« Nouvelle réunion »)
  prend sa vraie fin à l'envoi (`endDesktopMeeting` : « 10:51 – 10:54 », plus l'heure par défaut). Envoyé, la page du call s'ouvre dans PDS OS **sur sa
  transcription** (`#transcript`) : le traitement démarre (`CallProcessing`) et, dès qu'il est fini, la section
  l'onglet Transcription s'ouvre et vient à l'écran (`CallTabs`). Un call de projet suit ensuite le chemin habituel
  (propositions du Brief, du deal…).
- **Dictée** : maintenir **⌥ Espace** et parler, relâcher : le texte s'écrit là où est le curseur, dans
  n'importe quelle app. Appui bref = mains libres (un nouvel appui termine), Échap annule, 2 minutes au plus.
  Une pastille noire en bas de l'écran montre l'onde, puis « Transcription… ». Si ⌥ Espace est déjà pris
  (Raycast…), l'app prend ⌃⌥ Espace (affiché dans le menu). Pas de dictée pendant l'enregistrement d'un appel.
- `open -a "PDS OS" --args --record` ouvre la carte « Enregistrer une réunion » (Raccourcis, Raycast).

- **Dans les pages de l'app** (Sacha, 02/12/2026) : l'enregistreur d'un call (`RecorderStart`, `useInDesktopApp`) ne
  propose plus de choisir l'onglet ou le micro : l'app enregistre seule Meet et Zoom ; il reste « Enregistrer le call »
  en contour, au micro, pour une réunion sur place.

## Comment c'est construit

- **Tauri 2** (Rust), comme l'app de bureau de Sordulo OS (`sordulo-OS-APP`), dont on reprend tels quels la
  capture Core Audio (micro + « process tap » du son de l'ordinateur, macOS 14.2+), le mix, le MP3 mono
  16 kHz 32 kb/s et la détection des appels (`desktop/src-tauri/src/platform/`, `call_apps.rs`). Choisi
  plutôt qu'Electron (proposé le 01/12) parce que ce code tourne déjà en production sur Mac.
- **Les données ne passent jamais par l'app** : les fenêtres flottantes sont des pages de PDS OS
  (`/desktop/recorder`, `/desktop/dictation`, hors coquille, fond transparent) qui parlent à l'app par le pont
  Tauri (`lib/desktop/bridge.ts`, sans paquet npm). Elles écrivent avec la session de l'utilisateur, sous RLS :
  - l'enregistrement est lu par la page toutes les 2 s (`recording_read`) et envoyé par **les mêmes prises et
    parties de 20 s** que l'enregistreur du navigateur (`useRecordingSaver`, `beginRecordingTake`,
    `sendRecording`) : un plantage ne perd que les dernières secondes ; migration `20261201120101` (une prise
    peut être en MP3 : les trames MP3 mises bout à bout restent un fichier valide) ;
  - la dictée part à `/api/voice/transcribe`, la dictée de PDS OS (`postDictation`, `lib/voice/client.ts`).
- **Déplacer la pastille** : `data-tauri-drag-region` sur la carte (`FloatingCard`), ses textes et images en
  `pointer-events-none` pour laisser passer le clic ; l'app suit les `Moved` de la fenêtre et, souris lâchée
  (`CGEventSourceButtonState`) et fenêtre immobile 120 ms, la fait glisser (220 ms, ease-out) vers le point le
  plus proche, sur l'écran où on l'a lâchée. Fenêtres flottantes en `accept_first_mouse` : Pause et Arrêter
  répondent au premier clic. Fond `--surface-floating` (sombre dans les deux thèmes, la dictée aussi).
- Seules les pages de l'adresse de PDS OS peuvent appeler l'app, et seulement les commandes listées dans
  `desktop/src-tauri/src/allowed_commands.rs` (capacité ajoutée au démarrage, `lib.rs`).
- Le texte d'une dictée est collé par le presse-papiers et un ⌘V (`platform/paste.rs`), l'ancien texte du
  presse-papiers est remis ensuite ; une image dans le presse-papiers ne l'est pas.
- **Glisser-déposer dans la page** (02/12/2026) : la fenêtre principale est créée avec
  `disable_drag_drop_handler()` (`windows.rs`). Sinon le gestionnaire de Tauri répond « pris en charge » à tout
  glisser au-dessus de la fenêtre et WKWebView ne le voit jamais : aucun `drop` HTML (glisser du Planning, fichier
  déposé sur PO ou sur Justificatifs). L'app ne lit aucun dépôt natif ; un changement Rust demande de relancer
  `pnpm desktop:dev`.
  **16/12/2026** : malgré ce réglage, le glisser HTML5 du Planning restait sans effet dans l'app. Un glisser
  **interne à la page** se fait désormais aux **événements pointeur** (`pointerdown/move/up`, fantôme, jour sous
  le pointeur par `elementFromPoint`, `use-planning-drag.ts`), qui ne passent pas par le glisser-déposer natif
  d'AppKit ; le HTML5 reste pour les fichiers venus du Finder (`docs/BUGS.md`, 16/12).

## Autorisations macOS

Demandées au premier usage : micro, « Enregistrement audio du système » (son des participants),
« Automatisation » par navigateur (titre de l'onglet, sinon détection au son seulement) et **Accessibilité**
pour taper le texte d'une dictée (sans elle : texte laissé dans le presse-papiers, « Copié, collez avec ⌘V »).
En développement (`cargo run`), elles sont demandées au nom du terminal.

## Commandes

```bash
pnpm desktop:dev     # l'app sur http://localhost:3000 (le serveur Next doit tourner)
pnpm desktop:build   # PDS OS.app et .dmg, sur https://pds-os.vercel.app
PDS_OS_URL=https://…-git-pre-prod-….vercel.app pnpm desktop:build   # une app sur la pré-prod
cd desktop/src-tauri && cargo test   # tests de la chaîne audio et de la détection
```

L'adresse est fixée à la compilation (`PDS_OS_URL`, sinon localhost en debug et la prod en release).

## Navigateurs reconnus

Un navigateur qui prend le micro n'est regardé que s'il est dans `BROWSERS` et `MAC_BROWSERS`
(`call_apps.rs`) : Chrome, Arc, **Dia**, Edge, Brave, Chromium, Vivaldi, Opera, Safari, Firefox (sans
onglets). Tout autre navigateur est ignoré sans rien dire : un Meet n'y est jamais proposé. C'était le cas
de Dia, navigateur par défaut de Sacha, jusqu'au 14/12/2026 (appel avec Ibé non détecté). Un navigateur de
plus = une ligne dans chaque liste, après avoir vérifié son bundle id et son dictionnaire AppleScript
(`sdef /Applications/<Nom>.app`).

## Reste à faire

- **Compte Apple Developer** (organisation, numéro D-U-N-S) pour signer et notariser : sans lui, macOS bloque
  l'app téléchargée et les autorisations sont redemandées à chaque nouvelle version. Distribution par
  téléchargement direct recommandée plutôt que le Mac App Store (bac à sable incompatible avec le son du système).
- Mises à jour automatiques (`tauri-plugin-updater`, comme Sordulo OS) une fois la signature en place.
- Les pages `/desktop/*` doivent être déployées (pré-prod puis prod) avant qu'une app compilée sur ces
  adresses fonctionne ; la migration `20261201120101` aussi.
- Un call de plus de ~1 h 45 en MP3 dépasse 20 Mo : envoyé tel quel à Groq (limite 25 Mo en offre gratuite,
  plus en Developer) ; `splitWebm` ne coupe que le WebM.
- Enregistreur de la page d'un call : il reste celui du navigateur (partage d'onglet) même dans l'app.

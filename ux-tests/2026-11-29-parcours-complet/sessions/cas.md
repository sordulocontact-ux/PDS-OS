# Cas limites (testeur analyste) — PDS Mic 31 (cas)

Projet : **PDS Mic 31 (cas)** — `e8dcebf8-6494-444b-b346-d8416dff0fdd` (`/app/projects/e8dcebf8-6494-444b-b346-d8416dff0fdd`)
Titres : Titre A (PDS feat. Léo Cas), Titre B (PDS feat. Mia Cas). Captures : `scratchpad/shots/ux-cas/NNN.png`.
Machine très chargée (load ~25) : `next dev` met 20 à 60 s à compiler chaque nouvelle route.

## 0. Mise en place

- Création (Claire, DG) : brouillon `73d4a428-…` puis projet. Remarques au passage :
  - GÊNE : après avoir créé un titre ou un artiste depuis la recherche, le champ garde le texte tapé et propose
    encore « Créer le titre « Titre A » » / « Créer l'artiste « Léo Cas » » (doublon à un clic).
  - GÊNE : un artiste créé depuis « Nouveau titre » arrive en « Principal » alors que PDS l'est déjà (collectif) :
    il faut penser à le passer en Featuring.
  - GÊNE : « Votre saisie est conservée » (Nouveau titre) : après rechargement, le titre est gardé mais les artistes
    choisis sont perdus.
  - Incident non expliqué : pendant le premier « Créer le titre » (formulaire sans crédit), le navigateur s'est
    retrouvé sur la Vue d'ensemble de **PDS Mic 30** (`2a884dc2-…`, projet d'un autre testeur) ; aucun titre créé.
    Non reproduit ensuite (le second essai, crédit rempli, a marché). Rien n'a été modifié sur PDS Mic 30.
- Suite de la mise en place (Lina) : acceptation ; Sam Beat ajouté en contributeur « Compositeur·rice » sur Titre A
  (Catalogue › Crédits, contact Réseau `sam.beat@example.test`, métier Beatmaker → rôle pré-rempli : OK) ;
  Cadrage › 6 dimensions : natures choisies dans « Contrats à prévoir » (Mia, Léo : participation ; Sam : licence
  instrumentale), le reste « À définir plus tard » (date) ou « Non » ; Brief envoyé, validé en Claire, plan lancé
  en Lina ; Master › Source : une maquette par titre (non confirmées) ; Juridique : 5 questions (aucun élément repris,
  aucun accord, défauts participation / licence instrumentale, pas d'éditeur, SACEM déclaré par PDS), dossier
  confirmé, plan d'action lancé (8 lignes `legal_plan_items`, 8 tâches).
- Remarques pendant la mise en place :
  - **BUG** « À décider » du Cadrage (6 dimensions) : les trois lignes « Contrat à choisir : Mia / Léo / Sam » mènent
    toutes au même endroit ; un clic sur **Léo** ouvre le panneau « Contrat avec **Mia** Cas » (le premier non
    réglé). Cause : `components/framing/dimensions/framing-decisions.tsx:33` construit le lien avec
    `routes.projectFramingLine(projectId, c.question, …)` seulement : la clé de la partie (`c.key = party:<clé>`,
    `app/(app)/app/projects/[projectId]/framing/dimensions/page.tsx:141`) n'est jamais transmise. Correction :
    passer la clé (`&party=leocas`) et faire ouvrir cette partie par la grille ; et faire défiler jusqu'à la grille
    (aujourd'hui la page reste en haut, la grille est 1 300 px plus bas).
  - **BUG** (cache) : après « Lancer le plan » (Cadrage), la Vue d'ensemble affiche encore « Maintenant : Lancer le
    plan du projet » après deux rechargements (≈ 1 min), et la pastille « 1 » reste sur Cadrage ; la page Plan du
    projet, elle, dit « Lancée par Lina Haddad le 29/11 ». En base, `project_plans.launched_at = 02:39:40.244` mais
    la ligne `project_view_cache` `journey-framing` est écrite à 02:39:40.618 avec `seen.version = 49`
    (`project_stages: 49`) alors que la version courante est 51 : vue calculée sur un instantané d'avant le geste,
    enregistrée après, puis resservie. Piste : `lib/projects/version-cache.ts:211` (`servable`) / `view-store.ts`
    (une vue dont `seen` est antérieur ne devrait pas être réservie comme fraîche). Résorbé tout seul quelques minutes
    plus tard (la pastille Cadrage a disparu au geste suivant).
  - GÊNE : compteurs qui ne se répondent pas : Cadrage « répondre à 10 questions » (frise) / « 20 à répondre »
    (Avancement) / « 1 sur 20 » ; Cadrage juridique « 5 questions » (frise) / « 1 sur 7 » / « 0 réponse sur 5 » ; après
    avoir enregistré les accords par défaut, « 3 réponses sur 5 » ne bouge pas.
  - GÊNE : « Travail commencé : 14 tâches en cours (en cours) » dans le Brief (mot doublé, et ces 14 tâches sont les
    « À définir plus tard » que je venais de reporter : ce n'est pas du travail commencé).
  - GÊNE : grands bandeaux verts de confirmation (Brief : « 2 informations confirmées… », Plan d'action :
    « Dossier confirmé… Débloqué… ») en plus du toast ; celui du Plan d'action reste affiché après « Lancer le plan
    d'action » et dit encore « lancer le plan d'action juridique ».
  - Console : « Each child in a list should have a unique key » — `app/(app)/app/projects/[projectId]/framing/brief/page.tsx:135`
    (`<BriefActions>` passé dans `actions` sans `key`).
- Cas f (en partie, pendant la mise en place) :
  - Choix de nature puis rechargement 0,4 s après le clic (Sam, « Licence instrumentale ») : la décision est
    enregistrée une fois (`legal_agreement_decisions` : 1 ligne `sambeat … instrumental_licence`), mais le premier
    rendu après rechargement montre encore Sam « Proposé » et « Contrat à choisir : Sam Beat » ; un second
    rechargement est juste. Rien de perdu, rien en double. OK (GÊNE : l'état affiché n'est pas celui de la base au
    premier rechargement).
  - Import de la maquette de Titre B puis rechargement 0,5 s après « Ajouter » : 1 seul fichier en base
    (`master_files` : `Titre B - maquette.wav`), affiché « À confirmer » après rechargement. OK.

## Cas a. Changer l'artiste invité de « Titre B » (Mia Cas → Zoé Cas)

**Ce que j'ai fait.** Projet › Titres › Par artiste › « ⋯ » de Mia : il n'y a pas de « Remplacer » ; « Ajouter un
artiste au titre » ne propose que des artistes existants (« Aucun artiste trouvé » pour Zoé, pas de création). Je suis
donc passée par Catalogue › Titre B › ⋯ › Modifier : retrait de Mia, création de Zoé Cas (arrivée en « Principal »,
remise en Featuring au second essai), Enregistrer. Puis, voyant Mia toujours dans le projet, Projet › Titres › ⋯ de Mia
› « Retirer du titre ». Enfin Juridique › Plan d'action › « Décider l'accord » de Zoé (participation pré-remplie par la
règle du projet : OK) › Enregistrer.

**Ce que dit l'écran (après Catalogue, avant « Retirer du titre »).**

- Catalogue : « PDS feat. Zoé Cas ».
- Vue d'ensemble : Titre B « PDS + **Mia Cas** (à confirmer) », tableau Artistes : Mia Cas. Titres › Par artiste : Mia
  Cas / Titre B. Juridique : « Titre B · **Mia Cas** ». → deux vérités sur le même titre.
- Juridique › Plan d'action : Zoé apparaît (« Fiche de Zoé Cas », « Décider l'accord : Zoé Cas », « Relier au Réseau »)
  **et** Mia reste (« Fiche de Mia Cas », « Envoyer les 2 fiches manquantes : Sam Beat, Mia Cas »).
- Cadrage › Contrats à prévoir : 5 parties ; Zoé « Artiste invité · participation » ; **Mia passe en « Auteur·rice
  (paroles) » mais garde « Contrat de participation / featuring · Validé »**.

**Après « Retirer du titre ».** Vue d'ensemble : Titre B « **PDS** » seul (Zoé n'y est jamais), tableau Artistes : Léo
seul ; Titres › Par artiste : Mia « Retiré », Zoé absente ; Juridique : « Titre B » sans nom.

**Base.**

- `master_artists` Titre B : PDS main, **Zoé featuring** (Mia retirée).
- `title_participations` Titre B : Mia `featuring | proposed` → `withdrawn` après « Retirer » ; **aucune ligne pour Zoé**.
- `legal_agreement_decisions` : `miacas | agreement | participation` reste ; ajout `artist:6305846e… | participation`
  (Zoé : clé d'artiste, alors que Mia et Léo sont clés par **nom**).
- `framing_legal_parties` : `miacas` inchangé ; `legal_plan_items` inchangé : « Faire signer un contrat à Mia Cas »
  (blocked) et sa tâche `todo` restent ; rien pour Zoé (le plan propose « Ajouter la nouvelle action au plan »).
- `master_contributors` : Mia reste `lyricist` sur Titre B (crédit d'autrice : il est normal qu'il reste).

**Verdict : BUG.**

1. Changer l'artiste dans le Catalogue ne touche pas `title_participations` : Vue d'ensemble, Titres, Juridique
   gardent Mia, puis n'affichent jamais Zoé. Cause : la synchronisation est à sens unique (participation confirmée →
   `master_artists`, « adding only », `supabase/migrations/20261111140101_title_participations.sql:14-22`) et
   l'enregistrement du titre au Catalogue n'écrit pas les participations ; le tableau des titres du projet lit les
   participations (`lib/projects/title-board.ts`, `lib/projects/titles.ts`). Correction : au changement des artistes
   d'un master rattaché à un titre de collectif, retirer (`withdrawn`) la participation de l'artiste ôté et créer celle
   du nouvel artiste (même rôle) — dans la fonction SQL d'édition du master ou un trigger sur `master_artists` ; ou
   lire les invités du titre depuis `master_artists` pour un titre qui a un master.
2. Pas de geste « Remplacer l'artiste » côté projet, et « Ajouter un artiste au titre » ne permet pas de créer
   l'artiste (`components/projects/titles/…`, dialogue « Ajouter un artiste à « Titre B » ») : GÊNE qui pousse vers le
   Catalogue, donc vers le bug 1.
3. La décision de Mia (clé `miacas`, par nom) survit à son changement de rôle : elle reste « participation · featuring
   · Validé » alors qu'elle n'est plus que parolière. Cause : `decide_legal_agreement` / `legal-parties.ts:276-283`
   cherchent la décision par clé sans vérifier que la situation (featuring ↔ crédit) est la même. Correction :
   repasser la décision en « à confirmer » (ou la signaler « à revoir ») quand le rôle qui l'a motivée disparaît.

- GÊNE : un artiste créé depuis « Modifier le titre » arrive en « Principal » (Zoé) : un titre de collectif se retrouve
  avec deux principaux si l'on n'y pense pas.

## Cas b. Retirer une personne (Sam Beat, beatmaker de Titre A)

**Ce que j'ai fait.** Catalogue › Titre A › Crédits › « ⋯ » de Sam Beat › Supprimer › « Retirer ce contributeur ? »
› Supprimer. (Sam n'est pas une « participation » : il n'a pas de geste de retrait côté projet ; le seul geste est au
Catalogue.) La confirmation ne dit rien de ce que Sam a déjà au Juridique (décision « Licence instrumentale », fiche,
contrat prévu).

**Ce que dit l'écran.**

- Juridique › Plan d'action : Sam disparaît du Suivi et de « Envoyer les fiches » ; il réapparaît sous
  **« Faites · 1 » : « ~~Accord de Sam Beat~~ »** (état calculé « obsolète », rangé avec les faites). « 11 démarches
  lancées » (12 avant), État des lieux « 3 connus » (4 avant). « Plus tard » : « Répartition de l'édition « Titre B » ·
  Après : Fiche de **Léo** Cas, Fiche de Mia Cas » (Titre B attend la fiche de l'invité de Titre A).
- Cadrage › Contrats à prévoir : 4 parties, Sam absent. OK.
- Brief de cadrage (v1 validée) : liste toujours « Sam Beat (Titre A) · Beatmaker · Licence… » et « Mia Cas (Titre B) ·
  Artiste invité » : c'est la version validée, normal ; mais **la page du Brief ne dit pas qu'il a dérivé**. Le
  bandeau « Le plan s'appuie sur le Brief validé, qui ne correspond plus au Cadrage : Contrats à prévoir » n'est que sur
  Cadrage › Plan du projet. OK pour le plan.
- Vue d'ensemble / Travail du projet : plus de Sam. OK.

**Base (restes orphelins).**

- `master_contributors` : ligne Sam supprimée (seul changement).
- Restent : `legal_agreement_decisions` `sambeat | fa1a546e… | agreement | instrumental_licence` ;
  `framing_legal_parties` `sambeat` ; `legal_agreement_needs` (contact Sam, `composer`, `license`) ;
  `legal_plan_items` `contract:sambeat | blocked` ; l'élément `onboarding` dit toujours « Faire remplir **3** fiches » ;
  `tasks` « Faire signer un contrat à Sam Beat | **todo** » (et « Faire remplir 3 fiches… »).

**Verdict : BUG (moyen).** L'écran s'en sort grâce au calcul « obsolète », mais la base garde un besoin de contrat,
une décision et une tâche ouverte pour quelqu'un qui n'est plus sur le projet ; tout lecteur de `tasks` ou de
`legal_agreement_needs` (PO, Travail, Contrats « à créer », exports) les compte encore. Cause : la suppression d'un
crédit (`master_contributors`) n'a aucun effet sur le Juridique ; l'obsolescence n'est que lue
(`lib/legal/demarches/build.ts:210`, `lib/legal/plan/board.ts:205`). Correction : à la suppression du dernier crédit
d'une personne dans le projet, passer `legal_plan_items` à `obsolete` et clore sa tâche (`done`/annulée), supprimer ou
marquer la décision et le besoin (fonction SQL appelée par l'action de suppression, ou trigger `after delete` sur
`master_contributors`), et recompter `onboarding`.

- GÊNE : une démarche devenue sans objet est rangée sous « Faites » (`lib/i18n/fr/legal-demarches.ts:36`,
  regroupement `done || obsolete` dans `lib/legal/plan/board.ts:205`) : la mettre à part (« Sans objet ») ou la retirer.
- GÊNE : la confirmation « Retirer ce contributeur ? » devrait dire qu'il a un accord décidé au Juridique.
- GÊNE : les répartitions d'édition dépendent de `onboarding` (toutes les fiches du projet) et non des fiches des
  ayants droit du titre (`depends_on = {onboarding}`) : Titre B attend la fiche de Léo (Titre A).

## Cas c. Abandonner « Titre B »

**Ce que j'ai fait.** Projet › Titres › « ⋯ » › Abandonner le titre › motif « Test cas limite : titre retiré de
l'EP » › Abandonner le titre.

**Ce que dit l'écran.**

- Titres et Vue d'ensemble : Titre B sous « Abandonnés · 1 », grisé. Master : la page s'ouvre directement sur Titre A
  (Titre B n'y est plus) ; pastille Master 1, Distribution 2 → 1, Juridique 4 → 3. OK.
- Juridique (liste) : « Titre B (abandonné) · **Terminé** » avec la coche noire des étapes finies.
- Juridique › Plan d'action :
  - « Faites · 3 » : ~~Fiche de Mia Cas~~, ~~Accord de Mia Cas~~, ~~Accord de Sam Beat~~ (et les démarches de
    Titre B ont quitté « Plus tard ») ; « Prêt pour la sortie : 5 points » (10 avant). OK sur le fond.
  - **Mais** le panneau principal garde « Envoyer la fiche manquante · **Mia Cas** · Débloque 1 contrat et 1
    répartition » (Mia n'est plus que sur le titre abandonné), et « Plus tard » : « Répartition de l'édition « **Titre
    A** » · Après : Fiche de Léo Cas, Fiche de **Mia Cas** » ; « Déclaration SACEM « Titre A » · … Fiche de Mia Cas ».
  - **Zoé Cas** (seulement sur Titre B) reste dans le Suivi : « Fiche de Zoé Cas · ajouter Zoé au Réseau », « Accord de
    Zoé Cas · ajouter son contrat au plan », et dans « Relier 2 personnes au Réseau : Léo, Zoé ».
- Vue d'ensemble › Progression › Juridique : « ajouter Léo Cas au Réseau » : OK.

**Base.**

- `project_titles` Titre B : `active` → `abandoned` ; +1 `project_title_events`, +1 `title_release_plan_events`.
- Rien d'autre : `legal_plan_items` `splits:634d…`, `formality:634d…`, `contract:miacas` restent `blocked` ; tâches
  « Déclarer « Titre B » à la SACEM », « Répartir l'édition de « Titre B » », « Faire signer un contrat à Mia Cas »
  restent `todo` ; décisions `miacas` et Zoé (`artist:6305…`) restent ; le fichier audio de Titre B reste (normal).

**Verdict : BUG.**

1. Les personnes du seul titre abandonné restent des actions à faire : Mia dans « Envoyer la fiche manquante » et comme
   prérequis des répartitions et de la SACEM de **Titre A** ; Zoé dans le Suivi et « Relier au Réseau ». La frise dit
   « obsolète » pour Mia pendant que le panneau principal demande sa fiche : deux calculs différents. Causes probables :
   (a) les « fiches à envoyer » et « à relier » sont calculées sur toutes les personnes du projet sans filtrer les
   titres abandonnés (`lib/legal/plan/work.ts` : seul `part.item?.current === "obsolete"` est sauté l. 285, la liste
   des personnes n'est pas filtrée par titre actif) ; (b) les répartitions / la SACEM d'un titre dépendent de
   l'élément `onboarding` du projet entier (`depends_on = {onboarding}`), donc de toutes les fiches, au lieu des
   fiches des ayants droit de ce titre. Correction : ne retenir, pour chaque démarche, que les personnes créditées
   sur des titres `active`, et dépendre des fiches des ayants droit du titre (`credit_ids`) plutôt que d'`onboarding`.
2. Base : les démarches et tâches de Titre B restent ouvertes (`legal_plan_items` `blocked`, `tasks` `todo`).
   Correction : à l'abandon (fonction SQL d'abandon du titre), passer les éléments du plan dont `master_id` est ce
   titre et les contrats des personnes qui n'ont plus aucun titre actif à `obsolete`, et clore leurs tâches ;
   l'inverse à la réactivation.

- GÊNE : « Titre B (abandonné) · Terminé » avec une coche : dire « Abandonné » (pas « Terminé »).
- Complément cas c (vu pendant le cas d) : Cadrage › Contrats à prévoir garde Zoé et Mia (sans titre affiché,
  « Validé ») ; Juridique › Confirmation liste encore « Titre B · PDS · Mia Cas · Zoé Cas · 2 contrats à sécuriser ·
  Obtenir la fiche de Mia Cas » ; Par artistes : « Mia Cas · Titre B · 1 sur 3 · **Terminé** » (1 sur 3 et Terminé à
  la fois) ; et quand je change ensuite la règle SACEM du projet, une **nouvelle tâche** « Suivre la déclaration SACEM
  de « Titre B » » est créée (`todo`) pour le titre abandonné.

## Cas d. Changer d'avis : nature de Léo, puis SACEM du projet et exception d'un titre

**Nature de Léo (participation → licence du master).**

- Cadrage › 6 dimensions › Cadre juridique › Contrats à prévoir : après validation du Brief la grille est en lecture
  seule ; cliquer la ligne de Léo n'ouvre rien et rien ne dit où changer (le texte prévu « Le Juridique décide de ce
  contrat. » n'apparaît pas). GÊNE.
- Juridique › Plan d'action › Par artistes › Léo Cas : panneau « Décision : Un accord · Nature : Participation ·
  featuring » → « Licence du master » › Enregistrer la décision. Pas de toast visible.
- Base : `legal_agreement_decisions` `leocas | agreement | participation` → `licence` (même ligne, pas de doublon).
- Cadrage (relu) : Léo « Artiste invité · **Licence du master** · Validé » ; Juridique › Confirmation : Titre A
  « 1 contrat à sécuriser · Licence du master » ; panneau du titre : « Contrat nécessaire · Licence du master ». Les
  deux écrans disent la même chose. OK.
- Mais Juridique › Titre A › **Contrats du titre** propose toujours les quatre cases cochées « Production · Droit à
  l'image · Édition · **Beatmaker** » alors que Titre A n'a plus de beatmaker (cas b) et que la seule décision est une
  licence du master : cet écran ne parle pas la langue des natures. GÊNE/BUG léger : `lib/legal/title-contracts-rules.ts:66`
  (`tickedKinds` coche les quatre tant que rien n'est confirmé, sans regarder les parties du titre). Correction :
  pré-cocher selon les parties actives du titre (Beatmaker seulement s'il y a un compositeur crédité, etc.).
- GÊNE : le rôle affiché de Léo au Juridique (Par artistes, panneau) est « Auteur·rice (paroles) », pas « Artiste
  invité · featuring » (le panneau du titre dit « Auteur·rice (paroles) · Artiste interprète · Featuring »).

**SACEM du projet puis exception d'un titre.**

- Juridique › Confirmation › Règles du projet › Modifier › « Oui, un tiers déclare les titres » › Enregistrer :
  Règles « Dépôt SACEM · Géré hors PDS » ; Titres « Gérée par un tiers · Règle du projet ».
  Base : `legal_project_rules.sacem_managed_outside` f → t ; `legal_plan_items` `formality:*` « Déclarer… » `blocked`
  → « Suivre la déclaration SACEM de… » `waiting_external` ; les tâches « Déclarer… » sont remplacées par « Suivre… ».
  OK (sauf la tâche créée pour Titre B abandonné, voir ci-dessus).
- Titre A › SACEM › Modifier › Qui s'en charge : PDS › À faire › Enregistrer : panneau « À faire par PDS ·
  Exception », Règles « Géré hors PDS · Exceptions : … ». Base : `legal_sacem_titles` (Titre A, `yes | pds | to_do`) ;
  `formality:7e9c…` repasse à « Déclarer « Titre A » à la SACEM » `blocked`, tâche « Déclarer… » `todo`, « Suivre… »
  supprimée. Cohérent partout. OK.
- GÊNE : en édition SACEM du titre, deux boutons pour sortir (« Fermer » en haut, « Annuler » en bas).

**Verdict : OK** pour la nature et la SACEM (même valeur au Cadrage, à la Confirmation, au panneau du titre et dans
le plan), **GÊNE** pour la grille du Cadrage muette en lecture seule et pour « Contrats du titre » qui propose des
contrats sans rapport avec les décisions.

## Cas e. Remplacer le fichier audio de « Titre A » (Source puis Catalogue)

**Ce que j'ai fait.**

1. Master › Titre A › Source (v1 « À confirmer ») › Remplacer › `Titre A - maquette v2.wav` › Ajouter.
2. Catalogue › Titre A › Audio › « ⋯ » de Maquette V2 › Remplacer › `… v3.wav` › Ajouter.
3. Retour à Source (page fraîche), Remplacer › `… v4.wav` › Ajouter, puis **sans recharger** « Oui, les voix sont
   définitives » › Confirmer ce fichier.

**Ce que dit l'écran.**

- Après 1 : le titre passe de « Dernière version détectée » à « **Version choisie : Titre A - maquette.wav · v1** », et
  le menu « Partir d'une autre version » affiche « v1 · maquette ». Le fichier qu'on vient de mettre à la place n'est
  pas celui qui est choisi. Après rechargement : « Dernière version détectée · v2 · la plus récente ».
- Après 2 : Catalogue « Maquette V3 · En attente de validation · Suit Maquette V2 », V2 et V1 restent listées
  (« Non examinée ») ; Source (rechargée) : v3. « Remplacer » n'enlève rien : c'est « Ajouter une version » (le
  dialogue s'appelle d'ailleurs « Ajouter un fichier »).
- Après 3 : à nouveau « Version choisie : v3 » au lieu de v4 ; « Confirmer ce fichier » enregistre puis ouvre le Brief
  du Master, dont la frise dit « **Source · Titre A - maquette v3.wav** ». Vue d'ensemble : Audio « Maquette ».

**Base.**

- `master_files` Titre A : v1 → v2 (`replaces_id` v1) → v3 (`replaces_id` v2) → v4 (`replaces_id` v3) : rien n'est
  supprimé, chaque « Remplacer » crée une version.
- `master_workflows.source_file_id` = **v3** (`684ea608…`, « Titre A - maquette v3.wav ») alors que v4 est la version
  la plus récente, déposée par « Remplacer » juste avant la confirmation.

**Verdict : BUG (grave : on confirme au Master un fichier qu'on vient de remplacer).** Cause :
`components/master-workflow/source/source-form.tsx:51` — `useState(kept?.id ?? detected?.id)` n'est initialisé qu'au
premier rendu ; après « Remplacer », la page est revalidée, `title.candidates[0]` devient la nouvelle version mais
`fileId` garde l'ancienne (et `source-version-pick.tsx:47` garde aussi sa première valeur, « so it never remounts »).
Correction : quand la liste des candidats change (nouvel id en tête), repartir de la plus récente
(`key={candidates[0]?.id}` sur le formulaire, ou un effet qui remet `fileId` si l'id courant n'est plus le plus
récent après un import/remplacement) ; et faire « Remplacer » sélectionner explicitement le fichier déposé.

- GÊNE : « Remplacer » (Source et Catalogue) ouvre « Ajouter un fichier » et garde l'ancien fichier comme version
  précédente : le mot promet un remplacement. Dire « Déposer une nouvelle version » ou réellement remplacer.

## Cas f. Recharger au milieu d'un geste

| Geste                                     | Ce que j'ai fait                                             | Écran après rechargement                                                                         | Base                                                    | Verdict                        |
| ----------------------------------------- | ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------ | ------------------------------------------------------- | ------------------------------ |
| Choix de nature (Cadrage, Sam)            | clic « Licence instrumentale » puis rechargement 0,4 s après | 1er rendu : Sam « Proposé », toujours « Contrat à choisir : Sam Beat » ; 2e rechargement : juste | 1 ligne `sambeat … instrumental_licence`                | OK, GÊNE (affichage en retard) |
| Import (Master › Source, Titre B)         | « Ajouter » puis rechargement 0,5 s après                    | fichier affiché, « À confirmer »                                                                 | 1 seul `master_files`                                   | OK                             |
| Question (Brief du Master, « Direction ») | texte tapé **sans** enregistrer, rechargement                | champ vide, « À faire » (rien n'avertit qu'une saisie va se perdre)                              | rien                                                    | OK (attendu), GÊNE légère      |
| Question (Brief du Master, « Direction ») | texte + Entrée, rechargement 0,3 s après                     | 1er rendu : « Direction · **À faire** » (vide) ; 2e rechargement : « Brut, voix devant »         | 1 ligne `master_briefs.direction = 'Brut, voix devant'` | OK en base, **GÊNE** à l'écran |

(La question du Cadrage elle-même n'a pas pu être rechargée en cours : le Cadrage était déjà validé à ce stade ; le
même mécanisme a été testé sur le choix de nature du Cadrage et sur une question du Brief du Master.)

**Verdict : OK** (rien de perdu, rien en double), mais **même défaut que le cache vu à la mise en place** : la
première page servie juste après une écriture montre l'état d'avant. Un utilisateur qui recharge « pour vérifier » voit
sa saisie absente et la refait ; sur une liste (crédits, échéances, contraintes) ce serait un doublon. Même piste que
pour « Lancer le plan » : `lib/projects/version-cache.ts:211` (`servable`) / `lib/projects/view-store.ts` : une vue
calculée à partir de tampons lus avant le geste et enregistrée après ne doit pas être resservie comme fraîche
(comparer `seen` aux tampons du geste, ou n'écrire la vue que si les tampons n'ont pas bougé pendant le calcul).

- GÊNE : sous le champ « Direction » : « Proposition : — Entrée enregistre, Échap annule. » (un « — » à la place d'une
  proposition vide, et une phrase « pour les machines »).

## Bugs classés (du plus grave au moins grave)

1. **Source confirmée = fichier remplacé** (cas e) — après « Remplacer » sur Master › Source, l'écran garde l'ancienne
   version comme « Version choisie » et « Confirmer ce fichier » l'enregistre (`master_workflows.source_file_id` = v3
   alors que v4 vient d'être déposée). `components/master-workflow/source/source-form.tsx:51` (+ `source-version-pick.tsx:47`).
2. **Changer l'artiste d'un titre au Catalogue n'atteint pas le projet** (cas a) — Vue d'ensemble, Titres, Juridique
   gardent Mia puis n'affichent jamais Zoé ; `title_participations` jamais mis à jour. Sync à sens unique
   (`supabase/migrations/20261111140101_title_participations.sql:14-22`) ; lecteurs `lib/projects/title-board.ts`,
   `lib/projects/titles.ts`.
3. **Titre abandonné : ses personnes restent des actions à faire** (cas c) — « Envoyer la fiche manquante · Mia »,
   Zoé dans le Suivi, répartitions/SACEM de Titre A qui attendent la fiche de Mia, Confirmation qui liste Titre B,
   nouvelle tâche SACEM créée pour Titre B. `lib/legal/plan/work.ts` (personnes non filtrées par titre actif, l. 285),
   dépendances `onboarding` des `legal_plan_items` ; rien à l'abandon côté SQL.
4. **Vues servies d'avant le geste** (mise en place, f) — « Maintenant : Lancer le plan du projet » et pastille Cadrage
   après le lancement ; premier rechargement sans la décision / la direction saisie. `lib/projects/version-cache.ts:211`,
   `lib/projects/view-store.ts` (ligne `journey-framing` enregistrée avec `seen.version` 49 < 51).
5. **Restes orphelins à la suppression d'une personne** (cas b) — décision, besoin de contrat, `legal_plan_items`
   `blocked`, tâche `todo` « Faire signer un contrat à Sam Beat », « Faire remplir 3 fiches ». Aucun effet de la
   suppression d'un crédit sur le Juridique (obsolescence seulement calculée : `lib/legal/demarches/build.ts:210`).
6. **Décision qui survit au changement de rôle** (cas a) — Mia reste « participation · featuring · Validé » alors
   qu'elle n'est plus que parolière (décisions clées par nom `miacas`). `lib/framing/legal-parties.ts:276-283`.
7. **« À décider » du Cadrage ouvre la mauvaise personne** (mise en place) — « Contrat à choisir : Léo » ouvre Mia.
   `components/framing/dimensions/framing-decisions.tsx:33` (la clé de la partie n'est pas passée).
8. **« Contrats du titre » sans rapport avec les décisions** (cas d) — quatre cases cochées dont « Beatmaker » sur un
   titre sans beatmaker. `lib/legal/title-contracts-rules.ts:66`.
9. Console : clé manquante `app/(app)/app/projects/[projectId]/framing/brief/page.tsx:135`.

Gênes principales : pas de « Remplacer l'artiste » ni de création d'artiste côté projet ; artiste créé depuis un titre
en « Principal » ; « Remplacer » qui ajoute une version (dialogue « Ajouter un fichier ») ; démarches sans objet sous
« Faites » ; « Titre B (abandonné) · Terminé » ; grille du Cadrage muette en lecture seule ; Brief qui ne signale pas sa
dérive (seul le Plan du projet le fait) ; compteurs Cadrage / Cadrage juridique incohérents ; bandeaux verts ;
« 14 tâches en cours (en cours) ».

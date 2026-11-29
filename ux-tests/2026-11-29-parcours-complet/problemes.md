# Journal des problèmes (au fil du test)

## Session 1 — Romain (métier), 29/11 vers 00 h 30

- P1 · Création d'un projet introuvable pour un chef de projet. Règle voulue : seule la direction crée
  (`create_projects`, `app/(app)/app/projects/new/page.tsx:44-49`), puis transmet (« Transmis, à accepter »).
  Mais rien ne le dit à l'écran : Romain a cherché Projets, Brouillons, « + », ⌘K, fiche artiste, Travail,
  Catalogue, et a tout abandonné (T2 à T8). Le statut « Transmis, à accepter » d'un autre projet lui a fait
  deviner la règle. Piste : à poser à Sacha (pas de texte sous un titre ; un état vide ou une entrée « Demander un
  projet » ?).
- Environnement, pas le produit : serveur Next redémarré par une autre session à 00 h 35 (ERR_CONNECTION_REFUSED,
  ChunkLoadError), PO en échec (Mistral local sans abonnement, connu), machine saturée (League of Legends ~170 %
  CPU, `next build` d'une autre session, charge 30 à 60).
- À vérifier : la touche « n » tapée hors champ ouvre un panneau de création (raccourcis personnels, commit
  730c3880 d'une autre session).
- Gêne vue par l'agent d'appui : le menu « Voir comme » (barre pré-prod) masque le bas de « Aussi à vous ».
  Outil de pré-prod seulement.

Pause du test vers 01 h : plus de serveur Next (relancé par l'orchestrateur), /login sans réponse en 5 min.

## Création du projet par la direction (agent d'appui en Claire Morel), 29/11 vers 01 h 20

Projet `4662488c-67bf-4254-9a3b-f91fdbff4945`, transmis à Lina à la création (pas de geste séparé).

- P2 · Créer un artiste depuis la modale « Nouveau titre » : le premier essai a rechargé la page et perdu la saisie
  (erreur d'hydratation `CountedSidebar`, en dev seulement : à confirmer en `pnpm start`).
- P3 · Après l'ajout d'un artiste, le champ garde le texte et propose encore « Créer l'artiste "Aya Nour" » :
  risque de doublon.
- P4 · Ligne de crédits vide marquée « * » mais « Créer le titre » passe (incohérence obligatoire / non bloquant).
- P5 · Le champ « Titres » garde le texte tapé après la création du titre.
- P6 · Cocher « Projet collectif » décale le champ Titres : saisie partie au mauvais endroit.
- « Créer l'artiste » en attente 10 à 15 s (machine chargée).

## Session 1, reprise — Romain (accepte le projet, ajoute Sofiane, cadrage jusqu'à la question 15)

- P7 · **CORRIGÉ** : « ✓ Réponse enregistrée · … » (`ResultLine`, `components/shell/module/result-banner.tsx`)
  disparaissait au bout de 8 s, la page remontait de 28 px et le clic suivant de Romain est tombé sur « Je ne sais
  pas encore ». La ligne reste désormais jusqu'au geste suivant (composant commun : vaut pour tous ses écrans).
- P8 · Écran d'acceptation : Romain ne voit ni Aya, ni Malo, ni Sofiane avant d'accepter. Le code passe le tableau
  des titres (`collectiveTitles`, `app/(app)/app/projects/[projectId]/page.tsx:313`) : à revoir sur le prochain
  projet transmis.
- P9 · « Critère de réussite » : demande cible / métrique / période ; « À définir plus tard » oblige à saisir une
  date et crée une tâche. Lourd pour qui reprend un projet.
- P10 · Après « Confirmer », écran figé de 20 s à plus d'une minute, recharger pour voir la question suivante
  (machine saturée : à re-juger en `pnpm start` sur une machine calme, pas un défaut avéré du code).
- L7 vérifié en vrai : la nature d'Aya choisie, elle sort de « À décider » (participation enregistrée en base).

## Session 1, jour 2 — Romain (cadrage fini, Brief envoyé en validation)

- P11 · Le Brief part avec « Critère de réussite » et « Intervenants » à « À définir plus tard », sans
  avertissement (à juger : reporter est voulu, mais rien ne le rappelle à l'envoi).
- P12 · Contrats du Cadrage (L7) : choisir la nature de Malo fait passer la carte à Sofiane (prochaine partie
  ouverte, voulu) ; Romain l'a vécu comme un saut et a dû vérifier dans le Brief. Seul le toast le dit.
- P13 · « PDS Mic 29 » n'est pas dans la carte « Maintenant » de l'accueil après l'envoi du Brief (attente de la
  direction : normal, mais Romain repasse par Projets).
- Lenteur après chaque « Confirmer » (20-30 s, rechargement manuel) : même cause probable que P10.

## Session 1, jour 3 — Romain : bloqué par l'environnement (29/11 vers 02 h)

Brief validé par Claire (agent d'appui, 01 h 56). Romain n'a pas pu lancer le plan : accueil en blocs gris, liste
Projets « Impossible de charger les projets », vue d'ensemble grise. Journaux : uniquement des « canceling statement
due to statement timeout » (get_my_access, listProjects, getProject…) ; un psql de diagnostic dépasse 2 min.
Cause : base Docker privée de CPU (League of Legends ~140 %, charge 22 à 60 depuis minuit), pas le code.

- P14 · Rien n'annonce au chef de projet que la direction a validé son Brief (accueil sans « Lancer le plan »).
  À revérifier sur une machine calme : peut-être un effet des requêtes en échec.
  Test en pause, Chrome de test arrêté. État pour reprendre : projet 4662488c-…, Brief validé, plan pas lancé.

## Session 1, jour 4 — Romain (machine libre) : plan lancé, Master, Distribution, bilan ; Juridique en échec

- P15 · **CORRIGÉ** : bandeau « le Brief validé ne correspond plus au Cadrage : Ce qu'il faut produire » sur un plan
  que personne n'a touché. Les 5 besoins, enregistrés d'un seul geste, ont le même `created_at` : leur ordre variait
  d'une lecture à l'autre. `briefChanges` compare désormais les lignes sans tenir compte de l'ordre
  (`lib/framing/brief-snapshot.ts`), et la requête départage par `id` (`lib/framing/queries.ts`).
- P16 · Cadrage juridique (`/legal/framing`) bloqué : « Lire ma réponse » → « PO n'a pas pu lire votre réponse ».
  Cause locale (Mistral sans abonnement) ; en prod c'est Claude. Mais aucune autre voie que PO pour avancer :
  une panne du modèle arrête tout le Juridique. À poser à Sacha (réponse structurée de secours ?).
- P17 · Romain : « le Cadrage juridique repose ce que j'ai répondu au Cadrage ». Pas la nature des contrats : la
  question « accords » porte sur les accords existants, la réponse du Cadrage y est proposée (suggestion), pas
  reprise d'office. Écart avec « ne jamais redemander une information déjà fiable » : à trancher (L3).
- P18 · Distribution : « Modifier la date » : la fenêtre est restée ouverte au premier « Enregistrer » (à reproduire).
- P19 · Source : « la page m'a demandé deux fois la même chose (voix, puis que faire) » sur un fichier de 3 s.
- Vu en vrai et bon : Source (« 1 titre prêt · 1 à confirmer », carte audio, v2 retenue), Bilan & clôture lisible
  en dix secondes, date et distributeur posés.

## Création de PDS Mic 30 (agent d'appui), 29/11 vers 03 h 30 : bugs de la création revus

- P3 et P5 · **CORRIGÉS** (à vérifier dans Chrome) : le sélecteur d'artiste du « Nouveau titre » (`ArtistPicker`)
  gardait le nom tapé et reproposait « Créer l'artiste « Nora Vale » » après sa création. Il suit désormais
  `ArtistChoiceField` (`uniqueLabels`, « … est déjà choisi »), et les deux se vident après une création par
  la fenêtre (`key={created.length}`).
- P4 · reproduit : ligne de crédits vide marquée « * », le titre se crée quand même. À regarder (`create-master-form`).
- P2 · ne s'est pas reproduit (rechargement à la création de l'artiste).
- P6 · pas un décalage de mise en page : défilement automatique quand le champ prend le focus.
- P20 · juste après « Créer le projet » : « Lecture impossible pour l'instant », « Réessayer » fonctionne
  (requête lente au premier rendu ?).

## Session 3 — Gérard (peu à l'aise), son de PDS Mic 29, 29/11 vers 03 h 15

- P21 · Brief du Master : « Il manque l'ingénieur du mastering » au moment d'« Enregistrer le Brief », alors qu'on
  ne lui parlait que du mix. Règle voulue (`lib/master-workflow/brief-rules.ts:14`, proto master-v2) et l'option
  « même ingénieur » existe, mais Gérard ne l'a pas vue : le manque n'est dit qu'en bas, à l'envoi. Piste : dire ce
  qui manque près du champ dès l'ouverture (déjà le cas en tête ? à vérifier sur l'écran).
- P22 · « Aucun résultat » pour Karl Mixe → « Ajouter au Réseau » : chemin trouvé, mais un mot (« Réseau ») que
  Gérard ne comprend pas.
- P23 · Direction « chaud, voix devant » ET Karl Mixe (ingé du mix, vérifié en base sur les deux titres) enregistrés en « Commune » aux deux morceaux (L10 : direction commune +
  exceptions) ; Gérard ne voulait que « Lignes de fuite ». Le choix par défaut « commun » surprend quand on parle
  d'un seul titre.
- P24 · « Dernier tram » : la v2 était déjà confirmée ; Gérard ne sait pas si « c'est fini ».
- Interruption (appel) : rien de perdu. Lenteur 30 s à 1 min (trois Chrome en parallèle + machine).

## Session 2 — Camille (pas du métier), PDS Mic 30, 29/11 vers 03 h 00-03 h 35

- P25 · **Raccourcis d'une lettre hors champ** (3 fois : Romain « n », Camille → « Nouvelle dépense »,
  orchestrateur → menu « + » en tapant « Nora Vale » après un clic à côté du champ). Fonction des raccourcis
  personnels (commit 730c3880, autre session) : à remonter à Sacha, pas modifié ici.
- P26 · « Qui intervient sur le projet ? » (Équipe) : pas de case pour une invitée ni une beatmaker ; Camille ne
  sait pas où mettre Inès. Les intervenants artistiques vivent dans les crédits et « Quels contrats faut-il
  prévoir ? », qui n'offre pas d'« Ajouter un intervenant » : à trancher (Sacha).
- P27 · Compteur « Répondre à 2 questions de PO » (questions bloquantes du Brief) contre « 8 à répondre » dans la
  liste (toutes) : deux comptes différents sans le dire.
- P28 · Sigles sans explication (SACEM, SCPP, SPPF, ADAMI, SPEDIDAM, ISWC, splits, métrique, « version de départ
  du mix », PO) : Camille ne trouve pas d'explication dans l'outil.
- P29 · « À vous : importer la version de départ du mix » visible mais verrouillé tant que le plan n'est pas
  lancé ; elle passe par le Catalogue pour déposer la maquette.
- Budget saisi affiché « HT » sans qu'on le lui ait demandé.
- P3/P5 vérifiés corrigés dans Chrome (« Nora Vale est déjà choisi. », champ vidé après le choix).

## Session 4 — cas d'usage (testeur analyste, PDS Mic 31 (cas) e8dcebf8-…), détail dans sessions/cas.md

- P30 · GRAVE : après « Remplacer » le fichier, la Source garde l'ancienne version et « Confirmer ce fichier »
  confirme l'ancienne (v3 confirmée alors que v4 venait d'être déposée) : le mauvais son part au mix.
  (`components/master-workflow/source/source-form.tsx:51`, `source-version-pick.tsx:47`) — en correction.
- P31 · Changer l'artiste invité au Catalogue (Mia → Zoé) n'atteint pas le projet : il garde Mia, n'affiche jamais
  Zoé ; la décision « participation » de Mia reste (synchro à sens unique, migration 20261111140101).
- P32 · Titre abandonné : ses personnes restent des actions à faire, un autre titre attend la fiche de l'une
  d'elles, une tâche SACEM est créée pour lui (`lib/legal/plan/work.ts:285`) — en correction.
- P33 · Pages servies dans leur état d'avant le geste (« Lancer le plan » encore là après le lancement, saisie
  absente au premier rechargement) (`lib/projects/version-cache.ts:211`, `view-store.ts`).
- P34 · Personne retirée : écrans OK, mais décision, contrat prévu, démarche et tâche ouverte restent en base.
- P35 · Décision de nature qui survit au changement de rôle (clé par nom, `lib/framing/legal-parties.ts:276`).
- P36 · « À décider » du Cadrage : cliquer Léo ouvre Mia (`framing-decisions.tsx:33`) — en correction.
- P37 · « Contrats du titre » coche les quatre cases, dont Beatmaker sans beatmaker (`title-contracts-rules.ts:66`)
  — en correction.
- P38 · La grille du Cadrage ne réagit plus une fois le Brief validé ; « Contrats du titre » ne suit pas les
  décisions (gêne).
- OK : changer d'avis (nature, SACEM projet, exception de titre) : écrans et base d'accord ; recharger au milieu
  d'un geste : rien perdu, rien en double.

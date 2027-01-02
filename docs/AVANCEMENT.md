# État d'avancement — historique

Lots livrés, du plus ancien au plus récent (sorti de `CLAUDE.md` le 13/10/2026). Le détail
technique de chaque lot est dans `docs/ARCHITECTURE.md` ; ce qui reste à faire est dans
`CLAUDE.md` (« À faire ensuite »).

- [x] Étape 1 — amorçage (stack, env validé, qualité, page de vérification)
- [x] Étape 2 — modèle de données et RLS (43 tests pgTAP ; 835 au total aujourd'hui)
- [x] Étape 3 — authentification et coquille de navigation (fondation d'Ibé transposée)
- [x] Étape 4 — chaîne audio → transcription → compte rendu structuré, persistée
- [x] Étape 5 — étape Cadrage de bout en bout (propositions, provenance, validation)
- [x] Étape 6 — détection de sortie par ISRC, cron quotidien, smartlink public

Au-delà des six étapes :

- [x] Labo IA local (`/labo`), préparation du prochain call
- [x] Assistant PO sur l'accueil + cartes (faits rédigés par le code)
- [x] Accueil et barre latérale refaits d'après le Figma « Desktop - 11 » (barre blanche
      flottante, salutation centrée, saisie teintée, cartes à contour)
- [x] Enregistrement des calls dans l'app (onglet + micro, alerte de silence)
- [x] Dictée à la voix sur le Cadrage (moteur commun, prêt pour les autres étapes)
- [x] Postes (DG, chef de projet, directeur créatif) séparés des permissions, création de
      compte par le DG
- [x] Parcours 01 : artiste → master → projet (non transmis, sans étape), permissions
      `manage_catalog` / `create_projects`
- [x] Transmission : le DG transmet à un chef de projet, qui accepte (lancement : étapes +
      responsable), refuse ou demande une précision (retour au DG, retransmission)
- [x] Notifications : cloche, toast, notifications navigateur, pages à jour sans recharger
- [x] Seul le chef de projet responsable écrit dans un projet ; le DG lit et valide
- [x] Visibilité : chacun ne voit que ses projets (DG tous) ; équipe créative par projet
- [x] Page **Stratégie de lancement** : positionnement, publics, narratif, leviers par
      famille, livrables engagés, calendrier manuel, import depuis un call, validation DG
- [x] Dictée sur la Stratégie (positionnement, publics, narratif, leviers)
- [x] Stratégie : questions à choix fermé qui composent la réponse, « Proposer des
      réponses » (PO pré-coche, sourcé)
- [x] Fiche artiste enrichie depuis Deezer : chiffres, dernière sortie / dernier album,
      bio (Deezer, repli Wikipédia), discographie filtrable, top titres, similaires
- [x] Fiche artiste, étape 1 : onglets, identité, contacts, photo et bio modifiables
- [x] Fiche artiste : onglets Masters, Projets (tuiles cliquables), Fichiers, Activité
      (journal écrit par triggers)
- [x] Création avec l'équipe (chef de projet transmis d'office, directeurs créatifs), type
      Événement, pas de cadrage sans compte rendu de call, calls « À venir »
- [x] Call sans consentement (contrat), traitement automatique et Brief pré-rempli dès la
      fin du call
- [x] PO en écriture avec validation humaine : il prépare artiste (fiche + contacts),
      master, projet (création ou modification avant lancement), l'humain relit le vrai
      formulaire et enregistre ; fenêtre PO sur Espace Espace, dictée à l'écoute
- [x] Navigation refaite d'après le Figma « Devis Sordulo » (120:47 / 120:74) : barre
      latérale principale repliable en icônes (`Tooltip`, repliée par défaut dans un
      projet) ; sidebar contextuelle du projet à 12 sections (3 avec une page, le reste
      grisé) qui remplace l'ancienne double navigation horizontale ; fil d'Ariane des
      7 étapes du métier en habillage sur Cadrage/Stratégie/Sortie, sans nouvel état
- [x] Page **Travail** : DG (validations, projets à retransmettre / en attente), chef de
      projet (projets à accepter, prochaine action par projet, livrables à attribuer,
      propositions de PO), directeur créatif (livrables à concevoir, projets de son équipe)
- [x] Pages d'un projet : Travail (par personne, en retard / à faire / en attente, ajout de
      tâche), Équipe, Livrables, Activations, Planning, Fichiers, Budget, Validations,
      Activité
- [x] Menu « ⋯ » par ligne (artistes, masters, projets, membres) : modifier dans la
      modale, archiver / restaurer (DG, refusé si utilisé), filtre « Archivés »
- [x] **Retours** : fenêtre de retour partout (capture collée, Impr. écran), dédoublonnage
      par PO, le DG modifie (seul ou avec PO), transmet avec une priorité ou écarte
- [x] **Cadrage en relecture guidée** : 5 points un par un (objectif, temporalité, besoins &
      activations, cadre & contraintes, équipe par rôles), récapitulatif, Brief partageable
      et export PDF
- [x] Artistes **Signés / Collaborations** (relation avec PDS, un seul objet Artiste,
      filtre de la liste) ; « Créer l'artiste » ouvre sa fiche
- [x] Brouillon de « Nouveau projet » (retour n°6) ; retour du DG envoyé directement sur
      Notion avec sa priorité
- [x] **Création de projet par type** : Musical (format, masters, un seul pour un single),
      Contenu (format PDS réutilisable ou ponctuel, artiste facultatif), Événement fermé,
      plus de partenariat ; contexte initial, priorité utilisée pour trier
- [x] **Bibliothèque de fichiers** (retour n°6) : fiche artiste, titre et projet, vues Tous +
      par catégorie, dépôt dans toute la zone, catégorie + précision, reclasser, ouvrir
- [x] **Fiche master à onglets** : vue d'ensemble (dossier à compléter), sessions & pistes,
      versions, contributeurs & crédits, splits, droits & déclarations, distribution,
      projets, fichiers, activité
- [x] **MVP du 15 octobre, lot 1** : Réseau (personnes et structures), Contrats (parties,
      validation DG, signature), versions de fichiers et bibliothèque globale, lien de
      visio et réunions internes dans les Calls, décisions et actions de tout call en tâches
- [x] **Architecture globale, lot 6 : intervenants non crédités** du Juridique (avocat,
      distributeur, photographe…) : ajoutés depuis le Réseau avec un rôle, fiche et
      cartographie des contrats comme les crédités (11 tests pgTAP) ; plan d'action et
      plusieurs contrats par personne : plus tard, avec le NDA
- [x] **Architecture globale, lot 5 : dépendances** calculées (Master final et emprunts
      sécurisés → mise en ligne, ingénieurs du Brief → contrats) : tableau, blocages, la
      Distribution prête passe Bloqué, rien d'autre n'est gelé
- [x] **Architecture globale, lot 4 : Vue d'ensemble** (`ProjectBoard`) : cartes des workflows,
      À faire ensuite, Blocages avec leur panneau, Échéances (retards d'abord) ; remplace
      `LaunchedPlan` et `LegalOverview` (supprimé) une fois le plan lancé
- [x] **Architecture globale, lot 3 : statuts communs** (`lib/workflow-status/`) : Non démarré /
      En cours / En attente / Bloqué / Terminé calculés à chaque lecture, avec raison, étape et
      avancement ; point de statut dans la sidebar, coches des chevrons ; workflows selon le
      projet (Master si titres, Distribution si Musical)
- [x] **Master en cinq étapes** (11/10/2026) : Source · Brief · Mixage · Mastering · Master final,
      le Brief a son chevron au lieu d'être caché sous Préparation ; l'envoi au mixeur dans Mixage
- [x] **Architecture globale, lot 2 : chevrons** : Master en 4 (Préparation · Mixage ·
      Mastering · Master final, `/master/mastering` redevenue une page), Distribution en 2
      (Préparation · En ligne, `/release/online`), Juridique avec « Étape du dossier »
- [x] **Architecture globale, lot 1 : navigation** (ticket du 08/10) : Vue d'ensemble et
      Cadrage en tête, groupe Workflows (Master, Juridique, Marketing, Distribution), plus de
      « Processus » ni de « Workflow », Juridique grisé avec cadenas sans `manage_legal`,
      7 chevrons du parcours remplacés par ceux du Marketing ; pas de fil d'Ariane (Sacha)
- [x] Sidebar du projet groupée (Processus / Pilotage / Production) ou onglets
      (`DOUBLE_SIDEBAR`) ; sections Master et Juridique créées
- [x] **Juridique, branches 04 à 06** (tickets Juridique 04, 05, 06) : répartitions versionnées
      confirmées par lien sans compte (18 tests), accords de la qualification à la preuve avec
      lecture des échanges par PO (19 tests), moteur de formalités et bulletin SACEM 725
      (21 tests) ; fixtures « Piégée » et « Humanisme » simulées
- [x] **Juridique, tâches automatiques** (retours de Sacha du 05/10) : chaque action du plan
      est une tâche de Travail dès le lancement, en attente tant qu'elle dépend d'une autre,
      cochée par ses sources, menant là où elle se fait ; dossiers des branches dans la
      navigation du Juridique ; actions groupées par nature ; cartes de Travail sans
      troncature (13 tests pgTAP)
- [x] **Juridique, branche 03 : contrats depuis des modèles** (ticket Juridique 03) :
      bibliothèque versionnée validée par le DG, cartographie validée en une fois, copie
      remplie avec ses sources, clauses versionnées, envoi et signature prouvés, besoin
      financier en attente de facture (20 tests pgTAP, fixture « Piégée » simulée)
- [x] **Juridique, branche 02 : fiches de renseignements** (ticket Juridique 02) : lien
      sans compte par personne créditée, blocs selon les rôles, corrections relues avant
      application, état suivi dans le Suivi (`legal_forms`, 13 tests pgTAP)
- [x] **Juridique, lot 5 : Suivi** (ticket Juridique 07) : actions relues dans leurs
      sources, quatre groupes d'attention, dépendances et retards calculés, délégation
      journalisée (`legal_plan_events`, 4 tests pgTAP)
- [x] **Juridique, lot 4 : Plan d'action** (tickets Juridique 01 et 07) : plan proposé par le
      code en trois colonnes avec dépendances, responsables et échéances, lancé après
      confirmation humaine (`legal_plans`, `legal_plan_items`, 8 tests pgTAP)
- [x] **Juridique, lot 3 : Confirmation** (ticket Juridique 01) : dossier reformulé par le
      code avec ses sources, corrections possibles, confirmation (qui, quand), réouverture
      à la première correction (7 tests pgTAP)
- [x] **Juridique, lot 2 : Cadrage juridique** (ticket Juridique 01) : questions calculées,
      réponses libres lues par PO et relues, faits avec provenance et historique, crédits et
      points à sécuriser créés (`legal_intakes`, `legal_answers`, `legal_facts`,
      `legal_clearances`, 15 tests pgTAP)
- [x] **Juridique, lot 1 : État des lieux** (ticket Juridique 01) : permission
      `manage_legal`, lecture de ce que le projet sait déjà, classée connu / à confirmer /
      manquant
- [x] **Master, lot 1 : État du master** (ticket Workflow Master) : source détectée, session,
      stems, ingénieurs de mix et de mastering et leur lien au Réseau, ingénieurs du Réseau
      avec leur historique ; compléments par les formulaires existants
- [x] **Master, lot 2 : confirmer la source** : le responsable confirme ou change la version
      source (historique conservé, Master final refusé), une version plus récente redemande
- [x] **Master, lot 3 : Brief Mix/Master** : ingénieurs du Réseau, tarifs estimés, révisions,
      validateur, direction artistique, livrables, calendrier proposé depuis le master final
- [x] **Master, lot 3 bis** : remplir le Brief en dictant, ou par un échange (call préparé
      avec l'ordre du jour de ce qui manque, transcription → propositions relues)
- [x] **Master, lot 4 : transmettre au mixeur** : dossier calculé et montré avant l'envoi, lien
      privé sans compte `/m/[token]` (fichiers signés 30 jours), accusé de réception notifié,
      suivi (en attente, à relancer après 3 jours, reçu), relance = nouveau lien
- [x] **Master, lot 5 : budget à quatre états** : Estimé / Proposé / Engagé / Payé dans tout le
      Budget (le proposé ne consomme pas l'enveloppe), tarifs du Brief inscrits au budget et
      suivis depuis le Brief
- [x] **Master, lot 6 : versions et retours du mix** : état audio « Mix », version créée à
      réception (V1, V2…, équipe notifiée), retours de l'équipe, synthèse proposée par PO,
      relue et transmise au mixeur (visible sur sa page)
- [x] **Master, lot 7 : validation et mastering** : le validateur (ou le responsable) valide ou
      demande une modification de la dernière version, le Mix final ne change plus ; étape
      Mastering ouverte quand chaque titre a son Mix final, dossier de mastering transmis
- [x] **Master, lot 8 : master final** : versions de mastering (mêmes retours et décision), la
      version validée devient le Master final (fichier et titre au Catalogue), étape Master
      final avec les autres livrables du Brief à cocher
- [x] **Master, lot 9 : questions aux bonnes personnes** : direction artistique et livrables
      demandés aux directeurs créatifs (tâche dans leur Travail), réponse sur le Brief, ajoutée
      au Brief par le responsable
- [x] **Contrats, suites du ticket Juridique 03** (07/10) : modèle en pastilles (plus de
      `{{…}}` à taper), valeurs repérées dans un contrat déjà rempli, import d'un Word / PDF /
      texte gardé comme fichier source, contrats générés automatiquement, contrat d'édition
      signé qui coche la SACEM (11 tests pgTAP)
- [x] **Suppression** depuis les listes (Artistes, Catalogue, Projets, Réseau) : « Supprimer »
      dans le « ⋯ », cases à cocher et barre de sélection pour supprimer plusieurs lignes,
      refus expliqués ligne par ligne (`delete_records`, 14 tests pgTAP)
- [x] **Nouvelle Vue d'ensemble** (07/10) : le Plan du projet directement sur la page dès le
      Brief validé (plus de page `/plan`), et le Juridique résumé depuis son Suivi (groupes
      d'attention, accords qui bloquent la sortie, premières actions) — `docs/ARCHITECTURE.md`
      § 6 ter
- [x] **Juridique et Master simplifiés** (07/10, audit + prototypes « Juridique PDS OS v3 ») :
      Juridique en deux étapes (État des lieux avec questions et confirmation, Plan d'action
      devenu le Suivi, démarches dans l'ordre où elles se débloquent, « Prêt pour la sortie »),
      « Accords » → « Emprunts » en trois temps avec le signé et la preuve déposés dans le
      panneau ; Master en trois étapes (Préparer, Mix et mastering sur une page, Master final),
      repassé en quatre le 08/10 (lot 2 de l'architecture globale)
- [x] **Correctifs du test UX du 09/10** (sévérité 4) : liens à usage unique qui survivent à la
      revalidation, erreurs affichées dans leur fenêtre, titre créé sans son audio dit (plus de
      formulaire vidé), correction d'e-mail d'une fiche relue (et le Réseau suit), montant d'un
      emprunt lu avec « € », fin de parcours : livraison, mise en ligne, Production, Suivi & bilan
      (25 tests pgTAP) ; puis section 2 (états faux) : lecture échouée jamais montrée comme vide
      ni comme 404 (pages d'erreur et 404 en français), retour après /unavailable, refus d'un projet
      sans 404, Brief « À envoyer », « Prêt pour le Brief » avec les facultatives vides, Activité
      lisible, sources réelles, « Prêt pour la sortie » honnête, blocages du cadrage sur la Vue
      d'ensemble, actions retirées du plan juridique gardées retirées (7 tests pgTAP) ; puis
      section 4 (PO) : dates dites lues par le code, plus d'heure supposée, faits inventés
      écartés (pays, notes, engagement pris pour l'enveloppe), synthèse au mixeur qui garde
      les chiffres, emprunt lu par ayant droit, équipe connue (« Yannis » → Yanis Roche,
      direction créative du projet), création en chaîne, silence jamais transcrit
- [x] **Test UX du 09/10, section 5 (autres rôles)** : accueil et tâches de la directrice créative,
      notifications de l'équipe créative, dépôt créatif avant la Conception, dépôt du mixeur par son
      lien et durée du lien, fiche `/f/…` (qui demande, données, suite), carte « Bienvenue » et PO
      qui connaît les projets à accepter, mots d'une transmission et budget confidentiels
      (41 tests pgTAP)
- [x] **Test UX du 09/10, section 6 (Juridique allégé)** : Suivi par personne et par titre, panneau
      qui reste ouvert et « Suivant », verbes directs, featuring en Artiste interprète, SACEM aidée
      et pré-remplie depuis la répartition, questions de PO depuis le Cadrage et « Aucun »,
      échéances par démarche, e-mails pré-remplis
- [x] **Test UX du 09/10, section 7 (vocabulaire)** : un seul modèle d'avancement (Cadrage → plan
      du projet → workflows), sidebar regroupée avec légende, une chose = un nom, rôles
      harmonisés + Avocat·e et Studio, messages de PO et d'erreur corrigés ; accord des postes
      reporté
- [x] **Calls comme sur Teams** (10/10/2026) : calendrier par défaut (Semaine, Mois ; créer en cliquant ou glissant, déplacer, rallonger, fiche d'un call) et liste,
      création avec nom, participants (équipe, Réseau, e-mail tapé), créneau début → fin et lien
      Google Meet créé avec les invitations (7 tests pgTAP) ; à configurer : `GOOGLE_CALENDAR_*`
- [x] **Test UX du 09/10, section 8 (ne jamais faire retaper)** : crédits saisis avec le titre,
      une personne et tous ses rôles (repris de sa fiche Réseau), nom tapé repris dans « Créer
      le titre », nom du projet repris de son titre, contact homonyme relié à l'artiste, nouvel
      artiste avec photo et manager du Réseau, participants des échanges depuis le Réseau,
      fiche publique v2 (Featuring, nom d'artiste, nom à créditer), parts Phono de la
      répartition confirmée (tous projets, ajout à la main) ; tri `position` inexistant corrigé
      (11 tests pgTAP, `docs/ARCHITECTURE.md` § 2 nonies)
- [x] **Marketing / Activations** (tickets Vue d'ensemble et pilotage, Influence, RP, 11/10/2026) :
      vue d'ensemble et fiche Activation (trois axes, alertes, prochaine action, blocages,
      dépendances, preuves, statistiques, clôture avec réserves), Influence interne (concepts,
      collaborations, négociation, accord express, droits, contenus, paiement), RP interne
      (cadrage, dossier, modèle et brouillons, opportunités, retombées), mode agence commun
      (source, aperçu, décisions PDS, bilan), Réseau enrichi (52 tests pgTAP)
- [x] **Fusion du 11/10/2026** avec `origin/main` (Distribution en cinq étapes, Suivi & bilan) :
      un seul modèle d'activations, le Suivi & bilan rebranché sur celles des Activations par deux
      vues (migrations distantes renumérotées 20261011000601 à 001001), `ActionOutcome` →
      `WriteResult`, `useDialogSubmit` → `useWriteSubmit` (92 tests pgTAP du bilan réécrits)
- [x] **Retours BUG + UX consolidés du 11/10/2026, lots 6 à 11 et UX-01** (12/10/2026) :
      demandes de correction du Brief ancrées et comparaison des versions, V2 inchangée bloquée
      sans dérogation, export PDF réparé (Chromium absent des fonctions Vercel), plan du projet
      pilotable avec historique, un seul fil de retours avec l'ingénieur, Brief Mix/Master et
      transmission lisibles (revue, lien envoyé / ouvert / révoqué), dates complètes du dossier,
      même lien pour le même ingénieur, dépôt confirmé, mix existant déclaré final, master final
      écoutable dans Master et Distribution, liste des projets avec recherche et filtres
      (migrations `20261011500101` à `…500501`, à pousser en production)
- [x] **Retours Drive, lot 1 (bugs rapides)** (12/10/2026) : Positionnement et Publics repris
      des choix confirmés dans les cartes et le Brief (MKT-S1-01), budget en quatre états sans
      dépense fictive (MKT-S1-02), métrique des KPI et Deezer réservé aux fans (MKT-S1-03),
      échéances amont avec délai, marge et arbitrages (MKT-S1-04), « Garder seulement le nom »
      qui garde le nom tapé, durée et formats audio annoncés justes, « ⋯ » d'un brouillon de
      projet (migration `20261012100101`)
- [x] **Retours Drive, lot 2 (Juridique transversal)** (12/10/2026) : pages du projet relues
      seules après tout changement du Juridique, même venu d'un autre onglet ou d'un lien public
      (`project_live`, Realtime, JUR-12 / JUR-28), attentes du Suivi qui disent qui est attendu,
      date et heure partout (JUR-20), Historique du Juridique (JUR-29) (migration
      `20261012100201`, 7 tests pgTAP)
- [x] **Retours Drive, lot 3 (Juridique par branche)** (12/10/2026) : tuiles du Suivi définies et
      filtre actif, « terminé quand » par démarche, contrat qui nomme la fiche manquante et mène
      où compléter, fiche ouverte notée et réception notifiée, part de la fiche précisée, fiche
      publique Vérifier / Consentir / Envoyer avec reçu daté, origine juridique d'un contrat, page
      d'un modèle, contrôles SACEM (genre, prénom, dénomination), frise et signatures nommées
      (migrations `20261012100301`, `…100401`, 5 tests pgTAP) ; reste JUR-18, 21, 22, 23, 25
- [x] **Retours Drive, lot 4 (reste du Juridique)** (12/10/2026) : répartition renseignée ≠ droits
      sécurisés, déclarations datées et expliquées, alertes du Cadrage à traiter, « Lecture seule »
      corrigé sur le Juridique, compteur du cadrage en trois parts, aperçu du plan avant
      confirmation, contrats nécessaires confirmés, conditions financières, refus motivé d'un
      modèle, lien de répartition stable par personne, résumés de transition SACEM, export CSV de
      l'historique (migrations `20261012100501`, `…100601`, 10 tests pgTAP)
- [x] **Retours Drive, lot 5 (SACEM et contrats avancés)** (12/10/2026) : éditeur relié à ses
      créateurs et à son contrat (coédition), copie jointe seulement avec une pièce, totaux par
      catégorie, dossier SACEM pas à pas avec récapitulatif, choix du cas à la création d'un
      contrat (migration `20261012100701`, 2 tests pgTAP)
- [x] **Retours Drive, lot 6 (Catalogue : déclarations et droits ℗)** (12/10/2026) : sept statuts
      définitifs, applicabilité et suivi par un tiers, justificatif pris dans les fichiers du titre,
      historique des déclarations, complétude sur les seules démarches applicables, titulaire du ℗
      proposé puis confirmé, repris si la source change (migration `20261012100801`, 8 tests pgTAP)
- [x] **Retours Catalogue du 11/10/2026, lot 7** (12/10/2026) : Catalogue en Tous / En création /
      En production / Finalisés avec filtres combinables et nouvelles colonnes, vue d'ensemble d'un
      titre (où il en est, distribution séparée, prochaine action, complétude repliable), versions
      audio numérotées et validées sur le fichier, lecteur intégré, retours horodatés, suppression
      protégée, formats annoncés = acceptés (migration `20261012100901`, 15 tests pgTAP)
- [x] **Retours Catalogue du 11/10/2026, lot 8** (12/10/2026) : variantes Acoustique et Live
      reliées explicitement à leur original, répartitions sans champ Type et aux rôles du
      type, validation à part de « Complet » (instantané jamais réécrit), historique et
      écarts crédits / parts signalés, rattachement d'un titre à un projet existant, dates
      visée / confirmée / effective séparées, direction créative choisie écrite en clair
      (migration `20261012101001`, 15 tests pgTAP)
- [x] **Retours Marketing du 11/10/2026, lot 9a (budget)** (12/10/2026) : statut Facturé, un reste
      pour le prévisionnel, l'engagé et le réel, familles de dépense réelles avec exemples et
      suggestion, « Autre » précisé, livrable et pièce d'une dépense, « Ajouter une dépense » dans
      tout le Marketing, Brief sans leviers à 0 € (migration `20261012101101`, 6 tests pgTAP)
- [x] **Retours Marketing, lot 9b** (12/10/2026) : cartes de la Stratégie qui comptent confirmé /
      à arbitrer / à renseigner et mènent au premier manque, positionnement en quatre points,
      publics détaillés, juridique traité en dépendance (jamais en levier), objectif et KPI repris
      du Cadrage avec unité, calcul, source et responsable, Brief qui s'ouvre sur « L'essentiel »
      (migration `20261012101201`, 5 tests pgTAP)
- [x] **Retours Marketing, lot 9c** (12/10/2026) : livrables proposés par lots et modifiés en masse,
      format, « aucun livrable requis » voulu, types Livraison / Validation / Publication, jalons
      amont proposés, première date tenable et déplacement confirmé avec son impact (migration
      `20261012101301`, 4 tests pgTAP)
- [x] **Retours Marketing, lot 9d** (12/10/2026) : brouillon de la Stratégie préparé par PO depuis
      le Cadrage et les calls (propositions `generated` toujours à confirmer, source et confiance
      calculée par le code, rien de confirmé remplacé, questions prioritaires), synthèse du récit
      avec ton et longueur, répétitions et contradictions à arbitrer, « Proposer à nouveau » par
      partie (migration `20261012101401`, 6 tests pgTAP)
- [x] **Retours Marketing, lot 9e** (12/10/2026) : validation du Brief avec réserves (responsable,
      échéance, tâche, levée), alertes critiques acceptées une par une, changements entre versions,
      plan d'exécution confirmé et sans doublon (activations par levier, tâches par livrable, lien
      au Brief dans les deux sens) (migration `20261012101501`, 14 tests pgTAP)
- [x] **Lot 10, PROJ-TEST-01 et JUR-16** (12/10/2026) : matrice des actions d'un projet par statut
      documentée et testée (3 tests pgTAP) ; checklist de complétude d'un contrat (six états, bloquant
      ou non, qui fournit, où corriger) ; aperçu DEP / DR de la rubrique D par règle versionnée (JUR-23) ;
      sessions partagées entre titres (détacher ≠ supprimer) et fichiers de travail à la place des
      pistes (migration `20261012101601`, 11 tests pgTAP) ; clôture et partage d'un call (versions,
      membres notifiés, e-mail et PDF, jamais la transcription, migration `20261012101701`, 9 tests) ;
      fil avec l'ingénieur et ses signalements, échéances touchées proposées (migration
      `20261012101801`, 10 tests pgTAP)
- [x] Retours Marketing du 12/10, lot C1 (MKT-C2-01, 02) : Stratégie validée centrée sur
      « Passer à la conception », documents expliqués, rubriques repliées ; recommandations du
      suivi avec niveau, raison, effet, tâche pré-remplie créée une seule fois et liée dans les
      deux sens, motif pour ignorer, retour au projet depuis PO
- [x] Retours Marketing du 12/10, lot C2 (MKT-C2-03) : accueil unique de la Conception (but,
      six étapes calculées, prochaine action avec sa destination, blocages), direction séparée
      des livrables, échange créatif en action principale, onglets dans l'ordre du parcours
- [x] Retours Marketing du 12/10, lot C3 (MKT-C2-04) : identité artistique versionnée sur la
      fiche Artiste (approuvée par le DG), gardée par chaque Conception, références liées,
      dérogation visible dans le brief créatif (migration `20261013100101`, 17 tests pgTAP)
- [x] Retours Marketing du 12/10, lot C4 (MKT-C2-05) : échanges créatifs sur l'accueil (portée,
      synthèse, idées à part), rattacher un call existant, ordre du jour avec points ouverts et
      identité, démarrage sans échange justifié, une tâche par action de call (7 tests pgTAP)
- [x] Retours Marketing du 12/10, lot C5 (MKT-C2-06) : direction de la sortie distincte des
      livrables (sujets propres, plus de dépôt), héritage par les livrables, questions selon le
      format, impacts d'une révision avant reconfirmation, brief qui sépare direction et concepts
- [x] Retours Marketing du 12/10, lot C6 (MKT-C2-07) : contrôles de fiche selon le format,
      contenus de série avec responsable, concept et référence, série en bloc ou contenu par
      contenu, manques et prochaine étape par livrable (migration `20261013100301`, 7 tests pgTAP)
- [x] Retours Marketing du 12/10, lot C7 (MKT-C2-08) : personne n'approuve ce qu'il a soumis
      (exception de gouvernance motivée), délégations datées et révocables, audit, matrice des
      droits, « Ma conception » dans le Travail (migration `20261013100401`, 11 tests pgTAP)
- [x] Retours Marketing du 12/10, lot C8 (MKT-C2-09) : références et moodboards typés (anciens « À
      qualifier »), droits d'usage, moodboard d'appartenance, un seul dialogue d'ajout,
      « Soumettre une proposition créative » / « Déposer une version de travail » (migration
      `20261013100501`, 5 tests pgTAP)
- [x] Retours Marketing du 12/10, lot C9 (MKT-C2-10) : propositions créatives (concept approuvé,
      écartée), retouche ciblée qui crée la tâche de l'auteur et se ferme à la version suivante,
      notifications vers la proposition, proposition retenue dans le brief (migration
      `20261013100601`, 4 tests pgTAP de plus)
- [x] Retours Marketing du 12/10, lot C10 (MKT-C2-11) : demande de validation explicite (sections,
      version, valideurs, message, échéance), contenu figé contrôlé à la décision, retrait, réserves,
      notifications et file « Mes décisions », page de décision dédiée (migration `20261013100701`,
      10 tests pgTAP)
- [x] Retours Marketing du 12/10, lot C11 (MKT-C2-12) : Brief créatif en document — contrôles
      bloquants / avec réserve / exclus avant la version, fiches et séries, droits des références,
      réserves, statut calculé, changements par partie, PDF avec sommaire et numéros de page,
      validation du dossier depuis le brief (sans migration)
- [x] Retours Marketing du 12/10, lot C12 (MKT-C2-13) : clôture de la Conception (brief de référence),
      « Passer en Production » avec plan prévisualisé, exclusions motivées, réserves en tâches,
      idempotent, origine des livrables en Production, réouverture motivée par la direction avec
      impact (migration `20261013100801`, 15 tests pgTAP)
- [x] JUR-29, fin (13/10) : chaîne causale par règle, signatures rendues caduques par un nouveau
      bulletin, filtres par personne et par mois, export CSV avec cause, comparateur de versions des
      répartitions (sans migration)
- [x] Retours d'Ibé sur la Production (13/10), lot 1 (PROD-001, PROD-007) : une prochaine action par
      fiche sur chaque onglet (pourquoi, qui est attendu, ce qui manque, lien direct, dernière étape
      franchie), calculée par le code ; données de chaque onglet lues une fois par requête (sans
      migration)
- [x] Retours d'Ibé sur la Production, lot 2 (PROD-029 à PROD-033) : numéro de version automatique,
      une seule soumission et une seule décision par version, demande de corrections adressée
      (destinataire, échéance, retours gardés, transmise / relancée / réaffectée / traitée), version
      suivante rattachée, notifications aux validateurs et au destinataire membre (migration
      `20261014000101`, 25 tests pgTAP)
- [x] Retours d'Ibé sur la Production, lot 3 (PROD-026, 028, 031, 032, 036) : espace du prestataire
      par lien privé `/p/…` (mission, corrections, dépôt de version par lien ou fichier, exports
      attendus, références), demandes « Consultées » à l'ouverture, version soumise aussitôt
      (migration `20261014000201`, 22 tests pgTAP ; dépôt vérifié dans Chrome sur la base locale)
- [x] Retours d'Ibé sur la Production, lot 4 (PROD-004, PROD-005) : call technique avec heure de fin
      et invitation des membres participants, erreurs journalisées ; « Planifier » une action du
      compte rendu (responsable, échéance, plan approuvé, tâche du Travail sans doublon) ; prochaine
      action « relire les propositions » puis « planifier les actions » (migration `20261014000301`,
      2 tests pgTAP)
- [x] Retours d'Ibé sur la Production, lot 5 (PROD-002, 008 en partie, 009, 027) : journal d'activité
      par déclencheurs et onglet Historique, statut et responsable des dates et de l'enveloppe,
      valeurs de la Fiche reprises, alerte d'impact, formulaire d'étape prérempli (migration
      `20261014000401`, 9 tests pgTAP)
- [x] Retours d'Ibé sur la Production, lot 6 (PROD-006, PROD-010) : plan de préproduction proposé par
      le code (étapes adaptées au brief, échéances du rétroplanning, dépendances, responsables
      proposés, jamais de date passée en silence), échéances recalculées après confirmation
      (migration `20261014000501`, 1 test pgTAP)
- [x] Retours d'Ibé sur la Production, lot 7 (PROD-008, PROD-017, PROD-018) : contrôles confirmés sur
      leurs preuves ou par dérogation motivée, responsable par contrôle, « Sauvegarde prévue »,
      contrôles rouverts quand leurs données changent, lancement du tournage notifié et vue du jour
      (migration `20261014000601`, 9 tests pgTAP, test du parcours Piégée adapté aux preuves)
- [x] Retours d'Ibé sur la Production, lot 8 (PROD-011, 012, 013) : lieux candidats avec médias,
      tarif, disponibilités, contraintes et vérification ; comparaison ; avis par rôle des personnes
      consultées (membres, ou prestataires par leur lien) ; décision retenir / écarter motivée, lieu
      reporté sur la fiche et contrôle rouvert (migration `20261014000701`, 15 tests pgTAP)
- [x] Retours d'Ibé sur la Production, lot 9 (PROD-014, 015, 022) : devis lus par PO et vérifiés par
      le code avant d'entrer au matériel sans doublon ; statut « Sur place », provenance, quantité
      reçue et écart ; retour réservé au matériel loué ou prêté, manquant ou endommagé (migration
      `20261014000801`, 4 tests pgTAP)
- [x] Retours d'Ibé sur la Production, lot 10 (PROD-016) : feuille de service composée depuis les données
      validées, manques avant diffusion, versions datées, lien stable de l'équipe (`/fs/…`), membres
      prévenus à chaque version (migration `20261014000901`, 8 tests pgTAP)
- [x] Retours d'Ibé sur la Production, lot 11 (PROD-019 à PROD-024) : début et fin du tournage horodatés,
      report avec nouvelle date, responsables et emplacements des rushes et de la sauvegarde, autres
      médias, incidents par catégorie et domaines touchés (clos sans suite si simple fait), compte rendu
      figé à la validation, étapes de post créées d'un coup (migration `20261014001001`, 6 tests pgTAP)
- [x] Retours d'Ibé sur la Production, lot 12 (PROD-025, 026, 034) : entrées et dépendances des étapes,
      pas de démarrage sans intervenant, « Mission terminée » par le lien du prestataire, références du
      Brief créatif reprises avec leur origine et leur auteur (migration `20261014001101`, 6 tests pgTAP)
- [x] Retours d'Ibé sur la Production, lot 13 (PROD-035 à PROD-040) : fichiers attendus avec ce qui est
      attendu de chacun, sans doublon, historisés ; chaque dépôt gardé ; contrôle point par point selon
      le type de fichier ; transmission des seuls fichiers conformes à un responsable Activations
      notifié ; clôture avec récapitulatif, éléments ouverts bloquants, lecture seule ensuite (migration
      `20261014001201`, 15 tests pgTAP)
- [x] Retours d'Ibé sur la Production, lot 14 (PROD-003) : préremplissage avec la source dans l'aide du
      champ — dates et accès des étapes de post, budget repris du devis, incident de matériel, relances
      du tournage confiées aux responsables connus, feuille de service reprise du brief et de la Fiche,
      lien du fichier final (sans migration)
- [x] Bugs du test Production du 13/10 (BUG-001 à BUG-007) : feuille de service confirmée seulement
      diffusée avec urgences, contrôles ouverts nommés, lieu et dérogation expliqués, lecture des devis
      fiabilisée (une requête, réessayer, formats refusés clairement), « Saisir à la main » (migration
      `20261014001301`, 8 tests pgTAP ; test du parcours adapté)
- [x] Production en parcours (message d'Ibé du 14/10, proto validé par Sacha) : interne ou externe et
      les rôles, parcours par étapes avec « Maintenant » selon la personne, responsable, validation,
      prérequis et suite ; chargé de production qui organise ; devis vérifiés puis validés ;
      proposition de réalisation validée ; liens privés de la société, du réalisateur et du chef op
      (migration `20261014001401`, 24 tests pgTAP ; parcours externe et lien de la société testés
      dans Chrome sur la base locale)
- [x] Quota quotidien de requêtes à PO et passage possible à Claude Haiku 5.5 (14/10) : limite par
      membre (200 par défaut) changée par le DG dans Équipe (colonne « PO aujourd'hui », champ dans
      « Modifier »), page « Paramètres » avec l'utilisation du jour comme dans Claude, refus clair
      partout où PO est appelé ; fournisseur `anthropic` (`claude-haiku-5-5`, effort `low`, sans
      température, cache des règles de PO) prêt, Mistral reste actif tant que la clé n'est pas fournie
      (migration `20261014100101`, 11 tests pgTAP)

## Projet complet : l'app identique au proto (`docs/protos/projet.html`, 18/10/2026)

Demande de Sacha du 18/10/2026 : porter dans l'app réelle tout le parcours du proto « Projet complet »
(Cadrage, Plan du projet, Master, Juridique, Marketing, Distribution, Vue d'ensemble, Travail, pages
privées), en parcours comme en design, tout branché. Branche `feat/projet-complet`, partie de `main`
(qui contient déjà toute `feat/production-ibe`).

**Inventaire écran par écran** (proto ↔ code, mots exacts, écarts, sous-lots, migrations) :
`docs/projet-complet/<zone>.md` — `commons` (briques communes), `shell` (coquille, Vue d'ensemble, Travail,
pages privées), `framing`, `strategy`, `design`, `production`, `activations`, `review`, `master`, `legal`,
`distribution`. Estimation cumulée des inventaires : ~190 à 220 jours-développeur ; constat commun : le
fond métier et le SQL couvrent l'essentiel des tickets, l'écart est le **parcours** (patron d'écran unique)
et le **design**, plus quelques manques par zone.

Décisions de design prises pour ce chantier (`docs/DESIGN.md`) : modale en verre clair du proto ; 13 px
seulement pour les sources et pastilles ; ton « action » gris (ticket « Architecture globale » : sans
violet) ; bouton principal d'abord, à gauche ; boutons 40 px / 15 px / 600 ; chevrons pour le seul
Marketing ; navigation du projet du proto + Budget ; Travail et Validations = mes actions des parcours.

Lots, dans l'ordre (chaque lot : migrations avec RLS et `delete_project_row`, états calculés, textes dans
`lib/i18n/fr/`, Server Actions par la session, notifications par triggers, `initial`/`defaults` + `stay`) :

- [x] **0. Briques communes** (`commons.md` § 13) : primitives et tokens, `ModuleHeader` (fil d'Ariane,
      pilules, faits, « Qui fait quoi »), patron d'étape complet (`StepPanel` 4/5 colonnes, prérequis
      inter-modules, verrouillée en lecture seule, « Déjà fait »), un seul « Maintenant »
      (`loadProjectJourneys`), bandeau de résultat, blocages et informations notées (`step_blockers`,
      `step_notes`), formulaire de call commun, compte rendu par point et résumé aux participants versionné,
      proposition à trancher une par une, décision avec motif, fait avec source et « Modifier », cartes de
      versions, cartes de départ « Recommandé », habillage commun des pages privées
- [x] **1. Coquille et Vue d'ensemble** (`shell.md`) : navigation du proto avec pastilles « À vous »,
      Vue d'ensemble (tête, « Maintenant » global, cartes des workflows, dépendances), verrou avant le plan,
      Travail, Validations, Activité depuis les parcours, navigation mobile en puces
- [x] **2. Cadrage et Plan du projet** (`framing.md`, 19/10/2026, branche `pc/z2-framing`, migration
      `20261019020101` à pousser avec accord) : parcours en 4 étapes (Démarrer, 6 dimensions,
      Brief, Plan), Plan dans le Cadrage, « Lancer le plan » démarre tous les workflows
- [x] **3. Stratégie** (`strategy.md`, branche `pc/z3-strategy`, 19/10/2026) : parcours en 4 étapes
      (`/strategy/start|dimensions|validation|validated`), entrée `StartChoices` + échange dans l'étape,
      lignes tranchées une par une sur les 8 dimensions (`ProposalRow`, plus de grille ni de
      pré-cochage), PO propose aussi livrables, temps forts et objectifs, Brief en 4 blocs validé dans
      l'étape (`DecisionPanel`), « Stratégie validée » ; migrations `20261019030101` et `20261019030201`
      à pousser en prod avec accord ; 20 tests pgTAP (`strategy-proposals.test.sql`)
- [x] **4. Conception** (`design.md`) : parcours en 6 étapes du proto, fiches champ par champ, transfert
- [x] **5. Production** (`production.md`) : d'abord la fuite de l'enveloppe interne sur le lien de la
      société ; barre de livrables, « Qui produit ? », « Quelle société ? », mode de préparation, call de
      production, réalisateur proposé et retenu, devis versionné, préproduction, lieux, contrôle, tournage,
      rushes, montage, livraison
- [x] **6. Activations** (`activations.md`) : liste et activation ouverte, frise, « Maintenant » de
      l'activation, influence et presse interne/agence, preuve calculée, lien de la créatrice
- [x] **7. Suivi & bilan** (`review.md`) : « Où on en est », préparation, rapport figé et PDF, réserves,
      clôture, notifications
- [x] **8. Master** (`master.md`) : parcours sans chevrons, Source, Brief (dates calculées, « Modifier »),
      Mixage (dossier, tarif, versions, décision), Mastering, Master final, facture
- [x] **9. Juridique** (`legal.md`) : démarches en étapes du parcours (Dossier, Suivi, Sortie), questions
      comme au Cadrage, « Prêt pour la sortie »
- [x] **10. Distribution** (`distribution.md`) : parcours en 7 étapes, Préparation lue dans le Master, la
      Production et le Juridique, gestes regroupés, dates cohérentes depuis le Cadrage
- [x] **11. Pages privées réunies par personne** : un lien par personne et par projet, « À vous » / « En
      attente de PDS » / « Fait » replié
- [x] Projet complet C8 + C10 (18/10/2026) : formulaire de call commun (pastilles de
      participants façon Teams, ordre du jour à poignée / clavier / tactile, « Envoyé avec
      l'invitation », récapitulatif « Confirmer et inviter ») pour le Cadrage, la Stratégie, la
      Conception, la Production (call de production et technique) et le Master, une action
      `createPreparedCall` ; compte rendu rangé par point de l'ordre du jour
      (`report_items.agenda_topic`) et lu en modale ; résumé aux participants écrit par le code,
      envoyé en versions (`call_summaries`, `send_call_summary`, 11 tests pgTAP). Migration
      `20261018200101` à pousser en prod avec accord (docs/ARCHITECTURE.md § 4 ter)

## Lot 10 — Distribution sur le patron commun (19/10/2026, branche `pc/z10-distribution`)

- D0 : sources réelles (pochette livrée en Production, emprunts lisibles sans `manage_legal`,
  « Prêt pour la sortie » lu du Juridique), une seule date de sortie (`projects.due_date`),
  ligne `releases` créée au lancement du plan, détection par l'ISRC du Catalogue.
- D1 : parcours en 7 étapes / 4 sections, une page par étape, loader du parcours (Maintenant,
  Travail, Validations), statut Bloqué / En attente calculé, anciens onglets redirigés.
- D2 à D6 : paramètres confirmés en un geste, dossier en document (PDF, écarts, contrôles sur la
  ligne, décision sur pièce, motif en tête, V suivante), notifications, dépôt et frise de The
  Orchard en un geste, corrections en un geste, plateformes « Tout est bon » / « Il y a un
  problème », clôture avec réserves, vues Anomalies et Historique.
- Migrations `20261019100101`, `…100201`, `…100301` à pousser en prod avec accord ; tests pgTAP
  `distribution.test.sql` (105) et `distribution-journey.test.sql` (35).


## Lot 4 — Conception sur le patron commun (19/10/2026, branche `pc/z4-design`)

- Parcours du proto en six étapes (Accueil, Intentions, Références, Direction artistique, Brief
  créatif, Fiches Livrables) sur `DesignStepFrame`, loader `lib/journey/design.ts` ; anciennes pages à
  onglets redirigées vers leur étape.
- Accueil : responsable créatif désigné en place, « Préparer un échange créatif » / « Commencer
  directement » sans motif, échange dans l'étape, ajout de livrable avec format et motif.
- Fiches créées par la base depuis la Stratégie validée, pré-remplies par le code avec leur source,
  modifiables champ par champ, validées une par une, transférées une par une (la Production s'ouvre
  au premier transfert) ; Conception faite quand tout est transféré, plus de validation globale.
- Migrations `20261019040101` à `20261019040701` (à pousser en prod avec accord) ; pgTAP
  `conception-journey.test.sql` + 6 fichiers adaptés.
## Lot 7 — Suivi & bilan sur le patron commun (19/10/2026, branche `pc/z7-review`)

- R1 : parcours en 3 étapes (Bilan provisoire, Réserves, Clôture du Marketing), loader dans celui du
  Marketing, anciens onglets redirigés, ligne « Volet Marketing » et sections en trop retirées.
- R2 : « Où on en est » en 4 phrases cliquables, détail et filtres repliés, modale par chiffre.
- R3 : préparation dans l'étape, cartes de versions, rapport en modale avec PDF serveur, soumission
  directe, décision par `DecisionPanel`.
- R4 : réserves arbitrées et levées en ligne, « Avant la clôture », demande, décision, réouverture.
- R5 : notifications (migration `20261019070101` à pousser en prod avec accord), Maintenant / Travail /
  Validations par le parcours.

## Lot 11 — Une page privée par personne et par projet (19/10/2026, branche `pc/z11-portal`)

- `project_contact_links` (un lien actif par personne et par projet, jeton recopiable par le responsable),
  `get_contact_page` pour `anon`, surcharges (jeton de la personne + id de l'objet) des 37 fonctions
  publiques des liens privés, signatures existantes intactes.
- Page `/c/[token]` : cartes du Master, du Juridique, du Marketing (créatrice, prestataire, calls) sous un
  intertitre par workflow, résumé si plusieurs actions, « Votre contact chez PDS ».
- « Liens privés » de « Qui fait quoi » (Master, Production) et à côté des liens du Master et de la fiche.
- Migrations `20261019110101`, `20261019110201` à pousser en prod avec accord ; pgTAP
  `contact-links.test.sql` (25).

## Lot 6 — Activations sur une seule page (19/10/2026, branche `pc/z6-activations`)

- Page unique du proto : liste à frise et filtres, activation ouverte avec « Maintenant » (geste en place),
  bandeau « Leviers à préparer » (créer en un clic, « Plus tard »), modules en cartes repliables,
  « Informations » repliées ; onglets et sous-pages redirigés vers leurs ancres.
- Suspendre / Reprendre / Annuler avec motif ; preuve calculée des campagnes internes ; « Déclarer réalisée »
  refusé avant la première publication / le premier message ; transmission à l'agence déclarée.
- Lien de la créatrice étendu : contenu, publication, facture sans compte.
- Parcours `lib/journey/activations.ts` dans `loadProjectJourneys` (Travail, Validations, Maintenant).
- Migrations `20261019060101`, `20261019060201` (à pousser en prod avec accord) ; pgTAP
  `marketing-activations.test.sql` (65) et `activation-creator-link.test.sql`.



## Lot 5 — Production par livrable sur le patron commun (19/10/2026, branche `pc/z5-production`)

- PR-0/1 : parcours du proto (étapes, rôles Exécute/Coordonne/Valide, étape Rushes), barre des livrables,
  Production ouverte au transfert, « Qui produit ? » (société proposée avec sa raison, mode de préparation).
- PR-2/3 : « Qui fait quoi » (Changer, Révoquer), « Changer qui produit » avec motif et choix précédents.
- PR-4/5 : call de production dans l'étape, invitation et résumé sur le lien ; réalisateur proposé par la
  société, « Retenir ».
- PR-6/7 : devis en versions (dont lieux, modification, référence active, révision) ; checklist de
  préproduction.
- PR-9/10/12 : lieu comparé au devis et remplacé ; contrôle avant tournage par synthèse figée ; tournage
  confirmé et lien des rushes.
- Reste : PR-11 (proposition versionnée, validation externe), montage déposé par la société sans étape de
  post, destinataires de livraison, PR-13 (pochette, teasers déclinés).
- Migrations `20261019050101` à `20261019050801` à pousser en prod avec accord ; pgTAP
  `production-projet-complet.test.sql`.

## Finitions de la recette (19/10/2026, branche `pc/finitions`)

Accueil et Travail global tirés des parcours de chaque projet (une carte « À vous » par projet,
Validations = décisions, compteur de la barre = somme), plan du projet selon les workflows que le
projet a (Juridique toujours, Master avec un titre), Plateformes « Fait » après une clôture avec
réserves, plus de cascade layout → page dans le Marketing, pastille d'état à droite du titre,
compteur bleu sur les pilules, texte du verrou hors du plan. Détail et mesures :
`docs/projet-complet/RECETTE.md` § 7. Aucune migration.

## Reste des Activations et des pages privées (20/10/2026, branche `pc/r4-activations`)

- Activations : « Brief et proposition » en un formulaire (position de PDS + brief déclaré envoyé),
  récapitulatif d'agence marqué envoyé directement, alerte « Doublon probable » sur les cibles presse
  (même média, même journaliste), statistiques « Partielles » / « Indisponibles » comme états réels
  (relevé partiel, donnée indisponible) branchés dans Suivi & bilan, **une seule frise**
  (`lib/activations/phase.ts`) lue par les Activations et le Suivi & bilan.
- Pages privées : lien de la personne proposé dans « Qui fait quoi » de la Conception et de la
  Distribution et sur la carte d'une créatrice ; sur `/c/`, après un call, « Ce qui vous a été demandé »
  (actions confirmées par PDS, « À faire » / « Fait », jamais le compte rendu).
- Migrations `20261020040101`, `20261020040201`, `20261020040301` à pousser en prod avec accord ;
  pgTAP `activations-remaining.test.sql` (23). Détail : `docs/ARCHITECTURE.md` § 8 duodecies
  (« Reste des Activations ») et lot 11.
## Le reste transverse (20/10/2026, branche `pc/r5-transverse`)

Accueil et Travail global : lectures des parcours groupées entre projets (`lib/supabase/batch.ts`,
5 à 8 fois moins de requêtes, même contenu) ; `my_todo` et `project_status` de PO lisent les
parcours ; un seul encadré de question de PO (`PoQuestion`) ; vrais 404 pour un projet, un artiste,
un master, un call, un contact, un contrat ou un modèle introuvable (`app/(app)/app/loading.tsx`
supprimé, un `loading.tsx` par segment) ; infobulle du point d'un workflow hors du plan. Détail et
mesures : `docs/projet-complet/RECETTE.md` § 8. Aucune migration.
## Master — le reste (20/10/2026, branche `pc/r1-master`)

Ce qui manquait au Master par rapport au proto (`docs/protos/master-v2.html`, `docs/projet-complet/master.md`),
détail dans `docs/ARCHITECTURE.md` § 8 septies (« Le reste du Master ») :

- [x] **Facture, RIB et paiement** (`master:invoice`) : facture demandée au Master final, déposée sur le lien
      de l'ingénieur (`/m/`, `/c/`) ou ajoutée « reçue autrement », montant comparé au tarif engagé, échéance à
      30 jours, RIB lu par la direction seule et confirmé par téléphone s'il change, « Marquer comme payée »
      (date + preuve) ; budget du Master `Facturé` puis `Payé` ; « Facturation de PDS » dans les réglages
- [x] **Écoute de l'artiste** sur sa page par personne (`/c/`) : versions en écoute, retour minuté gardé dans
      l'équipe (règle 21), la validatrice notifiée
- [x] **Escalade d'un retard** à la direction, « Garder les dates » avec réponse, décision de la direction
- [x] **Réponse de la directrice créative lue par PO** avec ses citations vérifiées mot pour mot (règle 12)
- [x] **Livrables déposés par l'ingénieur** sur son lien, **Rouvrir le master**, **PDF du Brief**,
      **ingénieur maison** (membre de PDS, assigné, dépôt dans l'app, pas de facture)

Migrations `20261020010101` à `20261020010601` à pousser en prod avec accord. Tests pgTAP :
`master-invoices`, `master-listen`, `master-delay-escalation`, `master-answer-reading`,
`master-deliverables`, `master-inhouse`.
## Le reste du Juridique (20/10/2026, branche `pc/r3-legal`)

- Modèle de contrat demandé à la direction depuis les contrats à prévoir, validé ou refusé
  (motif signé) **dans** le Plan d'action ; « À vous · Valider le modèle « … » » pour la direction.
- Contrat en document en tête de sa carte à chaque étape qui suit la génération (nom versionné,
  « Voir le PDF », valeurs sourcées), « Modifier une clause » dans l'étape, « Changé depuis la
  v1 : clause « … » (qui, vN) : « … » », retour de la direction en tête, « Répondre et transmettre
  à nouveau ».
- Liens des confirmations de répartition visibles dans l'étape (scellés `LEGAL_LINK_KEY`, Copier /
  Marquer comme envoyé / Relancer / Nouveau lien / Révoquer avec motif), `PrivateLinkCard` commun
  avec la fiche.
- SACEM sur une page : « Avant de générer » en trois colonnes (Bloquant / À confirmer / Facultatif),
  « Générer la version à signer », « Générer un brouillon » (725 filigrané), bulletin en tête
  ensuite (« Télécharger »).
- Factures (J10) : dépôt par la page de la personne (`/c/`), écart expliqué, lecture et paiement par
  la direction seule, jamais de virement ni d'IBAN dans l'app.
- Migrations `20261020030101`, `20261020030201`, `20261020030301` à pousser en prod avec accord ;
  pgTAP `legal-reste.test.sql` (31), tests Juridique verts.
- Reste : envoi d'e-mails par PDS OS, contrat et bulletin signés déposés par la page de la
  personne, contrôle des factures dans Prêt pour la sortie, liste « À payer », reflet Budget.
## Reste de la Production (20/10/2026, branche `pc/r2-production`)

- PR-11 : proposition de réalisation en versions (traitement, moodboard, découpage en liens), validations
  interne et externe (management par son lien privé, rôle « Validation créative externe » de « Qui fait
  quoi »), version retenue gardée jusqu'à la suivante, « Demander une nouvelle version ».
- PR-13 : pochette en parcours léger (Versions de la pochette → Contrôle technique → Livraison, image
  contrôlée par le code : 3000 × 3000 px, JPG ou PNG, carré, 10 Mo au plus) ; teasers « Décliné du Clip
  officiel » qui suivent la production du clip et attendent « Montage du clip validé ».
- Montage d'une production externe déposé par la société sur son lien (sans étape de post), validation
  externe en plus de l'interne, fichier final déposé sur le lien, destinataires de la livraison (tout
  livrable) ; livré ≠ publié.
- Date et horaires du tournage en décision qui remplace l'ancienne (historique, tâche « À revoir »,
  préparation à confirmer de nouveau).
- Corrigé en rejouant `docs/protos/tests/production-v2.cjs` sur l'app (projet « Néons (recette Production) »,
  cheffe de projet, directeur créatif, DG, liens de la société, du réalisateur et du management) : une
  préparation externe confirmée n'est plus effacée par une écriture sur la fiche (`production_recheck` ne
  touche que l'interne), « Rushes reçus » / « Sauvegarde vérifiée » en gestes du proto, montage proposé à la
  société après ses rushes, une seule tâche « À revoir » par changement de date, responsable Activations
  pré-rempli, mots de la clôture du proto. Captures 390 clair et sombre, 1440 sombre : aucun défilement
  horizontal. Restent hors de cette zone : le contrôle point par point des exports (PROD-037, rejoué en
  base), la vérification d'un lieu avant de le retenir (PROD-013), « HT » absent des montants du devis.
- Migrations `20261020020101` à `20261020020501` à pousser en prod avec accord ; pgTAP
  `production-reste.test.sql`. Décisions : `docs/PRODUCTION-METIER.md` § 12.
## Finances unifiées (20/10/2026, branche `pc/f1-finance`)

- [x] **Une seule gestion des factures** des externes (Master et Juridique) : table `project_invoices`,
      données migrées, anciennes signatures gardées, un seul « Facturer à », un seul RIB, une seule carte
      (`components/invoices/`, `lib/invoices/`) au Master final, dans l'étape d'une personne du
      Juridique et sur `/m` et `/c`
- [x] **« À payer »** de la direction sur le Budget du projet, payable sur place
- [x] **Budget** Estimé → Proposé → Engagé → Facturé → Payé suivi par les factures, sans double compte
- [x] **« Prêt pour la sortie »** : « Facture de X » à suivre tant qu'elle n'est pas payée, jamais bloquante
- [x] **« HT »** sur tous les montants, un seul formateur (`lib/utils/money.ts`)

Migrations `20261020060101`, `20261020060201` à pousser en prod avec accord (après `20261020010101` et
`20261020030301`). pgTAP : `project-invoices` (24), `master-invoices`, `legal-reste`,
`master-deliverables` adaptés. Reste : paiements des créateurs d'Influence (`influence_payments`, leur
propre circuit « Payé déclaré / vérifié »), non fusionnés ; envoi réel des e-mails de demande de facture.

## Signatures par la page privée, UPC, vrais 404, reste de la Production (20/10/2026, branche `pc/f2-signatures`)

- **Contrat et bulletin SACEM signés par la page de la personne** (`/c/`, règle 19) : « Envoyer à X » met
  la version validée sur sa page (lien créé au besoin), « Je l'ai remis autrement » garde comment et le
  jour ; la personne télécharge le PDF, dépose le signé (PDF seul, refusé avec sa raison) ; l'équipe lit
  « Reçu de X par son lien privé » et marque signé (le dépôt horodaté vaut preuve) ; le bulletin signé
  par le lien enregistre la signature, « A signé autrement » + date pour l'équipe. Notifications
  `legal_contract_signed_received`, `legal_bulletin_signed`.
- **UPC** dans les Paramètres de distribution, contrôlé par le code (12 ou 13 chiffres, clé GS1), lu par
  le dossier de livraison.
- **Vrais 404** pour un livrable, une activation, un call, un compte rendu, un document ou une route
  juridique inconnus sous un projet existant (`lib/projects/record-guard.ts`).
- **Production** : contrôle point par point des exports, blocage signalé puis levé, rejoués dans l'app ;
  lieu non vérifié refusé à l'écran avec sa raison.
- Migration `20261020070101` à pousser en prod avec accord ; pgTAP `signed-returns.test.sql` (30), tests
  Juridique existants verts. Détail : `docs/ARCHITECTURE.md` (lot 11 « Ce qui revient signé… »,
  § 3 bis « Vrais 404 », § 8 octies « UPC », § 8 nonies « Rejoué dans l'app »).
- Reste : envoi réel des e-mails ; « Signer pour PDS Éditions » par la DG ; 404 d'une démarche juridique
  inconnue ; le contrat ne compte pas dans « n objets » des liens privés (`contact_page_items`).

- [x] **Retours d'Ibé, lot 3 : confirmation et passage à la suite** (22/10/2026, branche
  `retours/lot3-confirmation-suite`) : après un envoi ou une validation, le bouton dit qu'il travaille,
  le bandeau confirme dans l'étape, puis dit la suite — « À vous : … », ou « En attente de **X** : … ».
  Si la suite revient à la même personne sur une autre étape, elle s'ouvre seule avec le bandeau
  (`withOutcome … { openNext: true }`, `open`). Sur les 6 dimensions (chaque réponse confirmée dans le
  bandeau, la dernière ouvre le Brief de cadrage), le Brief de cadrage (créer, envoyer, décision de la
  direction), le plan du projet (lancer) et le Brief Master (commencer, enregistrer). Attente d'un
  autre = `StepWaiting` (remonté du Suivi & bilan dans `shell/journey/`). Sans migration. Détail :
  `docs/ARCHITECTURE.md` § 3 ter, « Passage à la suite ».
  Reste : à rejouer dans un vrai navigateur par l'équipe (pas de session locale en mode auto) ;
  les numéros « Retours 02, 01 » du lot n'ont pas de page Notion retrouvée.

- [x] **Retours d'Ibé, lot 4 : l'action principale en haut, des liens directs depuis Travail**
  (retours 03 et partie lien du 09, 22/10/2026, branche `retours/lots-4-7`) : quand la personne a un
  geste à faire dans une étape, il passe en tête (`StepPanel lead`, encadré « À vous · action »
  ancré `#a-vous`), le bandeau de résultat au-dessus, la grille « Qui fait quoi, prérequis et
  suite » repliée dessous. Cas de Nadia : la décision d'une version au Mixage et au Mastering
  (la version, ses retours, Valider / Demander une modification ; versions précédentes, tarif,
  lien privé et échanges repliés) et la question qu'on lui pose au Brief (le Brief replié sous
  « Le Brief en cours »). L'acteur porte `href` (`leadHref`) : Travail (global et du projet),
  l'Accueil, « Maintenant », la Vue d'ensemble, les sources de PO et l'ouverture automatique du
  lot 3 ouvrent la section (`actionHref`). Sans migration. Détail : `docs/ARCHITECTURE.md` § 3 ter,
  « Action en tête, lien direct ». La prise en charge par Karim est sur son lien privé : lot 6.
  Reste : à rejouer dans un vrai navigateur par l'équipe.

- [x] **Retours d'Ibé, lot 5 : facture et paiement** (retour 09, 22/10/2026, branche
  `retours/lots-4-7`) : depuis Travail, « Payer la facture de Karim » ouvre la facture elle-même,
  en tête du Master final (`InvoiceLead`) : PDF, montant contre le tarif, échéance et RIB, puis la
  confirmation du RIB ou la date et le justificatif du virement ; le Master final et le budget se
  replient dessous. Une fois payée, l'action quitte le parcours et Travail. « Ouvrir » de « À payer »
  et de « Prêt pour la sortie » mène à la facture (`#facture-<id>`). Justificatif vérifié : dans le
  bucket privé `project-invoices` à côté du PDF, lisible par la direction seule. Sans migration.
  Détail : `docs/ARCHITECTURE.md` § 8 ter bis. Reste : à rejouer dans un vrai navigateur.

- [x] **Retours d'Ibé, lot 6 : page du prestataire externe** (retour 08, 22/10/2026, branche
  `retours/lots-4-7`) : sur le lien privé de Karim (`/m/[token]`, et ses cartes sur `/c`), le geste
  du moment est « À vous », encadré comme l'action en tête du lot 4, et vient en premier dans sa
  carte : prendre en charge (avant le message, les fichiers et le Brief), déposer la version
  attendue (avant les versions envoyées ; un dépôt non demandé reste possible, replié), répondre
  au label quand il a écrit en dernier. Les fichiers et le Brief restent à un clic (« Revoir le
  dossier »). Sans migration. Détail : `docs/ARCHITECTURE.md` § 8 septies, « La page suit
  l'avancement ». Reste : à rejouer dans un vrai navigateur.

- [x] **Retours d'Ibé, lot 7 : retours audio et versions** (retour 06, 22/10/2026, branche
  `retours/lots-4-7`) : au Mixage et au Mastering, les retours sont rangés dans leur version
  (minutage, contenu, auteur, quand), marqués « Interne » ; ce que Karim a reçu est un encadré à
  part (« Demande de modification envoyée à Karim » ou « Retours transmis à Karim, sans décision »,
  signé, daté, « Envoyé à Karim ») ; la version suivante s'ouvre sur « Corrections reçues : répond
  à la demande sur le Mix V1 » : Mix V1, demande à Karim, Mix V2 se lisent d'un coup. Sur le lien de
  Karim, la demande est au-dessus de son dépôt. Sans migration. Détail : `docs/ARCHITECTURE.md`
  § 8 septies, « Retours rangés par version ». Reste : à rejouer dans un vrai navigateur.

- [x] **Retours d'Ibé 04, 05 et 10** (21/10/2026, sur `main`, fusionnés dans `retours/lots-4-7` le
  24/10) : le Brief Master enregistré ne repropose plus « Enregistrer » (« Enregistrer les
  modifications » s'il a changé) ; un blocage dit sa raison et mène à « Résoudre le blocage »
  (`BlockerCallout`, type `Blocker`), y compris sous le Mix fait sur des voix de travail ; toute étape
  ouverte dit qui agit et quoi (`StepActor`, masqué quand l'encadré « À vous » du lot 4 le dit déjà),
  « Ensuite » nomme qui reprend. À la fusion, le tableau du Travail (`lib/work/rows.ts`) suit
  `actionHref` pour garder les liens directs des lots 4 et 5. Reste : à rejouer dans un vrai navigateur.

## Recette Juridique V1 d'Ibé (24/10/2026, branche `retours/juridique-v1`)

Ticket de recette du 21/10/2026 (JUR-01 à JUR-12, scénario « Néons »), d'après le proto
`docs/protos/juridique-v3.html` validé avec Sacha. Détail technique : `docs/ARCHITECTURE.md`
§ 8 sexies, « Recette Juridique V1 ». Migrations `20261024000101` à `20261024000601`, à pousser
en prod avec accord.

- [x] **Lot 1, transverse** : sections d'étape (`StepSection`), carte « Lien privé » de la
      maquette Figma, « À vous » en tête de l'étape (JUR-08), bandeau de résultat qui mène à la
      suite (JUR-04).
- [x] **Lot 2, plan d'action** (JUR-05, JUR-12) : démarches immédiates / dépendantes,
      « Prérequis », ce que le lancement crée ; contrats des intervenants par état, « déjà payé »
      refusé comme motif.
- [x] **Lot 3, fiche** (JUR-06) : reçue n'est pas complète ; validée par l'équipe, ou complément
      redemandé sur le lien privé.
- [x] **Lot 4, signature d'un contrat** (JUR-11) : la direction signe pour PDS, l'équipe vérifie
      la signature, puis « Marquer comme signé ».
- [x] **Lot 5, répartition** (JUR-01) : créateurs, qui édite la part de chacun (PDS Éditions,
      éditeur du Réseau, coédition, aucun), parts saisies, jamais proposées ; PDS Éditions sans
      lien de confirmation.
- [x] **Lot 6, SACEM** (JUR-02, JUR-03, JUR-10) : bulletin en cinq sections, état sur chaque
      ligne, genre en liste, première exploitation et vérification DEP / DR exigées ; dépôt et
      réponse (enregistrée / à corriger / rejetée) avec preuves PDF et identifiant SACEM.
- [x] **Lot 7, autorisation d'utilisation** (JUR-09, JUR-10) : « Emprunt » renommé, œuvre et
      enregistrement autorisés à part, conditions acceptées ≠ autorisée, plus de frise.
- [x] **Lot 8, Prêt pour la sortie** (JUR-07) : bandeau (non prête, prête à être validée,
      validée, livrée au distributeur), trois tuiles, détail replié.
- [x] **Lot 9, modales** : « A signé autrement » (avec le scan), « Je l'ai remis autrement »,
      facture reçue autrement, « Marquer comme payée », « Je conteste ».

Reste : signature de PDS Éditions sur le bulletin par la direction dans l'app (le bulletin ne
sait pas encore quelle ligne d'éditeur est la maison) ; « Continuer vers l'étape suivante » branché
sur les autres gestes (JUR-04, fait pour la fiche) ; tout rejouer dans un vrai navigateur.

## Pré-prod navigable comme un proto (26/10/2026, branches `feat/preprod-tools` et `pre-prod`)

- [x] **Barre « Voir comme / Aller à »** (`components/preprod/`, `lib/preprod/`) : vraie connexion à un
      compte de test sans quitter la page, cinq moments du parcours ; affichée seulement avec
      `PREPROD_TOOLS=1` hors déploiement Production. Données de test de PO aussi actives en pré-prod.
- [x] **Jeu de données** `supabase/preprod/seed.sql` : quatre comptes du proto, cinq projets amenés à
      leur moment par les vrais gestes (de « à accepter » à « plan lancé ») ; rejoué sans erreur sur la
      base locale dans une transaction annulée. `pnpm preprod:reset` remet la base à zéro (refuse une
      base avec de vrais comptes).
- [x] **Branche `pre-prod`** = `retours/juridique-v1` + `feat/preprod-tools`.

Reste : créer le projet Supabase de pré-prod et les variables Vercel de la branche (`docs/PREPROD.md`
§ 2), vérifier la connexion des comptes de test sur la vraie base ; moments suivants (Stratégie à
valider, Master, Juridique, Conception, Distribution).

## Visibilité des projets en une passe (26/10/2026, branche `perf/visible-projects`)

- [x] **`visible_project_ids()`** (`…20261026000101`) : la règle « qui voit un projet » calculée une
      fois par requête ; 137 policies `can_see_project(project_id)` (et la lecture de `projects`)
      réécrites dessus. Mesuré sur la pré-prod en tant que cheffe de projet : 45–50 ms → 1 ms par
      lecture (étapes, réponses du Cadrage).
- [x] Test `visible-project-ids.test.sql` (24) : même résultat que `can_see_project_row` pour dix
      profils (DG, responsable, autre chef de projet, assigné en attente, créatif, ingénieur interne,
      responsable de production, compte désactivé, membre en attente, autre maison).

Reste : pousser la migration en prod avec accord.

## Chargement des pages (26/10/2026, branche `pre-prod`)

Audit : la lenteur venait du volume de requêtes par rendu (65 à 250 par projet, 4 à 7 vagues) sur une
petite base, amplifié par le préchargement et les rafraîchissements. En isolation une lecture prend
moins de 1 ms ; sous la charge, `get_my_access` montait à 140 ms en moyenne (`pg_stat_statements`,
pré-prod). Détail : `docs/ARCHITECTURE.md` § 3 bis.

- [x] **`ProjectLive` / notifications** (`7394219`, migration `…20261026100101`) : plus de
      rafraîchissement complet pour ses propres écritures ni au retour sur l'onglet sans changement ;
      notifications regroupées, onglet caché en attente.
- [x] **Préchargement à l'intention** (`4018c45`) : `ViewLink` précharge au survol, au focus, au
      toucher, plus à l'entrée dans l'écran (15 à 20 rendus en fond par page de projet).
- [x] **Une lecture par requête** (`73839bb`) : `list_legal_people` (×4), couverture et blocages de
      la Distribution (×2), suivi du Juridique et vues du Master (×2) sous `cache()`/`memoPerRequest`.
- [x] **Mesure** (`7092c70`) : `PERF_TRACE=1` → ligne `[perf]` par rendu (requêtes, durée, profondeur).
- [x] **Cache des parcours par version du projet** (`2e06e5d`, migration `…20261026100201`) :
      `project_live` couvre tout le projet (déclencheur sur 175 tables, une incrémentation par
      transaction) ; états des workflows, parcours et contextes gardés d'une requête à l'autre pour la
      version et le lecteur. Tests `project-live.test.sql` (10/10 sur la pré-prod, migration rejouée
      dans une transaction annulée) ; logique du cache vérifiée hors app (copie, version, lecteur,
      projet invisible, concurrence, échec, données non pures).
- **Écarté pour l'instant : une RPC unique des données brutes des parcours.** Il faudrait couper
      une quarantaine de lecteurs en « lecture » + « calcul » et réécrire leurs `select` en SQL, sans
      pouvoir le vérifier dans un navigateur ; avec le cache par version, ce calcul ne repart
      qu'après un changement du projet. À reprendre si `PERF_TRACE` montre des rendus à froid trop
      lents, en commençant par la page la plus profonde.

Reste : rejouer la navigation en `pnpm build && pnpm start` puis sur la pré-prod avec `PERF_TRACE=1` ;
pousser les migrations `20261026100101` et `20261026100201` en prod avec accord ; taille de la base
Supabase de prod à vérifier (la pré-prod est sur l'offre gratuite).

## Recette Distribution V1 d'Ibé (26/10/2026, branche `pre-prod`)

Retours DIST-001 à DIST-007 du 23/10 sur le proto, appliqués à l'app (le dernier retour fait foi sur
les tickets précédents). Détail : `docs/ARCHITECTURE.md` § 8 octies, « Recette Distribution V1 ».

- [x] **SQL** (migrations `20261026200101` à `20261026200401`, appliquées sur la pré-prod) :
      soumission et validation bloquées sans les six contrôles, refus nommant ses modules, anomalie
      reliée à sa correction, dérogation de la direction ; contrôles par version, remis à zéro par
      module ; clôture avec réserves après acceptation, anticipée / annulée / abandonnée par la
      direction ; réserves suivies jusqu'à leur levée (preuve, autre personne, échéance) ; source et
      ordre des déclarations ; plateforme vérifiée avec territoire et preuve, indisponibilité avec
      action. Tests : `distribution-recette.test.sql` 47/47, `distribution.test.sql` 110/110,
      `distribution-journey.test.sql` 38/38 (sur la pré-prod, en transaction annulée).
- [x] **Écrans** : blocages de soumission dits et dérogation (direction), « À corriger dans » au
      refus, version des contrôles, réserves à remplir puis suivies, arrêt de la distribution,
      « Tout est bon » avec territoire/jour/preuve, indisponibilité avec action, source des
      déclarations ; notifications (dérogation, levée demandée/décidée, réserve échue).

Reste : passage dans un vrai navigateur (non fait : pas de session locale en mode auto) ; pousser les
quatre migrations en prod avec accord ; le territoire est saisi en texte (aucun droit structuré par
territoire n'existe au Juridique) ; une dérogation échue n'alerte pas encore (seules les réserves).


## Recette Marketing V1 d'Ibé (26/10/2026, branche `pre-prod`)

Retours du 23/10 sur le proto (5 P0, 11 P1, 10 P2), appliqués au proto **et** à l'app ; le dernier
retour fait foi sur les tickets précédents (règle 14 de `docs/VISION-UX.md` réécrite : un changement de
lieu bloque désormais le tournage). Les retours Stratégie (11/10) visaient l'app d'alors, déjà
corrigée aux lots 9a à 9e : seuls les reliquats sont repris. Détail : `docs/MARKETING-METIER.md`,
`docs/PRODUCTION-METIER.md` § 8 bis, `docs/ARCHITECTURE.md` (Production, Stratégie, Activations, Suivi & bilan).

- [x] **Protos** (`docs/protos/marketing.html`, `production-v2.html`, `distribution.html`, `projet.html`
      reconstruit, copies sur le Bureau) : tous les tickets, tests `marketing.cjs`, `production-v2.cjs`,
      `distribution.cjs`, `projet.cjs` à `errors: []`.
- [x] **Production** (migration `20261026300101`) : un changement de lieu, date, devis ou proposition
      rouvre la préparation validée ; point critique = direction + plan de rattrapage en tâches
      (`production-ready-recette.test.sql` 30/30). Champs date/heure vides sous Safari (`Input`
      `data-empty`), « * » sur l'organisation.
- [x] **Stratégie** : réponse cochée dans le Brief V1, « Aucune dépense estimée », dépassement
      « enveloppe − proposé − à arbitrer », temps forts passés et dépendances juridiques dans
      « Restant à arbitrer », récit sans parties vides.
- [x] **Activations et bilan** (migrations `20261026400101` à `20261026400301`) : Influence figée avant
      le lancement et clôture refusée avec un créateur engagé ouvert ; « Envoyer l'accord » (envoi
      déclaré) ; agence déclarée réalisée seulement sans média à examiner ni ligne en erreur, ou avec
      une réserve ; échéance bornée à la fin de campagne ; sources de mesure par levier ; « Hors
      filtre » ; activation ouverte = réserve non décochable jusqu'à la clôture ; doublon en boucle
      interdit ; facturé, budget par activation, écart objectif / résultat (`marketing-recette-v1.test.sql` 30/30).

Reste : passage dans un vrai navigateur ; pousser les quatre migrations en prod avec accord ; le
formulaire d'une ligne de budget ne propose pas encore l'activation (colonne en base) ; paiements des
créateurs hors du budget par activation ; envoi réel de l'accord quand le SMTP de PO sera branché ;
`marketing-review.test.sql` échoue déjà avant ce lot (`multiple_validators` de la pré-prod).

## Navigation instantanée, lot 1 (27/10/2026, branche `pre-prod`)

Mesuré en `pnpm start` sur la base de pré-prod (`PERF_TRACE=1`), parcours rejoué par Sacha.

- [x] Fiches ouvertes depuis une liste préparées à l'intention (`DataTableLink`, `CardRow`,
      `ProjectSwitcher` passent par `ViewLink`) : liste Projets 3 rendus de 158 requêtes en fond → 2
      requêtes.
- [x] `withOutcome` lit avant / après sous `withQueryBatching`, qui garde aussi les réponses
      identiques d'un même périmètre (`lib/supabase/batch.ts`).
- [x] Trace : requêtes demandées **et** envoyées (`→ N sent`).
- [x] `design-context` gardé par version du projet (`nameOf` ajouté après le cache) : il était
      recalculé à chaque rendu (« not plain data »).

Reste (mesuré, non traité) : chaque écriture d'un projet rerend son cadre à froid (110 à 230
requêtes, 3 à 6 s par bouton du Cadrage) ; une première entrée dans un projet coûte ~158 requêtes,
l'Accueil 890 demandées / 310 envoyées ; Realtime (`list_changes`) = un quart du temps SQL de la
pré-prod.

## Navigation instantanée, lots 2 à 6 (27/10/2026, branche `pre-prod`)

Codé après l'audit du 27/10 ; build passé, poussé sur `pre-prod`. **À mesurer** (`PERF_TRACE=1`,
un bouton du Cadrage, une première entrée dans un projet) : rien n'a encore été rejoué en navigateur.

- [x] Lot 2 — aucun bouton n'attend le projet entier : barre, en-tête, « Maintenant » et barre des
      livrables sous `ProjectFresh` (frontière à clé = version, dernier rendu gardé) ; cadres de module
      sans `loadProjectJourneys` ; ~98 `router.refresh()` retirés après des actions qui revalident
      (12 gardés, raison dans le commit) ; cloche et compteur d'accès lus en parallèle de la page ;
      droit de lecture de `influence_agreements.sent_*` (`20261027000101`, faits des Activations).
- [x] Lot 3 — lectures dédoublonnées : `listProjectCreatives` en cache, lignes partagées du Master
      (`lib/master-workflow/shared-rows.ts`) et du Juridique (`lib/legal/shared-rows.ts`),
      `projectPlanRow`, lectures du projet partagées par tous les livrables, Stratégie et Distribution
      gardées par version, provenance en une requête, vagues parallèles ; états de la Distribution en
      une RPC (`20261027000201_distribution_status_rows`). Estimé : ~40 à 50 requêtes de moins à froid
      (5 livrables).
- [x] Lot 4 — poids des pages : dictionnaire `fr` découpé par domaine (le morceau de 700 Ko chargé
      partout a disparu ; règle ESLint) ; SDK d'IA chargé au premier usage de PO.
- [x] Lot 5 — barre de navigation en attente (`NavigationProgress`, après 150 ms).
- [x] Lot 6 — Realtime par diffusion depuis la base sur canaux privés (`20261027000401_live_broadcast`,
      RLS sur `realtime.messages` vérifié en base) ; plus de `postgres_changes`.

Migrations `20261027000101` à `…000401` appliquées en pré-prod, à pousser en prod avec accord.
Non fait : une RPC des états de tous les workflows (Master et Juridique y recopieraient les filtres
de leurs pages : écarté au profit des lectures partagées) ; zod côté client (415 Ko).


## Travail repensé et Calendrier (27/10/2026, branche `pre-prod`)

Demande de Sacha : refaire la page Travail selon la vision UX et coder le Calendrier, grisé jusque-là.
Aucune migration (lectures seules, RLS). Build passé ; vérifié en `pnpm start` sur la pré-prod
(Lina Haddad, Claire Morel), desktop et 390 px, sans erreur JavaScript.

- [x] Travail : « Maintenant » en tête (l'action la plus pressée, pourquoi, Validation, Ensuite,
      « Ouvrir » sur le geste), puis les autres actions par échéance (En retard, Cette semaine, Plus
      tard, Sans échéance, En attente d'un autre), onglets Tout / À faire / À valider ; le tableau et
      l'onglet « En retard » disparaissent (`docs/ARCHITECTURE.md` § 8).
- [x] Calendrier (`/app/calendar`) : sorties, dates du Brief Mix et Master, tournages, temps forts,
      calls, étapes datées et tâches libres de tous les projets visibles ; Mois / Semaine, Tout / À
      vous, agenda sur téléphone ; chaque date s'ouvre là où elle se décide (`docs/ARCHITECTURE.md`
      § 8, « Calendrier »).
- [x] Partagé avec les Calls : jours et périodes (`lib/utils/calendar-period.ts`), barre
      `CalendarToolbar` (`components/ui/`), `loadLaunchedJourneys` (Travail, accueil, Calendrier).
- [x] 28/10, retours de Sacha : « Travail » de la barre principale ouvre toujours le Travail global,
      même depuis un projet (compteur = tous les projets) ; sous « Maintenant », les actions
      reviennent en **tableau** « comme Asana, Plane, GitLab » (`WorkTable` : Action, Projet en
      étiquette de couleur, Échéance, Validation, État ; groupes par échéance repliables) ; puis le
      module (Master, Juridique…) passe en étiquette dans sa propre colonne **Module**.

Reste : la pré-prod n'a encore ni Brief Mix, ni temps fort, ni tournage, ni étape datée ; à rejouer
quand le jeu de données en aura (`supabase/preprod/seed.sql`).

## Cache par table (28/10/2026, branche `pre-prod`)

Audit mesuré (pré-prod, `pg_stat_statements`, 80 pages parcourues avec `PERF_TRACE=1`) : une écriture
faisait recalculer tout le projet (263 requêtes, 1,2 à 4,5 s sur une base Micro à ~10 connexions
PostgREST). Livré (`docs/ARCHITECTURE.md` § 3 bis, « Cache par table ») :

- `20261028000101_project_live_tables.sql` : `project_live.tables`, version de chaque table par projet ;
  `20261028000201_live_rpc_reads.sql` : tables lues et lecture seule de chaque fonction.
- Vues et réponses gardées avec les tables qu'elles ont lues (`lib/projects/live-deps.ts`,
  `version-cache.ts`, `request-cache.ts`), parcours et faits des états par workflow ; `trackedCache`
  à la place de `cache` dans `lib/` (règle ESLint).
- Bouton en cours (anneau sur le bouton cliqué) et `withOutcome` passé par le cache.
- Mesures : après une contrainte du Cadrage, 22 requêtes au lieu de 263 ; page déjà vue, 9 en moyenne.
- Retour sur un projet après une pause (vues de plus de 5 min) : servies tout de suite et recalculées en
  arrière-plan après la réponse (1,3 s au lieu de 4,8 s mesurés). « Voir comme » ne déconnecte plus
  d'abord (un appel à Auth de moins, et les autres sessions du compte ne sont plus fermées).
- Entrée d'un module : la barre du projet, les pilules du Marketing et le fil d'Ariane lient directement
  l'étape d'arrivée (`lib/journey/landing.ts`) au lieu de la page qui redirige : plus de page vide puis
  de second squelette en ouvrant un module.
- Reste : gestes d'écriture optimistes si l'attente se voit encore, instance froide sur Vercel après
  une pause (cache d'exécution Vercel, payant), taille de l'instance de prod (décision).

## Échange de cadrage selon la maquette Figma (28/10/2026, branche `pre-prod`)

Maquette de Sacha (Figma PDS OS, node `282:6170`), appliquée au Cadrage et, pour le bloc de l'échange
prévu, à tous les modules qui en ont un (Stratégie, Conception, Production) :

- Un seul titre, « Échange de cadrage » ; la phrase des deux chemins disparaît une fois l'échange
  préparé (un `why` vide n'est plus affiché), et « Départ » ne répète plus la date de l'échange prévu.
- `PlannedCallFacts` redessiné : bloc Quand / Organisé par, lien de la visio (`LinkPill`), participants,
  ordre du jour en liste ; le format (« Visio ») n'est plus affiché ; « Enregistrer l'échange » en
  bouton principal ouvre la page du call sur son enregistreur (`#call-recording`).
- « Annuler l'échange » (et non « Commencer sans appel ») : migration `20261028000301_cancel_framing_call`
  (appliquée en pré-prod, à pousser en prod avec accord), test `supabase/tests/cancel-framing-call.test.sql`
  (7/7 en pré-prod), annulation de l'événement Google.
- La grille Exécute / Coordonne / Valide / Prérequis / Ensuite reste (choix de Sacha).

- Puis (même jour) : « Enregistrer l'échange » enregistre directement dans la carte (choix de l'onglet
  du Meet au clic), et la transcription et le compte rendu s'y lancent ; plus besoin de la page du call.

- Puis (même jour) : un call de projet invite aussi la direction et n'importe quel directeur créatif,
  qui rejoint l'équipe créative du projet (DC oublié à la création). Migration
  `20261028000501_call_invite_members` (appliquée en pré-prod, à pousser en prod avec accord), test
  `supabase/tests/call-invite-members.test.sql` (7/7 en pré-prod).

- Puis (même jour) : « Préparer en détail » retiré de l'ordre du jour (ni demandé par Ibé ni dans son
  proto) : la durée reste sur chaque point (PROJ-UX-03), les questions de PO sont toujours enregistrées et
  s'affichent sous chaque point dans la carte de l'échange prévu, comme aide-mémoire.

- Puis (même jour) : « Connu » passe en vert comme « Confirmé » ; la description de l'invitation Google
  d'un échange préparé reprend ce que montre « Envoyé avec l'invitation » (objectif, ordre du jour et
  durées, documents, lignes du module), au lieu de « Call planifié depuis PDS OS. ».

- Puis (même jour) : « M'aider à définir » aussi strict que la lecture après l'échange (même définition,
  même contrôle `answerHolds`, rien d'ajouté au passage cité) : un « nouveau home studio » n'est plus
  proposé comme dépense engagée.

- Puis (même jour) : Brief de cadrage en un geste, la prochaine version affichée telle qu'elle partira
  et « Envoyer en validation à X » qui la fige et l'envoie (plus de « Créer le Brief ») ; les versions
  précédentes repliées. Dans « 06 · Cadre juridique », les parties une par ligne avec leur statut,
  qualifiables sur place tant que la dimension est ouverte.

- Puis (même jour) : PDF du Brief gardé dans Storage (imprimé à l'envoi et à la validation, relu ensuite),
  police intégrée, bouton « Télécharger en PDF » sur chaque carte de version. Migration
  `20261028000701_framing_brief_pdfs` (appliquée en pré-prod, à pousser en prod avec accord), test
  `supabase/tests/framing-brief-pdfs.test.sql` (6/6 en pré-prod).
- 29/10 : la 1re étape garde son nom, « Démarrer le cadrage » (et « Démarrer la stratégie »), quel que soit
  le chemin : plus de « Échange de cadrage » ni de « Départ » comme titre (Sacha : un nom qui change perd le
  repère). Sa ligne dit le chemin : « À vous · choisir comment démarrer », puis « Tenir l'échange du JJ/MM »,
  puis « Échange du JJ/MM » ou « Commencé directement ».
- 29/10 : **début du Cadrage selon la maquette Figma** (PDS OS, section 304:20801, 5 écrans) :
  - **fil d'Ariane** dans une barre du haut de 55 px, « Module / Étape » sans le projet, sur toutes les pages d'un
    projet ; plus de ligne de faits du projet par défaut ; Vue d'ensemble : le nom seul (ni état ni faits) ;
  - parcours et cartes : « À vous : … » (deux-points au lieu du point médian) ; « Avant les workflows » : « Après :
    étape attendue », sans « Ouvrir le Cadrage » ;
  - départ : bouton dessiné au pied de chaque carte (plein sur la recommandée), raison sous elle, « Un échange avec
    la direction » ;
  - formulaire : titre au-dessus d'un bloc, « Objectif de l'échange * » toujours modifiable, plus de « Envoyé avec
    l'invitation » à l'écran (les Sujets ne vont que dans l'invitation Google), « Revenir au choix » au lieu de la
    ligne « Départ … Changer » et de « Commencer directement plutôt » (Cadrage et Stratégie) ;
  - récapitulatif et échange prévu dans le même bloc (`CallPlanBlock`) : titre du call, Quand / Organisé par,
    lien (une fois créé), participants, ordre du jour à côté de l'objectif ; plus de questions de PO sous les
    points ; « Enregistrer l'échange » et « Annuler l'échange » en boutons pleine taille.

Reste : passage navigateur ; l'enregistrement dans la carte pour la Stratégie, la Conception et la
Production ; « Annuler l'échange » pour l'échange stratégique et créatif si on le veut ;
prévenir dans l'app les participants d'un échange annulé (aujourd'hui seul Google les prévient, quand il
est branché).


## Audit des retours écrits d'Ibé : les P0 (28/10/2026, branche `pre-prod`)

Les quatre PDF d'Ibé (Néons 19/10, Juridique 21/10, Distribution et Marketing 23/10), le Drive et Notion
relus contre le code ; les trous de fiabilité tenus par l'écran seul sont passés en base. Migration
`20261028000601_recette_p0_guards` (appliquée en pré-prod, à pousser en prod avec accord). Détail :
`docs/ARCHITECTURE.md`, « Audit des retours écrits d'Ibé » et « Synthèse revérifiée en base ».

- [x] **JUR-11** : la signature de PDS d'un contrat vaut pour sa version ; une clause modifiée l'annule
      (historique « Signature de PDS annulée »), « Marquer comme signé » l'exige sur la dernière version.
- [x] **MKT-PROD-002** : « Confirmer : préparation validée » ne croit plus la synthèse du navigateur ; un
      appel direct ne peut plus sauter la direction.
- [x] **JUR-03** : une modification du bulletin annule les signatures de sa version (« Ne vaut plus »,
      « Versions remplacées » repliées) ; « Signer pour PDS Éditions » par la direction dans PDS OS.
- [x] **JUR-06 / JUR-12** : fiche incomplète et « déjà payé » refusés en base aussi.
- [x] Bug trouvé en route : un éditeur du bulletin saisi à la main perdait « qui il édite » et son
      contrat à l'enregistrement (schéma zod), le bulletin restait bloqué sur « publisher_link ».
- Tests pgTAP (pré-prod, transaction annulée) : `legal-formalities` 37/37, `legal-reste` 35/35,
  `legal-form-validation` 11/11, `legal-contracts-before-launch` 13/13, `production-ready-recette` 32/32,
  `production-projet-complet` 57/57, `production-reste` 66/66 ; fixtures de ces tests et de
  `legal-form-contact-corrections` mises en conformité (fiches complètes, préparation réellement prête).

Reste : passage navigateur ; pousser la migration en prod avec accord ; les P1/P2 de l'audit (bandeau de
suite sur les gestes du Juridique et du Brief Master, marqueur « déclaré par l'équipe » en Distribution,
réserves de disponibilité, budget par activation…) ; la valeur juridique de la signature électronique
simple et la signature du bulletin acceptée par la SACEM, à faire confirmer par Ibé.


## Recherche et filtres sur les pages de liste (29/10/2026, branche `pre-prod`)

Demande de Sacha : une recherche et des filtres sur la plupart des pages pour trouver plus vite. Même
forme partout que Catalogue et Réseau : onglets, bouton « Filtres » (`UrlFilters`, choix gardés dans
l'URL, pastilles qui retirent le filtre), recherche instantanée (`SearchableList`) au-dessus du tableau.

- [x] **Artistes** : recherche (nom, notes) + filtre Titres (avec / sans).
- [x] **Fichiers** : filtres Catégorie, Type de fichier (audio, image, document), Ajouté par (la recherche existait).
- [x] **Contrats** : filtres Type, Projet, Artiste, Responsable (la recherche existait).
- [x] **Calls**, vue liste : recherche (titre, projet) + filtres Projet (dont « Réunion interne ») et Traitement.
- Déjà en place : Projets (recherche + Type, Responsable, Statut, Échéance), Catalogue, Réseau.
- Non ajouté, volontairement : Équipe (3 à 5 comptes, les onglets par statut suffisent), Modèles de
  contrats (quelques modèles), Retours (rangés par sujet par PO).

Reste : passage navigateur.


## Accueil refait selon la vision produit (29/10/2026, branche `pre-prod`)

Demande de Sacha : refaire l'accueil avec `docs/VISION-UX.md`. Proto validé d'abord
(`docs/protos/accueil.html`, test `docs/protos/tests/accueil.cjs`), puis le code, sans nouvelle requête :
l'accueil lit les lignes du Travail et les parcours (`lib/home/feed.ts`).

- [x] Sous la salutation, ce qui attend la personne, compté par le code (« 2 validations vous attendent »).
- [x] **Maintenant** : la même action que Travail (`leadOf` : projet à accepter ou à retransmettre d'abord,
      puis le retard, puis l'échéance), son pourquoi, qui valide, ce qu'elle débloque, « Ouvrir ».
- [x] **Aussi à vous** : les trois suivantes, puis « Tout voir dans Travail ».
- [x] **Ce que vous attendez** : qui, sur quoi, pour quand, en retard d'abord (tout pour la direction ; sinon
      ses projets et les étapes qu'on validera), et les projets en attente d'acceptation.
- [x] **Vos projets** : par échéance, avec ce que chacun demande : l'action la plus pressée (« Valider le Mix V1
      +3 »), que la ligne ouvre, sinon le statut de transmission ou « Suivi » (un compte « 2 à vous » ne disait
      rien, Sacha 29/10).
- [x] Retirés : la grille de cartes (`CardGrid`, `home-cards`, `JourneyActionsCard`), l'Activité et les Sorties
      de l'accueil, et leurs textes ; la saisie de PO garde sa hauteur Figma (déjà plus haute que le proto).
- Décision prise faute de règle : « les étapes que je validerai » sont reconnues au nom du valideur, les étapes
  ne portant pas l'id de la personne.

Reste : passage navigateur sur la pré-prod avec les quatre rôles.

### Suite du 29/10 : la barre du wireframe Projets, Travail, tableaux en carte

- [x] **Une ligne recherche + filtres** sous les onglets (Figma 90:4972, `ListToolbar` + `FilterBar`) :
      3 filtres principaux en listes déroulantes, les autres derrière le bouton « Plus de filtres ».
      Projets (Type, Responsable, Statut ; Échéance en avancé), Contrats (Type, Projet, Artiste ;
      Responsable en avancé), Catalogue, Réseau, Fichiers, Artistes, Calls ; le bouton « Filtres »
      d'avant disparaît.
- [x] **Travail** : recherche (action, projet, module) + Projet, Module, Échéance, dans l'URL.
- [x] **Tableaux en carte** partout (`DataTable`) : contour, fond, en-tête sur bande, filet entre les
      lignes ; sans cadre dans une carte de section (règle du 04/10).
- [x] Recherche et filtres en champs du système (16 px, contour, `rounded-lg`, plus de pilule).
- [x] Tableau des projets : **Artiste** et **Priorité** dans leurs colonnes, plus sous le nom ;
      Responsable et Type ne s'affichent qu'en très grand écran (filtrables au-dessus).
- [x] Projets : colonne **Phase** retirée (Responsable revient dès 1280 px) ; filtre **Artiste** ;
      sur la ligne Artiste, Type, Responsable, et **Statut + Échéance** dans le bouton des filtres avancés.
- [x] Saisie de PO (accueil, fenêtre Espace Espace, conversation) : en sombre, la zone de texte
      n'a plus son propre fond dans la boîte teintée ; **pilules de suggestions retirées** (Sacha,
      « pour l'instant », en attendant une meilleure présentation).
- Reste : passage navigateur (session requise).


## Vue d'ensemble d'un titre du Catalogue refaite (29/10/2026, branche `pre-prod`)

Demande de Sacha : retirer le chevron de « Complétude du dossier », puis un audit et un proto
(`docs/protos/titre.html`, les six onglets, test `docs/protos/tests/titre.cjs`), puis le code.

- [x] La complétude toujours ouverte (le chevron ne cachait rien : la carte gardait la hauteur de sa voisine).
- [x] Ligne de faits sous les onglets : état audio, version de référence, projet, distribution.
- [x] « Maintenant » du titre (`NowFrame`) : la prochaine action calculée, son pourquoi, ce qui suit, « Ouvrir ».
- [x] « Dossier du titre » : une ligne par pièce avec sa valeur, « Pour la sortie » puis « Ensuite », le Master
      final verrouillé jusqu'à sa validation ; chaque manque se remplit sur place avec la fenêtre de son onglet.
- [x] Informations sans les identifiants (plus de doublon), artistes en simple liste ; « Créer un projet » secondaire.
- Écart assumé avec le proto : les parts s'ajoutent une à une (la fenêtre « Nouvelle part » existante) et
  les déclarations mènent à l'onglet Droits, au lieu des fenêtres groupées du proto ; pas de source
  « Modifié par » sur chaque valeur (l'app ne garde pas l'auteur de chaque champ).

Reste : passage navigateur avec un titre rempli et un compte en lecture seule.


## Suite du Cadrage plus claire (29/10/2026, branche `pre-prod`)

Demande de Sacha : penser la suite du Cadrage dans l'esprit de la maquette du début (une information
dite une fois, le geste en tête, les fonds qui font la hiérarchie), en proto (`docs/protos/cadrage-suite.html`),
puis le coder.

- [x] **Les 6 dimensions** : plus de ligne « Confirmation humaine » ; la question sans son statut (le domaine
      seul), flèches vers la question d'avant et d'après, le reste replié sous « Autre réponse » ; une réponse
      confirmée se modifie ; les 6 dimensions en lignes dans un seul cadre, seule celle de la question ouverte,
      « Question en cours » au lieu de sa valeur ; la dictée à côté du titre ; l'encadré n'est plus montré
      à qui ne répond pas.
- [x] **Brief de cadrage** : un seul document (plus de comparaison, document complet, historique ni complétude
      en double), « Changé depuis la version n », les versions d'avant repliées ; la direction décide sous le
      document et marque les dimensions à revoir dans le document.
- [x] **Plan du projet** : une carte « Organisation du projet » avec sa source, les groupes l'un sous l'autre,
      « Modifier » par ligne, « Lancer le plan » qui dit ce qu'il démarre, sans modale.
- [x] Composant commun `SunkCard` (filet pleine largeur sous l'en-tête, Sacha 29/10) ; `PoQuestion` refait
      (aussi pour le Cadrage juridique : le domaine seul au-dessus de la question).
- [x] **Vérifier en bloc** (Sacha 29/10, proto à deux variantes) : la boîte ne pose que ce qui manque ; les
      propositions de PO se lisent « À vérifier » dans leur dimension et se confirment par dimension
      (« Confirmer les n », `confirmDimension`, `lib/framing/verify.ts`) ; une ligne s'ouvre d'un clic dessus,
      sans « Répondre » / « Modifier ». Parties juridiques, contradictions et phrases à structurer restent
      des questions. Version de base (une à une) : `df67b396`. Pas de migration.
- Reste : passage navigateur des trois étapes, en responsable puis en direction.


## Page d'un projet pas encore lancé refaite (30/10/2026, branche `pre-prod`)

Demande de Sacha : la page d'acceptation était différente des autres ; la rapprocher du bloc de l'échange de
cadrage, sans parcours (un seul geste à la fois). Proto `docs/protos/projet-transmis.html`.

- [x] En-tête commun (`ModuleHeader`, « Projets / Néons » dans la barre du haut, « Qui fait quoi » : direction,
      chef de projet, direction créative gérée là) ; pas de ligne « À vous » (Sacha 30/10 : le bloc et ses boutons le disent) ;
      la précision ou le refus reçus en encadré.
- [x] « Ce que vous acceptez » en un seul bloc de faits (`HandoverFacts`, `FactBlock` sorti de `CallPlanBlock`) :
      plus de statut répété, de résumé « Transmis : … / Manque : … » ni de colonne « Informations » ;
      un manque dit sur sa ligne. Le geste dessous ; pas d'historique (seulement la transmission, déjà dans le bloc ; il reste dans Équipe).
- Pas de migration. Reste : passage navigateur en direction puis en chef de projet.


## Réseau, Contrats, Fichiers, Calls, Artistes refaits (29/10/2026, branche `pre-prod`)

Proto `docs/protos/pages.html` (test `docs/protos/tests/pages.cjs`), retours de Sacha du 29/10 :
**une page liste n'est qu'une liste** (règle écrite dans `docs/VISION-UX.md`), pas de ligne de
faits grise sous un titre (l'état à côté du titre, le reste dans « Informations »).

- **Réseau** : colonne « Avec PDS » (projets du contact), colonnes de même largeur. Fiche en
  cartes titrées : « Ce qu'on attend de X » (« Relancer » = e-mail prêt), « Dans les projets »,
  contrats, crédits, calls, personnes associées, campagnes, relevés ; à droite coordonnées et
  fiches de renseignements ; « Modifier » dans l'en-tête. Migration
  `20261029100101_contact_projects.sql` (pré-prod faite, **prod avec accord**).
- **Contrats** : fiche avec « Maintenant » selon le rôle (valider / modifications avec motif,
  soumettre, envoyer pour signature par sa messagerie ou « remis autrement », relancer, signer
  pour PDS), le document en tête, parties, « Déjà fait ».
- **Fichiers** : colonnes Nom (coupé, entier au survol), Catégorie, Rattaché à, Ajouté.
- **Calls** : calendrier ou liste seuls, blocs colorés par état ; fiche d'un call avec l'état
  à côté du titre, « Maintenant » de l'enregistrement à la clôture, tâches avec responsable et
  échéance obligatoires, résumé préparé.
- **Artistes** : liste avec « En cours » et « Prochaine sortie » ; fiche avec « Maintenant »
  pour une proposition d'identité ; Vue d'ensemble : chiffres et dernières sorties d'abord,
  « En cours » plus bas. **Titre** : son état audio, sa version de référence, ses projets et sa
  distribution passent dans « Informations ».
- **Contrats (30/10)** : Contrats et Modèles en deux onglets, l'état en filtre ; le document d'un
  contrat généré comme le proto ; **seul le responsable soumet et envoie** un contrat, la direction
  valide (migration `20261030100101_contract_owner_submits.sql`, pré-prod faite, **prod avec
  accord**).
- Reste : aucun envoi d'e-mail par PDS OS (SMTP à brancher), une relance n'est pas
  enregistrée ; pas d'aperçu de fichier au clic ; la page Modèles de contrat n'a pas de
  « Maintenant » (à trancher).

## Calls en liste, semaine du Calendrier aux heures (01/11/2026, branche `pre-prod`)

- **Calls** : la liste par défaut (Tous / À venir / Passés, filtre Projet, « Nouvelle réunion ») ;
  le calendrier reste en second affichage (`?display=calendar`), sans la ligne d'aide ni la
  légende des couleurs.
- **Calendrier, Semaine** : le même calendrier que les Calls (24 h, arrivée 7 h 30, trait de
  l'heure, créer une réunion sur une plage libre, glisser ses calls, fiche d'un call), avec les
  tournages à leur heure et les dates sans heure (sorties, master, temps forts, étapes, tâches)
  dans une rangée sous les jours. Le mois reste en lecture ; téléphone : agenda.
- Retiré : `CalendarWeek` (7 colonnes sans heures). Aucune migration.

## Ingénieur du Brief : tout le Réseau, création sur place (02/11/2026, branche `pre-prod`)

- « Changer » l'ingénieur du mix ou du mastering : ingénieurs du Réseau, membres de PDS, puis le
  reste du Réseau dès qu'un nom est tapé ; un musicien choisi devient ingénieur (rôle ajouté).
- « Ajouter « X » au Réseau » crée la fiche (rôle Ingénieur coché, nom tapé repris) sans quitter
  le Brief et la choisit. Aucune migration.

## En-tête des étapes allégé (03/11/2026, branche `pre-prod`)

- Retour d'Ibé : la grille « Exécute / Coordonne / Valide / Prérequis / Ensuite » faisait trop de
  bruit (sur « Départ », trois cases vides et une redite). Elle est retirée de `StepPanel`, donc de
  tous les modules, avec son repli « Qui fait quoi, prérequis et suite » sous le geste en tête.
- La ligne « À vous : … » / « En attente de X : … » sous le pourquoi est retirée aussi : le Parcours
  à gauche dit déjà qui agit et sur quoi. Restent l'encadré « À vous · … » quand on a un geste, le
  cadenas « Se débloque quand… », `StepWaiting` dans le contenu et « Qui fait quoi » dans l'en-tête.
- La pastille d'état à droite du titre (« En cours », « Fait »…) est retirée aussi : l'icône et le
  sous-titre du Parcours, puis le contenu de la carte (action, cadenas, « En attente de… », motif,
  « Déjà fait ») disent l'état. Restent l'échéance et la pastille propre à un module quand elle dit
  plus (Distribution : « Prêt pour contrôle », « Clôturée avec réserves (n) »).
- `StepMeta` supprimé, prop `rootPrereq` retirée (Juridique, Distribution). Proto de décision :
  `~/Desktop/Protos PDS OS/PDS OS - En-tête des étapes.html`. Aucune migration.
- [x] Toasts maison (03/11/2026) : `sonner` retiré, `components/ui/toast.ts` (même API) + `Toaster` (pile dépliable au survol, pause au survol et onglet caché, balayage, Échap, dédoublonnage) ; règles `docs/DESIGN.md` § 4

## Mouvement des popups (03/11/2026, branche `pre-prod`)

- `DropdownMenu` et `Popover` (menus « ⋯ », cloche, sélecteurs de personnes) sortent de leur bouton :
  opacité et `scale(.97)` en 120 ms, sortie en 80 ms ; `Tooltip` en fondu de 120 ms, instantané d'une
  voisine à l'autre. Une seule recette : `components/ui/popup-motion.ts`.
- La fenêtre de PO (Espace Espace) s'ouvre sans transition (`DialogContent instant`) : un raccourci
  clavier ne doit pas attendre. Le contenu replié (`Fold`) reste sans animation, par choix.
- Proto de décision : `~/Desktop/Protos PDS OS/PDS OS - Mouvement des popups.html`. Aucune migration.

## Projets : l'étape en cours revient (03/11/2026, branche `pre-prod`)

- [x] Colonne **Étape** remise dans la liste des projets (Sacha, 03/11), après Statut, dès 1024 px :
      l'étape en cours dans la teinte de son workflow (`phaseLabel`, « Diffusion » pour un Contenu ou un
      Événement) ; vide pour un brouillon, un projet pas encore lancé ou terminé (Statut le dit déjà).

## Le Labo de l'app devient « Repérage » (03/11/2026, branche `pre-prod`)

- [x] Menu, titre et textes de `/app/labo` : **Repérage** (Sacha, 03/11), icône `IconUserSearch` ; la
      description dit ce que fait la page (artistes repérés sur TikTok). Route et code inchangés (`labo`) ;
      le Labo IA local (`/labo`) garde son nom.

## PO dans la barre latérale, historique des conversations (03/11/2026, branche `pre-prod`)

- [x] Entrée **PO** sous Accueil → `/app/assistant` : la conversation et la colonne « Historique »
      (tiroir sur téléphone), par jour ; une conversation se rouvre où elle s'était arrêtée
      (`/app/assistant/[id]`) et se supprime (« ⋯ », confirmé). `docs/ASSISTANT.md` § 2 ter.
- [x] Enregistrement par `/api/assistant` à la fin de chaque réponse, accueil, page et fenêtre Espace
      Espace compris ; « Nouvelle conversation » démarre une vraie nouvelle conversation (avant, elle
      vidait la même).
- [x] Table `assistant_conversations` (migration `20261103100101`), privée à la personne (même le DG
      ne la lit pas), gardée jusqu'à sa suppression ; 13 tests pgTAP joués sur la pré-prod.
- [ ] Migration à pousser en prod (avec accord) au prochain passage de `pre-prod` dans `main`.

## Page de PO refaite (04/11/2026, branche `pre-prod`)

Demande de Sacha : « redesign mieux la page ia, il y a bcp de problèmes ». Relevé sur captures
(ordinateur et téléphone, compte de test de la pré-prod) puis corrigé :

- [x] Nouvelle conversation : « Demander à PO » et la saisie **au milieu** de la page (avant : page
      vide, saisie collée en bas) ; pas de pilules de suggestions (retirées par Sacha le 29/10).
- [x] Plus de flèche « Retour à l'accueil » ni de « + » grisé dans l'en-tête : **« Nouvelle
      conversation » en tête de l'historique** (bouton « + » de l'en-tête sur téléphone) ; ouverte
      depuis une page, un petit lien au-dessus du titre y ramène.
- [x] Historique : les titres longs **débordaient** de la colonne et cachaient « ⋯ » (`DayGroups` ne
      laisse plus une ligne dépasser) ; colonne ramenée à 256 px.
- [x] Fil : colonne de lecture de 768 px, titre aligné dessus ; **listes** de PO en vraies puces
      (`AnswerText`) ; une recherche (« Recherche du projet ») **ne tourne plus après une erreur** ou
      un arrêt ; **« Réessayer »** sous une réponse en échec (page et fenêtre Espace Espace) ; saisie
      du pied plus basse (`compact`).
- [x] Chargement au gabarit de la page (historique + saisie), plus le squelette générique.

## Calls : deux portes, liste refaite, actions de ligne (05/11/2026, branche `pre-prod`)

- [x] **Deux portes** (`lib/calls/door.ts`, `docs/ARCHITECTURE.md` § 4) : depuis Calls, tout call
      s'ouvre dans Calls (`/app/calls/<id>`, la barre reste sur Calls, « Projet : X › ») ; **Calls**
      revient dans la barre du projet (Pilotage, à côté de Travail), ses calls s'ouvrent dans le
      projet (fil « Calls / titre », plus de second titre ni de « Tous les calls » sous l'en-tête).
      Une liste (`CallsListView`) et une page (`CallPage`) pour les deux ; URLs inchangées.
- [x] **Liste** : prochains calls d'abord (le plus proche en haut), puis les passés, titrés sous
      « Tous » ; projet à sa teinte ; « État » au lieu de « Traitement » ; « Rejoindre » et « ⋯ » en
      bout de ligne ; même liste (onglets, recherche) dans le projet ; « Nouveau call » sur la ligne
      du titre, en modale.
- [x] **« ⋯ » au survol** de chaque ligne, le même menu que la page (`CallSheetMenu` : lien de la
      visio, fiche copiée ou en e-mail, « Supprimer la réunion » pour la direction).
- [x] **E-mails** : résumé aux participants et partage du compte rendu disent à qui PDS OS a écrit ;
      le `mailto:` ne reste que pour qui n'a pas d'adresse, n'a pas été atteint, ou e-mail coupé.
- [x] Le compte rendu partagé (`/app/calls/<id>/report`) n'est plus bloqué par le 404 du call.

## Juridique : modifier comme au Master (05/11/2026, branche `pre-prod`)

Demande de Sacha : « comme le master, quand on clique sur quelque chose, on puisse la modifier
directement », l'ISWC depuis une modale de la page, sans aller au catalogue. Détail :
`docs/ARCHITECTURE.md` § 8 sexies, « Modifier comme au Master ».

- [x] **État des lieux** : un clic sur une ligne ouvre son formulaire sur la page (ISRC, ISWC et ℗,
      crédit, parts, déclaration nouvelle ou existante) ; rôle d'un intervenant non crédité modifiable
      sur sa ligne (migration `20261105140101`, appliquée en pré-prod) ; contrats et intervenants
      visibles avant tout titre.
- [x] **Démarche** : « Responsable et échéance » en ligne de faits, formulaire sous la ligne, « Modifié
      par … ».
- [x] **Bulletin SACEM** : chaque valeur en ligne de faits, enregistrement toujours en bloc.
- [x] **JUR-04 terminé** : tous les gestes d'équipe du Juridique disent la suite et ouvrent l'étape
      suivante du lecteur.
- [x] **Lignes sans bouton « Voir » / « Compléter »** (comme au Master) et **aperçu en modale** d'un artiste,
      d'une personne du Réseau et d'un contrat, « Voir la fiche » pour aller sur sa page.
- [ ] Migration `20261105140101` à pousser en prod (avec accord) ; passage navigateur des trois écrans.


### Repérage : captures réduites, liens et raccourci iPhone (05/11/2026)

- [x] **Capture réduite par le navigateur** avant l'envoi (2 000 px, JPEG) : l'échec d'Ibé en prod
      était la limite de 4,5 Mo de Vercel (capture PNG d'iPhone), affiché comme une erreur Mistral ;
      messages d'erreur sans fournisseur, 413 et 504 traduits.
- [x] **Liens TikTok et Instagram** lus sans modèle (profil, vidéo, lien court, story Instagram),
      champ « Lien TikTok ou Instagram », lien collé hors d'un champ, `?url=` et `?coller=1`, bouton
      « Coller une capture ou un lien » sur téléphone ; la connexion ramène à la page demandée.
- [x] **Raccourci iPhone** « Repérer dans PDS OS » : guide de création et de partage par lien
      iCloud (`docs/RACCOURCI-REPERAGE.md`).
- [ ] Créer le raccourci sur l'iPhone de Sacha et partager le lien iCloud, après la mise en prod ;
      passage navigateur sur iPhone (partage TikTok, capture collée, connexion depuis un lien).

## États d'une information unifiés (06/11/2026, branche `pre-prod`)

- [x] Trois états partout (Cadrage, Juridique, Master, Distribution, Conception, Stratégie, informations
      notées, propositions de PO) : À faire (orange), À vérifier (bleu), Fait (vert) ; plus de rouge pour
      un manque ; provenance déclaré / déduit dans la source au Juridique (`docs/DESIGN.md` § 3).
- [x] Brief du Master : lignes ouvertes d'un clic, sans verbe au survol ; date proposée « À vérifier ».
- [ ] Passage navigateur.

## Master : ce qui restait du ticket et du proto (06/11/2026, branche `pre-prod`)

Audit des retours et du ticket Master contre le code (06/11) : trois points encore demandés par le proto.

- [x] Direction artistique demandée aux directeurs créatifs du projet, valideurs ou non, par la base ;
      Briefs déjà commencés rattrapés ; ligne « Demandée à … » (`20261106130101`).
- [x] Formats de livraison exigés par The Orchard réglés dans Réglages › Distribution, repris par le Brief,
      le dossier et le PDF (`20261106130201`).
- [x] Tarif habituel de l'ingénieur appris à « Accepter le tarif », pré-rempli au choix de l'ingénieur
      (`20261106130301`).
- [ ] Migrations à pousser en prod avec le reste ; passage navigateur ; remplir les formats de The Orchard.

## Master : retours d'Ibé du 04/11 (05/11/2026, branche `pre-prod`)

- [x] Ingénieur maison assigné sans clic (mix au Brief enregistré, mastering au mix validé) ; ingénieur externe
      qui masterise aussi : dossier du mastering envoyé seul avec le mix validé (`20261105160101`).
- [x] Le DG corrige ingénieurs et valideur dans le Brief tant que le tour n'a pas de version validée.
- [x] « Rouvrir le mix » possible jusqu'au premier master déposé (`20261105160201`).
- [x] Tour validé épuré : la version finale seule, « Rouvrir » dans le « ⋯ », le reste replié ; dossier
      avant envoi sans encadré en double ; « Qui fait quoi » montre l'ingénieur maison.
- [x] En-tête des modules : la carte « Maintenant » ne montre que le geste du module (sinon une ligne vers
      Travail), plus de « Et N autres », méta sans type ni format.
- [x] « Oui, il masterise aussi » masque l'ingénieur du mastering au clic.
- [x] « Qui valide les versions du master » choisi à la création d'une sortie musicale, repris par le Brief
      (`20261105170101`).
- [ ] Migrations à pousser en prod avec le reste ; passage navigateur.

## Lot 3 des retours d'Ibé : moins de bruit (05/11/2026, branche `pre-prod`)

- [x] Cadrage › Démarrer : plus de lignes « Prise en charge » ni « Projet » (en-tête et Activité les disent) ;
      « Ce que le projet sait déjà » sans « PO ne redemandera pas… » (la carte de PO le dit), raison de
      l'échange sans recompter les manques.
- [x] Cadrage › Les 6 dimensions verrouillée : les dimensions restent lisibles, mais aucune question ni champ
      de réponse tant que « Démarrer le cadrage » n'est pas fait.
- [x] « Y a-t-il des échéances imposées ? » rappelle la sortie visée (« les échéances se placent avant elle »).
- [x] Master › Brief : plus de « Saisi dans le Brief » / « Choisi dans le Brief » en source sur le Brief lui-même.
- [x] « Ce que PO a compris » : « Retirez ce qui est faux, puis enregistrez. » (sans « Rien n'est gardé
      avant ») ; Juridique › participants : pourquoi raccourci.
- [x] Stratégie › Démarrer sans lignes Projet / Sortie / Statut ; Les 8 dimensions sans « Départ » quand elle
      a commencé sans échange, pourquoi raccourci.
- [ ] Passage navigateur ; Juridique › Confirmation (« améliorer le visu ») reste au lot 4.

## Titres en double dans « Voir le détail » du Cadrage (05/11/2026, branche `pre-prod`)

- [x] Cadrage › Démarrer › « Ce que le projet sait déjà › Voir le détail » : les informations regroupées sous
      un seul titre par dimension (Objectif, Temporalité…), au lieu du nom de la dimension répété sur chaque
      ligne (retour d'Ibé du 01/11, « Titres en double dans l'outil »). `FramingLine` perd sa prop `eyebrow`.

## Plusieurs métriques dans le critère de réussite (05/11/2026, branche `pre-prod`)

- [x] Cadrage › Critère de réussite : une à six mesures (cible, métrique, période, source), « Ajouter une
      métrique », chacune retirable ; enregistré en `{ measures }`, l'ancien `{ measure }` relu tel quel ; une
      mesure par ligne dans les lignes et le Brief (retour d'Ibé du 01/11, « Ajouter d'autres métriques en
      plus des streams »).
- [x] Stratégie › KPIs : chaque mesure du Cadrage proposée comme KPI (« Préparer ce KPI »), sauf celles dont
      le chiffre est déjà un KPI.

## Pochette d'un titre, versionnée (05/11/2026, branche `pre-prod`)

- [x] Retour d'Ibé du 01/11 (« Ajouter une cover avec versions mises à jour ») : la pochette d'un titre est la
      dernière image « Pochette » de ses fichiers ; en tête de la page du titre (ajouter, nouvelle version,
      voir en grand, toutes les versions dans l'onglet Fichiers, glisser une image dessus) et en vignette dans
      la liste des titres et l'onglet Titres d'un artiste. Miniature JPEG de 320 px faite au dépôt.
- [x] Migration `20261105190101_master_cover_thumbs` (lecture de la miniature) appliquée en pré-prod ;
      **reste à pousser en prod** avec le reste.
- [ ] Passage navigateur ; reprise automatique de la pochette validée en Conception (lot suivant, point 3).

## Noms d'onglet et tableau des fichiers (05/11/2026, branche `pre-prod`)

- [x] Toutes les pages ont un nom d'onglet : « Titre · Section · PDS OS » pour un titre et un artiste (comme
      un projet), « Catalogue · PDS OS », « Travail · PDS OS », « Connexion · PDS OS »… ; seules restaient
      « PDS OS ».
- [x] Onglet Fichiers d'un titre, d'un artiste, d'un projet, d'un contrat : recherche comme les autres listes,
      mêmes cellules que la page Fichiers (date et auteur réunis, nom tronqué), image montrée en miniature à
      la place de son icône, « Ajouter un fichier » en petit bouton (il touchait la ligne des onglets).
- [ ] Passage navigateur.

## Modale de contact large, recherche en surimpression, photo de profil (05/11/2026, branche `pre-prod`)

- [x] « Modifier le contact » / « Nouveau contact » en modale large (900 px), formulaire en deux colonnes
      (Type | Photo, Métiers | Type de relation, Organisation associée | Artiste du catalogue), titre
      « Coordonnées » ; une colonne dans les modales étroites (Labo, PO, fiche artiste).
- [x] `SearchPicker` (organisation associée, `PersonPickerField`, artistes, masters) : la liste flotte au-dessus
      des champs suivants au lieu de les pousser, aussi dans une modale.
- [x] Retour d'Ibé du 01/11 (« Photo de profil automatique depuis TikTok ou Instagram ») : photo choisie à la
      main ou reprise du profil TikTok, à défaut Instagram, à l'enregistrement ; affichée en tête de la fiche.
      Migration `20261105200101_network_contact_pictures` appliquée en pré-prod ; **reste à pousser en prod**.
- [ ] Passage navigateur (extension Chrome non connectée pendant le lot).

## Modale de contact refaite, contrôle segmenté partout (05/11/2026, branche `pre-prod`)

- [x] Retour de Sacha sur la première version (« incompréhensible, trop d'informations d'un coup ») :
      références Mobbin (folk, Attio, Jobber, Plain, Homerun, Workable, SoundCloud). Type en contrôle
      segmenté en tête, photo cliquable à gauche du nom, puis blocs Profil · Coordonnées · Réseaux · Notes,
      titre à gauche et champs à droite, filet entre eux ; textes d'aide retirés (nom, type de relation).
- [x] `SegmentedControl` / `SegmentedLinks` (référence « Spans | Traces »), fond qui glisse : remplace les
      pastilles de tout choix unique (`ChipChoice`, 19 formulaires) et des vues dans l'URL (`ViewToggle` :
      Calls, Calendrier, Retours ; historiques Master et Juridique, versions du plan de sortie, demandes du
      Brief, activations, titres de la Source). `FilterChipLink` supprimé ; `FilterChip` garde les filtres.
- [x] Second retour (« c'est mieux, mais toujours pas ça ») : les champs vides sont repliés. L'essentiel
      reste affiché (type, photo, nom, métiers, relation, organisation, artiste), puis coordonnées, comptes
      et notes seulement s'ils ont une valeur ; les vides deviennent des boutons « + Téléphone »… qui ouvrent
      le champ (`ContactDetailsFields`). Une colonne, modale 640 px (`FormDialog size="medium"`) ;
      `FormSection aside`, `ContactCoordinatesFields` et `ContactSocialsFields` supprimés.
- [x] La photo du contact dans la liste du Réseau (`NetworkTable`, URL signée avec la liste,
      `listNetworkContacts`) ; sans photo, l'icône personne / organisation reste.
- [ ] Passage navigateur (extension Chrome non connectée).

## Sessions studio et Maquettes (05/11/2026, branche `pre-prod`)

Retours d'Ibé du 01/11 (« Sessions studio accessibles depuis la barre de menu, jusqu'au master »,
« Importer et stocker des fichiers rattachés aux sessions, artistes et projets ») et ses réponses du
05/11. Migration `20261105220101_studio_sessions.sql` (appliquée à la pré-prod), test
`studio-sessions.test.sql` (16/16), `docs/ARCHITECTURE.md` § 2 sexies bis.

- [x] Session indépendante d'un titre, liée à des artistes, projets et titres ; page `/app/sessions/[id]`,
      entrée « Sessions studio » du menu, onglet « Sessions » de l'artiste, section du projet, lien depuis
      l'onglet Audio d'un titre.
- [x] Permission `manage_sessions` (DG, chefs de projet).
- [x] Participants (équipe et Réseau), compte rendu (présents, maquettes, informations importantes) avec
      son responsable calculé (chef de projet, sinon créateur) et « À vous » en tête.
- [x] Rushs : liens Drive sur la session.
- [x] Maquettes : statuts Brouillon / En développement / Validée / Abandonnée, onglet « Maquettes » du
      Catalogue, « Nouvelle maquette » (Catalogue et session), « Passer au catalogue des masters » (DG,
      maquette validée, même fiche).
- [x] Sessions dans le Calendrier.
- [ ] Invitation Google Agenda de l'équipe interne et import direct vers Drive : après la connexion Google
      de po@pdsrecords.com.
- [ ] « Rédiger le compte rendu » dans Travail et l'Accueil (aujourd'hui sur la page de la session seule).
- [ ] Production : `supabase db push` de la migration (avec accord), passage navigateur.

## Transcription des calls par Meet (06/11/2026, branche `pre-prod`)

- [x] Chaque call dont PDS OS crée le Meet (Calendar, au nom de po@) a sa transcription automatique activée
      (Meet REST API, `lib/integrations/google-meet.ts`) ; jeton Google partagé Calendar / Meet
      (`google-oauth.ts`), script de jeton à 4 portées (Calendar, Drive, Meet réglages et lecture).
- [x] Une fois le call fini, « Maintenant » reprend seul la transcription du Meet (`MeetTranscriptFetch`,
      `lib/calls/meet-transcript.ts`, `google-meet-transcript.ts`) : qui parle sur chaque ligne, enregistrée
      comme toute transcription (`provider = google_meet`), puis le compte rendu suit le chemin habituel.
      Pas encore prête : « Réessayer » ; pas transcrite ou Google non connecté : déposer l'enregistrement.
- [ ] Nouveau jeton avec les portées Meet (passage avec Ibé, po@) ; offre Workspace qui transcrit
      (Business Standard ou plus) à confirmer ; essai sur un vrai Meet. Avec le jeton actuel, Google
      refuse (403) : les calls gardent leur lien et le dépôt de l'enregistrement.

## Menu des notifications d'après Figma (06/11/2026, branche `pre-prod`)

- [x] Capture Figma de Sacha : titre + roue (notifications du navigateur), onglets Toutes · Demandes (n) ·
      Non lues (n) en `SegmentedControl bare`, « Tout marquer comme lu », groupes Aujourd'hui / 7 derniers
      jours / Plus ancien, ligne = avatar de l'auteur + pastille du type, nom, « il y a 5 min », point bleu,
      action en dessous (`NotificationPanel`, `NotificationRow`, `lib/notifications/families.ts`, `when.ts`).
- [x] « Demandes » = ce qui attend une décision ou une réponse du lecteur (`REQUEST_KINDS`), lues par une
      requête à part ; comptes des non lues pris en base.
- [ ] Pas de boutons Accepter / Refuser dans le menu (une décision se prend sur sa page) ; pas de photo des
      membres (initiales) ; passage navigateur.

## Cadrage juridique : flèches et lignes cliquables (06/11/2026, branche `pre-prod`)

- [x] L'encadré de PO a ses flèches « ‹ 2 sur 3 › » (`PoQuestion nav`, qui accepte maintenant une action
      en plus d'un lien) sur toutes les questions ; une question répondue revient avec sa réponse à modifier.
- [x] « Réponses » au patron du Brief du Master (commit `041f5dbf`) : une `FactRowFrame` par question, faits
      retenus, citations en source dessous, pastille « À répondre » ; toute la ligne rouvre sa question dans
      l'encadré, sans verbe écrit (la teinte au survol le dit ; la page remonte, focus sur le champ) ; la
      question ouverte est la ligne teintée « Question en cours » (`current`, nouveau sur `FactRowFrame`).
      Plus de « Corriger » réservé au moment où tout est répondu, plus d'« Annuler » dans l'étape (gardé
      dans la modale de la Confirmation).
- [x] Décision : la ligne n'édite pas sur place comme au Master, parce qu'une réponse passe par la lecture
      de PO ; un seul endroit pour répondre.
- [x] « Maintenant » d'un module : quand l'étape affichée est au lecteur, la ligne dit « 2 autres choses à
      faire ailleurs » et plus « Rien à faire ici » (qui contredisait « À vous » juste dessous).
- [ ] Passage navigateur.

## Plan d'action du Juridique refait (06/11/2026, branche `pre-prod`)

Proto « Plan d'action de Néons » (artefact du 06/11, copie `~/Desktop/Protos PDS OS/PDS OS - Plan d'action.html`).

- [x] Démarches : une ligne par démarche, nommée comme dans le Parcours une fois le plan lancé
      (« Sami Kader · fiche et contrat », `demarcheOfItem`), au lieu des actions rangées par nature sur
      trois niveaux ; dessous ce qu'elle contient ou attend (« Après : … »), à droite le responsable et
      l'échéance lus sans champ ; un clic ouvre le pourquoi, Responsable, Échéance, « Retirer du plan ».
      Les fiches communes (item `onboarding`) n'ont pas de ligne : gardées tant qu'une démarche qui en
      dépend l'est (décision du lot, pour garder une ligne = une étape du Parcours).
- [x] Contrats à prévoir en tableau (Personne · Contrat · Rémunération · État), provenance dite une fois,
      une 2e ligne seulement pour une exception ; un clic ouvre les champs sous la ligne ; même tableau
      une fois confirmés (`AgreementList`).
- [x] Retirés : la vue « plan lancé » de `PlanView` (jamais affichée), `ActionGroup`, `groupActions`,
      `groupAction` et les textes devenus inutiles.
- [ ] Passage navigateur ; le responsable des fiches communes reste celui proposé par le code.
- [x] Pas de ligne « À vous · … » quand toute l'étape est le geste : tout le Juridique, dont le contenu
      entier passe en tête quand c'est au lecteur (`StepPanel leadTitle={false}` posé par
      `LegalStepFrame`) ; règle écrite dans `docs/VISION-UX.md` § 4.

## Fiche de renseignements sur le patron du Master (06/11/2026, branche `pre-prod`)

- [x] « Déjà connu, pré-rempli dans sa fiche » en lignes de faits avec leur source ; l'e-mail que PDS OS
      enverra en `MailCard` (À avec l'adresse du Réseau, Objet, message modifiable gardé dans l'e-mail,
      lien ajouté à l'envoi), « Envoyer la fiche à X » / « Copier le lien plutôt » ; sans adresse, la raison
      et « Créer le lien de la fiche » ; le lien à envoyer soi-même dans `FicheLinkCard` (copier, marquer
      comme envoyée, nouveau lien, révoquer) au lieu d'un lien brut et d'un bouton mailto.
- [x] Fiche reçue : corrections et réponses en lignes de faits (« Fournie par X, dans sa fiche »).
- [x] `MailCard` extraite de `SendForm` du Master, partagée (`components/ui/mail-card.tsx`) ;
      `prepareLegalForm(…, { send, message })`, `FormRow.email`.
- [ ] Passage navigateur ; les autres démarches (contrat, autorisation, répartition, SACEM) au même patron.
- [x] Un seul lien par personne dans une démarche : sa page du projet (`/c/…`) dans la carte du Master,
      devenue commune (`PersonLinkCard` ; Master `LinkPanel`, Juridique `ContactLinkCard` par `PersonLink`).
      Plus de carte du lien `/f/` (`FicheLinkCard` supprimé) ni de bloc « Sa page du projet » ; fiche créée
      sans e-mail : la page de la personne est créée (`ensureContactLink`) et « Marquer la fiche comme
      envoyée » marque aussi son lien (`markFicheSent`). Contrat à signer : la même carte.
- [x] L'attente en bleu comme au Master : « En attente de X : remplir sa fiche. » au lieu de « Envoyée le
      …, sans réponse » (la date est dans « Déjà fait »).
- [x] Contrat de la démarche sur le patron du Master : plus de `NextCard` ; ce qui manque en phrase sous le
      titre ; rémunération en ligne avec sa source ; l'attente de la direction et de la signature en bleu ;
      envoi en signature avec l'e-mail montré avant qu'il parte (`MailCard`, `contractSignerDraft`, message
      gardé dans l'e-mail par `sendContract`), la page de la personne créée au besoin (plus de « Créer son
      lien privé » d'abord). Textes de la carte e-mail partagés (`lib/i18n/fr/mail.ts`).
- [x] Fiche publique : ce que le contrat exige est obligatoire (« * », erreur à l'envoi) : adresse pour une
      personne ; raison sociale, SIRET et adresse de facturation pour une société ; IPI/COAD pour un auteur,
      compositeur ou arrangeur (`ficheNeeded`, même liste que la vérification de l'équipe) ; plus de fiche
      reçue « incomplète » pour ça. Fiche reçue : une seule pastille d'état, une valeur corrigée dite une fois.
- [x] La demande de complément d'une fiche part à l'adresse que la personne a écrite dans sa fiche (correction
      pas encore validée), plus à l'ancienne adresse du Réseau (`emailContact({ email })`).
- [x] Contrat avant génération : la même carte document qu'après (proto juridique-v3), les valeurs en lignes
      de faits en gardant JUR-16 (« * » si obligatoire, état, source ou qui fournit, geste de correction) ;
      « Compléter » ne recharge plus la page : « Voir sa fiche » ouvre la démarche sur la fiche avec « Retour
      au contrat » (JUR-10), Réseau et État des lieux à leur place, rémunération modifiée sur sa ligne
      (`saveAgreementFee`). `ContractValueList` et `ContractValues` supprimés.
- [x] Contrat dans sa démarche : « Voir le PDF » l'ouvre dans un nouvel onglet (`?view=1`, `inline`), la
      démarche reste ; « Fiche du contrat » (module Contrats, JUR-17) en lien secondaire sur la carte ; plus
      de bouton « Ouvrir le contrat » sous la carte.
- [x] Parcours du Juridique : une décision n'est plus rouge (« Décision requise » retiré) ; la sienne est « À
      vous » en bleu, celle de la direction pour les autres est une attente en jaune ; le rouge reste pour
      l'échéance dépassée. Démarche d'une personne terminée sans contrat dans le plan : « Fiche validée »,
      plus « Contrat signé ». Fiche publique : « Modifier mes rôles » en contour (règle des boutons secondaires,
      `docs/DESIGN.md`).

## Sessions studio : refonte d'après Ibé (07/11/2026, branche `pre-prod`)

Retour « Refonte du module Sessions studio » (Ibé, 06/11, maquettes de direction). Migration
`20261107110101_session_report_parts.sql` (pré-prod ; **prod à pousser avec accord**), test
`studio-sessions.test.sql` (19/19), `docs/ARCHITECTURE.md` § 2 sexies bis.

- [x] État calculé, jamais saisi : Prévue, En cours, Compte rendu à compléter, Terminée (date,
      horaires, compte rendu) ; Annulée par « ⋯ › Annuler la séance », rétablissable. Plus de champ
      Statut, fiche titre comprise.
- [x] Liste : onglets À venir (la plus proche d'abord) / À compléter / Terminées / Toutes ; colonnes
      Date, Séance (ingénieur · durée), Artistes, Projets en secondaire, État (le compte rendu à
      compléter ressort).
- [x] Création en trois parties (La séance, Avec qui, Ce qu'on travaille) ; artistes obligatoires,
      projet facultatif ; titres choisis dès la création, leur projet rattaché tout seul ; ouverte
      depuis un projet, son artiste déjà choisi ; ingénieur du Réseau ou nom libre, dit sous le champ.
- [x] « Production » devient « Composition », en tête des types.
- [x] Compte rendu : résumé libre, « À retenir », « Prochaine étape », présents ; il s'ouvre au début de
      la séance ; avant, la page commence par la Préparation. Terminée, la page est la fiche à lire.
- Écarté volontairement : un bouton par ligne (Préparer / Compléter / Consulter : la ligne s'ouvre
  déjà, l'état dit le geste), l'éditeur de texte riche, le brouillon distinct de la version finale,
  une note par titre travaillé, la colonne de droite (elle écrasait les tableaux sur la fiche
  artiste). Le dépôt de fichiers vers Drive attend la connexion Google de po@pdsrecords.com.

## PDS signe en premier (07/11/2026, branche `pre-prod`, migration `20261107150101_pds_signs_first`)

- [x] Un contrat généré, validé par la direction, est d'abord **signé pour PDS** : la direction signe le PDF
      avec son outil habituel, le dépose (catégorie `pds_signed`) puis « Signer le contrat pour PDS » ; la base
      refuse la signature sans ce PDF (`contract_pds_file_missing`) et l'envoi sans la signature de PDS sur la
      dernière version (`contract_countersign_missing`). Les autres voient « En attente de … : signer le contrat
      pour PDS » en bleu ; ensuite, la ligne « Signé pour PDS par … » (« Voir le PDF ») et l'envoi.
- [x] La page de la personne (`/c/…/contrat/…`) sert ce PDF signé par PDS (créneau de lecture d'une minute
      ouvert par son jeton, `get_contact_contract_pds_file`, politique Storage, sans clé de service) ; le PDF
      généré reste pour un contrat envoyé avant la règle.
- [x] Textes « signature électronique simple dans PDS OS » retirés (JUR-11) ; tests pgTAP `signed-returns`,
      `legal-contracts`, `legal-reste` au nouvel ordre (36, 20, 35 passés sur la pré-prod).
- [ ] **Migration à pousser en production** (avec accord). Le geste « Signer pour PDS » de la page Contrats
      (`ContractCountersignDialog`) n'a pas encore le dépôt du PDF : la base le refusera tant qu'il manque.
      Confirmer avec Ibé que PDS signe toujours en premier.

## Retours Calls : suppression, participants, enregistrement (07/11/2026, branche `pre-prod`, migration `20261107180101_call_owner_deletes`)

- [x] **Supprimer une réunion** (Akili, 07/11) : « Supprimer la réunion » (« ⋯ » de la page et de chaque ligne)
      ouvert au responsable du call (créateur d'une réunion, responsable du projet), plus seulement à la direction ;
      `delete_call` le vérifie (`is_call_owner`), test pgTAP `call-delete` (5). Un call à venir supprimé annule aussi
      son événement Google (les invités en sont prévenus).
- [x] **Ajouter des participants à une réunion déjà planifiée** (Ibé, 05/11) : il n'existait aucun moyen de le
      faire. « Modifier les participants » dans la carte Participants (responsable du call), même champ que
      « Nouveau call » ; membres notifiés, invitations Google mises à jour pour un call à venir.
- [x] **Échec de l'enregistrement** (Ibé, 05/11, « Le partage de l'onglet a été annulé ») : l'onglet est demandé
      avant le micro, encore dans le clic (l'invite du micro faisait échouer le partage comme une annulation) ;
      l'onglet n'est plus proposé dans Safari / Firefox, qui ne partagent pas son son ; après un échec du partage,
      « Une réunion sur place » (micro seul) est proposé même pour un call en visio.
- [ ] Migration à pousser en production (avec accord). À rejouer par l'équipe dans un vrai Chrome : enregistrer un
      Meet (la première fois, avec l'invite du micro), ajouter puis retirer un participant d'un call Google Meet.

## Page Autorisation d'utilisation refaite (07/11/2026, branche `pre-prod`)

**Annulé le soir même** (Sacha : « remet comme avant la page autorisation ») : la page, ses textes et ses
composants sont revenus à leur état d'avant ; seul l'écart titre / phrase de 10 px reste. Détail de
l'essai ci-dessous, pour mémoire.

Demande de Sacha : « la page est moche, mal hiérarchisée, trop d'informations, on ne sait pas quoi
lire ». Retours d'Ibé relus avant (recette Juridique V1, JUR-09, JUR-10 ; ticket Juridique 05) : rien
de retiré.

- **Le geste d'abord** : le moment en cours sous un titre-verbe (« Demander l'autorisation »,
  « Négocier les conditions », « Faire signer la licence »), puis « La demande », puis le replié.
- **« La demande » en un bloc** au lieu de trois (La demande, Deux autorisations distinctes, et les
  ayants droit redits dans « Demander ») : l'élément, puis une ligne par droit avec son ayant droit et
  son état (JUR-09 : chaque droit à part ; JUR-10 : conditions acceptées ≠ autorisée). Masqué pendant
  « Demander », où les champs disent déjà la même chose. L'élément s'écrit en mots (« Sample de « … » »,
  plus la clé brute `sample`).
- **Demander** (proto Juridique v3) : deux pastilles « L'œuvre » / « L'enregistrement » à la place des
  quatre choix ; « Rien à sécuriser » et le paragraphe d'aide retirés de l'écran.
- **« Autre issue » replié** en bas : « Rien à autoriser » (avec sa raison, tant que rien n'est
  demandé) et « Retirer l'élément du titre », en modales `ReasonForm`.
- **Attentes en bleu** (patron du Master) : demande envoyée, conditions chez la direction, contrat qui
  attend sa validation. Boutons secondaires en contour.
- `ClearanceDrawer` (plus utilisé) supprimé ; journal replié par `Fold`, sans ses listes vides.
- **En mots simples** (Sacha : « je comprends rien sur la page ») : la phrase d'en-tête dit ce qui se
  passe (le titre reprend un morceau d'une chanson existante, il faut l'accord écrit de ses ayants droit,
  en trois temps) ; chaque temps dit « Temps n sur 3 · ensuite … » ; « Leur demander l'accord » devient
  un mode d'emploi numéroté (`NumberedSteps`) : ce que vous reprenez (œuvre = mélodie et paroles,
  enregistrement = son d'origine), à qui demander, le texte de la demande affiché à copier (PDS OS ne
  l'envoie pas), puis « J'ai envoyé la demande ».
- **Écart titre / phrase** porté à 10 px sur toute l'app (`TitleBlock`, aussi `PageHeader`,
  `PageSection`, `FormSection`, `PoQuestion`, `PoReading`), commit séparé.

## PO répond sur l'application, les droits et lui-même (07/11/2026, branche `pre-prod`)

Lot 1 de l'audit de PO du 05/11 (`IA microsoft/AUDIT-PO.md`, hors git). Constat de Sacha : PO
répondait « non » à « mes conversations sont-elles enregistrées ? ». Détail : `docs/ASSISTANT.md`
§ 1, 3 et 3 quater.

- **Guide de PDS OS** (`lib/assistant/guide/`) : 32 sujets (un par partie de l'app, plus `po` et
  `rules`), en français d'utilisateur, avec questions fréquentes. Libellés et liens de la barre
  latérale, onglet du projet ouvert et « qui peut » (lu de `role_permissions`) ajoutés par le code.
  Carte d'une ligne par sujet dans la partie en cache du prompt ; détail par **`app_guide`**.
- **`explain_access`** : pourquoi l'utilisateur peut ou non agir sur la page ouverte (poste et
  permissions, responsable et état du projet, Juridique, budget, étape faite ou verrouillée, droits sur
  un contrat, permission de la page) et qui peut le faire à sa place.
- **Consignes** : le rôle couvre l'app et PO ; plus de refus sec (ce qu'il ne lit pas, où le trouver,
  un retour proposé) ; « hors sujet » réduit à la culture générale, l'actualité et la météo.
- Questions tests 34 à 40 ajoutées, 6 et 9 réécrites. Règle d'équipe dans `CLAUDE.md` : un parcours ou
  un droit modifié met à jour son sujet du guide.
- Reste (lots suivants de l'audit) : recherche globale et lecture des contrats, du Juridique, du
  budget, du Master et du calendrier (lot 2) ; points à trancher : notions du métier, premier contact,
  compteur anonyme, longueur des réponses.

## La personne signe en premier, puis PDS (07/11/2026, branche `pre-prod`, migration `20261107200101_person_signs_first`)

Réponses d'Ibé du 07/11 : l'outil de signature de PDS est **Yousign**, **la personne signe** en premier,
et il veut qu'on branche Yousign (étape suivante, clés à obtenir). L'ordre « PDS signe en premier » du
même jour (`20261107150101`, pré-prod seulement) est inversé.

- **Base** (`advance_contract`) : l'envoi n'attend plus la signature de PDS ; « Signer pour PDS » exige
  l'exemplaire signé par la personne sur la dernière version (`contract_not_returned`), puis le PDF signé
  à son tour pour PDS (`pds_signed`, l'exemplaire signé des deux parties), déposé après lui ; « Marquer
  comme signé » inchangé. La page de la personne sert ce PDF une fois PDS passé, la version validée avant.
- **Écrans** : un contrat validé part tout de suite (`ContractSend`) ; une fois le signé revenu, la
  direction dépose le PDF et signe pour PDS dans la vérification (`SignatureGate` → `PdsSignStep`), sur la
  page de la démarche comme dans la fenêtre « Signer pour PDS » de la page Contrats (dépôt ajouté).
- **Tests SQL** : `signed-returns` (39), `legal-contracts` (20), `legal-reste` (35) au nouvel ordre.

## PO lit toute l'application et explique le métier (07/11/2026, branche `pre-prod`)

Lots 2 à 6 de l'audit de PO, d'après les décisions de Sacha du 07/11 : notions du métier oui ;
aucune interface de page touchée (« surtout de la réflexion de l'IA ») ; ni « Signaler cette
réponse » ni mise en évidence des champs interprétés ; questions sans réponse stockées dans Notion.
Détail : `docs/ASSISTANT.md` § 1, 3, 3 quinquies, 4 bis, 5.

- **Lecture de chaque domaine** (`lib/assistant/read/`, réunies par `readTools`) : `contracts`,
  `legal_status`, `title_sheet`, `network`, `master_status`, `distribution_status`,
  `marketing_status`, `budget`, `calendar`, `files`, `notifications`, sur les chargeurs des pages ;
  **recherche globale** `search_everything` (« où est… ? », « emmène-moi à… »).
- **Notions du métier** : `explain_notion` (`lib/assistant/guide/notions.ts`, 14 notions et leur
  endroit dans PDS OS), étiquette « connaissance générale, à vérifier » écrite par le code, sans
  chiffre, date ni conseil juridique.
- **Questions sans réponse** comptées sans texte ni personne dans la base Notion « Questions sans
  réponse de PO » (PDS OS › Retours), `lib/assistant/gaps.ts`, `NOTION_PO_GAPS_DATABASE_ID`.
  Écriture testée en local le 07/11.
- **Consignes** : routage vers chaque fonction, anti-flatterie, incertitude à la première personne,
  citations des calls, plan annoncé avant plusieurs propositions, listes numérotées pour
  « comment / où », « qu'est-ce que tu sais faire ? » par le guide ; réponses partielles dites par le
  code (`capped`) ; 8 étapes au lieu de 5.
- **Questions tests automatiques** : `pnpm eval:po` (`scripts/eval-po.mjs`), 16 cas indépendants des
  données ; questions 41 à 46 ajoutées au § 5.
- Reste : `NOTION_PO_GAPS_DATABASE_ID` sur Vercel ; rejouer `pnpm eval:po` avec un compte réel ;
  limites notées par les agents : « ingé mastering » non distingué dans le Réseau (rôle Ingénieur
  seul), Production et Suivi & bilan lus par leurs parcours seulement, fil avec l'ingénieur du
  Master non lu.

## Chargements sous la seconde (07/11/2026, branche `pre-prod`, migrations `20261107230101_live_function_map`, `20261107230201_project_view_cache`)

Audit des chargements (Chrome, journaux Vercel, `pg_stat_statements`, version de production locale avec
`PERF_TRACE=1`). Mesure de départ en local (base Docker, 13 projets) : Accueil 1 688 lectures, 14,6 s ;
Projets 1 012 lectures, 16,5 s ; ouvrir un projet, écran figé 4,3 s.

- **Concurrence bornée** (`48ff99e9`, `lib/supabase/request-gate.ts`) : 16 requêtes en vol au plus par
  instance ; avant, jusqu'à 1 118 en même temps (Kong local coupait : `fetch failed`).
- **Carte des fonctions** (`live_function_map`, `lib/projects/function-map.ts`) : remplace `live_rpc_reads`
  (6 à 12 s par appel, requête n°1 de la base) ; tables des vues SQL lues dans `pg_depend`.
- **Cache des vues en base** (`project_view_cache`, `lib/projects/view-store.ts`) : une instance neuve ne
  recalcule plus tous les projets ; le jour sort de la clé (servi une fois, recalculé après la réponse).
- **Liste Projets** regroupée comme l'Accueil (`withQueryBatching`).
- **Bug** : le compteur d'activations Marketing filtrait sur une colonne absente (400 à chaque appel).
- Après, instance neuve : Accueil 0,58 s, Projets 0,70 s, chaque entrée de la barre et d'un projet
  0,33 à 0,39 s ; après une écriture, rafraîchissement du projet 268 lectures en 670 ms.
- Reste : pousser les deux migrations en prod au moment de fusionner `pre-prod` dans `main` ; la pré-prod
  reste sur une instance Supabase gratuite (0,5 Go) ; `pnpm dev` compile chaque page à sa première visite.

## Enregistrer l'échange sur place, dans tous les modules (07/11/2026, branche `pre-prod`)

Demande de Sacha : enregistrer l'appel depuis la page du module, comme le Cadrage, sans passer par la page du call.

- `PlannedCallInPlace` (`components/calls/prep/`) remplace `ExchangeInPlace` du Cadrage : échange prévu,
  « Enregistrer l'échange » / « le call » qui enregistre dans la carte, dépôt d'un fichier, puis
  transcription et compte rendu sur place (`CallProcessing`). `PlannedCallFacts` n'a plus de lien vers
  la page du call (`action` obligatoire).
- Branché sur le Cadrage (« Annuler l'échange » à côté), la Stratégie, la Conception (échange créatif),
  la Production (call de production) et le Master (l'échange pas encore traité au-dessus du tableau des
  échanges, qui garde « Proposer pour le Brief »).
- Guide de PO (Calls) mis à jour. La page du call reste l'archive (Calls, Calendrier).
- **Déposer un fichier** (même jour) : « Déposer un fichier à la place » devient une zone de dépôt (`CallFileUpload`,
  partout où un call se dépose : carte de l'échange, page du call, Meet) qui prend un audio **ou une
  transcription** (PDF, Word, txt, md, vtt, srt ; 4 Mo). Le texte est lu par le serveur
  (`lib/calls/transcript-file.ts`, lecture de `lib/legal/contracts/source-text.ts`), enregistré comme
  transcription (`provider = file`), puis le compte rendu suit le chemin habituel. Le texte reste une donnée.
- **Compte rendu refusé par ministral** (même jour) : « Le service de transcription n'a pas répondu » venait de
  l'extraction, pas du dépôt (cinq leviers de la Stratégie sans citation : tout le compte rendu rejeté).
  `lib/ai/output-repair.ts` écarte désormais les éléments de liste qui ne suivent pas le schéma et garde le reste.

## Les 8 dimensions allégées (07/11/2026, branche `pre-prod`)

Revue de la page avec Sacha, comparée sur Mobbin (Dovetail, AirOps, Vanta, Squarespace, Deel).
- Une seule pastille par dimension : « n à confirmer », sinon l'état ; plus de « rien de dit ».
- Dispositif : propositions de PO d'abord, « Confirmer les n » juste dessous, puis les leviers ; les leviers
  courants que personne n'a choisis ne sont plus listés en « Non retenu » (ils restent dans « Ajouter un levier »).
- « Retenir / Ne pas retenir » n'est plus en double : seulement dans la question de PO quand elle pose les leviers.
- Encart de PO raccourci (« PO PO » corrigé).
- Gardés volontairement : « Complété » dès que la réponse est confirmée (retour d'Ibé MKT-S1-01) et le bloc
  « Prérequis et dépendances » dans le Dispositif (MKT-S1-07).

## Autorisation d'utilisation : l'étape « Demander » allégée (07/11/2026, branche `pre-prod`)

Revue de Sacha (« rien n'est hiérarchisé, tout est collé, trop de texte »), comparée sur Mobbin (Asana, Plane,
Calendly, Workable, Square).
- « Demander » en trois sections (`StepSection`, sans numéro ni titre « Demander » : l'écart fait la hiérarchie,
  Sacha) : ce qui est repris, qui détient chaque droit, la demande à envoyer (texte affiché, « Copier »), puis « J'ai envoyé la demande ». Paragraphes d'aide retirés ;
  « proposé » sur la pastille (raison en infobulle) ; lien vers le répertoire SACEM au lieu d'un paragraphe.
- Avant toute demande, la carte « La demande » (qui répétait l'élément et l'œuvre) devient une ligne ; elle
  revient avec les droits et leurs états dès « Négocier » (JUR-09/10). Journal masqué tant qu'il est vide.
- « Rien à sécuriser » rejoint « Autre issue » avec « Retirer l'élément du titre », tous deux en contour.
- Phrase de l'étape réduite à « Une œuvre existante non autorisée bloque la sortie. »
- **Partout** : « Garder seulement le nom » de `PersonPickerField` devient la dernière ligne de la liste de
  résultats (« Garder « X » comme simple nom ») ; « Chercher dans le Réseau » et le « Garder seulement le nom »
  de `PersonPickList` passent en contour.
- **Lisibilité (même jour, d'après Vanta, Adaline, Squarespace)** : chaque dimension est une carte séparée avec
  un rond d'état (`StateMark`, commun avec le parcours) ; une proposition se lit sur toute la largeur (texte
  16 px medium, citation en retrait, une ligne discrète « À vérifier · source », boutons dessous) ; le Dispositif
  est titré « Proposé par PO » puis « Leviers ». Vaut partout où ces composants servent : Cadrage, Conception,
  Production (import d'un document), Intentions.
- **Envoi de la demande depuis PDS OS** (Sacha, même soir : « une mini interface de mail ») : `RequestSend` montre
  la demande en `MailCard` (À : l'adresse écrite dans la carte, pré-remplie depuis le Réseau et modifiable, à
  écrire quand il n'en a pas, puis gardée dans sa fiche à l'envoi ; Objet ; message modifiable). « Envoyer à X » envoie par PDS OS et enregistre la
  demande, le texte envoyé au journal (preuve, JUR-10) ; « Je l'ai envoyée autrement » déclare seulement.
- **Livrables engagés** (même jour) : un filet entre chaque levier et avant « Nouveau livrable » (pas de carte) ; menu « Levier »
  qui ne déborde plus sur « Quantité » (`OptionSelect` coupé par « … », partout) ; « Ajouter le livrable »
  toujours actif, nom manquant dit au clic (champ en rouge, `FormMessage`, focus) ; boutons d'un levier
  au nom long gardés à droite. Citations sur fond `--surface-soft` ; « Modifier » en contour.
  Champs du formulaire sur toute la largeur de leur colonne (`OptionSelect fill`) ; option longue d'un menu
  qui passe à la ligne dans la liste (`SelectItem`, partout).
- Même soir : ce qui est repris passe de pastilles de filtre au `SegmentedControl` (comme Personne / Organisation
  du Réseau, « · proposé » sur la proposition) ; bouton « Copier le message » retiré ; lien vers le répertoire SACEM
  en texte secondaire, souligné au survol seulement.
- **Réponses de PO allégées** (08/11/2026, sur le modèle de ChatGPT, Claude et Perplexity mobiles) : ce que PO a
  lu et dit en chemin replié au-dessus de la réponse (« A lu N données ») ; sous la réponse, « Sources (N) »
  (liens groupés par projet, le nom du projet écrit une fois) et « Copier » ; réponse coupée dite en ton
  d'avertissement (« PO est saturé, réessayez dans une minute » quand le fournisseur refuse, code `busy` de la
  route) ; fenêtre Espace Espace sans les deux lignes de consignes, « Nouvelle conversation » en icône à côté
  de la croix ; mention « PO peut se tromper. Vérifiez avec ses sources. »

## Réponses des ayants droit rangées seules (08/11/2026, branche `pre-prod`)

Demande de Sacha : « PDS ne peut pas détecter le retour du mail pour ajouter la réponse ? ».
- La demande d'autorisation part avec l'adresse de réponse de PO propre à la demande (`po+aut-<id>@pdsrecords.com`)
  en plus de celle du membre.
- `/api/cron/inbox` (pg_cron toutes les 10 min, migration `20261108000101`) lit po@ en IMAP (`imapflow`,
  `mailparser`, `lib/email/inbox.ts`) et range chaque réponse au journal de sa demande, par le code seul
  (adresse `po+aut-…`, sinon expéditeur = ayant droit d'une seule demande, sinon œuvre nommée) ; le responsable
  est notifié ; l'état ne bouge pas. « Négocier » pré-remplit « Leur réponse ». Test pgTAP
  `legal-clearance-email-replies.test.sql`.
- Paragraphe « Les droits sur l'œuvre… s'autorisent chacun à part » retiré de « L'autorisation » (l'état de
  chaque droit le dit).
- **Reste pour l'activer** : IMAP activé sur po@ et un mot de passe d'application « PDS OS lecture » (Ibé) →
  `EMAIL_IMAP_PASSWORD` ; `CRON_SECRET` sur Vercel ; secrets Vault `cron_secret` (même valeur) et
  `inbox_poll_url` (`https://<site>/api/cron/inbox`) ; migration poussée en prod. Plus tard : pièces jointes
  rangées, « Réponses non rangées », proposition de PO pour les cas ambigus.
- Même jour : le « Journal de l'autorisation » (replié sans chevron, entre l'action et « Autre issue ») devient
  « Échanges (n) » tout en bas du panneau, sous « Responsable et échéance » (`ClearanceExchanges`, carte `VersionCard` à
  chevron) : envoyés et reçus seulement, texte long coupé avec « Lire tout » ; l'historique des états reste dans
  l'historique du dossier. « Chez la direction » (encart gris en capitales après les conditions) devient l'encart
  bleu en tête « En attente de la direction : valider les conditions. » ; « Demander une contre-proposition » en
  contour.
- Même jour : l'attente de la direction dans « Négocier » passe de l'encart bleu au composant commun `StepWaiting`
  (initiales et nom de qui valide). Reste à trancher : la fiche et le contrat du Juridique disent encore l'attente
  en encart bleu, la Confirmation avec `StepWaiting`.
- 08/11/2026 — **Budget d'un artiste signé : plus de postes et total « Par poste »** (Sacha : « budget transport, uber
  eat, restauration, studio, marketing etc. »). Douze postes au lieu de six (migration `20261108140101`) : Transport,
  Hébergement, Restauration, **Livraison de repas** (Uber Eats, séparé du restaurant), **Per diem**, Studio,
  **Matériel**, **Coaching**, **Image** (stylisme, coiffure, maquillage), **Photo et vidéo**, Marketing, Autre ; une
  aide sous la liste dit ce que chaque poste couvre. Section « Par poste » (`ArtistBudgetCategories`, calcul
  `artistCategoryTotals`) dès deux postes : total payé + prévu par poste, le plus coûteux en tête, « dont X € prévus ».
  « Ses projets » passe sur `PageSection`. Pas encore d'enveloppe par poste (montant prévu à ne pas dépasser).
- 09/11/2026 — **Retours Master et Sessions studio** (Notion Retours). Master · Brief : l'encadré « À vous, ailleurs »
  était déjà réduit à une ligne depuis le 05/11 (`6351f97c`), retour passé en « À tester ». Master · Source (Akili :
  « on ne sait pas quoi faire en arrivant ») : le geste du responsable passe en tête de l'étape (`StepPanel lead`,
  `SourceLead`) ; sans aucune version du titre au Catalogue, l'action s'appelle « Importer la version de départ du
  mix » (parcours, Travail) avec une phrase et le bouton principal « Importer une version », les vérifications
  dessous ; l'encart jaune disparaît. Sessions studio : « Rédiger le compte rendu de la session » dans Travail et sur
  l'Accueil, et l'événement du Google Agenda du label avec l'équipe interne invitée (migration
  `20261109100101_session_google_event`, `docs/ARCHITECTURE.md` § 2 sexies bis).
- 09/11/2026 — **Juridique : autorisation bloquée « En préparation » et refonte de la déclaration SACEM** (Notion
  Retours). Autorisation : valider les conditions approuve le contrat d'un coup (`approve_clearance_contract`,
  migration `20261109120101_clearance_contract_approval`, contrats déjà coincés débloqués) et l'étape « Signer » dit qui
  agit (« À vous » / « En attente de … »). SACEM (Ibé, et le total à 125 % d'Akili) : participants avec leurs rôles
  (auteur, compositeur, arrangeur, adaptateur, interprète uniquement), artiste principal ajouté d'office et à
  confirmer, parts par catégorie Auteur / Compositeur / Éditeur à 100 % chacune, parts Phono du bulletin déduites
  (toujours 100 %), « Aucun éditeur musical », label pris pour un éditeur signalé (migration
  `20261109140101_sacem_participants`, `lib/legal/formalities/participants.ts`, `docs/ARCHITECTURE.md` § 8 sexies).
  Puis (Sacha) : le contrat d'autorisation part par e-mail depuis « Signer », comme la demande : `MailCard` à
  l'adresse du Réseau de chaque ayant droit, contrat joint (document généré en PDF, sinon fichier « Projet »),
  réponses rangées dans les Échanges ; contrat sans texte dit et renvoyé à sa page (`ClearanceContractSend`,
  `lib/legal/clearance/contract-email.ts`). Le signé qui revient en PDF dans la réponse est rangé dans le contrat
  (« Signé » + l'e-mail en preuve, à vérifier avant « Marquer comme sécurisé » ; migration
  `20261109160101_clearance_signed_by_email`, test `legal-clearance-signed-by-email`).
  « L'autorisation » montre chaque ayant droit avec son adresse (`ContactCard`, variante Réseau de `DocumentCard`) ;
  un ayant droit gardé par son nom seul garde l'adresse à laquelle on lui a écrit et s'ajoute au Réseau en un clic
  (migration `20261109170101_clearance_holder_email`, test `legal-clearance-holder-email`).
  Une réponse reçue par e-mail est lue par PO dès l'ouverture de « Négocier », lecture gardée avec elle
  (migration `20261109180101_clearance_reply_reading`). Titre et phrase d'une `StepSection` : 2 px, puis 12 px.
- 09/11/2026 — **Les postes du Budget de l'artiste passent dans le Budget des projets** (retour : « ça aurait été mieux
  que tu le ranges dans la partie budget des projets »). La fiche artiste revient à son état d'avant le 08/11 : plus
  d'onglet Budget, table `artist_expenses` et fonction `is_signed_artist` supprimées (migration
  `20261109190101_budget_posts`). Une ligne du Budget d'un projet a maintenant un **Poste** (ex-« Famille ») dans une
  seule liste de 16 : Production de contenus, Photo et vidéo, Image, Publicité & promotion, Événements & activations,
  Studio, Prestations, Coaching, Matériel, Transport, Hébergement, Per diem, Restauration, Livraison de repas, Frais
  divers, Autre ; « Déplacements » disparaît, ses lignes passent en Transport. La suggestion d'après le libellé dit
  d'abord ce qui est payé (« Train pour le showcase » = Transport, « Uber Eats » = Livraison de repas). Section
  « Par poste » sous les lignes (`BudgetByFamily`). Test `budget-model` 8/8.
- 09/11/2026 — **Travail, suite des retours.** « Mes tâches » : chaque case de la matrice est un cadre (tête sur
  bande douce, tâches collées au cadre). « Actions des projets » : Tout / À faire / À valider en contrôle segmenté
  (plus de seconde barre d'onglets). **Une tâche mène à la page concernée** : colonne `personal_tasks.project_page`
  (migration `20261109200101_personal_task_page`, liste fixe de 13 pages dans `lib/work/task-pages.ts`). PO la
  lit dans les mots d'une action de réunion (« Valider le budget du clip » → Budget, « Réserver le studio pour les
  prises de voix » → Sessions studio, « Envoyer le moodboard au réalisateur » → Conception), par du code, jamais
  par un modèle ; la tâche prend le projet de sa réunion (les tâches déjà mises le récupèrent). Dans la modale :
  Projet (recherche) et Page à ouvrir, proposée d'après l'intitulé. Sur l'accueil, « Vos tâches » ouvre la page.

## Marketing aligné sur le Master et le Juridique (09/11/2026, branche `pre-prod`)

Demande de Sacha : « toutes les pages du marketing ne sont pas à jour comparé au juridique / master ». Forme
seulement, ni données ni textes métier. Détail des composants : `docs/COMPOSANTS.md`.

- **Brief de sortie** = le Brief de cadrage : `BriefDocument` (remonté dans `ui/`) + `DocumentSection` (nouveau,
  « libellé | valeur », source dessous, partagé avec `BriefVersionDoc`), état, « Télécharger le PDF », « Créée par …
  · validée par … » sous la carte ; « Restant à arbitrer » en `ToneCallout` au-dessus. Ancienne version
  (`BriefSnapshotView`) sur le même patron.
- **Stratégie** : Plan de sortie, Dossier de presse et Suivi dans `StrategyStepFrame page` (plus de `<h1>` ni de lien
  retour maison) ; Aperçu et documents de « Stratégie validée » en `DocumentCard` ; historique en `VersionCard` ;
  `ReviewPanel` réutilise `ReviewRows` ; réserves, livrables, KPI, publics en `Rows` (Modifier en contour) ;
  intertitres en `StrategyPart`.
- **Conception** : Brief de conception en `DocumentCard` + `FactRows` ; `StepWaiting` au lieu de `DesignWaits` ;
  `StepSection` au lieu de `DesignBlock` ; historique de la Direction dans le cadre. Code mort retiré.
- **Production** : `DeliverableVersion(s)` (`ui/`) pour toute version de livrable ; `StepWaiting` ; tous les
  `PageSection` d'étape en `StepSection` ; cartes de ligne en `Rows` ; `<details>` en `Fold` ; `<dl>` en `FactRows`.
- **Activations, Suivi & bilan** : `ActivationSection`, `VersionCard` / `FactRows` / `Rows` / `Fold` ; rapport en
  `DocumentCard` ; `InfoRow onClick` ; `MarketingHistory` sur `StepHistory`.
- **Reste à trancher** : maître/détail des Activations (pas de frise) ; page d'historique de la Conception et de la
  Stratégie (aucune n'existe) ; cartes d'édition des écrans du générateur (Phases, Contenus, Récapitulatif) encore
  encadrées ; `LocationCard` garde sa carte (photo, grille).

## Stratégie validée : documents et générateurs (10/11/2026, branche `pre-prod`)

Demande de Sacha, après le proto « Stratégie validée » (variante « Sélecteur » retenue, sans liste déroulante).

- **Générateurs** (Plan de sortie, Dossier de presse) : les 8 écrans se parcourent comme les questions des
  dimensions, « ‹ 3 sur 8 › » (`RankArrows`, extrait de `PoQuestion`) ; « ← Stratégie validée » au-dessus du
  titre (`StepPanel back`) ; « Déjà connu » en `FactBlock` (`KnownFacts`) au lieu de longs textes en tableau.
- **Parcours** : inchangé, « Stratégie validée » est faite avec le Brief (ticket § 9) ; les deux documents
  sont facultatifs (Sacha, même jour, après un essai qui gardait l'étape ouverte).
- **Page** : « À vous » et bouton plein sur un document seulement quand on a demandé quelque chose au lecteur
  (valider, reprendre une modification). Guide de PO mis à jour (`topics/projects.ts`).
- **Reste** : à vérifier dans le navigateur par Sacha (pas de session locale en mode auto).


## Activations en deux pages et fil d'Ariane à chevrons (10/11/2026, branche `pre-prod`)

Demande de Sacha (audit de la page Activations) : les leviers n'avaient ni cadre ni fond, et
l'activation ouverte tombait sous la liste et sous les leviers dépliés.

- `/activations` : carte titrée « Leviers du Brief de sortie » (seulement ceux à créer ou gardés pour
  plus tard, source dite une fois), puis le tableau commun (`DataTable`) des activations avec ses vues
  en onglets ; « Nouvelle activation » en contour.
- `/activations/[id]` : l'activation en pleine page ; « Créer l'activation » ouvre directement sa page.
- Fil d'Ariane : double chevron sur le sous-module du Marketing (toutes ses pages), sur l'activation
  et sur le livrable de la Production (`CrumbSwitcher`).
- Boutons seuls sans contour corrigés (« Créer » d'un levier gardé, « Nouvelle activation »).
- Reste : les pilules des sous-modules et la barre des livrables de la Production doublent maintenant
  le chevron du fil (Ibé, 15/10 : pas de seconde navigation) — à trancher.
- Suite du même jour : leviers en vrai tableau encadré (titre au-dessus, boutons sur une ligne) ;
  « Maintenant » de la liste seulement pour un geste sur une activation (jamais les leviers) ; page
  d'une activation, d'un livrable de la Production et Historique du Suivi & bilan : leur nom en titre,
  flèche de retour à gauche (`BackLink icon` posé par `ProjectHeaderView`), état de l'activation à côté
  du titre (`activationPill`).

## Relevé automatique des statistiques (10/11/2026, branche `pre-prod`)

Demande de Sacha : garder « Noter un relevé » et relever seul les stats des liens publiés.

- « Relever les statistiques » (`ReadStatsButton`, `readLinkStats`) dans la section Statistiques d'une
  activation, d'une collaboration et d'un média, quand une preuve a un lien TikTok, YouTube ou playlist
  Deezer : vues, j'aime, commentaires, partages, enregistrements, abonnés de playlist ; un relevé par
  chiffre, source « Plateforme », déclaré, période depuis la publication.
- Aucune dépendance ajoutée. YouTube par le jeton Google de po@ (Sacha, 10/11 : « branche YouTube avec
  le jeton PDS OS ») : portée `youtube.readonly` ajoutée à `scripts/google-calendar-token.mjs`, **à
  prendre en refaisant le jeton avec Ibé** ; une clé séparée `YOUTUBE_API_KEY`, si elle est posée plus
  tard, passe avant le jeton. Sans l'une ni l'autre, YouTube reste à la main.
- Pas de relevé périodique (cron) : un clic, par la personne, en RLS. Un cron demanderait le service
  role pour écrire des relevés : à décider.
- Risque : TikTok n'a pas d'API publique des chiffres d'une vidéo ; la page publique est lue sans
  compte (comme les profils du Labo), format non documenté qui peut casser du jour au lendemain.

## Vue d'ensemble refaite et pochette du projet (10/11/2026, branche `pre-prod`)

Retour d'Akili du 05/11 (Notion Retours « Vue d'ensemble du projet : pochette, intitulés en double,
sobriété »), proto `docs/protos/vue-ensemble.html` validé par Sacha (sans la ligne Responsable /
Sortie visée / blocages, retirée à sa demande ; la pochette aussi dans la liste des projets).

- Pochette d'un projet : `projects.cover_path`, bucket privé `project-covers`, `set_project_cover` /
  `can_edit_project_cover` (direction avant l'acceptation, puis le responsable seul), migration
  `20261110100101_project_cover`. Repli : la pochette du premier titre au Catalogue, puis un visuel
  par défaut tiré de l'id. Champ facultatif « Pochette » dans « Nouveau projet » ; changer / retirer
  depuis la Vue d'ensemble (bouton sur l'image, « Informations »).
- Vue d'ensemble : en-tête pochette + nom + « Artiste · Type » + « Informations » ; « Maintenant »
  et « Progression » (un titre chacun, aucune pastille, anneaux par workflow) ; le Brief de cadrage
  comme livrable avant le plan ; dépendances en texte après. `BeforeWorkflows` et `WorkflowCards`
  supprimés.
- Listes de projets (Projets, Catalogue › artiste et titre) : la pochette devant le nom.
- Cadrage juridique (Sacha, 10/11/2026) : élément repris, accords et éditeur se répondent
  « Oui… / Non… » (`YesNoChoice`, commun avec les dimensions du Cadrage) ; « Non » enregistre
  « aucun » sans PO, « Oui » ouvre le champ ; moins de texte gris (exemples dans « Oui… », une
  ligne sous le champ, plus de « Question en cours » ni du titre répété sur chaque réponse).

## Travail : une action se lit au premier coup d'œil (10/11/2026, branche `pre-prod`)

Retour d'Akili du 01/11 (Notion Retours « Travail : une tâche pas explicite au premier coup d'œil »).

- Intitulés des actions réécrits verbe + objet dans les parcours (`lib/i18n/fr/*-journey.ts`) :
  « Démarrer le cadrage » / « Démarrer la stratégie » (au lieu de « Choisir comment démarrer » pour
  les deux), dossier juridique, dossier de distribution Vn, Brief du master, préparation du
  tournage, bilan Vn, clôtures nommées… (`docs/DESIGN.md` « Page Travail »).
- « Maintenant » (Travail et Accueil) : étiquettes du projet et du module à leur teinte en tête
  (`ProjectTag`, `ModuleTag`, partagés avec le tableau), plus de « À vous » ; l'étape n'est plus
  répétée quand l'action la dit (`lib/work/rows.ts`, aussi dans le tableau) ; « Ensuite : … · vous »
  quand l'étape suivante revient à la personne.
- « Maintenant » hiérarchisé (Sacha, 10/11) : l'action et son pourquoi collés (`TitleBlock`),
  « Validation / Ensuite » en `caption` sans gras.
- Démarches juridiques (Sacha, 10/11, proposition 1) : chaque geste nomme sa personne ou son œuvre
  (« Préparer le contrat de Sami Kader », « Demander l'autorisation d'utiliser « Night Lights » »,
  « Préparer le bulletin SACEM de « Néons » ») ; une étape suivie sans objet source encore créé
  reçoit son premier geste (`firstGesture`) au lieu de « Faire avancer la démarche ».

## Mise en page des modules : parcours à gauche, titre de l'étape (10/11/2026, branche `pre-prod`)

Retour d'Ibé « Refonte visuelle allégée des deux états de maquette » (07/11), étendu par Sacha à tous
les modules à parcours (proto « Mise en page des modules », version « Proposition »).

- `JourneyLayout` (nouveau, `components/shell/journey/`) dans les 8 cadres : Cadrage, Stratégie,
  Conception, Production (livrable), Juridique, Master, Suivi & bilan, Distribution. Parcours toute la
  hauteur à gauche, titré « Parcours » seul ; à droite l'en-tête puis l'étape **sans carte**.
- Titre de la page = titre de l'étape (`ProjectHeader head`, `StepDue`), échéance et « Qui fait quoi » à
  droite, pourquoi dessous ; fil d'Ariane inchangé dans la barre du haut. Plan de sortie : flèche de
  retour avant le titre (`ProjectHeader back`).
- Plus de « Maintenant » dans ces modules (ni carte « À vous » vers une autre étape, ni « Rien à faire
  pour vous », ni « À faire ailleurs »), ni sur l'historique du Master ; reste dans les activations.
- « En attente de X » en tête de toute étape attendue (`StepPanel` → `StepWaiting auto`, effacé quand
  la page dit le sien) ; plus de ligne « À vous · … » au-dessus du geste (`leadTitle` supprimé).
- Contenu des étapes inchangé. Textes retirés : `now` des parcours, `titleOf`, `spineTitle`, `spine`.
- Fonds (Sacha, même jour) : sans la carte de l'étape, le fond gris de l'app passait sous les blocs en
  contour seul et sous les champs. ~95 blocs en contour et tous les champs (`Input`, `Textarea`,
  `Select`, `DatePicker`, éditeurs) prennent `bg-card` (règle dans `docs/DESIGN.md` § 4).
- 11/11/2026 — **Module Business, BIZ 1 : postes Business manager et Business** (ticket d'Ibé du 10/11, épic Notion
  « Module Business et négociations »). Deux postes de plus dans `role_permissions` (`business_manager`,
  `business`), qui portent la nouvelle permission `negotiate` et `manage_network` ; `invite_member` ne liste plus
  les postes, il refuse un poste sans permission (migration `20261111183101_business_positions`, test
  `business-positions` 8/8). Libellés, aide du formulaire de compte, Travail et PO (`explain_access`) suivent.
  Comptes de test locaux dans `supabase/seed.sql` : `glen@pds.test`, `thibault@pds.test`
  (`pds-local-business`). Cadrage des lots : `docs/pds-mic-plan.md` § 0 ter et l'épic Notion.
- 11/11/2026 — **Connexions Google des membres, lot 1 : Paramètres › Connexions** (demande de Sacha). Agenda,
  Gmail et Drive de chaque compte @pdsrecords.com branchés sans clic par délégation au niveau du domaine, en
  lecture seule (`lib/integrations/google-workspace.ts`, seul point d'entrée, toujours l'adresse de la
  session). Préférences privées `google_service_opt_outs` (migration `20261111190101`, test
  `google-connections` 6/6). Section « Connexions » des Paramètres : un service par ligne, coché = lu, état
  rendu par Google. Inactif tant que `GOOGLE_WORKSPACE_KEY` / `GOOGLE_WORKSPACE_DOMAIN` ne sont pas posés
  (« Pas encore branché »). Reste : la manip d'Ibé dans la console Google, puis l'agenda dans le Calendrier,
  Gmail et Drive pour PO, le bouton d'une adresse perso (`docs/ARCHITECTURE.md` § 4 quater).
- 11/11/2026 — **Budget, BUD 1 : une dépense rattachée à un projet ou à un artiste.** `budget_lines`
  prend `artist_id` (exactement un projet ou un artiste), `spent_on` (date de la dépense) et le
  justificatif d'un artiste (`artist_files` catégorie `receipt`, privée au budget). Permission
  `read_artist_budgets` (DG, chefs de projet, business managers) : lit et saisit les dépenses d'un
  artiste ; les lignes d'un projet gardent leurs règles. Formulaire unique (justificatif en premier,
  montant, libellé, poste, statut et date), ligne commune avec « Sans justificatif » et son onglet ;
  écritures en `WriteResult`. Migration `20261111200102`, test `budget-artist-lines` 17/17.
- 11/11/2026 — **Budget, BUD 2 : l'enveloppe d'un artiste.** Montant, période, répartition par
  poste (somme ≤ montant, reste non réparti) ; une seule ouverte, la précédente close la veille et
  gardée ; journal de chaque changement ; ouverte et modifiée par la direction seule
  (`manage_artist_budgets`). Consommé calculé à chaque lecture (`artist_budget_usage`) : dépenses
  directes + lignes des projets de l'artiste (artiste principal d'un collectif) dans la période.
  Onglet Budget de la fiche artiste (enveloppe par poste prévu / dépensé / reste, dépassement signalé,
  dépenses, historique) et, au Budget d'un projet, la part de l'enveloppe de l'artiste qu'il consomme.
  Migration `20261111210101`, test `artist-budgets` 20/20.
- 11/11/2026 — **Budget, BUD 3 : la page Dépenses.** Entrée « Dépenses » de la navigation
  principale pour `read_artist_budgets` (DG, chefs de projet, business managers ; `NavItem.permission`).
  Toutes les dépenses lisibles, projets et artistes, onglets Toutes / Sans justificatif, filtres
  artiste, projet, poste, saisie par, mois, recherche ; même ligne et mêmes modales que les Budgets
  (`useBudgetLineDialogs` extrait de `BudgetLines`). Pas de migration.
- 11/11/2026 — **Budget, BUD 4 : saisie rapide sur téléphone.** « + Dépense » dans l'en-tête mobile
  sur toutes les pages (qui peut saisir une dépense), « Ajouter une dépense » sur la page Dépenses en
  ordinateur. Même formulaire que les Budgets, dans l'ordre justificatif (photo) → montant → libellé →
  poste (suggéré : « grec », « kebab »… = Restauration) → projet ou artiste (récents en tête) →
  statut (Payé par défaut) et date ; manques en rouge au premier essai. Pas de migration. BUD 5
  (partage depuis l'iPhone, lecture du ticket par PO) non fait.
- 11/11/2026 — **Business, BIZ 2 : l'objet Deal.** Table `deals` à part (pas un projet) et son journal
  `deal_events` ; type `music` seul créable ; rattaché à une participation de PDS MIC (projet et artiste
  repris d'elle, contrat lu sur la participation, rien ajouté à `title_participations`), sinon à un projet
  et/ou un artiste. Étapes à contacter → call prévu → négociation → accord de principe → contractualisation
  → signé, ou abandonné (motif obligatoire), par fonctions SQL seules ; accord de principe proposé par
  l'affecté, validé ou renvoyé en négociation (motif) par la direction seule. Droits : direction et affecté
  (`negotiate`) lisent et écrivent, responsable du projet lié lit ; création et affectation par la direction
  ou ce responsable ; pour les autres, introuvable. Prochaine action, date de relance, contexte lisible sans
  voir le projet (`read_deal_context`, aucun contact). Actions serveur `lib/deals/actions.ts`. Migration
  `20261111230101`, test `deals` 54/54 (`docs/ARCHITECTURE.md` § 8 quaterdecies).
- 11/11/2026 — **Business, BIZ 3 : les termes négociés d'un deal musical.** Splits auteur-compositeur
  (rôles du Juridique, sans second modèle de répartition), part du master, royalties, avance ou cachet,
  crédits, territoires, durée, exclusivité, promo ; chacun avec sa valeur, son état (Proposé par PDS,
  Contre-proposition, Confirmé, À définir), l'auteur et la date du dernier changement, l'historique au
  journal du deal. La liste et la forme des termes tiennent dans `lib/deals/terms.ts` (à ajuster à l'Excel
  d'Ibé sans migration). Lignes de faits « Termes négociés » et fenêtre de modification
  (`components/deals/`). Migration `20261111231101`, test `deal-terms` 16/16.
- 11/11/2026 — **Business, BIZ 4 : la vue « Deals » et la page d'un deal.** Entrée « Deals » de la navigation
  principale (négociateurs, direction, chefs de projet) : une seule liste, onglets En cours / À relancer /
  Signés / Abandonnés, filtres étape, négociateur, projet, recherche ; « Nouveau deal » (direction, chef de
  projet sur ses projets) parmi les participations, projets, artistes et membres qui négocient existants. Page
  d'un deal : « Maintenant » si le lecteur a un geste (valider ou renvoyer l'accord ; étape suivante, autre
  étape, abandon motivé), prochaine action et relance, termes négociés, étapes, informations, historique. Les
  actions des deals (relances dues, prochaines actions, accords à valider) arrivent dans Travail et l'accueil
  par la source unique. Notifications à l'affecté et à la direction (affectation, accord à valider, validé ou
  renvoyé, relance due par le cron quotidien). PO : sujet du guide et lecteur `deals`. Migration
  `20261111232101`, test `deal-notifications` 9/9. Reste : BIZ 5 (colonne de Maël), calls, deal memo,
  contacts privés, fiche artiste › Deals.
- 12/11/2026 — **Business, BIZ 6 : les calls d'un deal.** `calls.deal_id` : un call de deal reprend tout
  (enregistreur, transcription, compte rendu, clôture) mais appartient au deal, vu de ses lecteurs,
  travaillé par ses écrivains ; son projet se lit à travers le deal (`calls.project_id` reste nul, pour
  qu'aucun module du projet ne le lise). « Préparer un call » depuis la page du deal (ordre du jour : où en
  est le deal, termes non confirmés ; « À contacter » → « Call prévu ») et liste de ses calls. Après le
  compte rendu, PO propose des changements de termes, d'étape ou de prochaine action, chacun avec son
  passage, chiffres et dates vérifiés par le code ; « Vérifier » ouvre le vrai formulaire, « Écarter » les
  met de côté. Migration `20261112010101`, test `deal-calls` 29/29.
- 12/11/2026 — **Business, BIZ 7 : deal memo versionné et passage au contrat.** Photo numérotée des termes
  (auteur, date, statut brouillon / validé), prise à l'accord de principe (validée avec lui) ou à la main,
  validée par la direction seule, exportable en PDF. Contrat : celui de la participation, sinon un contrat
  principal du projet ou de l'artiste lié au deal. Comparaison du dernier memo validé au contrat : le code
  compare le montant saisi à l'avance ou au cachet, une personne dit « Conforme » / « Différent » terme par
  terme ; les contradictions sont signalées, rien n'est corrigé tout seul. Migration `20261112020101`,
  test `deal-memos` 27/27.
- 12/11/2026 — **Business, BIZ 8 : contacts privés.** L'identité d'un contact reste partagée dans le Réseau ;
  ses coordonnées (e-mail, téléphone, ville, notes) et ses échanges peuvent être rendus privés par la personne
  qui l'a créé ou la direction, et se partagent deal par deal (« Contacts » de la page d'un deal ; un contact
  privé seulement par sa propriétaire ou la direction). Les coordonnées privées quittent `network_contacts`
  pour une table sous RLS : aucune fonction SECURITY DEFINER existante ne peut plus les lire. Partages,
  retraits, refus journalisés. Liste, fiche, pré-remplissage, invités d'un call et e-mails envoyés lisent les
  coordonnées avec la session : ils marchent pour qui a le droit, disent « Coordonnées privées » sinon.
  Migration `20261112030101`, test `private-contacts` 34/34 ; 62 tests SQL qui touchent `network_contacts`
  rejoués (deux échecs antérieurs, sans lien : `activation-creator-link`, `ux-roles` n°5).
- 12/11/2026 — **Business, BIZ 10 : deals sur la fiche artiste.** Budget et Deals réunis dans un seul onglet
  « Business » (pas de dixième onglet) : les deals de l'artiste que le lecteur peut voir (à relancer, en
  cours, signés, abandonnés ; étape, prochaine action, contrat, projet, négociateur ; aucun contact), puis
  le budget pour ses lecteurs. Onglet visible de qui lit le budget ou voit un deal de l'artiste ; l'ancienne
  adresse `…/budget` y mène. Sans migration.
- 12/11/2026 — **Business et Budget : corrections du test UX et coordination avec les projets collectifs.**
  Test par personas (`ux-tests/2026-11-12-business/rapport.md`, Malik, Élise, Claire ; session clavier à
  rejouer). Fiche d'un deal :
  - la direction voit les termes confirmés au-dessus de « Valider l'accord de principe » ;
  - un deal À contacter ou Call prévu avec un terme confirmé propose directement l'accord ;
  - « La direction est prévenue » pendant l'attente ;
  - un deal abandonné dit qu'il ne se rouvre pas, et la direction a « Ouvrir un nouveau deal », artiste choisi ;
  - le prochain call (jour et heure) apparaît à côté de la prochaine action ;
  - « Informations » (Négocié par · Changer) monte sous la prochaine action, et « Contacts » avant les Calls.

  Ailleurs :
  - page Deals : « Ouvrir un deal » explique à qui négocie sans en ouvrir que c'est la direction (nommée) ou le
    responsable du projet ;
  - accueil : « Valider l'accord de principe de <artiste> » ;
  - contact privé : plus de « non renseigné » sous des coordonnées masquées ;
  - Dépenses filtrée sur un artiste : son enveloppe en tête (`ArtistEnvelopeCard`) ;
  - le « Dépensé » de l'enveloppe nomme d'abord la part de ses projets ;
  - jeu `showcase-business.sql` : l'enveloppe de Mona Lys passe à 60 000 €.

  Migration `20261112120101_deals_collective_fixes` (audit avec les lots PDS MIC de Maël) :
  - `deals.contract_id` passe en `on delete set null` : un contrat lié à un deal bloquait la suppression du projet ;
  - `create_deal` refuse `use_participation` (un artiste qui participe au projet passe par sa participation)
    et `participation_not_in_play` (participation refusée, retirée ou titre abandonné, aussi retirée du
    formulaire) ;
  - `zz_project_live` retiré de `personal_tasks`, comme Maël l'avait voulu.

  Test : `deals-collective` 8/8.

  Restent à trancher :
  - changer l'artiste principal d'un collectif déplace toutes ses dépenses passées vers l'enveloppe du nouvel artiste ;
  - les notes de frais d'un membre ;
  - qui ouvre un deal (Thibault ?).
- 12/11/2026 — **Second passage du test UX, en build de production** (`ux-tests/2026-11-12-business-2/`, parcours
  PDS MIC → deal d'un invité → validation → budget, session clavier de Lina). Corrections :
  - `Button` perd `outline-none`, qui effaçait le contour de focus global sur tous les boutons ;
  - après « Utiliser » (poste ou livrable suggéré), le focus va au champ rempli ;
  - « Nouveau projet » refusé : focus et défilement vers le premier champ en erreur, manques comptés près du
    bouton ;
  - la validation d'un accord nomme qui l'a proposé (dernier événement « accord »), pas le titulaire actuel ;
  - Dépenses : le projet ou l'artiste d'une ligne mène à son budget ;
  - fiche d'un deal titrée « <deal> · Deals ».

  Reste pour Maël (lot 5) : un collectif se crée sans ses invités, et un deal ouvert ensuite sur
  « projet + artiste » part sans participation, sans alerte.
- 12/11/2026 — **Projet collectif × Business : les invités à la création, une négo de collectif par participation**
  (Q1 du second test UX, sur demande de Sacha). Migration `20261112130101_collective_guests` :
  - `create_collective_project` prend `p_guest_artist_ids` (dernier paramètre, avec défaut : le code en prod
    l'appelle toujours comme avant). Une sélection d'artistes et les invités nommés sont réunis, chacun une fois,
    jamais l'artiste principal ; chacun reçoit un titre sans nom et une participation proposée ;
  - `create_deal` refuse « projet + artiste » ou un projet seul sur un collectif (`collective_needs_participation`).

  Formulaire « Nouveau projet » : champ « Artistes invités » (direction) sous la sélection, avec
  `ArtistChoiceField` de Maël, qui prend `legend` et `hint`. Les invités sont gardés dans le brouillon.

  « Nouveau deal » :
  - les collectifs ne sont plus proposés en « Un projet ou un artiste » ;
  - une aide sous « Participation » dit d'inviter d'abord l'artiste.

  Test `deals-collective` 11/11. Vérifié dans le navigateur (build de production) : collectif créé avec deux
  invités, leurs participations proposées dans « Nouveau deal ».
- 12/11/2026 — **Business : retours d'Ibé de 19 h 15.** Migration `20261112140101_bm_opens_deals` :
  - permission `open_deals` (business manager seul, Ibé l'a nommé ; pas le poste business) : il ouvre un
    deal sur un artiste, qui lui est confié (`assignee_not_self` sinon). Un deal de projet ou de PDS MIC reste
    ouvert par la direction ou le chef de projet ;
  - un deal ouvert sur une participation acceptée (`confirmed`) commence « En négociation » ;
  - un deal ouvert avant y passe quand la participation est acceptée (trigger `z_deal_follows`, depuis
    À contacter ou Call prévu seulement, ligne au journal).

  « Nouveau deal » du business manager : l'artiste seul, sans « Négocié par ». Test `deals-bm-opens`
  10/10, `deals` mis à jour. Vérifié dans le navigateur en Malik.

  Matrice des rôles d'Ibé (première version, la complète à venir) : rien de construit. À trancher : le
  business manager y perd Budgets et Dépenses, que la décision BUD lui donnait.
- 12/11/2026 — **Connexions Google, lot 2 : adresse pro écrite par la direction et autres comptes connectés par
  le membre** (demande de Sacha : 3 membres sur 4 se connectent en prod avec un gmail.com). Équipe › Modifier :
  « Adresse Google pro » (`memberships.google_work_email`, direction seule, une adresse par membre, domaine
  vérifié). Paramètres › Connexions : « Connecter un compte Google » (OAuth « Web », un consentement pour
  Agenda, Gmail et Drive, jeton scellé `GOOGLE_TOKEN_KEY`, `/api/google/connect` et `/callback`), un bloc par
  compte, « ⋯ » Déconnecter (accès révoqué chez Google), services coupés par compte. Chiffrement commun
  `lib/utils/seal.ts` (repris par les liens du Juridique). Migration `20261112100101_google_connections`
  (remplace celle du lot 1, jamais poussée), test `google-connections` 12/12. Reste : client OAuth « Web » et
  clés à créer, puis la lecture (Calendrier, PO).
- 12/11/2026 — **Finance : tableau de bord des dépenses de toute l'équipe** (`/app/finance`, demande de Sacha,
  inspirations Mobbin validées). Permission `read_finance` (direction, business managers, business), migration
  `20261112150101_finance` (4 fonctions de totaux, RLS des lignes inchangé), test `finance` 14/14. Période
  (mois, trimestre, année, tout) comparée à la précédente, tuiles Engagé / Payé / À payer / Enveloppes dépassées,
  dépenses par mois, par poste, par artiste, budgets des projets et enveloppes des artistes, À payer, plus grosses
  dépenses, sans justificatif. Dépenses inchangée. Sujet « Finance » du guide de PO. Reste : passage navigateur
  (extension Chrome non connectée pendant le lot), pousser la migration en prod avec accord.
- [x] **Cockpit Finance, lot 1 : trésorerie et argent entrant** (13/11/2026, ticket d'Ibé) — Finance en
      onglets (Vue d'ensemble, Trésorerie, Budgets, Factures & encaissements, Dépenses), solde du compte
      par relevé, réserve minimale, entrées d'argent et encaissements partiels, prévision 30/60/90 jours,
      point bas, calendrier financier, historique ; `manage_finance` (direction, business managers,
      business) ; migration `20261113100101_treasury.sql`, pgTAP `treasury.test.sql` (22). Reste : lots
      Factures clients, Dépenses, Budgets détaillés, Rapprochement Qonto / alertes / moteurs.
      Même jour, mise en page refaite d'après Midday (Sacha : « assez mal construit ») : cartes chiffre
      `MetricCard` partout, solde et courbe en tête, À encaisser / À payer / Disponible côte à côte,
      courbe d'une seule encre (`docs/DESIGN.md` « Finance : cartes chiffre »).
- [x] **Cockpit Finance, lot 2 : factures clients et avoirs** (13/11/2026) — facture d'une entrée : TVA (HT
      calculé), deal, responsable, envoi, PDF (bucket `finance-files`) ; états Brouillon / Envoyée / Avoir ;
      avoirs ; relances notées (vue En retard : retard, responsable, dernière relance, prochaine action) ;
      migration `20261113200102_client_invoices.sql`, pgTAP `client_invoices.test.sql` (18).
- [x] **Cockpit Finance, lot 3 : dépenses contextualisées** (13/11/2026) — centres de coût, « hors budget »
      (alerte), TVA / TTC, fournisseur, échéance, valideur, refacturable (recette prévue, alerte sinon) dans le
      formulaire unique de dépense ; onglet Finance › Dépenses (`/app/finance/depenses`) ; trésorerie en TTC ;
      migration `20261113300101_finance_spends.sql`, pgTAP `finance_spends.test.sql` (14).
- [x] **Cockpit Finance, lot 4 : budgets détaillés** (13/11/2026) — onglet Budgets refait (enveloppes projets,
      artistes, centres de coût : initial, révisions, prévu, engagé, facturé, payé, reste, refacturable, écart ;
      camembert par poste ; mois par mois), détail d'une enveloppe (postes et sous-postes, révisions tracées,
      part PDS), import ligne par ligne, modèles réutilisables ; migration `20261113400101_finance_budgets.sql`,
      pgTAP `finance_budgets.test.sql` (11).
- [x] **Cockpit Finance, lot 5 : financements et moteurs** (13/11/2026) — onglet Financements : avances The
      Orchard calculées par tranche de titres, émissions et lives planifiés (coût et titres provisoires à leur
      date, déplacer = la trésorerie suit), Pay Later (lignes de crédit, tirages, mensualités, crédit disponible ;
      la dépense financée sort par ses mensualités), remboursements, réserve ; migration
      `20261113500101_finance_fundings.sql`, pgTAP `finance_fundings.test.sql` (9).
- [x] **Cockpit Finance, lot 6 : rapprochement bancaire** (13/11/2026) — onglet Rapprochement : import CSV de
      Qonto (ou ajout à la main), propositions par montant, référence, tiers et date, validation humaine,
      encaissement ou lien de dépense créé sans double comptage, rapprochements partiels et multiples,
      doublons possibles ; migration `20261113600101_finance_reconciliation.sql`, pgTAP
      `finance_reconciliation.test.sql` (12).
- [x] **Cockpit Finance, lot 7 : alertes, exports, historique** (13/11/2026) — onglet Alertes (réserve, budgets à
      82 %, échéances, factures et dépenses possiblement dupliquées, refacturables, hors budget, justificatifs,
      banque à rapprocher, décalage d'émission qui remonte le point bas) ; onglet Exports (CSV dépenses, factures
      et avoirs, encaissements, banque, historique ; historique des 100 dernières modifications) ; migration
      `20261113700101_finance_alerts.sql`. Le ticket Finance d'Ibé est couvert ; reste P2 : synchronisation
      automatique Qonto, récupération des justificatifs.
- [x] **Finance : correctifs du test UX du 15/11/2026** (`ux-tests/2026-11-15-finance-collectifs/rapport.md`) —
      accueil : « N alertes Finance urgentes » en lien vers Alertes pour qui lit Finance (SQL
      `finance_urgent_count()`, migration `20261115100101_finance_home_alerts.sql`, pgTAP
      `finance_home_alerts.test.sql` (3)) ; « Pour » d'une dépense : textes de la Finance (centre de coût,
      hors budget), « Loyer, abonnement, frais de structure (aucun projet) » juste après les récents, trouvé
      aussi par « hors budget » (`SearchSelect keywords`) ; « Planifier une émission » sur Budgets et sur un
      centre de coût, « Renommer » un centre de coût ; proposition de rapprochement en entier sous la
      transaction sur écran étroit (`TransactionProposal`) ; Espace Espace ignoré quand le premier Espace a
      fait défiler la page ; lien « Aller au contenu » au premier Tab ; « Saisir la facture » dans « ⋯ »
      d'une entrée prévue ; onglets trop larges : fondu au bord et onglet courant ramené dans la vue
      (`TabBar`, partout) ; « Nouvelle recette » au lieu d'« Entrée prévue » ; Projets vide expliqué ;
      Exports : « tout l'historique ».

## Images dans une conversation avec PO, choix segmentés des Retours (13/11/2026, branche `pre-prod`)

- [x] **Images jointes à une question à PO** (docs/ASSISTANT.md § 2 quinquies) — trombone, glisser-déposer
      ou ⌘V dans la zone de saisie (page PO, accueil, fenêtre Espace Espace), vignettes retirables, image
      dans la bulle (agrandie au clic) ; bucket privé `assistant-images` (`<person_id>/<uuid>`), le message
      garde l'adresse et `/api/assistant` relit l'image avec la session pour le modèle ; 4 par question,
      12 par conversation ; supprimées avec la conversation ; migration `20261113800101_assistant_images.sql`,
      pgTAP `assistant-images.test.sql` (4).
- [x] **Retours : type et priorité en contrôle segmenté** — `ChipChoice fill` au fond qui glisse à la place
      des cartes de choix dans la fenêtre de retour, la modification d'un sujet et la confirmation d'une
      décision (indication du choix retenu dessous) ; boutons `DialogFormActions` ; priorité manquante dite
      sous le choix au lieu d'un bouton désactivé.
- [x] **Finance, nouveau style, lot 1 (15/11/2026, `docs/FINANCE-V2.md`)** — thème de section `.finance-scope`
      (tailles, graisses et arrondis d'un cran plus bas, `app/globals.css`) ; navigation à icônes en liste plate ;
      Vue d'ensemble en cartes-phrases (`FinanceHome`, `SentenceCard`, `TreasurySpark`, horizon `?horizon=`) ;
      `CockpitOverview`, `FlowCard`, `BudgetsCard`, `WatchCard` retirés.
- [x] **Finance, nouveau style, lot 2 (15/11/2026)** — pages de section sans titre visible (h1 gardé pour les lecteurs
      d'écran) ; action sur la ligne des onglets de Dépenses, Rapprochement et Factures & encaissements ; tableaux de
      Finance en filets fins (en-tête sans bandeau, 13 px gris ; filets verticaux ; cellules 14 px).
- [x] **Finance, nouveau style, lot 3 (15/11/2026)** — fiche latérale `FinanceSheet` (↑ ↓, Échap) pour une dépense
      (`SpendSheet`), une opération bancaire (`TransactionSheet`, proposition et « Valider » dedans) et une entrée
      d'argent (`IncomeSheet`, relances et encaissements) ; historique de l'enregistrement (`RecordHistory`,
      `loadRowHistory`) ; `DataTableLink onOpen` ; chargement sans titre (`FinanceLoading`) ; graisse de base 450 ;
      « Factures & encaissements » devient « Factures ».
- [x] **Finance, nouveau style, lot 4 (15/11/2026)** — page d'un budget : `EnvelopeFigures` (reste disponible et sa
      jauge, bande des chiffres), filtre par statut `?statut=` qui pilote postes, camembert et lignes.
- [x] **Finance, nouveau style, lot 5 (15/11/2026)** — barre du haut `FinanceTopbar` : recherche ⌘K (`FinanceSearch`,
      `SearchResults`, index `financeSearchIndex`), cloche des alertes (`readFinancePulse`, `loadFinanceWatch` partagé
      avec la page Alertes) ; `?ouvrir=<id>` ouvre une dépense, une facture ou une opération dans sa fiche
      (`useSheetRow`) ; axes des graphiques en gris secondaire ; composant commun `Kbd`. Sans migration.
- [x] **Finance, nouveau style, lot 6 (15/11/2026) : boîte à justificatifs** — migration
      `20261115600101_finance_receipts.sql` (table `finance_proofs`, `attach_finance_proof`,
      `finance_proof_sender`), 17 tests pgTAP ; section Justificatifs (dépôt, e-mail po+justificatifs@, lecture
      vérifiée dans le texte, rapprochement par le code, Rattacher / Choisir une autre dépense / Créer la dépense /
      Écarter, grille et liste, fiche latérale, historique) ; guide de PO mis à jour. Reste : voir la ligne 6 de
      FINANCE-V2.
- [x] **Finance, nouveau style, lot 7 (15/11/2026) : PO dans Finance** « Je veux… » sur la Vue d'ensemble (3
      suggestions par poste et un champ, qui ouvrent PO avec la question posée) ; lecture `finance` de PO
      (trésorerie et point bas, entrées en retard, à payer, enveloppes, justificatifs) ; carte « Résumé de la
      semaine » rédigée par PO à partir des slots du code, vérifiée nombre par nombre, gardée par jour dans
      `finance_briefs` (migration `20261115770101`, 11 tests pgTAP verts en local), payée par le membre qui la
      déclenche ; guide de PO (`topics/po.ts`) et sujet Finance mis à jour. Reste : migration à pousser en pré-prod
      puis en prod avec accord ; questions tests 41-43 à ajouter à `scripts/eval-po-cases.mjs` et à jouer ; voir la
      carte en vrai navigateur (temps de génération avec Haiku).

- [x] **Finance, retour du 15/11/2026** — Vue d'ensemble globale de la Finance de nouveau (`CockpitOverview` restauré) ;
      cartes-phrases, résumé de la semaine et « Je veux… » gardés pour l'accueil ; Trésorerie au dessin de la page
      Rapports du proto (dépenses par poste filtrées par enveloppe, disponible sur les budgets) ; graphique du solde d'après
      la maquette Figma de Sacha : barres par semaine, entrées au-dessus, sorties en dessous, prévu plus clair, solde
      remplacé le soir même par la courbe seule et les barres par mois du proto (`FlowBars`, `monthFlows`) ; contrôles segmentés à la hauteur des champs.
- [x] **Finance › Planning** (15/11/2026, demande de Sacha « un vrai calendrier », d'après Midday) : nouvelle section entre
  Trésorerie et Rapprochement ; mois en grille lundi → dimanche (liste par jour sur téléphone), mouvements réels puis
  prévus en pastilles, solde de fin de journée, passage sous la réserve et point bas marqués, détail du jour dans la
  fiche latérale avec le lien vers la facture, la dépense ou le financement ; navigation au clavier. Calculs :
  `computeTreasury` seul. Reste : le détail des dépenses payées des jours passés (une ligne agrégée par jour), un écran de
  chargement en forme de grille (`FinanceLoading` garde la forme liste).
- [x] **Finance, pages comme le proto (15/11/2026)** — Dépenses en une liste filtrée (enveloppe, statut, sans justificatif,
      colonnes au choix, total dessous) ; Rapprochement sans cartes (recherche, vues segmentées, colonnes du proto, total) ;
      Factures aux colonnes du proto (relance, « il y a N j ») ; Budgets en un tableau avec jauge « Consommé » et cartes
      des modèles ; Financements en cartes The Orchard, Pay Later et par format ; boutons et tableaux du design system ;
      vues des listes en filtre segmenté (`DataTableViews segmented`).
- [x] **Finance, corrections du test UX (16/11/2026)** :
      - **Mots et boutons.** Vocabulaire unique (budget, Autre, entrée, opération, rattacher), une action noire par page ou fiche et le reste dans « ⋯ ».
      - **Sur place.** Formulaires et fiches dans le panneau de droite, depuis Budgets, le calendrier de Trésorerie et le Planning.
      - **Vue d'ensemble.** Chiffres cohérents avec Trésorerie et Alertes, petite courbe.
      - **Budgets.** Budget en noir « Ajouter une dépense », filtre au-dessus des postes.
      - **Financements.** Boutons en barre.
      - **Factures.** Barre comme Dépenses, « Pas envoyée ».
      - **Justificatifs.** « Sans dépense », ouverture par `?ouvrir=`.
      - **Dépenses.** Justificatif « Pas encore / Manquant », HT/TTC, impasse projet/artiste levée.
      - **Historique.** Nommé et paginé.
      - **⌘K.** Justificatifs, opérations et montants cherchables.
      - **Menus.** Au thème de Finance.
      - **Reste.** Unité d'un format d'émission à stocker (migration), gestes d'écriture dans les fiches ouvertes depuis un calendrier (lecture + justificatif aujourd'hui).

## Contrat The Orchard dans Financements (16/11/2026, branche `pre-prod`)

Retour d'Ibé : le financement The Orchard est un crédit versé par tranches de titres livrés, à relier à PO.

- **Contrat** (« ⋯ » › Modifier le contrat The Orchard) : montant total, avance par tranche, titres par tranche,
  début du contrat, titres livrés hors PDS OS, avances déjà reçues.
- **Titres comptés tout seuls** depuis les dépôts déclarés dans la Distribution (un titre une fois), liste
  « Titres livrés à The Orchard ».
- **Carte** : contrat, reçu, reste à recevoir ; « Avance attendue » + « Avance reçue » ; avances suivantes
  jusqu'au total. Alerte « Avance The Orchard attendue ». PO : sujet `the_orchard` de sa lecture Finance.
- **Reste** : recoupement de l'avance sur les redevances (aucune donnée de redevances dans PDS OS) ; migration à
  pousser en pré-prod et en prod.


## Style de Finance dans toute l'app, ancien style gardé (16/11/2026)

Demande de Sacha : le style de Finance (d'après Midday) sur toute l'app, l'ancien gardé tant qu'Ibé n'a pas validé
(`docs/STYLE-FINANCE-PARTOUT.md` § 13). Commits `5afbb182` à `2bc9e576` sur `pre-prod`.

- **Interrupteur** : Réglages › Style de l'interface (Nouveau par défaut / Ancien), cookie `pds-style` lu avant le
  premier affichage ; ancien style entier dans `:root[data-style="classic"]` et les variantes `classic:`.
- **Lots 0 à 2** : tokens de Finance dans `:root`/`@theme`, état en point + mot et chiffres en Geist Mono partout,
  modales en panneau à droite (⌘K, visionneuse, présentation, PO, menu du téléphone restent centrés), composants
  remontés (`SideSheet`, `LinkRows`, `SignedAmount`, `RestAmount`, `SectionTopbar`, `SectionLoading`).
- **Lot 3** : `SectionFrame` sur toutes les sections hors projet (bandeau avec la recherche ⌘K de l'app
  `AppSearch`, pages listes sans titre visible, vues en segmenté et action sur une ligne).
- **Lots 4 et 5** : pages de projet, accueil, Travail, Calendrier, Réglages, PO, notifications, pages publiques :
  `StatCards` (cartes chiffre en nouveau style), grille de densité en `modern:`, une seule action noire.
- **Reste** : lot 6 (suppression de l'ancien style) après la décision d'Ibé ; fiche latérale pour les lignes qui
  ouvrent encore une page entière (choix au cas par cas) ; onglets des fiches artiste et titre (`ArtistTabs`,
  `MasterTabs`) à passer en segmenté si Sacha le veut ; vérification à l'œil des pages de projet avec un compte qui
  en voit (le compte de test `glen@pds.test` n'en voit aucun).

## Graphiques de Finance : jours sous la courbe, camembert des budgets (16/11/2026, branche `pre-prod`)

Retour d'Ibé du 16/11 : « pas assez de données sur la courbe […] qu'on voie soit les jours, soit les mois » et « un
graphique en camembert pour les budgets, histoire d'avoir une vue un peu plus globale ».

- **Courbes** : `TreasuryChart` (Trésorerie) et `TreasurySpark` (Vue d'ensemble) nomment leurs jours sous l'axe
  (« 23 nov. », chaque lundi jusqu'à 11 semaines, un lundi sur deux au-delà, soit 7 à 9 repères ; un sur deux au
  téléphone) avec une ligne de grille verticale à chaque repère. `dayTicks` (`lib/utils/day-ticks.ts`), `DayAxis`
  (`components/ui/day-axis.tsx`). La petite courbe de la Vue d'ensemble reste sans montants (décision de Sacha du 16/11).
- **Budgets** : au-dessus de la liste, « Répartition des budgets » (`BudgetsPie`) et « Répartition par poste »
  (`PostPie`) des budgets montrés, selon le filtre de type. Les deux camemberts passent par `DonutChart`
  (`components/ui/donut-chart.tsx`), aussi utilisé par Trésorerie et la page d'un budget.
- Vérifié par le build, pas encore dans un navigateur.

## Horizons en mois et en année, graphiques lisibles (17/11/2026, branche `pre-prod`)

- **Horizons** (Ibé : « des mois / année ») : 1 mois, 3 mois, 6 mois, 1 an (`TREASURY_HORIZONS` = 30, 90, 180, 365
  jours ; 60 retiré, un ancien lien `?horizon=60` retombe sur 3 mois). Textes par `horizonSpan` / `horizonAhead`
  (`lib/i18n/fr/horizon.ts`) : « dans 3 mois », « d'ici 1 an », « sur les 6 mois à venir », aussi dans la lecture de PO.
  Les courbes nomment le premier de chaque mois au-delà de 22 semaines (« déc. », « janv. 2027 »).
- **Entrées et sorties** : plus de montant écrit au-dessus des barres (ils se chevauchaient) ; trois montants sur l'axe
  et les deux montants d'un mois au survol ; la carte prend toute la largeur au-delà de 8 mois.
- **Camemberts** : total du centre sans centimes (il débordait de l'anneau) ; jamais deux parts de la même teinte
  (`distinctShades` : la rampe a cinq teintes pour douze postes).


## PO assistant de travail : écrire, graphiques, exports, PDF (18/11/2026, branche `pre-prod`)

Vague 1 de l'étude des usages de l'IA (`IA microsoft/ETUDE-USAGES-IA.md`, hors git ; Sacha : « que PDS OS remplace le
Claude de l'entreprise »). Détail : `docs/ASSISTANT.md` § 1, 3 sexies, 4 bis.

- **Tâches de travail** : PO écrit, réécrit, corrige, traduit, résume un texte collé, explique (une clause collée :
  « à faire relire par le Juridique »), trouve des idées ; sans fonction. Ce qu'il ne sait pas reste entre crochets.
  Hors sujet réduit à la vie personnelle et à l'actualité.
- **Tableaux** : dès 3 éléments comparables, tableau Markdown dessiné en `DataTable` (`AnswerTable`), la ligne ouvre
  l'élément quand son nom est celui d'une source du code.
- **Graphiques** `show_chart` : trésorerie, entrées et sorties, dépenses par poste, budgets, budget d'un projet,
  parts d'un titre ; composants de Finance (`AnswerChart`), découpage du camembert partagé (`lib/finance/post-slices.ts`).
- **Fichiers** : `export_list` (CSV de titres, artistes, projets, contacts, contrats, fichiers et des exports de Finance,
  `GET /api/assistant/export`, `lib/utils/csv.ts` partagé avec l'Export comptable) ; `make_pdf` (texte quelconque via
  `POST /api/assistant/pdf` et `lib/pdf/text-document.ts`, ou Brief Mix/Master, dossier de distribution, compte rendu,
  contrat par leurs routes). Carte « Télécharger » (`AnswerFile`, `downloadPdf` options `init` / `csv`).
- **Ce que le modèle relit** : `toModelOutput` (`lib/assistant/show/model-output.ts`) retire les points de la courbe et le
  texte d'un PDF des tours suivants.
- **Questions sans réponse** : `report_gap` avec le genre de la demande, colonne « Demande » et cause « Pas encore
  possible » ajoutées à la base Notion ; « Aucune fonction appelée » n'est plus écrite (elle comptait aussi les
  salutations).
- Questions tests 7 et 50 à 56 (`scripts/eval-po-cases.mjs`), le gras et les tableaux ne sont plus comptés comme
  Markdown fautif. Vérifié : build, typecheck, lint, et un PDF de texte réel produit en local (titres, listes, tableau,
  texte échappé). Pas encore rejoué dans le navigateur ni par `pnpm eval:po`.


## Deals Label et Partenariat de marque (20/11/2026, branche `pre-prod`)

Réunion avec Ibé du 18/11 (« un deal maison de disques, nouvelle opportunité de deal pour tel artiste ») et son ticket
PDSBIZ du 10/11 (« Moteur commun, dossiers typés »), que la V1 du 11/11 avait limité au type Musique. Détail :
`docs/ARCHITECTURE.md` § 8 quaterdecies.

- **Trois types de deal** dans « Nouveau deal » : Musique (inchangé), Label, Partenariat de marque. Un deal Label ou
  Partenariat de marque nomme sa structure du Réseau (`deals.counterpart_contact_id`), choisie ou créée depuis le
  formulaire ; artiste et projet facultatifs. Le business manager l'ouvre seul pour un deal sans projet.
- **Termes de chaque type** (blocs du ticket) : Label = nature de l'accord, périmètre, minimum garanti, royalties, durée,
  territoires, options, engagements, conditions et résiliation ; Partenariat de marque = campagne, livrables,
  calendrier et validation, fee, droits d'usage, paid media et whitelisting, exclusivité, annulation et reporting.
  Format `amount` ajouté (montant seul) ; la question d'un oui/non est le libellé du terme.
- Page du deal : ligne « Label » ou « Marque » vers la fiche du Réseau ; liste et PO nomment le deal « Universal · Jay ».
  Guide de PO (`business.ts`) à jour.
- Migration `20261120100101_deal_counterparts.sql` (**à pousser en prod** avec la prochaine fusion dans `main`). Tests :
  `deals-counterparts.test.sql` (13) et les 9 autres fichiers des deals, 219 tests au vert en local.
- Reste du même retour : le circuit du deal memo par mail (rangé dans le deal, validé par la direction, renvoyé),
  les personnes à mettre dans la boucle, la fiche « lire / agir ».


## Deals : les étapes ne s'enchaînent plus, page « À faire » / « Dossier » (20/11/2026, branche `pre-prod`)

Réunion avec Ibé du 18/11 (1:05:37 « tu ne sais pas si tu dois remplir ce qu'il y a en bas », 1:21:01 « on pouvait
cliquer et tout s'enchaîner »).

- **Bug** : le bouton principal faisait seulement « étape suivante » et réapparaissait au même endroit ; la direction
  (accord validé d'office) allait d'« À contacter » à « Signé » sans call, terme ni contrat. Désormais (migration
  `20261120110101_deal_stage_guards.sql`) : l'accord de principe exige un terme confirmé, « Signé » un contrat signé, et
  le deal passe seul à « Signé » quand son contrat est signé. « Maintenant » propose le vrai geste : « Préparer un call »
  à contacter, l'accord dès qu'un terme est confirmé, rien en contractualisation.
- **Fiche** : deux vues. « À faire » = le geste de l'étape, les propositions de PO, la prochaine action, puis seulement
  ce que l'étape travaille (contacts et calls pour prendre contact, termes à négocier, deal memo et contrat).
  « Dossier » (`?vue=dossier`) = tout le deal en lecture.
- **Moins de tableaux** (Sacha, même jour : « trop de tableaux, c'est ça qui rend la lecture compliquée ») : termes
  « À définir » réunis sur une ligne de boutons (seuls les termes écrits restent en lignes), prochaine action en une
  phrase, section « Étapes » retirée du Dossier (le badge du titre et l'historique la disent ; `DealStages` supprimé).
- Tests : les 10 fichiers des deals au vert en local (accord sans terme, signature à la main sans contrat, signature
  qui suit le contrat). Migration **à pousser en prod** avec la précédente (`20261120100101`).


## Finance : supprimer un budget, sous-budgets (20/11/2026, branche `pre-prod`, lot A des retours d'Ibé du 18/11)

- « Dans Finance on ne peut pas supprimer des budgets » : « ⋯ » › **Supprimer le budget** sur un budget « Autre » (fait à la
  main) ; supprimé si inutilisé, **archivé** si une dépense ou une émission le tient (`remove_cost_center`) ; droit
  `manage_finance` ; budgets de projet et d'artiste inchangés (ils partent avec leur projet / artiste).
- « Un budget de 20 000, dont 10 000 de marketing et 10 000 d'enregistrement » : **sous-budgets** nommés avec un montant
  sur tout budget (`finance_budget_parts`), dépensé et reste par sous-budget, part non répartie ; dépenses rattachées
  depuis « ⋯ » du sous-budget (`assign_budget_part`), pré-cochées si leur sous-poste porte le nom. PO le lit.
- Migration `20261120120101_finance_budget_envelopes.sql` **à pousser en prod** ; test `supabase/tests/finance-budget-envelopes.test.sql`.
- Fait le 23/11 : champ « Sous-budget » dans le formulaire de dépense (`BudgetPartField` dans `BudgetLineForm`) : affiché
  seulement si le budget a des sous-budgets et que la personne les lit, « Aucun » ou un sous-budget, pré-rempli à la modification ;
  enregistré par `assign_budget_part` (même fonction que « Rattacher des dépenses »), via `saveBudgetLine` (`partId`), sans migration.
- Fait le 24/11 (test UX du 23/11, `ux-tests/2026-11-23-finance-budgets/rapport.md`) : section « Sous-budgets » toujours là pour
  la Finance (« Découper ce budget », retiré du « ⋯ » du budget) ; colonne « Prévu » (une dépense « Estimé » rangée se voit) ;
  ligne cliquable et bouton « Ranger des dépenses » (ex-« Rattacher des dépenses ») ; « Hors sous-budget » remplace « Non réparti »,
  sans rouge pour des dépenses à ranger ; « Sous-budget « … » » sur chaque dépense (page du budget, Finance › Dépenses, fiche) ;
  champ « Sous-budget » juste sous le montant quand le budget est connu ; montants des sous-budgets dits HT. Sans migration.
- Fait le 24/11 (Sacha : « quand on crée une dépense, la mettre direct dans un sous-budget depuis la page Dépenses ») : dans
  la liste « Pour » du formulaire de dépense (Dépenses, Finance › Dépenses), chaque budget découpé est suivi de ses
  sous-budgets (« Frais de structure › Loyer ») ; les choisir remplit le budget et le champ « Sous-budget ». Vérifié dans
  Chrome (dépense enregistrée dans le sous-budget, puis données de test supprimées). Sans migration.
- Fait le 24/11 (Sacha : « ajouter une dépense dans le sous-budget marketing de Ciel ouvert », en un geste) : le
  responsable d'un projet lit les sous-budgets de son projet et y range ses dépenses (formulaire du Budget du projet,
  « Pour » de Dépenses) ; découper reste à la Finance. Corrigé au passage : une business manager sans accès au projet ne
  pouvait pas découper son budget (« part_unknown_budget »). Migration `20261124180101_budget_parts_project_owner.sql`,
  test `budget-parts-owner.test.sql` (9 cas). **Migration à pousser en prod.**
- Fait le 24/11 (Sacha : « je suis DG, je devrais pouvoir le faire, un DG ou business peut faire tout ce qu'il veut sur
  la finance ») : la Finance (`manage_finance`) ajoute, modifie et supprime les dépenses de tout projet (« Pour » de
  Dépenses, « Ajouter une dépense » de Finance › Budgets sur un projet, « Modifier » dans Finance › Dépenses et Dépenses),
  justificatif dans `finance-files`. Migration `20261124190101_finance_writes_project_spends.sql`, test
  `finance-project-spends.test.sql` ; cinq tests qui disaient l'ancienne règle mis à jour. **Migration à pousser en prod.**

## Fiche d'un deal en cartes (20/11/2026, branche `pre-prod`)

Sacha : « il y a pas un autre moyen que des tableaux ? des cards ? » ; proto « Fiche d'un deal » (v1 tableaux, v2 cartes,
`docs/protos/fiche-deal.html`), v2 retenue (« code les »). Une forme par contenu, avec les briques existantes :

- **Frise des étapes** en tête de « À faire » : `StepFrieze` (points reliés du proto, cochés avec le jour où chaque étape a été atteinte ; remplace `PhaseStrip big`, Sacha 20/11 : « c'est pas la bonne frise »).
- **Termes négociés** et rappel de l'accord pour la direction : nouvelles `FactCard` / `FactCards` (`components/ui/`).
- **Propositions de PO**, **deal memo**, **contrat** : `DocumentCard` (le memo repliable, ses termes dedans).
- **Calls** : frise datée. **Personnes** : `ContactCard` (prop `hidden` pour « Coordonnées privées »).
- **Informations** du Dossier : `FactCards` (« Changer » le négociateur dans la carte).
- Reste en lignes : la comparaison du contrat au deal memo (un verdict par terme) et l'historique par jour.

## Réseau : listes de personnes (20/11/2026, branche `pre-prod`, lot E des retours d'Ibé du 18/11)

- « Créer des listes de réseau » (réunion du 18/11, 5:15 à 9:03) : dans le Réseau, cocher des personnes puis
  **« Ajouter à une liste »** (existante ou nouvelle, « Partager avec l'équipe » ou pour soi) ; **« Mes listes »**
  (`/app/network/lists`, Toutes / Pour moi / Partagées) ; page d'une liste : ses personnes et leur **réponse**
  (« Pas encore répondu » / « A répondu », le sablier et la coche d'Ibé, un clic), « Ajouter des personnes »,
  « Retirer de la liste », renommer, partager, supprimer. Une liste partagée est **« À valider »** jusqu'à
  « Valider la liste » par la direction (validée d'emblée si la direction la partage).
- **« Créer un projet »** depuis une liste : le vrai formulaire pré-rempli (plusieurs artistes du Catalogue = projet
  collectif PDS Mic avec invités, un seul = l'artiste du projet ; les personnes hors Catalogue nommées au-dessus).
- Migration `20261120160101_network_lists.sql` **à pousser en prod** ; test `supabase/tests/network-lists.test.sql`
  (45 tests). Détail : `docs/ARCHITECTURE.md` § 8 quinquies.
- Reste (hors périmètre) : PO qui crée une liste depuis une note collée ; vue « dossiers » façon Drive.

## Contrats : business manager, modèle en PDF, langue (20/11/2026, branche `pre-prod`, lot B des retours d'Ibé du 18/11)

- « Il faudrait que la personne qui valide soit le business manager » (55:19, 59:48, 1:19:45) : nouvelle permission
  `validate_contracts` (DG et business manager) pour valider ou refuser un modèle, approuver un contrat ou demander des
  modifications ; le business manager lit tous les modèles, leur fichier source et tous les contrats ; onglet Modèles
  ouvert sans « Nouveau modèle ». Signer pour PDS reste la direction.
- « Recevoir le modèle en PDF, pas un truc avec les écritures » (55:32 à 58:37) : la page d'un modèle montre le
  document (aperçu, valeurs en blancs libellés), « Voir le PDF » et « Modifier » qui ouvre le document source ;
  « Champs injectés », texte à pastilles et description (usage) retirés de la lecture.
- « Sélectionner la langue du contrat » (48:12) : « Langue du contrat » (Français / Anglais) à l'import d'un modèle ;
  un contrat suit la langue de son modèle, choisi dans les contrats à prévoir (« · Anglais »).
- Migration `20261120130101_contract_templates_business.sql` **à pousser en prod** ; test
  `supabase/tests/contract-templates-business.test.sql` (19 tests) ; `team.test.sql` mis à jour (permissions de la DG).
  Détail : `docs/ARCHITECTURE.md` § 8 sexies ; points à confirmer : `docs/CONTEXTE-PROJET.md` § 2.


## Call de négociation avant tout contrat (20/11/2026, branche `pre-prod`, lot C des retours d'Ibé du 18/11)

- Réunion du 18/11 (52:10 « on a oublié l'étape avec le business manager », 1:00:07 à 1:04:28, 1:17:44 à 1:19:23) :
  dès que l'artiste est d'accord, la cheffe de projet cale un call entre le business manager et le manager de
  l'artiste, sur les créneaux libres du business manager ; elle n'est pas dans le call et ne modifie jamais le deal.
- **« Caler le call »** (`NegotiationCallButton`) : « Maintenant » du responsable du projet sur un deal Musique avant
  l'accord ; créneaux libres du business manager (d'après ses calls dans PDS OS, 10 h-18 h, jours ouvrés ; son agenda
  Google n'est pas lu), puis le formulaire de call (invités, Meet). Sur une participation sans deal, le geste ouvre le
  deal et le confie au business manager choisi. Le call reste celui du deal : le business manager l'enregistre.
- **Accord validé → le responsable du projet est prévenu** (`deal_agreement_validated`, « place au contrat »).
- **Pour Maël** : `participation_deal_state` / `project_participation_deal_states` (SQL) et
  `loadParticipationDealStates` (étape, accord validé, prochain call, droit de caler le call), à brancher sur la
  colonne « Taux / accord » et le bouton du tableau « Titres et artistes ».
- Migration `20261120140101_deal_negotiation_call.sql` **à pousser en prod** ; test
  `supabase/tests/deal-negotiation-call.test.sql` (29 tests). Détail : `docs/ARCHITECTURE.md` § 8 quaterdecies.
- Reste : lire l'agenda Google du business manager (`calendar.freebusy` sur le nouveau jeton de po@), pré-remplir le
  contact de la participation comme invité (`CallPlanForm` ne prend pas d'invités par défaut). Fait le 23/11
  (`20261124140101`, test `deal-call-notice-contract-guard.test.sql`) : le business manager est prévenu d'un call
  calé pour lui (`deal_call_planned`) ; la garde « pas de contrat avant l'accord » des participations était déjà en
  SQL depuis `20261121210101`, vérifiée.


## Circuit du deal memo par e-mail (20/11/2026, branche `pre-prod`, lot D des retours d'Ibé du 18/11)

- Réunion du 18/11 (1:10:43 à 1:16:42, 1:21:49 à 1:22:44) : le label ou la marque envoie son deal memo par e-mail
  après l'accord sur les termes ; il doit se ranger dans le deal « comme les masters », avec une notification ; le
  business manager le montre à la direction, qui valide ou demande des modifications (par écrit, après un appel), puis
  il renvoie l'accord validé par e-mail ; on peut mettre des personnes dans la boucle (le DG du label producteur).
  La partie juridique d'un deal reste sur la page du deal.
- **Réception** : adresse du deal `po+deal-<id>@` (montrée sous le deal memo, « Copier ») ou adresse connue du deal
  avant la contractualisation ; seul un e-mail avec PDF devient un deal memo « À valider » (PDF dans `deal-files`,
  objet et texte de l'e-mail gardés), la personne qui négocie est prévenue. Cron `/api/cron/inbox` existant.
- **Circuit** : « Montrer à la direction » → « Valider » ou « Demander des modifications » (motif) → « Renvoyer
  l'accord validé » (e-mail depuis po@, PDF joint, adresse de l'expéditeur pré-remplie ; « Envoyé autrement » en
  recours). Chaque étape notifie (5 nouveaux types) et entre dans l'historique du deal.
- **Dans la boucle** : un contact du Réseau (copie de l'accord renvoyé) ou un membre qui lit déjà le deal (prévenu à
  chaque étape).
- Migration `20261120150101_deal_memo_mail.sql` **à pousser en prod** (crée le bucket `deal-files`) ; test
  `supabase/tests/deal-memo-mail.test.sql` (42 tests). Détail : `docs/ARCHITECTURE.md` § 8 quaterdecies.
- Fait depuis : l'exemple de memo d'Ibé (Wagram, « Projet Dioo », reçu le 21/11) donne sa forme au PDF du memo de
  PDS (`lib/deals/memo-pdf.ts`, 22/11) ; vrai `Cc` / `Cci` dans `lib/email/send.ts` (22/11) ; « Déposer le memo
  reçu » pour un memo arrivé ailleurs (23/11) ; les 5 notifications du deal memo ont leur texte et leur lien (la
  page du deal), vérifiés ; plus d'historique affiché (Ibé, 23/11).


## Retours d'Ibé du 18/11 : parcours PDS Mic (21/11/2026, branche `pre-prod`)

Ticket `PDSMIC-retours-ibe-18-11.md`, traité en lots commités sur `pre-prod` (rien de poussé). Test avec Ibé prévu le
lundi 23/11/2026. Ne touche pas aux projets classiques.

- **1.1 Créer un collectif, invités** : les artistes invités s'affichent en pastilles sous le champ, chacune avec son ✕,
  sous « Artistes invités · 3 » (`ArtistChoiceField`, `NameChip onRemove`). Cause de l'homonyme « Jay » : le champ
  masquait l'artiste déjà choisi puis proposait « Créer l'artiste Jay » ; il dit maintenant « déjà invité »
  (`SearchPicker excludedNote`).
- **1.2 Titres sans nom** : un titre sans nom se lit « Titre de Jay (à nommer) » (« Titre 3 (à nommer) » sans invité),
  partout : Titres, Juridique, contrats manquants, sorties, texte SQL (`project_title_label`).
- **1.3 Bouton « Nouveau projet »** : vérifié dans le navigateur (bureau), sans changement de code (déjà revenu avec
  `c53e1e28`).
- **2 Récap « Titres et artistes »** : le tableau de l'équipe devient le récap. Par titre : Mix, fiche beatmaker, Sortie
  (oui / non / pas décidé, par titre, sans conséquence), Distribution. Par artiste : Statut (À contacter, Contacté,
  D'accord, A refusé, Retiré), Accord (étape, taux, jour du call, négociateur), Contact (modifiable sur place, lié au
  Réseau, Appeler / WhatsApp), Juridique (fiche, contrat) et Notes. Compteurs filtrants en tête, « Caler le call » sur un
  artiste d'accord sans call, version compacte en lecture seule en tête de la Vue d'ensemble d'un collectif accepté
  (« Tout voir »). Le responsable du projet est prévenu quand un artiste passe « D'accord » ou « A refusé » (et déjà
  quand l'accord est validé), et l'Activité garde « Sortie décidée » et « Contrats confirmés ».
- **3.1 Juridique par titre** : les démarches d'un collectif sont groupées par titre (groupes repliables, celui de
  l'étape ouverte déplié, libellé avec l'artiste), puis un groupe « Projet » ; le titre courant est en tête de l'étape
  et le nom du son n'est plus répété.
- **3.3 Artiste principal** : une seule fois à l'État des lieux, à la Confirmation et au Cadrage (« PDS · Artiste
  principal · tous les titres »).
- **3.4 Contrats d'un titre** : « Confirmer les contrats nécessaires » propose par titre production, droit à l'image,
  édition (décochable) et beatmaker, pré-cochés ; la confirmation est enregistrée (`title_contract_needs`). La rédaction
  reste un contrat par personne.
- **3.5 Pas de contrat avant l'accord** : le contrat d'un invité n'est rédigé qu'une fois l'accord validé (garde SQL
  `agreement_not_validated`, aussi sur `title_participations.contract_id`) ; le parcours dit « En attente de l'accord ».
  Un invité et un contributeur de même nom ne font plus qu'une personne au Juridique d'un collectif.
- **3.6 Rattacher au Catalogue** : « Rattacher un titre du Catalogue » dans la démarche du Juridique qui en a besoin
  (`/legal/attach/<titleId>`).
- **4.1 Homonymes** : plus d'artiste en double créé depuis le champ des invités (formulaire et garde SQL
  `artist_name_taken`) ; le même artiste sur deux titres reste permis, avec une confirmation (« déjà invité sur … »,
  « L'inviter aussi »).
- **4.2 Paragraphes de développement** : les incohérences calculées du Plan du projet (« À revoir : le cadrage a
  changé… ») et les aides du formulaire sont retirées.
- **À pousser en prod par Sacha** : migrations `20261121200101_collective_recap.sql` et
  `20261121210101_collective_title_contracts.sql` ; tests `supabase/tests/collective-recap.test.sql` (42) et
  `supabase/tests/collective-title-contracts.test.sql` (39). Détail : `docs/ARCHITECTURE.md` § 8 sexies et
  `docs/pds-mic-resume.md`.
- **Démo pré-prod** : `supabase/preprod/showcase-assurance-30.sql` (le collectif « Assurance 30 » d'Ibé du 18/11) est à
  jouer à la main après `showcase-business.sql` ; `preprod-reset.sh` ne le charge pas.
- **Prochain chantier** : les vrais contrats par titre (besoins par titre et par type, plusieurs contrats par personne,
  contrat de production relié à la participation), à valider avec Ibé après le test du 23/11.
- **Questions ouvertes pour Ibé (23/11)** : l'Excel de suivi, fiche globale ou par titre (aujourd'hui par personne et par
  projet) ; « Sortie oui / non » : qui décide, que faire si non ; récap en tête de la Vue d'ensemble, est-ce bien là ;
  le taux affiché est-il « Part du master » ?
- Reste / limites connues : un contrat « nécessaire » n'a pas de « prêt à générer » (la rédaction reste par personne) ;
  un contact créé depuis le récap n'est pas relié aux crédits ; une ligne de plan déjà lancée `contract:artist:<id>`
  devient orpheline après la fusion invité / contributeur ; les noms de sorties déjà stockés (`releases.title`) ne
  changent qu'au prochain `ensure_title_release` ; les homonymes déjà au Catalogue restent tels quels.

## Récap des titres comparé à l'Excel de suivi d'Ibé (21/11/2026, branche `pre-prod`)

Excel d'Ibé (onglet Cast : nom, tél, sortie label, taux, mix, questionnaire rempli, notes, questionnaire beatmaker… ;
tableau CONTRATS : contrat coproduction 50/50, envoyé ?, en attente de retour, upload du son, signé) comparé au récap
« Titres et artistes » ; un commit par point :

- **Disposition « Titre à gauche »** (Maël : « pas aligné avec les colonnes, c'est bizarre ») : colonne Titre fusionnée
  à gauche (nom, Catalogue, Nommer, Mix / Beatmaker / Sortie / Distribution empilés), une ligne par artiste à droite ;
  un seul corps de tableau, filet entre deux titres, colonne « ⋯ » seulement pour qui écrit (`ceb5a8d5`, `2233c7a0`).
- **Fiche en trois mots** comme l'Excel (Oui / Non / En attente) : « Fiche · À envoyer », « En attente », « Remplie »
  (« Remplie, à valider » au survol) ; fiche révoquée ou lien expiré = « À envoyer » (`2de58dc5`).
- **Contrat** : « Envoyé · en attente de retour », « Retour reçu · à contresigner », puis « Signé » dès que PDS a
  contresigné (la vérification de signature reste dans le Juridique) (`45fe46fd`, `fc9f72a2`).
- **Son reçu** : la cellule Mix dit « Son reçu » / « Son attendu » d'après la source confirmée au Master
  (`master_flow_sources`), sans champ en plus ; un titre sans master reste « — » (`49f6df1e`).
- **Qui est le contact** : « Manager · … », « Producteur · … » (`3200bb95`, `2ebcf7d3`). Le « Producteur » d'Ibé est le
  producteur côté label (celui qui négocie le 50/50) : aucun rôle de personne du Réseau ne convient (`producer` =
  réalisateur·rice ; `label` et `production_company` sont des rôles d'organisation), c'est donc un **libellé libre de la
  participation** (`title_participations.contact_label`, 40 caractères, `set_title_participation_contact(…, p_label)`) ;
  « Nouveau contact » et « Autre contact » demandent Manager / Producteur / Autre ; modale « Contact de l'artiste ».
  Migration `20261121220101_participation_contact_label.sql` **à pousser en prod par Sacha** (tests dans
  `collective-recap.test.sql`, 56).
- **« Participations et contrats »** : bouton en contour dans l'en-tête de chaque étape du Juridique d'un collectif
  (avant : caché en pied de colonne, introuvable en réunion) (`39f8c459`).
- **Confidentialité** : le récap ne lit plus la soumission complète d'une fiche (seulement de quoi calculer son état,
  aussitôt réduit à « champs requis remplis ou non ») ; aucune donnée personnelle de fiche (naissance, sécu, adresse,
  RIB) n'est lue ni envoyée au navigateur ; garde-fou `privateReadsOf` (`2acd78d5`).
- **À décider (hors récap)** : `loadCallContacts` (`lib/calls/invite.ts`) envoie au navigateur l'e-mail de jusqu'à
  1000 contacts du Réseau pour « Caler le call » (aussi sur la page d'un deal) ; `privateDetailsOf` lit `city` et
  `notes` côté serveur ; une fonction SQL qui renvoie l'état d'une fiche éviterait toute lecture de la soumission.
- Attendent la réponse d'Ibé (23/11) : Lyrics, Réseaux, « personnes sur place ».
- **Démo « Assurance 30 »** (`0771fa0e`) : le script ajoute, rejouable sur un projet déjà créé, de quoi voir chaque
  état : fiche « En attente » (Selma), « Remplie » (Elio, Ysolde, Tiago) ; contrat « Envoyé · en attente de retour »
  (Elio), « Retour reçu · à contresigner » (Ysolde Marnay, titre « Marée haute »), « Signé » (Tiago Lestrel, « Dernier
  métro ») ; « Son reçu » (« Cap sur demain »), « Son attendu » (« Marée haute »). Deux invités inventés ajoutés, un
  modèle « Contrat d'artiste invité » créé s'il n'y en a pas de validé ; les copies signées n'ont pas de fichier derrière.
- **« Voir comme » (barre de pré-prod, hors PDS Mic, non corrigé)** : bascule parfois sans effet. Constat : lors des
  essais ratés, aucune connexion n'arrive à Supabase Auth ; `switchPreprodAccount` (`lib/preprod/actions.ts`) sort en
  silence quand `getClaims()` ne rend rien (session en cours de renouvellement : un jeton de Claire a été révoqué pendant
  ces essais) et la barre ne dit rien. Piste : ne pas exiger la session courante (la barre n'existe qu'en pré-prod) et
  afficher une erreur si la connexion échoue.
- **Pour Sacha — badge d'un deal** : « Accord de principe validé » était orange (`dealStageTone.agreement = warning`, quel que
  soit `agreementStatus`). `DealStageBadge` lit maintenant `dealStageToneOf(deal)` (`lib/ui/state-tones.ts`) : accord à
  valider = orange, **accord validé = vert** ; les autres étapes gardent leur ton. Partout où le badge s'affiche (Deals,
  page d'un deal, récap des titres).

## « Titres et artistes » : une ligne par artiste (22/11/2026, branche `pre-prod`)

Maël : « au lieu qu'une ligne soit un titre, une ligne = un artiste, comme la vue d'ensemble, avec toutes les colonnes
de la feuille Excel » ; « Fiche de renseignement » à la place de « Juridique ».

- Colonnes, dans l'ordre : Artiste (titre dessous, « Nommer »), Statut, Contact (TEL), Accord, Taux, Fiche de
  renseignement, Contrat, Mix (son reçu / mix), Sortie, Distribution, Beatmaker (et sa fiche), Note. Les données
  personnelles de la fiche (prénom civil, naissance, sécu, mail, adresse, RIB) restent dans la fiche. Lyrics, Réseaux et
  « personnes sur place » attendent toujours Ibé.
- Le tableau est plus large que la page (environ 2 100 px) : il **défile dans son cadre**, la colonne Artiste reste fixe
  à gauche, fondu à droite tant qu'il reste des colonnes. Exception assumée à la règle « 4 colonnes fixes, pas de
  défilement » des lots PDS Mic, puisqu'on veut l'Excel entier.
- Fiche : « Pas envoyée », « Envoyée », « Renseignée » (« Renseignée, à valider » au survol) ; la pastille ouvre la fiche
  elle-même dans la démarche de la personne (`?partie=fiche`), remplie ou non.
- Lien seulement quand la démarche existe (personne créditée ou featuring sur un master du projet, ou ajoutée au dossier
  juridique, comme `formPeople`) : avant, la fiche et le contrat d'un invité d'un titre pas encore au Catalogue
  menaient à « Page introuvable » (Tavio, Selma, Joss, Tiago dans « Assurance 30 »). Leur pastille dit au survol « Au
  Juridique une fois l'artiste crédité sur le titre au Catalogue ».
- « ⋯ » d'une ligne : gestes de l'artiste puis du titre (mots du titre : « Renommer le titre »…). Vérifié dans Chrome
  (Assurance 30, PDS MIC #5, cadre de 358 px).

## « Titres et artistes » : finitions du tableau (23/11/2026, branche `pre-prod`)

Toujours une ligne par artiste, mêmes colonnes. Vérifié dans Chrome sur « Assurance 30 » (vu comme Lina Haddad), à
1280 px et dans un cadre de 390 px.

- **Largeur** : sans la colonne Note, le tableau fait encore environ 1 830 px pour 920 visibles à 1280 px ; il défile
  toujours dans son cadre. Artiste reste fixe à gauche et **« ⋯ » fixe à droite**, chacun avec son filet et une ombre
  légère du côté où des colonnes passent dessous. Le filet de la colonne Artiste ne s'affichait pas avant : Chrome ne
  dessine pas de `box-shadow` sur une cellule de tableau en `border-collapse` (pseudo-éléments maintenant). Sans
  « ⋯ » (lecteur), fondu à droite comme avant.
- **Note** sous le nom (deux lignes au plus, cliquée pour la modifier) ; « Ajouter une note » / « Modifier la note »
  dans « ⋯ ». Plus de colonne Note. Aussi dans le récap compact de la Vue d'ensemble, en lecture.
- **Statuts** (`participationStatusTone`) : À contacter gris, Contacté orange, D'accord vert, A refusé et Retiré gris.
  Le même ton sert aussi dans « Participations et contrats ».
- **Accord** en mots courts sur une ligne dans le tableau et le récap compact : « Accord validé », « Accord à
  valider », « Négociation », « Call prévu »… (ton de `dealStageToneOf`).
- **« Ajouter le contact »** : icône fantôme avec infobulle dans la cellule Contact (même fenêtre), à la place du
  bouton contour.
- **Titre partagé** : une ligne de tête sur la bande douce, le titre écrit une fois, ses artistes dessous. Mix,
  Sortie, Distribution, Beatmaker se répètent sur chaque ligne ; Sortie changée sur une ligne change l'autre
  (vérifié dans les deux sens, après rechargement).
- **Titre sans artiste** : garde sa ligne (« Aucun artiste invité », « Nommer », « Ajouter un artiste »), vérifié.
- **Données de test ajoutées depuis l'app** dans la base de dev : Lila Vega (Featuring, À contacter) sur « Cap sur
  demain », et un titre vide « Titre 7 (à nommer) ». À retirer depuis l'app si besoin (« Retirer du titre »,
  « Abandonner le titre »).
- **Pour Sacha** : `DataTableActionsHead` et `DataTableActionsCell` (`components/ui/data-table.tsx`) prennent un
  `className` facultatif (sans effet ailleurs). `participationStatusTone` a changé (`proposed` neutre, `declined`
  neutre).
- Pas encore fait : sur téléphone, le tableau défile au lieu de passer les colonnes sous le nom (règle mobile de
  `CLAUDE.md`) ; la fenêtre visible entre les deux colonnes fixes est étroite (environ 120 px à 390 px).

## Vue d'ensemble : « Titres et artistes » en bas, sans notes ; « Ce qui dépend d'un autre workflow » retiré (23/11/2026, branche `pre-prod`)

Retours de Maël. Vérifié dans Chrome sur « Assurance 30 » (lancé).

- **Collectif** : la section « Titres et artistes » passe en bas de la Vue d'ensemble (après « Maintenant » et
  « Progression ») : longue, elle cachait le reste. Même chose avant l'acceptation : le tableau vient après le bloc de
  transmission. L'encart des contrats manquants reste en haut.
- **Sans les notes** dans ces deux tableaux (récap compact et `TitlesBoard notes={false}`) : trop d'infos. Les notes
  restent lues et écrites dans l'onglet « Titres et artistes ».
- **Accord** du récap compact : l'étape seule (« Négociation », « Accord validé »…), sans taux, jour du call ni
  négociateur (`AccordFacts brief`). « Caler le call » reste quand l'artiste a dit oui sans call prévu.
- **Pour Sacha** : « Ce qui dépend d'un autre workflow » est retiré de la Vue d'ensemble de **tous** les projets (à la
  demande de Maël). `DependencyRows`, `lib/overview/dependencies.ts` et les textes `projectShell.overview.dependencies`
  sont supprimés ; la phrase correspondante de l'assistant PO (`lib/assistant/guide/topics/projects.ts`) aussi.
  `UnlaunchedOverview` : `titles` passe sous le bloc de transmission.
- Pas vérifié dans Chrome : un collectif pas encore accepté (aucun sous la main dans la base de dev).

## « Titres et artistes » : cartes sur téléphone, colonne Note (23/11/2026, branche `pre-prod`)

- **Téléphone** : sous 640 px de large pour le tableau, une carte par artiste à la place du tableau (nom, titre et
  « Nommer », statut, puis les autres infos en paires libellé / valeur, « ⋯ » en haut à droite). Mêmes gestes. La tête
  d'un titre partagé reste au-dessus de ses cartes ; pas de trait, les cartes se séparent par l'espacement. Vérifié
  dans un cadre de 390 px (Assurance 30, vu comme Lina Haddad) : cartes, groupe « Cap sur demain », titre vide,
  « ⋯ » et « Nommer ». À 1280 px, le tableau est inchangé.
- **Note** : de nouveau dans sa propre colonne, après Beatmaker (288 px, trois lignes au plus, en entier au survol),
  « Ajouter une note » quand elle est vide ; plus dans « ⋯ ». Sur téléphone, paire « Note » en dernier.
- **« ⋯ » centré** dans la dernière colonne (64 px, 16 px de chaque côté).
- **Commit mélangé, laissé tel quel (accord de Maël)** : `f5d8a5c8` (« Titres et artistes » as cards on a phone)
  contient aussi le travail d'une autre session lancée en parallèle : section dépendances retirée de la Vue d'ensemble
  (`components/overview/dependency-rows.tsx`, `lib/overview/dependencies.ts`, `page.tsx`, `unlaunched-overview.tsx`,
  guide, textes) et la note retirée du récap compact. Le contenu est juste, seul le message ne le dit pas.

## Page « Mails » : la boîte de PDS OS (23/11/2026, branche `pre-prod`)

Demande de Sacha : récupérer tous les mails que PDS OS reçoit (signatures, devis…) et voir les mails
envoyés ; chacun voit les siens, la direction tout ; écrire et répondre depuis l'app ; PO lit les mails.

- Migration `20261123200101_mailbox.sql` : table `mailbox_messages` (RLS : `person_ids` ou
  `read_mailbox`, insert limité à son propre envoi), permission `read_mailbox` (DG).
- Copie de INBOX et Envoyés par le cron `/api/cron/inbox` (`lib/mailbox/sync.ts`, `owners.ts`).
- Page `/app/mail` (entrée « Mails » pour tous), panneau, pièces jointes à la demande, liens vers le
  deal / l'autorisation / les justificatifs, « Écrire un mail », « Répondre ».
- PO : outil de lecture `mailbox`, sujet « Mails » du guide.
- Tests : `supabase/tests/mailbox.test.sql` (10), `team.test.sql` mis à jour.
- Même jour : « Mon Gmail » (les comptes Google du membre lus en direct, privés, lecture seule) ; un mail
  envoyé à po+ctr-<id>@ revient aussi au responsable du contrat.
- Détail : `docs/ARCHITECTURE.md` § 8 quindecies.

## PDS Mic : un parcours par titre (Juridique, Master, Distribution) (23/11/2026, branche `pre-prod`)

Retour de Maël : les parcours d'un collectif mêlaient les titres ; un parcours par son, le titre choisi dans le fil
d'Ariane, comme le Master. Vérifié dans Chrome sur « Assurance 30 ». Aucune migration.

- **Juridique** : « Projet » (Dossier, démarches du projet entier, Prêt pour la sortie), puis chaque titre (rattacher,
  contrats du titre, fiche et contrat de ses invités, répartition, SACEM, emprunt). Un invité sur deux titres a sa
  démarche dans les deux (la même, faite une fois). Le fil « Juridique ▸ Projet ⌄ ▸ étape » change de portée ; chaque
  portée s'ouvre sur l'étape qui attend le lecteur. Les groupes repliables du 18/11 sont remplacés.
- **Master** : le sélecteur de titre existait (lot 8) ; la colonne et l'en-tête de l'étape sont maintenant calculés sur
  le titre seul (« Cap sur demain » : Source faite ; « Marée haute » : Source en cours). Brief, envois et factures
  restent ceux du projet.
- **Distribution** : `/release` s'ouvre sur la sortie qui attend le lecteur au lieu de renvoyer à « Sorties » ; le fil
  propose les autres sorties avec l'état de leur dépôt.
- **Pour Sacha** : `DistributionFrame` (fil de la sortie) et `/release/page.tsx` (entrée) touchés, collectif
  seulement ; `masterJourneyContext` découpé (`journeyOf`, `titleFacts`, `masterTitleJourney`), sans changement pour un
  projet simple.
- Reste : **Marketing**, déjà découpé par livrable et par activation (chacun dit les titres qu'il vise, les Activations
  se filtrent par titre) : choix du titre en Conception et en Production à décider avec Maël ; Travail et « Maintenant » ouvrent une démarche du
  Juridique sans `?titre=` (la première portée qui l'a).

## « Titres et artistes » : retours de Maël, moins chargé (23/11/2026, branche `pre-prod`)

- **Plus d'ombre portée** sur les colonnes fixes (Artiste, « ⋯ ») : pas dans la direction artistique. Leur filet reste.
- **Deux lignes au plus par case.** Artiste : nom · rôle, puis titre (coupé, en entier au survol) et « Nommer » ; les
  alertes (crédits à vérifier, contrat non signé, dérogations) passent dans une icône ⚠ avec infobulle. Contact : rôle
  et nom, puis numéro et icônes (24 px). Accord : étape, puis « Caler le call » ou « Call le 23/11 · Malik Durand ».
  Beatmaker : nom, puis sa fiche. Note : deux lignes. Titre sans artiste : « Aucun artiste invité » puis le titre,
  « Ajouter un artiste » dans la cellule voisine. Colonne Contact élargie à 224 px pour que le numéro tienne. Les
  cartes du téléphone reprennent ces cases (leur tête garde les alertes en toutes lettres).
- **Titre partagé** : plus de tête de groupe. « Titre Cap sur demain · 2 artistes » faisait croire que les lignes des
  titres suivants (Marée haute, Dernier métro, Titre 7) étaient à lui ; chaque artiste porte maintenant son titre sous
  son nom, « Cap sur demain » écrit sous Elio et sous Lila (choix de Maël). Sortie reste commune aux deux lignes.
- Vérifié dans Chrome (Assurance 30, Lina Haddad, 1280 px et cadre de 390 px) : aucune case ne dépasse deux lignes.
  L'icône d'alertes n'a pas pu être vue : aucun artiste d'Assurance 30 n'en a pour Lina (elle lit le Juridique).
- `components/legal/waiver-lines.tsx` exporte aussi `waiverTexts` (les mêmes mots que `WaiverLines`).

## Création d'un collectif : les artistes des titres choisis sont préremplis (23/11/2026, branche `pre-prod`)

- **Demande de Maël** : en créant un projet collectif musical, on choisit d'abord les titres, puis les artistes. Les
  artistes crédités sur un titre choisi s'ajoutent maintenant d'eux-mêmes aux « Artistes invités » (jamais l'artiste
  principal, PDS par défaut). Retirer le titre retire les artistes qu'il avait amenés ; un artiste retiré à la main ne
  revient pas tant que son titre reste. Cocher « Projet collectif » après avoir choisi les titres les ajoute aussi.
  Seulement à la création par la direction (le champ « Artistes invités » n'existe pas ailleurs).
- `MasterOption` porte `credited` (id et nom des crédités, dans l'ordre), rempli par `toMasterListItem`,
  `masterOption` et `toMasters` (`lib/projects/queries.ts`). Aucune migration.
- **Limite connue** : à la création, `create_collective_project` donne toujours à chaque invité un titre sans nom et une
  participation proposée ; il n'est pas rattaché au titre choisi qui l'a amené. Le rattacher demanderait de changer
  `create_collective_project` (migration, à pousser par Sacha).
- Vérifié dans Chrome (« Voir comme » Claire Morel avec l'accord de Maël, remis sur Lina Haddad ensuite) :
  « Cap sur demain » amène Elio Danvers, « Néons » Mona Lys ; retirer « Néons » retire Mona Lys ; Elio retiré à la main
  ne revient pas quand « Marée haute » amène Ysolde Marnay. Aucun projet créé, le brouillon ouvert pendant le test supprimé.

## Tableaux d'après Accordee : tri, une ligne, panneau du Réseau, filtres multiples, échéances (24/11/2026, branche `pre-prod`)

- **Demande de Sacha** : reprendre cinq points des tableaux d'Accordee (demo.accordee.app, analysée le 24/11). La
  pastille d'état teintée est laissée de côté pour l'instant (badge ou point : quand l'un, quand l'autre, à décider).
- **Tri par colonne partout** (`components/ui/table-sort.tsx`, `lib/ui/table-sort.ts`) : un clic sur un en-tête de
  `DataTable` trie (croissant, décroissant, ordre de départ), sans code par tableau. Les valeurs sont lues dans les
  cellules rendues (`DataTableCell sort`, sinon `<time datetime>`, sinon le texte visible) ; nombres, montants, dates
  françaises reconnus, vides en bas, à partir de 3 lignes. `DataTableRow pinned` pour un total (Budget, sous-budgets,
  objectifs du Marketing). Pas de tri sur un tableau à `rowSpan`. ↑ ↓ d'une `SideSheet` suivent l'ordre trié sous un
  `TableSortProvider` commun (Réseau, Dépenses, Encaissements, Transactions, Trésorerie, Justificatifs).
- **Nom et sous-ligne** : essayés sur une seule ligne (`DataTableMedia`), remis sur deux lignes le même jour (Sacha :
  la colonne du nom prenait la place des autres).
- **Réseau, refait d'après la frame du panneau personne d'Accordee** (Sacha, 24/11) : le nom d'un contact ouvre
  `ContactSheet`. En-tête en barre (icône, nom, « Ouvrir la fiche complète », « ⋯ », fermer), photo et nom en grand,
  métiers · organisation, relations en pastilles, gestes « E-mail » (fenêtre de la page Mails pré-remplie) et
  « Réunion » (le contact déjà invité, `MeetingForm defaultContactIds`). Puis, lus à l'ouverture par
  `loadContactSheet` (session de l'utilisateur, RLS) et gardés pour ↑ ↓ : carte « Avec PDS » (la carte « Strong » sans
  score : attendus de ses projets, dernier call, comptes), « Ses contacts dans l'équipe » (membres de ses calls),
  « Fiches liées », « Ses factures » (factures qu'il a envoyées à PDS : à payer, en retard, payées), « Coordonnées »
  (prochain call, entrée dans le Réseau). Écarts voulus : pas de score de relation (aucune règle métier pour le
  calculer), pas de « Timeline » (Ibé, 23/11 : aucun historique à l'écran), pas de « Note » ni de « Tâche » (pas de
  note ni de tâche rattachée à un contact dans PDS OS).
- **Filtres** : plus de 3 axes → un seul bouton « Filtres » et un panneau à cases (plusieurs choix par axe, OU dans
  l'axe, ET entre axes ; `components/ui/filter-panel.tsx`) : Contrats, Dépenses, Projets. Toutes les pages lisent des
  valeurs multiples dans l'URL (virgules, `filterValues` de `lib/ui/filter-options.ts`).
- **Échéances** : `DueDate` (`components/ui/due-date.tsx`, `lib/utils/due.ts`) dit « 26 jours de retard » en rouge,
  « Dans 4 jours » en orange (7 jours), seulement si c'est encore attendu : Encaissements, Dépenses (`spendAwaited`),
  Contrats (`awaitsDue`, remplace le badge « Échéance passée »).
- **Fichiers, d'après la page Documents d'Accordee** : le nom d'un fichier (`/app/files`, onglet Fichiers d'un artiste,
  titre, projet, contrat) ouvre `FilePreview`, grande modale centrée (écart noté dans `docs/DESIGN.md`) : PDF, image,
  audio, vidéo, texte, CSV en tableur (A, B, C…), sinon « Aperçu indisponible » et Télécharger ; ← → dans l'ordre
  affiché. Icône de type colorée (`FileTypeIcon`, `fileTypeHue`, nouveaux tokens `--hue-red-*` / `--hue-green-*`
  réservés aux types). Reste : les fichiers de travail de la page Master (`work-files-section.tsx`).
- **Un fait par colonne dans les tableaux de fichiers** (Sacha, 24/11) : type et taille sortis de la sous-ligne du nom,
  « Ajouté » séparé en « Ajouté par » (avatar + nom) et « Ajouté le » (`FilesTable`, `LibraryTable`, fichiers de travail
  du Master). Le panneau du Réseau montre la fiche de renseignements et son lien en tête des « Coordonnées », comme la
  page du contact.
- **Contrats sur le modèle du Réseau** (Sacha, 24/11) : le titre d'un contrat ouvre `ContractSheet` (en-tête en barre,
  identité, « Voir le contrat » et « E-mail » au signataire, « Maintenant » en carte de synthèse, parties, fiches liées,
  factures, informations), ↑ ↓ dans l'ordre trié ; Parties sur une ligne. Les briques de fiche sont devenues communes
  (`ui/record-sheet*.tsx`, `useRecordSheetData`, `InvoicesSheetBlock`) et le titre de « Maintenant » une fonction pure
  (`contractNowTitle`) partagée par la page et la fiche.
- **Retouches du 24/11 (Sacha)** : dans la carte de synthèse, les parties et les fichiers d'un contrat (calls passés et
  titres crédités d'un contact) se replient sous leur nombre, fermés au départ (le bloc « Parties » disparaît) ; point
  vert de « Signé » plus vif (`--tone-success-dot`) ; `DataTableText` plafonne une cellule de texte à 192 px
  (« Métier ou activité » s'étalait) ; plus d'icône répétée sur chaque ligne des Contrats et des Deals, ni de disque
  d'icône en tête de la fiche d'un contrat (la petite icône reste dans sa barre).
  Deals : le type (Musique, Label, Partenariat de marque) a sa colonne ; sous le nom, le projet d'un deal de titre
  seulement. Une échéance dite en mots n'est plus en Geist Mono (la mono des chiffres ne va qu'à une date seule).
  Test du deal Tavio Marlan : la direction sur un deal négocié par quelqu'un d'autre voit « En attente de … : rédiger
  le deal memo » avec « Rédiger le deal memo » en contour (elle peut toujours l'écrire, `MemoStep.negotiator`) ; chaque
  call d'un deal montre le résumé de son dernier compte rendu, replié dans sa carte (`DealCall.summary`). Le call de
  test n'a produit aucune proposition de termes (Mistral local, citations non retrouvées mot pour mot) : à revoir en
  pré-prod avec Claude. Sur la page d'un deal, les calls passent au-dessus de « Prochaine action » à toutes les étapes (`WORKS`). « Ouvrir le PDF » d'un deal memo l'ouvre dans le navigateur (`?view=1`, comme un contrat) au lieu de le télécharger, à la taille du geste d'à côté. « Renvoyer l'accord validé » d'un deal de musique pré-remplit « À » (contacts du deal, manager de l'artiste, fiche Réseau de l'artiste, `memoReplyTo`) et retire ce destinataire des copies.
  **Contrat de participation préparé depuis le deal** (Sacha, 24/11) : en contractualisation, `DealParticipationNow`
  montre l'état de la ligne de la personne dans le Juridique du projet et ses gestes (prévoir avec le modèle proposé et la
  rémunération, ouvrir la fiche, générer), pour le responsable du projet ; les autres voient qui doit agir. Tout lecteur
  qui n'écrit pas le deal voit « En attente de … : … ». Calls à toutes les étapes ; icône et libellé en tête de chaque
  « Maintenant » (`NowFrame`, toute l'app).
- **Pages annexes au design du Réseau** (Sacha, 24/11) : fiche latérale `CallSheet` pour les calls ; essayée aussi pour
  Artistes, Titres, Maquettes et Sessions, retirée le même jour (trop riches pour une modale : leur nom ouvre leur page) ;
  tableaux à une information par colonne coupée à 192 px, plus d'icône répétée (disque des titres sans pochette,
  téléphone des calls, pochette vide des projets quand aucun n'en a), mono seulement sur les dates et chiffres
  (« Sans date », « Sans échéance », prochaine sortie d'un artiste). Liste des Projets : tableau seul. Le nom affiché dans « À » est celui du contact choisi, plus le premier du Réseau qui partage l'adresse (`MailEnvelopeRows known`).
- **Réseau, un fait par colonne** (Sacha, 24/11) : Nom (organisation dessous) | Métier | Relation | Avec PDS | E-mail |
  Téléphone | Ville, une ligne de texte par cellule. « Personne / Organisation » n'a pas de colonne : les onglets et
  l'icône de la ligne le disent déjà.
- Guide de PO à jour (tri, filtres, fiche latérale du Réseau, aperçu d'un fichier). `pnpm build` passe. **Pas vérifié dans le navigateur**
  (base locale arrêtée) : rendu du tri, du panneau de filtres et de la fiche du Réseau à regarder.
- Reste : échéances non traitées (`components/invoices/pay-list.tsx` en premier, factures du portail, activations).

## Bandeau du haut : où l'on est et changer d'élément ; recherche dans la barre de gauche (24/11/2026, branche `pre-prod`)

Demande de Sacha (24/11) : sur une page ouverte depuis un tableau (un budget, un deal, un contrat…), le nom en haut à
la place de la recherche, comme le sélecteur d'un projet, pour passer à un autre sans revenir à la liste ; la recherche
dans la navigation. Nouveau style validé par Ibé le même jour : plus de code pour l'ancien.

- `SectionTopbar` (dans les deux styles) porte `TopbarCrumb` : le nom de la section sur sa page, « Deals / Sortie Nova ⌄ »
  sur une page ouverte depuis une liste ; la section est le lien vers la liste (les `BackLink` des pages hors projet sont
  retirés), le nom ouvre `RecordSwitcher` (budgets, deals, contrats, contacts, listes, artistes, titres, maquettes,
  sélections ; `loadRecordSwitcher`, lu à l'ouverture avec la session ; l'onglet ouvert d'un artiste ou d'un titre est gardé).
- `SwitcherMenu` = menu commun du sélecteur de projet et de celui du bandeau (recherche avec le focus, coché, « Tous les … »).
- Recherche ⌘K (`AppSearch`) en tête de la barre principale (loupe seule repliée) et dans le menu du téléphone ; dans
  Finance, `FinanceSearch` en tête de sa colonne, son ⌘K passe avant celui de l'app. `SearchTrigger` commun.
- Pages : budget (Finance), deal, contrat, modèle de contrat, contact, liste, artiste, titre / maquette, sélection, plus les
  pages « nouveau » (titre, projet, membre, projet depuis une liste) en fil d'Ariane sans sélecteur. Sans migration.
- Vérifié dans Chrome (compte de test du seed) : Budgets, « Budgets / Ciel ouvert ⌄ » → « Mirage », Deals, artiste avec
  changement en gardant l'onglet Projets.

## Deals : test UX à quatre profils et ses trois premiers correctifs (24/11/2026)

Test simulé du parcours Deals par une personne peu à l'aise avec l'ordinateur, une enfant, un business manager et une
power user (`ux-tests/2026-11-24-deals-profils/rapport.md`, SUS 46). Corrigés dans la foulée :

- **Une seule date de rappel** : « Pour le » et « Relancer le » deviennent « Me le rappeler le », écrite dans les deux
  colonnes ; la carte dit « Rappel le … » ; le rappel part au plus tôt des deux dates
  (`20261124170101_deal_reminder_on_next_action.sql`), donc aussi pour un deal qui n'a qu'un jour d'action ; la
  notification dit « Rappel du jour » ; Travail, l'accueil et la liste montrent l'action elle-même le jour venu.
- **« Ajouter au Réseau » depuis « Nouveau deal » marche** : le `submit` d'un `FormDialog` s'arrête à sa frontière
  (portail React dans un autre formulaire), partout.
- **Un clic à côté ne perd plus une saisie** : `Dialog` ne se ferme plus au clic extérieur quand un de ses formulaires a
  changé (`ui/dialog-guard.ts`), Échap et ✕ ferment toujours.
- Reste (rapport, gravité 3 et 2) : libellés des termes de marque en français (Fee, Livrables, Droits d'usage), un état
  « Notre proposition » par défaut, prochaine action en tête d'une fiche en négociation, « À enregistrer » d'un call passé.

## PDS Mic : « Caler le call » quitte le tableau « Titres et artistes » (25/11/2026)

Maël : un bouton dans le tableau, c'est bizarre. « Caler le call » est maintenant dans le « ⋯ » de la ligne (en tête) ;
la case Accord dit « Call à caler » sous l'étape, comme le récap de la Vue d'ensemble. La colonne « ⋯ » s'affiche aussi
pour qui peut caler un call sans écrire les titres (un business manager), avec le seul geste du call. Sans migration.

- **Pour Sacha** : `components/deals/negotiation-call-button.tsx` touché. Sa modale est sortie telle quelle dans
  `NegotiationCallDialog` (`open`, `onOpenChange`) ; `NegotiationCallButton` s'en sert, rien ne change sur la page
  d'un deal.
- Vérifié dans Chrome sur « Assurance 30 » (vu comme Claire Morel) : « Call à caler » sur Joss Barelle, « ⋯ » →
  « Caler le call » ouvre le formulaire avec les créneaux.

## PDS Mic : entrer par le titre, page « Titres » et page d'un titre (25/11/2026)

Maël : le sélecteur de titre du fil d'Ariane (« Master ▸ titre ▸ étape », « Juridique ▸ portée ▸ étape », « Distribution
▸ sortie ») reste un raccourci, mais il faut une vraie entrée par titre, avec le même parcours qu'un projet non MIC.
Sans migration.

- **« Titres »** (`/app/projects/[id]/tracks`, entrée de navigation d'un collectif, avant « Titres et artistes ») : une
  ligne par titre, son Master, son Juridique et sa Distribution comme la « Progression » d'une Vue d'ensemble (anneau,
  « Étape n sur N · … », « À vous : … », mot pour mot comme la page du titre), les abandonnés à la fin. La ligne ouvre la page du titre.
- **Page d'un titre** (`/tracks/[titleId]`) : la Vue d'ensemble d'un projet pour ce seul titre (« Maintenant » et
  « Progression », mêmes composants), puis ses artistes (le récap compact filtré au titre). Les autres titres dans le
  fil. Chaque carte ouvre le module déjà sur ce titre (`?titre=`, `?sortie=`).
- Le nom d'un titre dans « Titres et artistes » ouvre sa page (avant : le Master) ; la pastille Mix mène toujours au
  Master.
- Le Cadrage et le Marketing restent ceux du projet (ils ne se travaillent pas par titre) : pas de carte Marketing sur
  la page d'un titre.
- **Pour Sacha** : `lib/ui/project-sections.ts` reçoit l'entrée « Titres » (collectif seulement), rien d'autre ne change
  pour les autres projets.
- Vérifié dans Chrome sur « Assurance 30 » (vu comme Lina Haddad) : « Titres » (7 titres, Master / Juridique /
  Distribution), page de « Néons » (« Maintenant », « Progression », artistes), cartes Juridique et Master qui
  ouvrent le module sur ce titre, sélecteur de titre du fil d'Ariane, titre à nommer. Aucune erreur dans la console.
  Corrigé après coup : la liste disait « À venir » là où la page du titre dit « Étape 1 sur 5 · Source » (même mot
  partout maintenant) ; sur la page d'un titre, le nom du titre n'est plus répété sous chaque artiste.
  Pas de titre abandonné dans ce projet : le groupe « Abandonnés » n'a pas été vu.

## Fil d'Ariane d'un projet : le fond d'un sélecteur n'est plus coupé à gauche (25/11/2026)

- Au survol de « Néons ⌄ » ou de « Projet ⌄ » (« Juridique / Projet ⌄ / Cadrage juridique »), le fond gris
  commençait pile sur le nom : l'étape du fil était en `truncate` (`overflow: hidden`) et coupait les 6 px que le
  bouton prend avant son nom (`-ml-1.5 px-1.5`). Une étape à sélecteur n'est plus coupée (`flex min-w-0`), son nom se
  coupe déjà dans le bouton.
- **Pour Sacha** : une ligne dans `components/shell/module/module-crumbs.tsx`, rien d'autre ne bouge.
- Vérifié dans Chrome sur « Assurance 30 » : page d'un titre et Cadrage juridique.

## PDS Mic : « Titres », deux lignes par case au plus (25/11/2026)

- Retour de Maël : trop d'information dans les cases, « max 2 lignes par case, jamais plus », pas besoin de toutes
  ces précisions. Une case de module = l'anneau, puis le nom de l'étape seul (« Source », « Contrats du titre »,
  « Terminé ») et « À vous » en bleu dessous quand c'est au lecteur. « Étape n sur N · » (l'anneau le dit) et la phrase
  de l'action (« importer la version de départ du mix », sur la page du titre) sont retirés. Une étape longue passe sur
  deux lignes, ou se coupe quand « À vous » est dessous ; colonnes de 192 px.
- Le titre : nom puis invités (`DataTableMedia`). Sous 1280 px, une ligne d'anneaux avec le nom du module sous le nom
  du titre, à la place des invités.
- Vérifié dans Chrome sur « Assurance 30 » à 1280 px, 1000 px et 390 px.

## PDS Mic : « Titres et artistes » allégé (25/11/2026)

Maël : trop d'états en point + mot côte à côte, des textes trop longs, des boutons d'appel dans les cases. Sans
migration.

- **Statut en tag** : « À contacter », « Contacté », « D'accord » gardent leur pilule à fond pâle (`StatusBadge tag`,
  `ContactStatePill tag`), les autres colonnes restent en point + mot. Règle ajoutée à `docs/DESIGN.md` § 3 (un seul
  tag par ligne, pour son état principal).
- **Mots courts** dans le tableau seulement : Contrat « Envoyé », « À contresigner », « Attend l'accord »
  (`recapContractWords(contrat, true)`) ; Accord « Validé », « À valider » (`AccordFacts board`). Le récap compact
  et « Participations et contrats » gardent les longs.
- **Retirés des cases** : le négociateur sous l'Accord (lu sur le deal), la fiche du Beatmaker (son nom seul),
  les boutons Appeler et WhatsApp du Contact (le numéro reste en texte, le crayon aussi).
- **Note vide** : plus le texte « Ajouter une note » (il se lisait comme une note), une icône bulle et stylo avec
  l'infobulle « Ajouter une note sur … », comme « Ajouter le contact ».
- **Pour Sacha** : `components/ui/status-badge.tsx` (prop `tag`) et `app/globals.css` (les règles « point et mot »
  sautent un `[data-tag]`) ; rien ne change ailleurs tant qu'un écran ne passe pas `tag`.
- Vérifié dans Chrome sur « Assurance 30 » (vu comme Lina Haddad) : tags gris, orange et vert ; Contact sans
  icônes d'appel ; Accord « Validé » sans nom ; Contrat « Attend l'accord », « Envoyé », « À contresigner »,
  « Signé » ; Beatmaker en un nom.

## PDS Mic : du module à la page du titre, et sans descendre (25/11/2026)

- Retours de Maël : une carte de « Progression » ouvrait le module déjà descendu (l'ancre `#a-vous`), et rien ne
  ramenait à la page du titre depuis le module.
- Une carte de la page d'un titre ouvre l'étape en haut de page. « Ouvrir l'étape » de « Maintenant » garde l'ancre
  (retour d'Ibé, lot 4). Sur la Vue d'ensemble d'un projet, les cartes gardent l'ancre.
- Dans le fil de Master, Juridique et Distribution, le nom du titre mène à sa page (« Master / Néons ⌄ / Source »), le
  chevron change toujours de titre. Une compilation n'a pas de page : son nom reste un sélecteur.
- **Pour Sacha** : `components/projects/project-header-view.tsx` reconnaît l'étape ouverte à son chemin seul (sans
  `?titre=` ni `?sortie=`) : le fil d'un collectif finit de nouveau sur l'étape, comme le voulait `titleCrumb`
  (« Master ▸ titre ▸ étape »). Rien ne change pour les autres projets. `distribution-frame.tsx` : lien du titre dans
  `releaseCrumb`.
- Vérifié dans Chrome sur « Assurance 30 » : carte Master, Juridique, Distribution puis retour par le nom du titre, à
  chaque fois en haut de page ; aucune erreur dans la console.

## PDS Mic : le récap de la Vue d'ensemble, Fiche et Contrat séparés (25/11/2026)

Maël : la colonne Juridique du tableau des artistes (Vue d'ensemble d'un collectif, « Artistes » de la page d'un
titre) prenait trop de place (« Fiche · Renseignée » puis « Contrat · Envoyé · en attente de retour » sur trois
lignes) ; le faire comme « Titres et artistes », en tags au lieu de points partout. Sans migration.

- **Deux colonnes** : Fiche (« Pas envoyée », « Envoyée », « Renseignée ») et Contrat (« À rédiger », « Envoyé »,
  « À contresigner », « Attend l'accord », « Signé »), les mots courts du tableau (`FichePill`, `ContractFacts`).
  Accord en mots courts aussi (« Validé », « À valider », `AccordFacts brief board`).
- **Statut en tag** (`ContactStatePill tag`), comme dans « Titres et artistes » : l'état principal de la ligne, les
  autres colonnes restent en point + mot.
- Une ligne par case, deux pour l'Accord avec « Call à caler ». Sous 1280 px, les colonnes passent sous le nom côte à
  côte, et seulement celles qui ont une valeur (plus de « Accord — »).
- Retirés, plus utilisés : `LegalFacts`, les libellés « Fiche · … » / « Contrat · … », la colonne « Juridique » du
  récap (`recap.columns.legal`), la prop `bare` de `FichePill` (toujours le mot seul). « Participations et
  contrats » garde ses mots longs.
- Vérifié dans Chrome sur « Assurance 30 » à 1280 px, 1000 px et 390 px, et sur la page du titre Néons ; aucune
  erreur dans la console.

## PDS Mic : une seule entrée « Titres », et la Distribution partagée avec la compilation (25/11/2026)

Maël, après la page « Titres » : deux listes de titres se ressemblaient trop, et la Distribution d'un titre qui sort
avec la compilation se lisait comme la sienne. Sans migration.

- **Une entrée, deux vues** : « Titres » remplace « Titres » et « Titres et artistes » dans la barre du projet. Même
  en-tête sur les deux pages (`TitlesHeader` : artiste principal, titres, artistes ; « Ajouter un titre », « Changer
  l'artiste principal », « Participations et contrats »), puis **Par titre** (`/tracks`) et **Par artiste**
  (`/titles`) au-dessus du tableau (`TitlesViews`, `DataTableViews`). Les adresses ne changent pas. Sans titre, « Par
  titre » montre l'état vide du tableau (plus de lien vers l'autre page).
- Les textes qui disaient « Titres et artistes » disent « Titres » (Distribution, Juridique, Master, Plans de
  sortie, refus de `update_project`). Le récap de la Vue d'ensemble s'appelle « Artistes », comme sur la page d'un
  titre ; avant le lancement, le tableau complet s'appelle « Titres ».
- **Compilation** : la carte Distribution d'un titre sans sortie à lui dit « Distribution · avec la compilation » sur
  sa page ; dans « Titres », « Avec la compilation » sous l'étape (« À vous · compilation » quand c'est au lecteur).
- **Pour Sacha** : `lib/overview/cards.ts` (champ facultatif `scope` d'une carte) et
  `components/overview/overview-progress.tsx` (il l'écrit après le nom du workflow) ; rien ne change sur la Vue
  d'ensemble d'un projet, qui ne le donne pas. `lib/ui/project-sections.ts` : l'entrée `titles` du collectif est
  retirée, `tracks` couvre les deux adresses.
- Vérifié dans Chrome sur « Assurance 30 » : une entrée « Titres », passage d'une vue à l'autre, en-tête identique,
  390 px ; la compilation forcée le temps d'une capture (aucun projet de la base de dev n'en a) ; aucune erreur dans
  la console.

## PDS Mic : « Prêt pour la sortie » sortie par sortie, et plus de « Terminé » à tort (26/11/2026)

Suite du test de parcours du 26/11 (`docs/pds-mic-rapports/test-parcours-26-11.md`, points M1 et M5). Sans
migration ; seuls les collectifs changent.

- **M1, « Prêt pour la sortie » d'un collectif** : il lisait « la » sortie du projet, qu'un collectif n'a qu'en mode
  compilation. En « Sorties individuelles », il restait bloqué sur « Sortie enregistrée » même avec la sortie du
  titre datée et son dossier validé. Il lit maintenant chacune des sorties actives (archivées et titres abandonnés
  à part) avec `scopeDistribution` + `loadDistributionSources`, comme la Distribution ; chaque contrôle garde sa
  sortie dans sa clé (`dist:<sortie>:<clé>`) et la nomme quand il y en a plusieurs (« ISRC · Néons »). Sans aucune
  sortie : « Sortie enregistrée » manquante, vers « Sorties ». `lib/legal/readiness/queries.ts`
  (`collectiveDistribution`).
- **M5, titres sans audio ou sans sortie** :
  - Master : un titre actif sans master compte parmi « Attendent leur source » (`MasterTitleScope.withoutAudio`,
    lien vers la page du titre), et le Master n'est plus « Terminé » tant qu'il en reste (« 2 titres encore sans
    audio », `MasterFacts.withoutAudio`).
  - Distribution : en mode avec sorties de titres, un titre actif sans sortie empêche « Terminé » (« 2 titres
    encore sans sortie »).
  - Vue d'ensemble et clôture du projet suivent, puisqu'elles lisent ces états.
- **Pour Sacha** : `lib/workflow-status/load.ts` et `rules.ts` (champ facultatif `withoutAudio`, lecture des titres
  et du mode de sortie dans `distributionFacts`), `lib/legal/readiness/queries.ts` (branche collectif seulement).
  Rien ne change pour un projet simple.
- Vérifié dans Chrome, avant et après, avec Lina Haddad :
  - « Assurance 30 » (Contenu · PDS Mic, 3 sorties de titres) : « Attendent leur source » passe de 2 à 6 ;
    « Prêt pour la sortie » passe de 13 blocages, dont un faux « Sortie enregistrée », à 18 contrôles propres à
    chaque sortie. Une date forcée sur Néons le temps d'une capture ne lève que son contrôle de date.
  - « Micro test » (Musical · Compilation, 1 sortie de titre) : Master et Distribution passent de « Terminé » à
    « En cours » ; « Attendent leur source » passe de 0 à 2 ; plus besoin de la dérogation sur « Sortie
    enregistrée ».
  - « Lueur test » et « Minuit pile » : inchangés. Aucune erreur dans la console.
- Attention en vérifiant : le cache des vues (`byProjectVersion`) sert encore 5 min un état calculé par l'ancien
  code.

## PDS Mic : suite du test de parcours du 26/11, création d'un collectif et corrections (27/11/2026)

Suite de `docs/pds-mic-rapports/test-parcours-26-11.md`, avec les décisions de Maël du 26/11 (elles remplacent celles du
23/11 dans `docs/pds-mic-resume.md`).

- **Migration `20261126180101_collective_creation_credits.sql`, à pousser par Sacha** (test
  `collective-creation-credits`, 17) :
  - **M2** : à la création, un invité déjà crédité sur un titre choisi reçoit sa participation sur ce titre, sans titre
    « à nommer » ; seul un invité crédité sur aucun titre choisi en reçoit un ;
  - **M3** : chaque titre choisi crédite l'artiste principal en tête et ses invités en featuring (« PDS feat. Tavio
    Marlan »), sans doublon ni retrait ; un master aussi dans un projet simple reste tel quel (décision 10) ;
  - **M6** : la sortie d'un titre naît datée de l'échéance du projet, puis garde sa date (modifiable dans « Sorties »).
  - Appliquée sur la base de dev le 27/11 avec les 13 migrations de Sacha des 23-24/11 qu'elle n'avait pas. Les 17
    tests voisins (création, titres, participations, sorties, Distribution, deals) passent sur cette base.
- **M4** : le Brief de cadrage et le Plan du projet d'un collectif comptent tous les titres actifs, avec ou sans master
  (« pas encore d'audio »).
- **M7** : la sortie d'un titre prend la pochette livrée par la Production quand elle couvre le titre ; sinon celle du
  Catalogue, comme avant. Un dossier déjà validé garde la pochette avec laquelle il l'a été (décision de Maël du
  27/11) : la pochette de la Production ne vaut que pour un dossier pas encore validé ou une nouvelle version
  (`frozeCatalogCover` sur la dernière version, approuvée et pas remplacée).
- **M8** : « Confirmer pour les N titres » sur « Contrats du titre » : ce titre avec ses cases, les autres titres non
  confirmés avec les quatre types ; chacun garde sa confirmation et « Modifier ».
- **M9** : la page de l'ingénieur d'un collectif nomme les titres du dossier (« dossier du mix de Echo test »).
- **M10** (commit à part, `bf385201`) : sans `?sortie=`, la Distribution d'un collectif ouvre sa seule sortie, sinon la
  sortie où une étape attend le lecteur, et le fil propose les autres.
- **M12** : chaque sortie active d'un collectif est un parcours de Distribution : ses « À vous » comptent dans le menu,
  et la Vue d'ensemble montre la carte de la sortie en cours (« Distribution · Néons »).
- **Juridique d'un invité** : après « Pas d'accord nécessaire », le plan ne propose plus son contrat (même choisi avant
  le lancement), une action déjà stockée passe en « fait » sans attendre de fiche, et « Prêt pour la sortie » lit son
  contrat comme réglé ; le Suivi du collectif liste aussi les invités dans « Projet ».
- **Pour Sacha** (code touché, collectifs seulement sauf mention) :
  - Cadrage : `lib/framing/knowledge.ts`, `lib/framing/assess.ts`, `lib/plan/propose.ts` (`masterCount` lit les
    masters du projet), `lib/i18n/fr/framing-intel.ts` ;
  - Distribution : `lib/distribution/sources.ts`, `readiness.ts`, `checks.ts`, `delivery-file.ts`,
    `journey-context.ts` (sorties de titre seulement) ;
  - Juridique : `lib/legal/plan/proposal.ts`, `plan/queries.ts`, `plan/board.ts`, `tracking/queries.ts`,
    `readiness/controls.ts`, `journey-context.ts`, `forms/queries.ts` (`noAgreementContacts`). Ces règles valent aussi
    pour un projet simple qui a un « Pas d'accord nécessaire » : son contrat n'est plus proposé ni compté « À créer » ;
  - parcours et cartes : `lib/journey/distribution.ts`, `lib/journey/types.ts` (`RELEASE_PART`), `lib/overview/cards.ts` ;
  - Master : `lib/master-workflow/transmission-types.ts` (`subject`, facultatif), `transmission-actions.ts`,
    `components/master-workflow/public-cards.tsx`.
- **Vérifié dans Chrome** (avant → après) :

  | Projet | Écran | Avant | Après |
  |---|---|---|---|
  | « Collectif test 27-11 » (créé dans l'app, Musical · Compilation, « Rivage test » de Tavio Marlan + Lila Vega sans titre) | Titres (M2) | — (au 26/11 : un titre « à nommer » en plus pour l'invité crédité) | Tavio Marlan sur « Rivage test », Lila Vega sur « Titre de Lila Vega (à nommer) », rien d'autre |
  | | Catalogue « Rivage test » (M3) | « Tavio Marlan » | « PDS feat. Tavio Marlan » |
  | | Brief de cadrage et Plan (M4) | (au 26/11 : titres avec master seulement, « 1 titre sans master final ») | « Rivage test · Titre de Lila Vega (à nommer) », « 2 titres sans master final » |
  | | Sorties au lancement (M6) | (au 26/11 : « À fixer ») | « Rivage test · 7 mai 2027 · Prévue » |
  | | Contrats du titre (M8) | un « Confirmer » par titre | « Confirmer pour les 2 titres » : Rivage test sans Édition (décochée), l'autre titre avec les quatre |
  | | Mixage et page de l'ingénieur (M9, ingénieur « Ingé test M9 » sans adresse : lien copié, aucun e-mail) | (au 26/11 : « dossier du mix de Micro test ») | objet « « Rivage test » : votre dossier de mix », message et carte de la page `/c/` : « voici le dossier du mix de « Rivage test » » |
  | « Assurance 30 » | Menu et Vue d'ensemble (M12) | Distribution sans compte | Distribution « 3 », carte « Distribution · Néons · À vous : confirmer les paramètres de distribution » |
  | | Contrats du titre (M8) | « Confirmer les contrats nécessaires » seul | plus « Confirmer pour les 7 titres » (non cliqué) |
  | « Micro test » | Prêt pour la sortie | « Contrat de Elio Danvers : À créer » | « Pas d'accord nécessaire », compté fait |
  | | Suivi juridique, « Projet » | Karim Haddou, Bastien Coll | Elio Danvers, Karim Haddou, Bastien Coll |
  | | Menu Distribution (M12) | sans compte | « 2 » |
  | | Dossier de livraison, V1 validée (M7) | après la première correction : « Pochette · v1 · livrée par la Production », « Le dossier ne correspond plus à la source » | garde « pochette-micro.png » (fichier du titre), sans écart ; la pochette de la Production vaudra pour la V2 |
  | « Lueur test » | Menu, Prêt pour la sortie | Master et Distribution « Terminé », 8 sur 14, 0 blocage | identique |
  | « Minuit pile » | Menu, Prêt pour la sortie | pas encore calculé (plan juridique pas lancé) | identique |

- **Limites** :
  - les documents figés gardent leur texte : Brief de cadrage V1 et Plan lancé de « Micro test » (« 1 titre sans
    master final », `project_plan_items.why`), Brief de sortie V2 ;
  - « Micro test » garde l'action « Faire signer un contrat à Elio Danvers » stockée « bloquée » au lancement (le
    « Pas d'accord nécessaire » datait d'avant) : le tableau du plan la range en « fait », mais une révision de la
    Stratégie la lirait encore. Laissée en place (Maël, 27/11) : la retirer demanderait de reconfirmer « Contrats des
    intervenants », qui bloque sur C9 bis du rapport (bug du formulaire, pour Sacha) ;
  - M9 : un dossier déjà transmis garde le nom du projet ; l'en-tête de la page de contact `/c/` nomme toujours le
    projet (« « Collectif test 27-11 » · Ingé test M9 », SQL `get_contact_page`) ;
  - le Mixage n'offre « Copier le lien » que pour un ingénieur sans adresse : avec une adresse et le SMTP actif, la
    transmission envoie l'e-mail elle-même ;
  - le Cadrage cite les titres sans master, mais pas encore leur invité parmi les personnes (Lila Vega).
- **Données de test laissées** : titre « Rivage test » au Catalogue (« PDS feat. Tavio Marlan »), projet « Collectif
  test 27-11 » (Cadrage fait avec des « Non applicable », plan lancé, contrats des deux titres confirmés, source
  « rivage-maquette.wav », Brief Master enregistré, dossier de mix transmis par lien privé à « Ingé test M9 », contact
  du Réseau sans adresse e-mail, avec une dérogation pour les pistes séparées).

## Contrats : écrire le contrat sur sa page, comme son PDF (25/11/2026, branche `pre-prod`)

Demande de Sacha : « là actuellement on crée avec un text field avec des variables, ça fait trop développeur, je voudrais
qu'on voie directement le contrat en PDF avec les variables » (suite du retour d'Ibé du 18/11 : « recevoir le modèle en
PDF, pas un truc avec les écritures »).

- **Une seule mise en page** : `lib/legal/contracts/document-layout.ts` (client-safe : `bodyHtml`, `templateBodyHtml`,
  `documentCss`, `sheetCss`, `fieldLabelOf`, `escapeHtml`) sert le PDF, l'aperçu d'un modèle et l'éditeur ; le gras ajouté
  seul (titres d'articles, lignes en capitales) porte `data-auto` et est relu comme du texte simple.
- **`DocumentEditor` + `DocumentEditorToolbar`** : le contrat s'écrit sur sa page A4 (Arial 10 pt justifié, articles),
  valeurs en blancs libellés comme dans le PDF, gras et souligné réels ; barre Gras, Souligné, « Insérer une information »
  (menu groupé, seulement pour un modèle) ; Entrée = paragraphe, Maj+Entrée = ligne ; collage Word garde gras et
  souligné ; pas d'italique.
- Utilisé par `TemplateForm` (nouveau modèle, nouvelle version) et par « Modifier une clause » (`ReviseDocumentButton`) ;
  le texte d'un fichier importé n'est plus replié derrière « Afficher le texte », valeurs repérées surlignées.
- Supprimés : `TemplateBodyEditor`, `field-chip.tsx` ; `DropdownMenuGroup` ajouté à `ui/dropdown-menu.tsx`.
- **Aucune migration** : le texte stocké ne change pas (`**gras**`, `__souligné__`, `{{champ}}`).
- **Suite du même jour, après un essai de Sacha** :
  - **Un Word importé garde sa mise en page** (`source-text.ts`, `docxText`) : chaque paragraphe Word = un paragraphe
    du contrat (sauf si l'auteur sépare déjà ses blocs par des paragraphes vides : une adresse reste groupée), gras et
    souligné des runs repris en marques ; avant, tout devenait un seul bloc collé.
  - **Un fichier déposé sur la page** est importé comme par « Importer un fichier » (`DocumentEditor onFile`,
    `TemplateSourceHandle.read`) ; avant, le dépôt ne faisait rien.
  - **Trois informations** : « Date de naissance », « Lieu de naissance » (`personne.date_naissance` /
    `lieu_naissance`, lues dans la fiche, « Sans objet » pour une société) et « Date du contrat » (`contrat.date`, le
    jour où le contrat est préparé, en toutes lettres, source `document`). La fiche de renseignements demande la date et
    le lieu de naissance (v3, facultatifs).
  - **Lignes à remplir repérées par leur place** (`value-patterns.ts`, `blanksByPlace`) : « né(e) le ____ », « à ____ »
    juste après, « Fait à …, le ____ » ; une suggestion porte un `context` (motif du texte qui précède, `ExcerptAt`)
    respecté par le comptage, le surlignage, Remplacer et Annuler ; « Ligne à remplir » dans la liste.
  - **Nom, type, rôles et langue pré-remplis par le code** (`template-about.ts`) : le titre du contrat (première ligne
    en capitales ou en gras) donne le nom et le type, le type les rôles, les mots les plus courants la langue ; PO ne
    complète que ce qui reste vide. Ce que PO a repéré passe au-dessus de la page (son avertissement était invisible
    sous le contrat).
  - Constaté en local : la clé Mistral n'a plus d'abonnement (« You need a subscription to access this API »), PO ne lit
    plus les contrats en local ; Claude en prod.
  - **Liste « Ce que PO a repéré » supprimée** (Sacha, même jour) : les valeurs repérées sont remplacées et
    surlignées dans la page ; un clic sur l'une ouvre un petit menu (changer d'information, « Remettre « … » »,
    « Retirer », `DocumentFieldPopover`) ; un contrat collé en entier est lu comme un import ; PO en échec = un toast.
  - **Un modèle s'ouvre en modale depuis la liste** (Sacha, même jour : « je veux pas que ça ouvre une page ») :
    `TemplateDialog` (état, « Valider », le document) ; la page du modèle reste pour les liens de PO et de la demande.
  - **La typo du contrat reprise** (Sacha, même jour) : la police la plus utilisée d'un Word (`docxFont`, styles et
    thème compris) ou d'un texte collé (`pastedFontOf`) devient celle du modèle (`contract_templates.font`, migration
    `20261125200101`), dans la page, l'aperçu et les PDF de tous les contrats faits avec lui. Une police Microsoft passe
    par sa jumelle libre aux mêmes métriques (Calibri → Carlito, Cambria → Caladea, Times New Roman → Tinos, Arial →
    Arimo…, `document-fonts.ts`), chargée depuis Google Fonts ; une police inconnue garde l'Arial par défaut. Le pied de
    page du PDF reste en Arial. Vérifié : PDF imprimé en Tinos, détection sur trois Word de test.
  - **Plus d'icône devant les modèles** dans la liste ; **« Nouveau contrat › Créer un modèle réutilisable »** ouvre le
    formulaire du modèle dans la même fenêtre (plus de renvoi vers la page des modèles), proposé seulement à qui écrit
    les modèles (`manage_legal`) ; enregistré, il rejoint Contrats › Modèles, à valider (Sacha, même jour).
  - **« Nouveau contrat » refait, tout dans la fenêtre** (Sacha 26/11 : « la création d'un contrat est bizarre ») :
    deux choix au lieu de trois. **« Déposer un contrat existant »** : le fichier d'abord (PDF ou Word, lu par
    `/api/contracts/import-text`, une route car un PDF dépasse la limite d'1 Mo d'une server action), puis le formulaire
    rempli par le code (`lib/contracts/import-prefill.ts` : titre = première ligne qui commence par « Contrat »,
    « Licence », « Agreement »…, sinon le nom du fichier ; type par mots-clés ; artiste et projet seulement si un seul
    nom connu apparaît), le fichier rangé en brouillon du contrat, puis sa page s'ouvre (`ContractImport`).
    **« Partir d'un modèle »** (`manage_legal`) : le projet (déjà connu depuis son Juridique), puis ses « Contrats à
    prévoir », le tableau même du Plan d'action (`ProjectContractsPick` → `MappingPanel`, lu par
    `loadProjectContracts`) : « Générer » ou, sans modèle adapté, « Nouveau modèle de contrat » demandé pour la
    personne et repris pour elle une fois validé ; le tableau se relit après chaque changement (`onChange`). Le choix
    « Créer un modèle réutilisable » est retiré (Contrats › Modèles le garde) ; la fenêtre ne s'élargit que pour le
    tableau ; sans `manage_legal`, on arrive directement au dépôt du fichier.
  - **Le contrat déposé à côté de ses champs** (retour de Sacha du 26/11, `docs/bonnes-pratiques/retours-design.md`) :
    - fenêtre `document` (1280 px) ;
    - le PDF dans le lecteur du navigateur, le Word en son texte sur la feuille du contrat et dans sa police
      (`ContractFilePreview`) ;
    - à droite, `ContractForm existing`, sans Échéance ni Notes ;
    - sur téléphone, les champs d'abord, le contrat dessous ;
    - `FilePickField`, dans toute l'app : le fichier choisi remplace la zone de dépôt par une ligne avec « Remplacer » ;
    - plus de phrase sous « Nouveau contrat » ;
    - dates du formulaire de contrat sur toute leur colonne ;
    - « PDS Records » n'est plus pris pour l'artiste « PDS ».

    Vérifié dans le navigateur : Word, PDF, remplacement, Annuler, téléphone (cadre de 390 px), enregistrement jusqu'à la
    page du contrat, « Importer un contrat » d'un deal.
  - **« Partir d'un modèle » et la fenêtre d'un modèle** (retours de Sacha du 26/11, `docs/bonnes-pratiques/retours-design.md`) :
    - le choix en `SegmentedControl`, le dépôt choisi d'office ;
    - « Partir d'un modèle » : les seules personnes qui ont encore besoin d'un contrat, chacune avec son modèle et
      « Créer le contrat » (`ProjectContractsToCreate`). Le tableau du Plan d'action n'y est plus ;
    - le menu « Contrat » : « Aucun modèle pour ce rôle », « + Nouveau modèle de contrat » en bout de liste
      (`OptionSelect action`, `NewTemplateDialog`) ;
    - formulaire d'un modèle : le contrat à gauche, les informations à droite ;
    - fichier source en `ChosenFileRow` ;
    - guide de PO : « Nouveau contrat », et « Générer un contrat, c'est l'envoyer ? ».
    - réponses de Sacha à trois doutes : la vue d'un modèle passe aussi en deux colonnes (`TemplateView head`) ;
      « Importer un contrat » d'un deal prend l'écran du dépôt (`ContractImport known onSaved`) ; la liste de
      tout menu s'ouvre sous son champ (`SelectContent`).
    - dates d'un contrat déposé lues par le code (`lib/contracts/import-dates.ts`) : début, fin (ou durée), jour de
      signature ; « Déjà signé » (`AlreadySignedField`) le fait entrer en « Signé » (SQL `record_signed_contract`,
      migration `20261126170101`, appliquée en local seulement) avec son fichier rangé comme signé
      (`fileImportedContract`).
- Reste : vérifier dans un vrai Chrome la frappe et le collage depuis Word, et l'import d'un Word en Times ou Calibri
  (`contrat_test_times.docx`) ; une clé d'IA locale valide ; pousser la migration `20261125200101` en prod.

## Le « + » : créer depuis n'importe quelle page (27/11/2026, branche `pre-prod`)

Demande de Sacha : un bouton toujours là pour une nouvelle conversation, écrire un mail, ajouter une dépense…
Cadrage et décisions : `docs/DESIGN.md` § 4 « Coquille », `docs/ARCHITECTURE.md` § 3.

- **Six actions**, filtrées par droit côté serveur (`lib/shell/quick-actions.ts`) : Nouvelle conversation (fenêtre de
  PO, sans dictée), Écrire un mail, Ajouter une dépense (le projet de la page visé d'avance), Nouvelle réunion,
  Nouveau contact, Nouveau deal. « Nouveau projet » écarté par Sacha (son bouton existe).
- **Deux portes, une liste** : le « + » (en tête de la barre, à gauche du bouton qui la replie ; repliée, sous la
  loupe ; téléphone, dans l'en-tête à la place de « + Dépense ») et le groupe « Créer » du ⌘K.
- **Touche N** : C était déjà la capture d'une zone pour un retour.
- Chaque action ouvre le vrai formulaire de sa page et finit pareil (`components/shell/quick-create/`) ; options du
  deal lues par une nouvelle server action (`loadNewDealOptionsForReader`).
- Guide de PO : sujet `quick-create`.
- Vérifié dans le navigateur (`pnpm start`, compte business manager local) : menu, les six fenêtres, N, ⌘K vide et
  filtré (« dep »), Entrée, barre repliée, téléphone. **Non vérifié** : la dépense visée d'avance sur une page de
  projet (aucun compte local avec un projet ne se connecte : `admin@pds.test` est rattaché à « PDS (local) »).

## Retours de Maël sur deux parcours complets : les quatre bloquants (27/11/2026, branche `pre-prod`)

Test de Maël (« Lueur test », single ; « Micro test », collectif), vérifié point par point dans le code et dans
Chrome avant de corriger.

- **Single : « Créer le titre » perdait le titre** : le brouillon ajoutait `?draft=` à l'adresse, la création du
  titre re-rendait la page et la clé du formulaire changeait, qui repartait du brouillon d'avant le titre.
  `CreateProjectFormHost` garde le formulaire pour le brouillon qu'il a lui-même créé. Vérifié dans Chrome.
- **Valideur du Brief de sortie sans recours** : « Retirer <Nom> » à côté de « Relancer » (directeur créatif
  seulement, jamais la direction) ; retiré de l'équipe = retiré des valideurs ; version validée si plus personne
  n'est attendu. Même geste pour le Plan de sortie et le Dossier de presse. Migration `20261127190101`. Vérifié dans
  Chrome (vu comme Lina) et en transaction annulée.
- **Livrable ajouté en Conception, jamais en Production, puis en double après une V2** : le livrable que la
  Stratégie ajoute reprend le besoin « à qualifier » du même titre, avec sa fiche et son transfert. Migration
  `20261127190201`. Vérifié en transaction annulée ; le parcours complet dans le navigateur reste à rejouer.
- **Écrans pas à jour** : `strategy_document_reviews` signale maintenant ses changements au cache (la décision du
  valideur restait « En attente » chez lui) ; une vue nulle n'est plus écrite dans `project_view_cache` et un lot
  refusé n'empêche plus les suivants. Les trois autres cas de Maël (« Maintenant » après le lancement du plan,
  « 0 contrôle sur 6 » de la Distribution, « Validation en cours… » du mix) n'ont pas de cause trouvée dans le
  code : à rejouer avec `PERF_TRACE=1`.

## Paramètres › Raccourcis clavier (27/11/2026, branche `pre-prod`)

Demande de Sacha : une page des Paramètres pour changer les raccourcis de l'app.

- Quatre raccourcis, à chacun : Rechercher (⌘K), Créer (N), Ouvrir PO (Espace Espace), Capturer une zone pour un
  retour (C). Page `/app/settings/raccourcis` (Paramètres › « Modifier les raccourcis ») : « Modifier » attend la
  touche, refus avec sa raison (conflit, touche du navigateur, touche impossible), « Rétablir ».
- Migration `20261127200101_account_shortcuts` (table `account_shortcuts`, RLS : son propre compte ; test pgTAP).
- Un seul hook d'écoute (`useKeyShortcut`) pour les cinq écoutes de l'app (recherche, recherche de Finance, « + »,
  PO, capture) ; toutes les touches à l'écran suivent le choix (`ShortcutKeys`).
- Guide de PO : sujet `shortcuts`, Paramètres et « + » mis à jour.

## Calls → Calendrier + Notes (27/11/2026, branche `pre-prod`)

Demande de Sacha : « nos calls sont que sur la page Calls ; je voudrais que la page Calls soit que un
calendrier et les transcriptions / comptes rendus sur une nouvelle page Notes, pour séparer les deux » ;
après l'analyse d'Accordee : une page Notes et le Calendrier (« Calls » gardé en titre pour le projet,
finalement aussi renommé Notes), avec des notes qu'on peut écrire sur un projet. Ticket :
`.tickets/2026-11-27-calls-notes/TICKET.md`.

- **Navigation** : l'entrée « Calls » devient **Notes** ; « Calendrier » garde son nom et devient le seul
  calendrier. `/app/calls` redirige vers `/app/notes`, `/app/calls?display=calendar…` vers le Calendrier,
  `/app/projects/<p>/calls` vers `/notes`. Les pages d'un call ne bougent pas et allument Notes.
- **Calendrier** : « Nouveau call » en bouton principal, **une seule ligne d'outils** (Semaine / Mois,
  bouton ; « Tout / À vous » retiré, retours de Sacha), colonne de droite dès `xl` : mini-mois (`?mini=`) et « À venir ».
- **Notes** (`/app/notes`) : onglets Toutes / Calls / Écrites / À compléter avec nombres, recherche **dans le
  texte** (titre, compte rendu, transcription, note), filtres Projet et Personne, fiches latérales
  (`CallSheet`, `NoteSheet`).
- **Notes écrites** : table `notes` + RPC `search_notes`, 24 tests pgTAP. Lue par qui voit le projet (sans
  projet : toute l'équipe), écrite par tout membre qui voit le projet (**exception voulue** à « seul le
  responsable écrit dans un projet lancé », Sacha 27/11), modifiée et supprimée par son auteur. « Nouvelle
  note » dans le « + » et le ⌘K.
- **Projet** : la section « Calls » du Pilotage devient « Notes » (+ onglet « À venir », « Nouveau call » et
  « Nouvelle note » dans l'en-tête).
- **Composants** : `NotesListView`, `NotesList`, `NotesTable`, `NoteSheet`, `NoteForm`, `NewNoteButton`,
  `NoteMenu`, `NoteProjectPill`, `NotesPeople`, `CalendarSide`, `MiniMonth`, `UpcomingCalls` ; props
  `CalendarToolbar views` / `action`, `EmptyState body` facultatif, `SearchableList extraMatch` /
  `onQueryChange`, `NAV_ITEMS alsoActiveOn`, `NewMeetingButton label`, `variant` de `CreateCallForm` et
  `NewNoteButton`. Supprimés : `CallsListView`, `CallsList`, `CallsTable`.
- **Migration** : `20261127180101_notes` (en local seulement ; à vérifier avec `db push --dry-run` avant toute
  fusion dans `main`).
- **Guide de PO** : sujet `calls` devenu « Notes » (page, onglets, recherche, droits des notes écrites), sujets
  Calendrier (planifier un call) et « + » (Nouvelle note) mis à jour.
- **Notes liées et note-document** (Sacha, 27/11, d'après Accordee) : colonne et filtre « Lié à » (`?link=`) ; une
  note se lie à **un** projet, deal ou contrat (pas de devis : on lie au projet), lue selon ce lien (migration
  `20261127210101_notes_links`, 37 tests pgTAP) ; « Nouvelle note » ouvre une note vide en panneau latéral
  (« Lier à… », titre en grand, texte), **enregistrée seule** à chaque pause, modifiée sur place par son auteur ;
  `NoteForm` et `NoteProjectPill` supprimés (`NoteLinkPill`, `NoteLinkMenu`, `NoteDocument`, `NoteEditor`,
  `NewNoteSheet`, `useNoteAutosave`).
- **Reste** : PO ne lit pas encore les notes écrites (outil `read/`, ticket suivant) ; parcours à vérifier dans le
  navigateur par l'équipe.

## Paramètres en pages, double barre (27/11/2026, branche `pre-prod`)

Demande de Sacha : « tout est dans un seul endroit, fais une double side bar et rajoute des pages », d'après les
réglages d'Accordee.

- Seconde colonne « Paramètres » (barre principale repliée), une page par sujet : Utilisation de PO, Apparence (thème
  et style, nouvelle page), Notifications (navigateur, nouvelle page), Raccourcis clavier, Connexions ; pour la
  direction : Coordonnées de PDS, Distribution. Onglets sur téléphone. `/app/settings` mène à la première page.
- ⌘K : un filet entre les groupes de résultats (« Créer » / « Pages »…), dans le ⌘K de l'app et celui de Finance.

## Titres par artiste : un fait par colonne, fiche latérale (27/11/2026, branche `pre-prod`)

Sacha (designer) jugeait le tableau « Titres » par artiste d'un collectif mal designé : plusieurs infos par case, deux
styles d'état, crayons et « Nommer » dans les cases, « Featuring » sur chaque ligne, contact vide en icône, chiffres en
chasse fixe, pas d'icône d'en-tête. Sans migration.

- **Remplace les choix du 23/11 et du 25/11** : « titre sous le nom » et « deux lignes par case » (Maël), Statut en
  tag (Maël), contact et note modifiables sur place (Ibé 18/11, remplacé par son « pas de tableau pour modifier » du
  22/11 et la règle « un fait par colonne » de Sacha du 25/11).
- **Colonnes, avant** : Artiste (nom · rôle, titre et « Nommer », ⚠) | Statut (tag) | Contact (rôle, nom, numéro,
  crayon) | Accord (étape, « Call à caler ») | Taux | Fiche de renseignement | Contrat | Mix | Sortie (menu sur place) |
  Distribution | Beatmaker | Note (deux lignes, modifiable) | « ⋯ ». **Après** : Artiste (nom, ⚠) | Rôle (si les rôles
  diffèrent) | Titre | Statut | Contact | Téléphone | Accord | Taux | Fiche | Contrat | Mix | Sortie | Distribution (si le
  workflow existe) | Beatmaker | Notes (une ligne coupée) | « ⋯ ». Chacune avec son icône ; conditions d'affichage
  inchangées (deals, Juridique, Distribution, notes). Aucune colonne retirée.
- **États en point + mot partout** (`StatusBadge` sans `tag`) ; « A refusé » passe en danger (`participationStatusTone`).
  Téléphone et Taux dans la police du texte.
- **Rien ne se modifie dans les cases** : le nom ouvre `TitleArtistSheet` (fiche latérale du modèle Réseau, ↑ ↓,
  `?ouvrir=`) : Titre (« Nommer », Renommer, Mix, Sortie modifiable, Distribution, Beatmaker), Statut, Contact
  (« Appeler », « WhatsApp », modifier / rattacher au Réseau), Accord (« Caler le call »), Juridique (alertes en toutes
  lettres), Notes. Le « ⋯ » de la ligne garde ses gestes. Les boutons Appeler / WhatsApp, retirés du tableau le 25/11,
  reviennent dans la fiche seulement.
- **Largeur** : le tableau garde toutes les colonnes de l'Excel, il défile dans son cadre (Artiste et « ⋯ » fixes, sans
  ombre, fondu à droite pour un lecteur) ; aucune colonne cachée sur bureau, largeurs calées pour qu'aucun en-tête ne
  soit coupé. Une ligne par enfant du tableau : le tri par en-tête marche maintenant sur ce tableau.
- **Récap compact** (Vue d'ensemble, page d'un titre) : mêmes cellules (Artiste, Titre, Statut, Accord, Fiche, Contrat,
  Mix), sans « Call à caler » sous l'Accord ; le nom ouvre « Titres » sur la fiche de l'artiste.
- **Découpage** : `titles-board.tsx` (1 616 lignes) devient `titles-board.tsx`, `board-rows.ts`, `board-columns.tsx`,
  `board-cells.tsx`, `board-table.tsx`, `board-cards.tsx`, `board-artist-cell.tsx`, `board-row-menu.tsx`,
  `title-row-menu.tsx`, `use-title-actions.ts`, `title-dialogs.tsx`, `titles-filter.tsx`, `title-artist-sheet.tsx` et ses
  blocs ; `recap-edits.tsx` perd les éditeurs de case (`ContactFacts`, `NoteLine`) au profit de `ContactDialog`
  (`recap-contact-dialog.tsx`, `recap-contact-forms.tsx`) et `NoteDialog`. `lib/utils/phone.ts` (`telHref`,
  `whatsappHref`).
- **Pour Sacha** : `components/ui/table-sort.tsx` et `data-table.tsx` : `SortableHeadLabel` reçoit la clé de l'icône et
  non le composant, pour qu'un tableau rendu côté serveur puisse donner `DataTableHead icon` (le récap compact plantait
  sinon) ; rien ne change à l'écran ailleurs.
- Vérifié dans Chrome sur « Assurance 30 » (vu comme Lina Haddad, fenêtre de 1 440 px : la fenêtre n'a pas pu être
  réduite à 1 280 px) : aucun en-tête coupé, défilement dans le cadre avec Artiste et « ⋯ » fixes, fiche ouverte par le
  nom, ↓ vers l'artiste suivant, « Nommer » ouvert par-dessus la fiche (annulé, rien écrit), tri par Statut, cartes à
  380 px de tableau, récap de la Vue d'ensemble et son lien `?ouvrir=` ; aucune erreur dans la console.
- Icônes de colonne sur les 53 tableaux qui n'en avaient pas (Sacha, 27/11) : chaque `DataTableHead` à libellé porte sa clé de
  `columnIcons` (même clé pour la même sorte de colonne) ; clés ajoutées `amount`, `metric`, `target`, `link`, `item` ; seule
  `AnswerTable` de PO (en-têtes écrits par le modèle) n'en a pas.

## Collectif : entrée des modules par la liste des titres, titre gardé d'un module à l'autre (28/11/2026, branche `pre-prod`)

Sacha, après le proto « Entrée du Master » (artefact, variante « Liste des titres » retenue) : cliquer « Master »
dans un collectif ouvrait une étape d'un titre choisi par le code ; puis « quand je suis sur un titre dans le Master
et que je vais sur Juridique, je reste sur ce titre ». Sans migration.

- **Entrée par la liste** : `/master` d'un collectif = `MasterTitlesPage` (titres, étape, « À vous », Brief et
  « Demander des fichiers » en tête) ; `/legal` = `LegalScopesPage` (« Projet » puis chaque titre) ; `/release` =
  la sortie du titre nommé, sinon la seule, sinon « Sorties ». Un seul titre : directement son étape. Le menu du
  projet pointe sur ces pages pour un collectif ; le crumb du module y revient.
- **« Où en sont les titres » sous chaque étape du Master retiré** (`TitlesOverview` supprimé) : la liste d'entrée le
  remplace ; « Demander des fichiers » y passe.
- **Titre gardé** : depuis l'étape d'un titre (ou sa page « Titres › X »), « Master », « Juridique », « Distribution »
  du menu ouvrent ce titre (`?titre=` / `?sortie=` dans le lien, `title-carry-rules.ts`) ; titre abandonné ou
  compilation : la liste.
- Guide de PO (`workflows.ts`), `docs/VISION-UX.md` (nouvelle règle), `DESIGN.md`, `ARCHITECTURE.md`, `COMPOSANTS.md`.
- **Reste** : passage navigateur (l'extension Chrome ne chargeait pas le serveur local) ; la Distribution allume
  l'entrée « Sorties » du menu quand elle ouvre la liste des sorties.
- **Même jour, « Son attendu »** (Sacha : « je dois faire quoi pour son attendu ? ») : un titre pas encore au
  Catalogue dit maintenant son geste dans la liste du Master, « Rattacher au Catalogue » (« À vous » pour le
  responsable), et son nom ouvre cette étape du Juridique.
- **Même jour, « Rattacher au Catalogue » refait** (Sacha : « il est vraiment moche ») : une question, « Ce titre
  est-il déjà au Catalogue ? », deux cartes ; « Oui » ouvre le choix du titre (bouton seul, plus d'« Annuler »),
  « Non » le dépôt de l'audio sur place (plus de sortie vers la fiche du Catalogue). Plus de pastille du titre avant
  le h1 des étapes d'un titre au Juridique : le fil d'Ariane le nomme. « Contrats du titre » reste en cours à côté :
  la confirmation des contrats nécessaires (§ 3.4 d'Ibé) ne dépend pas du master.

## Audit des parcours d'un collectif : premier lot de corrections (28/11/2026, branche `pre-prod`)

Sacha : « vérifie tous les pages du parcours … s'il y a des trous comme ceux qu'on vient de voir, des problèmes de
design et fluidité ». Trois revues du code (Master, Juridique, Distribution et Titres) : 34 trous. Corrigés, sans
migration :

- **Juridique** : après « Rattacher au Catalogue », plus de « Terminé » trompeur (étapes « Créditer les auteurs » /
  « Ajouter au plan », actions du titre ajoutées au plan au rattachement, ouverture de la suite) ; étapes propres d'un
  titre « À vous » pour le responsable ; suite ouverte après la confirmation des contrats et après « Ajouter au plan »
  (toast) ; étapes obsolètes comptées comme finies partout ; liste avec les invités et « (abandonné) » ; Fiche et
  Contrat de « Titres » ouvrent la démarche dans le titre.
- **Master** : les liens gardent le titre (points bloquants, voix, Distribution) ; titre inconnu → entrée du Master ;
  Mixage d'un titre ajouté après le Brief fermé tant que sa source n'est pas confirmée ; factures et messages de
  l'ingénieur plus répétés sur chaque titre.
- **Distribution** : jamais la sortie d'un autre titre (titre sans sortie → « Sorties ») ; plus de sortie choisie par
  le code dans les étapes ; sortie archivée sans « À vous » ; bouton « Sorties » retiré de l'en-tête ; « Voir » sans
  lien et en contour.

**Reste, à trancher ou plus lourd** (détail dans le bilan de la session) : dossier du mixeur figé à l'envoi (titre
ajouté après, jamais mixable), Brief ouvert ou fermé selon le titre, envoi bloqué par la source d'un autre titre,
bandeau après un geste sans le titre, sélecteur du Master « fait » trop tôt ; titre abandonné qui garde ses démarches
et son contrat, invité ajouté après le lancement « Terminé » sans contrat, « En attente de l'accord » sans qui ni où ;
master provisoire jamais nommé (migration), « Avec la compilation » pour un titre qui n'y est pas, clôture avec
réserves en trois états, « Sortie : Non » sans effet (Ibé), « Distribution » qui allume « Sorties ».

## Audit des parcours d'un collectif : second lot (28/11/2026, branche `pre-prod`)

Sacha : « fais tout ce qui est le plus logique pour toi ». Migrations `20261128090101_title_master_named` et
`20261128090201_distribution_open_reserves` (appliquées en local ; pré-prod et prod à pousser).

- **Master** : un titre absent du dossier reçu par l'ingénieur (ajouté après l'envoi) devient « Ajouter « X » au
  dossier de Karim » pour le responsable, l'étape le dit et propose de renvoyer le dossier (le paquet est lu dans
  `master_transmissions.package`) ; le Brief a le même état sur tous les titres ; un titre ne propose plus de
  transmettre quand l'envoi attend la source d'un autre (« Source de « B » confirmée » dans ce qui débloque) ; le
  Mixage d'un titre attend sa propre source (dans son parcours seulement) ; après un geste, la suite s'ouvre sur la
  liste des titres plutôt que sur un titre choisi par le code ; la coche du menu des titres suit leur parcours.
- **Juridique** : un titre abandonné rend obsolètes sa répartition, sa SACEM et le contrat de qui n'est crédité que
  sur lui ; un invité ajouté après le lancement garde sa démarche ouverte (« Ajouter son contrat au plan ») ;
  « En attente de l'accord de Jay sur « Néons » », statut d'attente, lien « Participations et contrats ».
- **Distribution** : un titre déjà nommé donne son nom à son master (plus de master provisoire qui bloquait la sortie,
  rattrapage des existants, « Renommer » nomme un master resté provisoire) ; « Avec la compilation » seulement en
  mode compilation, pour un titre au Catalogue ; une clôture avec réserves ouvertes n'est plus « Clôturée » ni
  « Terminé » ; l'entrée « Distribution » d'un collectif ouvre « Sorties » et s'allume dessus (l'entrée « Sorties »
  est fondue dedans) ; les titres pas encore au Catalogue y mènent à leur page.
- **« Sortie : Non » décidé le 28/11 (Sacha : « prends la décision la plus logique »)**, migration
  `20261128140101_title_release_no` : le titre ne sort pas seul. Sa sortie est archivée (lecture seule, rendue par
  « Oui » ou « À décider »), il sort de la compilation et des comptes « reste à sortir » ; « Non » est refusé une fois
  sa sortie soumise au distributeur (« release_started »). Il reste dans le Master et le Juridique.
- **Même jour** : migrations `20261128090101` et `20261128090201` poussées sur la base de pré-prod (pas la prod) ;
  le contrat d'une personne créditée seulement sur des titres abandonnés n'est plus généré, ni automatiquement ni
  par le bouton (`AgreementRow.onlyAbandoned`).

## Barre de gauche en groupes, Paramètres dans la barre (29/11/2026, branche `pre-prod`)

Demande de Sacha : « déplace la page des paramètres dans la nav, aussi je veux que tu crées des groupes de page comme
Accordee ».

- `NavItem.group` et `NAV_GROUPS` (`lib/ui/nav-items.ts`) : Accueil, PO ; Mon espace (Travail, Calendrier, Notes,
  Mails) ; Label (Projets, Sessions studio, Artistes, Catalogue, Fichiers, Repérage) ; Business (Réseau, Contrats,
  Deals, Dépenses, Finance) ; puis Équipe, Retours, Paramètres, à la suite dans la liste qui
  défile (pas fixés en bas, Sacha). Titres repliables (`NavLinks`, page d'un groupe
  replié ouverte = groupe rouvert), filet entre les groupes en barre repliée ; une page = `NavLink`.
- Paramètres retiré du menu du compte et du pied du menu sur téléphone ; ⌘K et raccourcis le trouvent comme page.
- Guide de PO : sujet « Barre de gauche » (groupes, pied), Paramètres lu dans la barre.
- **Reste** : passage navigateur (serveur local muet le 29/11, machine saturée).

## Cas limites du test « PDS Mic 31 (cas) » (29/11/2026, branche `pre-prod`)

Bugs relevés par le test des cas limites (`ux-tests/2026-11-29-parcours-complet/sessions/cas.md`), corrigés :

- **Source du Master** : après « Remplacer » ou « Importer une version », le formulaire suit la nouvelle version la plus
  récente (et repart d'elle si la version choisie est supprimée) ; « Confirmer ce fichier » ne confirme plus l'ancienne
  (`source-form.tsx`, menu remonté quand les versions changent dans `source-version-pick.tsx`).
- **Titre abandonné** : une personne seulement sur des titres abandonnés (crédit ou invité, `FormPerson.masterIds`,
  `onlyOnAbandoned`) a sa fiche et son accord barrés au Plan d'action, ne figure plus dans les lots (« Envoyer la
  fiche », « Relier au Réseau »), ni « Par artistes », ni dans ce qu'attendent les répartitions et la SACEM des autres
  titres ; rien n'est plus proposé « à ajouter au plan » pour un titre abandonné. Migration
  `20261129030101_legal_abandoned_titles_plan` : `legal_follow_sacem_items` laisse les titres abandonnés (plus de
  tâche SACEM créée pour eux), suit de nouveau à la réactivation (trigger sur `project_titles`), et l'élément
  « fiches » ne compte plus les crédits des titres abandonnés. Test `legal-abandoned-titles-plan.test.sql`.
- **« À décider » du Cadrage** : « Contrat à choisir : Léo » ouvre la carte de Léo (`?party=`) et l'amène à l'écran.
- **Contrats du titre** : chaque case n'est pré-cochée que si le titre a la personne (invité → production et droit à
  l'image, créateur crédité → édition, compositeur → beatmaker, `proposedKinds`) ; « Confirmer pour les N titres »
  enregistre pour chaque autre titre sa propre proposition.
- Clé React du Brief de cadrage (`BriefActions`).
- **Reste** (non corrigé, analyse dans le rapport) : changement d'artiste au Catalogue qui n'atteint pas les
  participations, vues servies d'avant le geste, restes en base après retrait d'une personne, décision de nature
  gardée par nom après un changement de rôle, tâches déjà ouvertes d'un titre abandonné (non closes à l'abandon).

## Ticket « PDS MIC 3 » d'Ibé (15/11/2026), 12 sujets en 11 lots (28-29/11/2026, branche `pre-prod`)

Ticket `.tickets/archive/2026-11-28-pds-mic-3/` (TICKET.md : décisions, lots, rapport). Tout est commité sur
`pre-prod`, rien n'est poussé.

- L1 6f24c3cf (08-09) : décision enregistrée par personne, fiche « envoyée » seulement avec un lien, nature d'accord.
- L2 a5813b4d (12+03) : master final reçu, départ par titre, carte audio.
- L3 94bccea2 (04-05) : confirmation par titre, SACEM par titre, règles du projet, beatmaker = compositeur.
- L4 d1fcc18e (06+10) : plan juridique par priorité et lots, trois vues, attentes repliées.
- L5 d62535b5 (07) : fiche d'intervenant conditionnelle, « Votre rôle sur le titre ».
- L6 33c2b58a (11) : répartition de l'édition en conversation guidée.
- L7 411f8ebc (02) : nature du contrat au Cadrage = décision du Juridique, responsable du dossier.
- L8 a9184556 (01) : bloc Titres de la Vue d'ensemble d'un collectif.
- L9 92b545cd : AudioFileCard partout, « Remplacer » au Catalogue, case « Instrumental ».
- L10 5d4a1d7d / L11 e3fa4a2a : Brief d'un collectif (commun + exceptions), StepDecisions, pas de compteur sur
  « À décider », StepSection dans tout le Master.
- Test du parcours complet (3 personas + cas limites, `ux-tests/2026-11-29-parcours-complet/rapport.md`) :
  correctifs 7c6ffb1b (ligne de résultat, faits sous le titre d'un module, faux « Brief changé ») et 5ea1903d
  (cas limites, section précédente).
- **Migrations locales à pousser en pré-prod puis en prod, avec l'accord de Sacha** : `20261128190101` à
  `20261128191101` (accords, départ par titre, règles juridiques, suivi SACEM, instrumental, titres du Brief,
  natures du Cadrage) et `20261129030101` (titres abandonnés).

## Blocages et gestes dans tous les parcours (29/11/2026, branche `pre-prod`)

Demande de Sacha : « chaque blocage dit quel titre / quel son et où le faire, tous les parcours fluides », puis « fait
tous les retours » de l'audit des parcours (Master 28 + 18 points, Juridique 26 + 14, Distribution / Production /
Conception 14, Marketing / Cadrage 15 ; proto « Blocages des parcours »).

- **Commun** : « Se débloque après : A, B. » (« S'ouvre après » au Marketing), prérequis joints par des virgules,
  plus d'accord cassé ; un bouton par endroit où lever le blocage (`JourneyPrereq.links`, `linkLockedSteps` sur
  tous les parcours, la chaîne suivie jusqu'à un verrou d'un autre module). Un geste n'ouvre une autre page que
  pour une étape vraiment nouvelle au lecteur (`outcome.ts` : identité d'une action sans son texte, même étape sur
  un autre titre ≠ nouvelle) ; plus de « Étape ouverte pour vous » quand on reste sur la page ; pas d'avatar pour
  « un tiers » ; pastilles de la Distribution par sortie (`ModuleAttention ofSubject`).
- **Master** : `?titre=` sur toutes les actions (Travail, accueil), titre par défaut = celui où le lecteur a un
  geste ; « Anticiper » ouvre le Mixage ; Mixage et Mastering d'un titre nomment les sources, voix et mix finals des
  autres titres qui les retiennent, avec un lien (`TitlesCallout`) ; « Contrôler le master final reçu » dans
  Travail ; master final reçu neutre sur la Source.
- **Juridique** : fiches manquantes nommées avec leur titre et un lien chacune ; « Décider l'accord de X » en tête ;
  « Ajouter au plan » par titre ; SACEM d'un tiers « Marquer comme déclarée » ; contrats manquants avec un lien
  par titre ; valider une fiche ou générer un contrat ne fait plus changer de page.
- **Distribution / Production / Conception** : le Dépôt attend le Juridique « Prêt pour la sortie » et un dossier à
  jour ; « Préparer la V(n+1) » sur chaque anomalie ; liens Master avec leur titre ; teaser → montage du clip ;
  Conception → validation du Brief de sortie ; tournage bloqué → contrats.
- **Marketing / Cadrage** : activation en attente avec ses gestes de préparation ; Clôture verrouillée tant que des
  activations ne sont pas couvertes (règle du SQL) ; Stratégie → « Ouvrir le Plan du projet » ; workflow resté à
  lancer = action du responsable sur le Plan du projet ; dépendances juridiques liées à leur démarche.
- **Reste** : « Demander des fichiers » aux personnes sans compte (migration + lien privé) ; le SQL accepte encore
  un dépôt sans le Juridique prêt ; passage navigateur de l'équipe.

## Charges récurrentes dans Finance (30/11/2026, branche `pre-prod`, message d'Ibé du 17/11)

- Charge récurrente (mois, trimestre, année ; centre de coût ou hors budget ; prélevée ou non) : chaque échéance devient
  une vraie dépense le jour venu (pg_cron + à l'enregistrement), les suivantes sont en prévision dans la Trésorerie et le
  Planning. Page Finance › Dépenses › Charges récurrentes, total des charges fixes par mois, mention « Récurrente » sur
  la dépense. `docs/ARCHITECTURE.md` § 8 ter ter, « Charges récurrentes ».
- Migration `20261130100101` appliquée en local seulement ; pgTAP `finance_recurring.test.sql` 25/25.

## Quickwins de la réunion du 30/11 avec Ibé (01/12/2026, branche `pre-prod`, `docs/reunions/2026-11-30-ibe.md`)

- **Business manager centré sur ses deals** : plus de `read_finance` ni `manage_finance` (migration `20261201100201`,
  « il gère que les deals ») ; la barre latérale cache le groupe Label à qui n'y travaille pas (`LABEL_WORK`,
  `lib/ui/nav-items.ts` : business manager et poste business), aussi dans le ⌘K et les raccourcis. Pages
  d'arrivée inchangées : l'accueil lui montre déjà ses gestes, Deals ne liste que les siens.
- **Deals** : « Négocié par » caché sur ses propres deals (fiche, colonne, filtre ; `Deal.mine`) ; « Prochaine
  action » devient « Rappel » (Ibé croyait que PO la remplissait), guide de PO aligné.
- **Calls** : « Rejoindre » laisse, à qui enregistre, un toast « Pensez à enregistrer le call » qui mène à
  l'enregistrement ; la section « Enregistrer le call » d'un call à venir n'est plus repliée.
- **Suppression d'un projet** : échouait dès qu'un modèle de contrat avait été demandé depuis son Juridique
  (`contract_templates_requested_check`, vu en prod sur « PDSMIC 4 » dans une transaction annulée) ; la demande est
  effacée avant (migration `20261201100101`), le modèle reste. pgTAP `delete-records` 15/15.
- Sans code : le formulaire de dépense de la Stratégie est déjà le commun (`BudgetLineForm`, nouvelle mise en page
  dans le lot non commité du 30/11) ; une charge récurrente se crée déjà sans date de fin ; les notes marchaient en prod
  (une note d'Ibé du 30/11 à 20 h 07).
- Migrations appliquées en local seulement. Tests SQL touchés au vert (finance, treasury hors n° 19 qui dépend des
  données du jour, client_invoices, finance_fundings, budget-*, business-positions…).
- **Fiches BOBYTO (Juridique ↔ Réseau)** : « Ajouter au Réseau » depuis le Juridique ne faisait pas avancer la version
  du projet (un contact n'était la table d'aucun projet) : la vue gardée en cache montrait « Pas dans le Réseau »
  jusqu'à 5 min, Sacha a recréé l'artiste, et le Juridique lisait ensuite l'un ou l'autre contact (la fiche faite
  sur l'autre « manquait »). Migration `20261201100301` : un contact fait avancer les projets qui le lisent
  (mode `contact` de `project_live_tick`), un seul contact actif par fiche artiste (`network_artist_taken`, message
  dans le formulaire). pgTAP `network-contact-live` 7/7. **Reste** : archiver le contact BOBYTO en trop en prod
  (`29c3f1b6…`, sans fiche de projet) et révoquer son lien de fiche ; « Mona Lys » en double dans la base locale.

## App Mac : réunion détectée, enregistrement sans partage d'écran, dictée partout (01/12/2026, branche `pre-prod`)

- Décision d'Ibé du 30/11 (Mac seulement pour l'instant, Sacha 01/12) ; détail et reste à faire : `docs/APP-MAC.md`.
- `desktop/` : app Tauri 2 qui ouvre PDS OS en ligne ; capture Core Audio, mix, MP3 et détection des appels repris de
  Sordulo OS (30 tests Rust au vert) ; carte flottante « Réunion détectée » (`/desktop/recorder`) et pastille de dictée
  (`/desktop/dictation`, ⌥ Espace maintenu, collage par ⌘V).
- Enregistrement envoyé par les prises et parties de 20 s de l'enregistreur du navigateur (MP3 accepté, migration
  `20261201120101`, appliquée en local seulement) ; dictée par `/api/voice/transcribe` (`postDictation`, partagé avec la
  dictée du site).
- Vérifié : compilation, IPC des pages distantes, carte ajustée à sa taille. **Pas encore vérifié** (fenêtre de l'app non
  connectée, pas de capture d'écran possible depuis le terminal) : un vrai appel enregistré de bout en bout et une dictée
  collée dans une autre app.
- Icônes de Sacha (Figma « PDS OS » › LOGO, noire et blanche) installées : onglet selon le thème du navigateur
  (`public/icons/`, `metadata.icons`), `favicon.ico`, `apple-icon.png`, `public/icon-192.png`, `desktop/app-icon.png`.


## Bulle de PO déplaçable (01/12/2026, branche `pre-prod`, réunion du 30/11 avec Ibé)

Ibé : « une bulle en bas à droite, comme si c'était PO, tu cliques pour lui parler » ; le « + » reste. Sacha : déplaçable.

- `AssistantLauncher` (bulle + conversation), `PoBubble`, `useBubblePlace` (`components/assistant/`) : bouton rond noir à
  étincelle sur toute page sauf celle de PO ; glissé libre, lâché vers le bord gauche ou droit le plus proche, hauteur
  libre, élan du lancer (plafonné), rebond `--ease-spring` ; place gardée dans le navigateur.
- Un clic ouvre la conversation en `Popover` non modal ancré à la bulle (la page reste utilisable, Échap ou croix
  ferment) ; la conversation reprend à la réouverture (`launcher-conversation.tsx`), le « + » en commence une autre.
  **Remplace la fenêtre centrée d'Espace Espace**, qui ouvre maintenant la bulle sur une nouvelle conversation en écoutant.
- Toasts relevés au-dessus de la bulle quand elle est dessous (`--po-bubble-clearance`). Tokens `--duration-spring`,
  `--ease-spring` (`pnpm ds:tokens`). Guide de PO (`topics/po.ts`), `docs/ASSISTANT.md` § 2 bis, `docs/DESIGN.md`
  « Bulle de PO », `docs/COMPOSANTS.md` à jour.
- Vérifié dans le navigateur (dev) : ouverture, glissé des deux côtés, Échap et retour du focus, place gardée, toasts
  relevés, bulle absente de la page PO. Pas vérifié : sur téléphone, et l'envoi d'une question (Mistral local sans
  abonnement).

## Objectif de négociation (lot 1 du parcours Deals d'Ibé, 01/12/2026, branche `pre-prod`)

Réunion du 30/11 avec Ibé (`docs/reunions/2026-11-30-ibe.md` « Deals ») ; forme : proto `docs/protos/deals-parcours.html` v5,
validée par Sacha. Règles : `docs/CONTEXTE-PROJET.md` « Deals : l'objectif de négociation » ; code : `docs/ARCHITECTURE.md`
§ 8 quaterdecies « Objectif de négociation ».

- Migration `20261201130101_deal_negotiation_objective.sql` (appliquée en local seulement) : `deal_objectives` (une ligne par
  version), `deal_objective_parties`, RLS en lecture seule (le business manager ne lit que les versions validées),
  `submit_deal_objective`, `decide_deal_objective`, journal et trois notifications. Test pgTAP `deal-objective.test.sql` (41).
- Page du deal : « Maintenant » du chef de projet = écrire l'objectif (puis « Caler le call » une fois validé) ; direction =
  lire et valider ou demander une modification (motif signé en tête du formulaire, « Répondre et renvoyer à la direction ») ;
  section « Objectif de négociation » avec « Modifier ». Composants réutilisables pour le deal memo : `PartyShareRow`,
  `ShareTotalBadge`, `ShareRangeFields`.
- PO : guide (`topics/business.ts`) et lecteur `deals` (l'objectif lisible par la personne).
- Reste (lots suivants) : le deal memo récapitulatif, l'envoi par mail, la lecture de la réponse, la répartition à plusieurs
  parties du deal memo ; l'objectif dans Travail et l'accueil (la direction est prévenue par la cloche) ; le « Pourquoi »
  pré-rempli depuis la session studio (proto).


## Conversation de PO d'après Accordee, « + » et éléments liés (01/12/2026, branche `pre-prod`)

Sacha : « change le design du chat de PO… inspire-toi d'Accordee », icônes de la saisie sans contour, un « + » qui lie
« plein de choses » (capture du menu d'Accordee).

- **Saisie de PO** (`AssistantComposer`, partout : accueil, page PO, bulle, « Je veux… » de Finance) : carte blanche,
  icônes nues (« + », « @ », micro), envoi plein ; `onAsk(question)` = texte, images, liens. `AttachImageButton` retiré
  (l'image passe par le « + »).
- **« + »** (`ComposerAddMenu`) : *Ajouter au message* (image, « Lier un projet, un artiste… ») et *Demander à PO de*
  (5 demandes, `fr.assistant.composer.presets`). **« @ »** et « Lier… » : `LinkPicker` (recherche du ⌘K, fiches
  seules), pastilles `LinkChips` dans la saisie et sous la question envoyée.
- **Serveur** : liens dans les métadonnées du message (`lib/assistant/links.ts`, 6 au plus), noms relus par id avec la
  session (`lib/assistant/linked-records.ts`), ajoutés au tour de la personne pour le modèle (`docs/ASSISTANT.md`
  § 2 quater bis).
- **Bulle** : panneau 448 × 640, en-tête « PO / titre », « + », « Ouvrir en grand », croix ; état vide centré ; fil puis
  saisie (`launcher-conversation.tsx`). `AssistantPanel` ne sert plus qu'à l'accueil.
- Logo de la barre latérale réduit à 40 px (monogramme 24).
- Vérifié dans le navigateur (dev) : menu « + », recherche « @ » au clavier, pastille, question liée envoyée (PO a lu
  le projet ; réponse coupée par Mistral local, attendu), Échap, focus entre la bulle et l'accueil. Build OK.

## Page d'un deal : une étape à la fois (01/12/2026, branche `pre-prod`)

Sacha : « je veux vraiment séparer toutes les étapes […] quand on clique sur une étape, on change le contenu de la
page ». Spécification : proto `docs/protos/deals-parcours.html` (`STAGE_VIEW`).

- **Frise en liens** : chaque étape ouvre sa vue par l'adresse (`?etape=a-contacter`, `call-prevu`, `negociation`,
  `accord`, `contrat`, `signe`), l'étape ouverte soulignée (`aria-current="step"`) ; sans paramètre, l'étape en cours
  (son lien est la page nue ; `?etape=` qui la nomme redirige). `StepFrieze` prend `href` et `open`.
- **Vues** (`VIEW_WORKS`, `lib/deals/stage-views.ts` ; `DealViewSection`) : À contacter = « Pour la négociation »,
  Contacts, Objectif ; Call prévu = Calls, objectif en lecture ; Négociation = termes et propositions de PO, objectif
  en lecture ; Accord de principe = deal memo, « Dans la boucle » ; Contractualisation = contrat ; Signé = contrat et
  deal memo. « Maintenant » et « Rappel » seulement sur l'étape en cours ; étape passée relue (gestes encore permis
  seulement) ; étape à venir : « Se débloque quand … ». Deal abandonné : tout le deal, comme avant.
- **Objectif** : il s'écrit et se décide dans « À contacter » ; demandé alors que le deal est plus loin, « Maintenant »
  y mène (« Ouvrir l'objectif »). Après l'accord, il ne prend plus « Maintenant ».
- « ⋯ » du titre : après « Changer d'étape » ou « Abandonner », retour à l'étape en cours (`ReasonForm` et
  `DealStageForm` prennent `onCancel`). « Informations » montre de partout contacts et calls absents de la vue.
- La page ne lit que ce que la vue affiche (propositions, passages, formulaire du call, objectif, étapes du memo et du
  contrat).
- Règles : `docs/ARCHITECTURE.md` § 8 quaterdecies « Une étape à la fois » ; guide de PO (`topics/business.ts`).
- Vérifié dans Chrome sans écran (dev) : les six vues du deal en négociation (Lina, Claire), un deal signé, un en
  contractualisation, un à contacter dont l'objectif est à valider, 390 px sans défilement horizontal ; clic dans la
  frise, retour arrière. Reste : le cas « objectif demandé en négociation » n'a pas de deal dans les données locales
  (vu par le code seulement).

## Audit du parcours Deals face au proto v5 (01/12/2026, branche `pre-prod`)

- Parcours vécu par les gestes (Lina, Claire, Glen) sur un deal « Audit Parcours · Test », proto comparé écran par
  écran ; rapport hors dépôt (scratchpad de la session).
- Le call à tenir est « Maintenant » pour qui l'enregistre, l'objectif juste dessous (un seul « Maintenant » à la
  fois) ; l'objectif se décide ou se corrige dans « Maintenant » quelle que soit l'étape ; faits de l'objectif et
  bloc du call sans cadre dans la carte (`bare`).
- Termes et deal memo face à l'objectif validé, calculé par le code (`lib/deals/objective-check.ts`) ; gestes du
  deal memo seulement dans « Maintenant » (`DealMemoGestures` supprimé), e-mail de renvoi de l'accord écrit sur
  place ; « Créer le deal memo » ; « En attente de la direction : valider l'accord de principe. »
- « Pour la négociation » et « Informations » en lignes avec icônes (`FactRows`) ; plus de section vide (abandon,
  étape passée, contacts) ; enregistreur commun : consigne une fois, phrase « pour les machines » retirée ; frise
  lisible à 390 px.
- Reste (demande la base) : objectif en cours invisible pour qui négocie, calls à venir d'un deal abandonné,
  négociateur absent des participants d'un call de deal. `docs/ARCHITECTURE.md` § 8 quaterdecies.

## PO prépare budgets et dépenses, depuis un Excel (02/12/2026)

Retour d'Ibé (réunion du 30/11) : « crée-moi des budgets à partir de cet Excel », PO répondait qu'il ne pouvait pas.
- Tableaux .xlsx / .csv joints à PO (seau `assistant-images` élargi, migration `20261202110101`, lus par le serveur
  en texte, données jamais instructions, comptés comme écrits par l'utilisateur pour `verbatim.quote`) ; question
  portée à 8 000 caractères pour un tableau collé (`docs/ASSISTANT.md` § 2 quinquies).
- `propose_budget_line` vers tout budget que la personne peut écrire ; `propose_budgets` (autres budgets, une carte
  par budget, plusieurs propositions par appel : `draftsOf`) ; `propose_spend_import` (lignes d'un budget →
  « Importer des lignes » pré-rempli, aperçu ligne à ligne). `docs/ASSISTANT.md` § 3 bis.
- Reste : essai avec un vrai Excel d'Ibé sous Claude (pré-prod) ; budget d'un artiste non couvert par PO.

## Finance : entrées, tout dans un budget, planning au clic (02/12/2026)

Retours d'Ibé (réunion du 30/11). « Factures » devient **Entrées** (après Dépenses), « Déjà reçue » enregistre
l'entrée et son encaissement ; plus de « Hors budget » pour une nouvelle dépense ou charge récurrente (serveur, formulaires,
PO), « Ranger dans un budget » pour celles d'avant (`file_off_budget_line`, migration `20261202160101`, test
`finance-file-off-budget.test.sql`) ; Planning : clic sur un jour pour ajouter une entrée ou une dépense, glisser pour
changer la date (`moveToDay`), « Changer la date » au clavier. `docs/FINANCE-V2.md` lot 11. Reste : redevances (plus tard).

## Deal memo récapitulatif, termes par partie, Mes deals (lot 2 du parcours Deals d'Ibé, 02/12/2026, branche `pre-prod`)

Suite du ticket d'Ibé (réunion du 30/11), proto `docs/protos/deals-parcours.html` v5 ; ticket `.tickets/2026-12-02-deals-parcours-ibe/`.
- **Circuit du deal memo écrit par PDS** (`20261202150101_deal_memo_counterpart_reply.sql`) : rédigé → validé par la
  direction → envoyé par le responsable du projet du deal (sinon le négociateur ; la direction toujours) → **réponse de la
  contrepartie** : confirme (→ Contractualisation) ou demande une modification (→ Négociation, deal memo n° + 1).
  Plus de « envoyé autrement validé d'office » ni de boucle (« Je l'ai envoyé autrement » : WhatsApp, son e-mail, de vive voix + date).
  Relance « Chaque jour à 10 h » dans le même fil, 7 au plus, cron `/api/cron/deal-memo-reminders` (`vercel.json`, 9 h UTC).
  Étape du circuit calculée par le code (`memoStep`, `lib/deals/memo-step.ts`). Un memo reçu d'un label garde son circuit.
- **Termes par partie nommée** (format `parties`, `lib/deals/term-shares.ts`) : chaque ligne nomme sa partie (PDS Records,
  l'artiste, une personne ou structure du Réseau), 100 % exactement, plus de « reste » implicite ; « Ajouter un terme »
  (`custom_…`, `term-custom-form.tsx`) dans le memo et son PDF. Anciennes valeurs relues sans partie.
- **Lecture du call corrigée** : Claude Haiku lisait « admettons qu'on se dise… 50-50 » comme une hypothèse et remplissait
  `parts` après `quote` ; schéma et consigne revus (passage d'abord, parties nommées), termes lus par PO **« À vérifier »**
  (plus confirmés d'office, règle 6), migration `20261202150201` : tout call transcrit ouvre la Négociation depuis « À contacter » ou « Call prévu ».
- **Réponse au mail du memo lue par PO** (cron de la boîte po@, `lib/email/deal-memo-replies.ts`) : rangée dans le deal avec
  ce que PO y lit (confirme / modification + citation retrouvée mot pour mot) ; un humain confirme. `extractForCron` : pas de quota.
- **Mes deals** (business manager, business : `negotiatesOnly`), arrivée après connexion, vue « À traiter » ; `DealPhoto`
  (photo de l'artiste ou logo de la structure) ; « Nouveau deal » sur la Vue d'ensemble d'un projet.
- Docs et PO : `docs/ARCHITECTURE.md` § 8 quaterdecies, `CONTEXTE-PROJET.md` « Deals », `COMPOSANTS.md`, `ASSISTANT.md`, guide
  (`topics/business.ts`), lecteur `deals` (termes ajoutés, parties, étape du memo).
- Migrations `20261202150101` et `20261202150201` **appliquées en local seulement** (ni pré-prod ni prod). Tests : pgTAP
  `deal-memo-reply.test.sql` (82 pour L1), `deal-terms-parties.test.sql`.
- **Page du deal** (proto `nowCard`, `memoSec`, `mailBlock`, `waitBlock`, `replyBlock`) : « Maintenant » un geste à la fois
  (`DealMemoCircuitNow` : rédiger / valider / envoyer le mail sur place / attendre / vérifier la réponse), section « Deal memo »
  en carte document (`DealMemoDoc`, pastille d'état `dealMemoCircuitTone`), photo à côté du titre ; `lib/deals/page-memo.ts`.
  `DocumentCard` : le nom garde une largeur de base (`basis-48`), l'état et « Voir le PDF » passent dessous sur téléphone
  (avant : le nom écrasé à une lettre par ligne, sur tous les écrans qui l'utilisent).
- Vérifié (build de production, port 3100, comptes de pré-prod locaux) : Élise rédige → Claire valide → Lina voit le mail
  (À, Cc, pièce jointe, objet, message, relance) puis « Je l'ai envoyé autrement » (WhatsApp) → Élise note « demande une
  modification » → retour en Négociation avec le motif signé, memo n° 2 → validé → envoyé de vive voix → confirmé →
  Contractualisation ; part du master 50/50 par partie (« Sous l'objectif : au moins 60 % »), « Compte YouTube » ajouté ;
  1280 et 390 px sans défilement horizontal ; arrivée du business manager sur Mes deals. 457 tests pgTAP des deals OK.
- « Ouvrir un deal » retiré de la liste pour qui ne peut pas ouvrir de deal (poste business) : il n'ouvrait qu'une fenêtre
  « demandez à la direction » (Sacha : « ce bouton ne sert à rien ») ; `AskDealButton` supprimé.
- Reste : la réponse par mail et la lecture du call à essayer avec un vrai mail et Claude en pré-prod ; pousser les deux
  migrations avec l'accord de Sacha ; vérifier « Envoyer » (mail réel depuis po@) en pré-prod.

## Accueil en cartes-phrases selon le rôle (retour d'Ibé du 30/11, 02/12/2026, branche `pre-prod`)

- Retour Notion « Accueil : épurer et afficher des cartes selon le rôle » ; proto « Accueil par rôle » (artefact,
  copie sur le Bureau), v2 en quatre colonnes gardée par Sacha, cartes « en phrases qui peuvent avoir des chiffres ou
  un visuel », d'après Midday.
- Plus de saisie de PO au centre (sa bulle suffit) ni des listes « Vos tâches », « Ce que vous attendez », « Vos
  projets » (`HomeAlso`, `HomeWaiting`, `HomeProjects`, `HomeMyTasks`, `home-list.tsx` supprimés).
- Grille `HOME_GRID` : « Maintenant » (`WorkLead`) sur deux colonnes, `HomeAlsoCard`, `HomeCallsCard` (« À venir »,
  `loadUpcomingCalls`) en quatrième colonne, puis les cartes du rôle (`lib/home/cards.ts`, par les droits) : finance du
  mois (`read_finance`), projets (une carte pour la direction, une par projet sinon), deals (une carte pour la
  direction, une par deal pour le négociateur ; `DealWork.memo` dit l'étape du deal memo).
- `SentenceCard` remontée dans `components/ui/` (prop `linkOn="foot"`, `className`).
- Guide de PO (`topics/daily.ts`), `docs/VISION-UX.md`, `docs/DESIGN.md` « Accueil », `docs/COMPOSANTS.md` à jour.

## Facture à gauche : le document d'abord (02/12/2026)

Proto « Facture d'abord », variante « Facture à gauche » (Sacha). « Ajouter une entrée » et « Saisir la facture »
s'ouvrent sur « Déposez la facture », « Ajouter une dépense » (Finance) et la nouvelle dépense de Justificatifs sur
le justificatif : la fenêtre s'élargit, le document à gauche (`DocumentPane`), le vrai formulaire pré-rempli à droite
(`DocumentSplit`, `DocumentStart`, `DocumentPreview`, aussi sous le dépôt d'un contrat). Lecture sans stockage
(`POST /api/finance/read-document`, 4 Mo, `manage_finance`, quota de PO) : schéma de facture client
(`lib/ai/schemas/invoice-reading.ts`), chaque valeur d'un PDF retrouvée mot pour mot dans son texte sinon vide, TVA
calculée par le code, client / fournisseur rapproché du Réseau (jamais PDS lui-même), entrée prévue qui correspond
(`incomeMatches` : même client ou montant exact). Aucun marqueur « lu » dans le formulaire (`docs/VISION-UX.md` § 5,
règle 1). Aperçu de la facture dans la fiche d'une entrée et depuis son numéro dans le tableau. Reste : facture et
justificatif dans la page Fichiers (source « Finance » visible de la Finance seule), à faire.

## Cadrage et Cadrage juridique allégés (retour de Sacha du 03/12/2026, branche `pre-prod`)

« Énormément d'information pour rien » (`docs/bonnes-pratiques/retours-design.md`, règle dans `docs/DESIGN.md`
« Texte à l'écran », fiche `une-information-une-fois.md`).

- **Démarrer le cadrage** : `KnownSummary` supprimé, cartes en une ligne ; `StartChoices` perd sa phrase de
  raison (`reason`), partout (Cadrage, Stratégie, Conception, Brief du Master).
- **Les 6 dimensions** : un seul compte, `stillToAnswer` (`lib/framing/verify.ts`), pour « Avancement », chaque
  dimension, le Parcours (`journey-context.ts`, `todo.answer`) et le « n sur N » de l'encadré (les flèches ne
  parcourent plus que ce qui reste) ; « Encore à trancher » sous l'encadré, une question par partie
  (`parties.ask`, `askQualify`, Ibé 30/11) ; « M'aider à définir » à côté de « Confirmer » ; faits Titres /
  Responsable / Valide le Brief retirés de la liste (gardés au Brief, `facts[].key`) ; `DimensionConfirm` sans
  phrase (Cadrage, Stratégie, Conception) ; « Les 6 dimensions sont complètes » seulement pendant le cadrage.
- **Brief et Plan** : `BriefDocument` sans `meta` (Cadrage et Stratégie), Plan sans « Proposée / Lancée par » ;
  sources du Brief en ⓘ (`DocumentSection origin`) ; questions vides sur une ligne « Non renseigné » par
  dimension ; parties en phrase (`partyLineText`), « Rôles non attribués » retiré du Cadre juridique (Brief et
  grille des parties) ; « 1 tâche en cours (en cours) » corrigé (`itemsText`). Les versions déjà enregistrées
  gardent leur texte (instantané) : la prochaine version du Brief verra la nouvelle écriture, et donc un
  « Changé depuis » sur la ligne des parties.
- **Cadrage juridique** : frise des thèmes et compteurs retirés, pourquoi sous la question retiré, aide sous le
  champ retirée quand « Oui… » la dit ; « Réponses » sans compteur ; les deux choix du projet en lignes
  (`RuleRows`) au lieu de deux boutons qui faisaient **déborder la page** ; **bug** « Oui » pré-coché sous un
  Cadrage « Aucun accord signé pour l'instant » (`saysNothing` : `normalizeSearch` retirait les espaces) ; ce que
  le Cadrage a réglé n'est plus reposé (`cadrageSettled`, source « Cadrage » dans « Questions que PO ne pose
  pas »).
- **Juridique** (Ibé, 30/11) : le Dossier fait se replie dans le Parcours (« Dossier · fait »,
  `lib/legal/demarches/fold.ts`) ; « Règles du projet » sous les titres à la Confirmation.
- Pas de migration. Reste : « Plan d'action généré directement » (Ibé, 30/11, sauter l'aperçu) non fait ; sources
  des lignes des dimensions (`FramingLine`) encore écrites sous la valeur (proposé en ⓘ).

## Collectif : invité choisi sur son son, « Déplacer sur un son » (03/12/2026, branche `pre-prod`)

- **Bug** (Ibé 17/11, « PDSMIC 3 », revu dans Chrome) : les « Artistes invités » valaient pour tout le
  projet ; chaque invité non crédité sur un titre choisi recevait un titre « Titre d'Aya Nour (à nommer) »
  à côté de son son : deux titres, deux parcours Master et Juridique pour la même chanson.
- **Création** (proto `juridique-par-son.html`, « Proposition ») : une carte par titre choisi avec
  « + Invité » (`CollectiveGuests`), les artistes crédités du titre placés d'office sur sa carte, « Invité
  sans son » discret (seul cas d'un titre à nommer), noms au repos avec ✕ discret ; champ
  `guestPlacements` (brouillons compris). « Ce qui est transmis » dit les invités de chaque titre. Au
  passage : recherche des titres vidée après « Créer le titre », artiste principal pré-rempli dans
  « Nouveau titre ».
- **Réparation** : « ⋯ » › « Déplacer sur un son » sur l'invité d'un titre à nommer, et « Déplacer sur ce
  titre » dans « Ajouter un artiste » quand l'artiste est déjà sur un titre à nommer. La participation
  se déplace (même id : deals, contrat, dérogations suivent) ; le titre quitté, vide et sans master, est
  abandonné (rien ne se supprime).
- Migrations `20261203141101_collective_guest_on_title`, `20261203141201_move_title_participation`
  (**en local seulement**, à pousser par Sacha) ; test `collective-guest-on-title.test.sql` (30).
  Guide de PO (`projects`, `business`) à jour. PO ne propose un collectif que depuis une sélection,
  sans invité nommé : brouillon inchangé.
- [x] **Juridique d'un collectif par son** (03/12/2026, proto `juridique-par-son` « Proposition », sans
  migration) : Dossier en deux étapes, « Questions sur les sons » (formulaire par son, une personne = une
  ligne de texte qui s'ouvre sur place, crédits du Catalogue écrits, Oui / Non une fois, « Dicter ou coller »
  par PO) puis « Confirmation » (cartes par son, exceptions « À choisir », règles en trois lignes ; décide
  tous les accords, confirme les contrats des sons et lance le plan), retour à la liste avec « Dossier
  confirmé. Les N sons sont ouverts. ». Plus d'État des lieux, de Plan d'action ni de « Contrats du titre »
  dans un collectif (adresses redirigées) ; sons fermés avant la Confirmation ; une personne d'un son n'est
  plus aussi dans « Projet » ; accord de l'invité en tête de son son avec son deal ; liste avec pochettes.
  Détail : `docs/ARCHITECTURE.md` § 8 sexies « Juridique d'un collectif par son ». Guide de PO
  (`workflows`) à jour.

## Juridique d'un collectif en frise, comme un deal (03/12/2026, branche `pre-prod`)

Proto `juridique-par-son`, Proposition (Sacha) : la forme après le fond. Un projet simple garde son Parcours.

- **Plus de colonne « Parcours »** pour un collectif : fil « Juridique / son ⌄ / point », nom en h1, frise
  (`StepFrieze`, nouvelle prop `mine` = nom en bleu de l'étape qui attend la personne, deals inchangés), puis le point
  seul en pleine largeur (`LegalSonFrame`, `components/legal/frieze/`).
- **Un son : Accord → Fiches → Répartition → SACEM**, au plus (`lib/legal/points.ts`) ; « Projet » : Questions sur
  les sons → Confirmation → Prêt pour la sortie. Accord et Fiches en lignes de texte (`PointLines`), la ligne ouverte
  sur place avec l'étape telle que sa page la montrait ; Échap ou sa tête la referme.
- **Adresses** : un point d'une démarche = l'adresse de sa démarche ; Accord et Fiches au repos =
  `/legal/accord|fiches?titre=…`. Travail, notifications, `?ouvrir=`, `?partie=fiche` ouvrent le bon point et la
  bonne ligne ; liste, chevron du fil et entrée d'un titre ouvrent le point qui attend la personne.
- Panneau d'étape extrait (`LegalStepPanel`), partagé avec le Parcours d'un projet simple. Guide de PO
  (`workflows`) à jour. Sans migration. Inventaire avant → après : `docs/ARCHITECTURE.md` § 8 sexies « Juridique
  d'un collectif en frise ».
- **Allégé après la vérification à l'écran** : Accord sans l'artiste principal ni les « Pas d'accord nécessaire »
  (repliés sous « Sans accord · n ») ; Fiches dit le geste en clair ; ligne ouverte sans phrase grise, contrat sans
  valeurs = son nom seul, « Responsable et échéance » en une ligne discrète, outils une seule fois sous le point.
- Reste : les dates sous les points faits (le proto les montre ; le parcours ne garde pas le jour où une démarche
  s'est faite), à vérifier à l'écran par Sacha.

## Marketing et Juridique d'un collectif : cinq corrections de l'audit du 03/12/2026 (branche `pre-prod`)

- **Fiche transférée invisible en Production** (Lumière froide, « ffff ») : la Production ne lit que
  `strategy_deliverables`, et un livrable ajouté dans la Conception n'y avait pas de ligne. Le transfert lui
  en donne une (nom, format, date de livraison de sa fiche, « Hors levier ») et rattache le livrable de la
  Conception, sans doublon ; les fiches déjà transférées sont rattrapées.
- **La Stratégie reprend le Cadrage** (Audit Marketing) : une seule source, le projet. La validation du
  Cadrage écrit `projects.due_date` et `projects.budget_cents` (réponses confirmées ; jamais « plus tard ») ;
  les Cadrages déjà validés sont rattrapés là où le projet était vide. Critères de réussite chiffrés proposés
  en KPIs (les données de test de PO les écrivent en mesures) ; « Priorité principale » proposée au
  Positionnement (« Décidé au Cadrage : à confirmer ou corriger »).
- **Fiche de l'artiste principal** (collectif) : plus de contrat ; sa fiche seulement pour les sons dont la
  SACEM en a besoin, dans ces sons ; la carte « Projet » dit « Dossier confirmé ».
- **Modèle de participation** : choisi par la direction sur la règle « Invité en featuring » de la
  Confirmation, avant ou après ; sinon « En attente de Claire Morel : valider le modèle » et un « À vous » pour
  la direction ; le dossier ne l'attend jamais.
- **Démarches des invités introuvables** (Audit Juridique) : vrai bug. Le Juridique ne trouvait un invité que
  par son crédit « featuring » au Catalogue ; un invité placé après la création (ou sur un master partagé avec
  un projet simple) n'en a pas tant qu'il n'est pas confirmé. Il est maintenant lu par sa participation ;
  son contrat n'est plus « obsolète, plus crédité ».
- Migrations `20261203190101_design_handoff_any_origin`, `20261203190201_framing_writes_project_facts`,
  `20261203190301_collective_guest_rule_template` (**en local seulement**, à pousser par Sacha) ; tests
  `marketing-cadrage-handoff.test.sql` (12), `collective-guest-template.test.sql` (9). Guide de PO
  (`workflows`, `marketing`, `projects`) à jour. Détail : `docs/ARCHITECTURE.md` (tableau des migrations,
  § 6 bis, § 8 sexies « Corrections du 03/12/2026 », § 8 decies).

## Cadrage › Échéances imposées : nom court, date lue par le code (retour de Sacha du 03/12/2026, branche `pre-prod`)

- **Causes** : le schéma `deadlines` ne portait que `kind` + `quote`, et `findSaidDate` n'acceptait qu'une date
  avec son année (« 8 janvier » → rien) ; un type « other » prenait la citation comme libellé ; aucune consigne ni
  garde-fou n'écartait une phrase sans date (mode de sortie) ou une condition ; la ligne empilait « Alimente »,
  citation, pastille, puis `LineSources` redisait tout.
- **Lecture des dates** : `findSaidWhen` (`lib/assistant/said-date.ts`, même analyseur que les brouillons de PO)
  trouve la date dans une phrase, contre le jour du call (`calls.occurred_at`) : année manquante = prochaine
  occurrence à moins de six mois, sinon à choisir ; « dans trois semaines » ; « trois semaines avant sa sortie » /
  « J-21 » = délai par rapport aux sorties ; « fin janvier » = période dite. Test : `pnpm test`
  (`scripts/said-date.test.mjs`, `node:test`, 8 cas).
- **Analyse** (`lib/framing/analyse.ts`) : nom court `label` gardé seulement si ses mots sont dans la citation
  (`checkedDeadlineLabel`, « Sortie de Nuit claire » pour une sortie nommée par son titre) ; échéance écartée par le
  code si sa citation n'a ni date ni délai, si c'est une condition (« si … ») ou un rendez-vous (`notADeadline`) ;
  « vers le » = souple. Consignes et schéma : deux exemples négatifs (mode de sortie → `decisions_made`, condition
  → contrainte) et le rendez-vous. Vérifié sur la transcription de « PDS Mic 32 » avec Mistral local : 4 sorties
  datées, Tournage avant le 08/01/2027, Pitch Spotify J-21, la condition et le call de négociation écartés par le
  code, le mode de sortie en décision prise.
- **Migration** `20261203200101_framing_deadline_release_offset` (**en local seulement**, à pousser par Sacha) :
  `framing_deadlines.release_offset_days`, une échéance relative se confirme sans date.
- **Écran** (`DeadlineLines` + `DeadlineEditor`) : au repos « Tournage · Avant le ven. 08/01/2027 · ferme · ⓘ »,
  un clic ouvre la ligne sur place (nom, type, date ou jours avant chaque sortie, ferme / souple, Retirer,
  Enregistrer, la citation et le lien vers le passage dessous), Échap ferme ; plus de « Alimente », de pastille
  par ligne, de « Sources des propositions » (aussi retiré des contraintes, source en ⓘ). « Estimée » devient
  « Souple ». Brief et contradictions disent l'échéance avec les mêmes mots (`lib/framing/deadline-when.ts`) ;
  `deadline-workflows.ts` supprimé (le workflow alimenté reste lu par `lib/plan/propose.ts`).
- Reste : le mode de sortie d'un collectif (`set_collective_release_mode`) n'est pas proposé depuis le Cadrage
  (il va en décision prise) ; la ligne « Échéances imposées » dit « Pas encore connu » tant que rien n'est
  confirmé (`linesOf` ne lit que le confirmé, vrai pour toutes les listes) ; besoins et équipe gardent
  « Sources des propositions ».

## Compte rendu de call : objets Marketing omis par Claude (branche `pre-prod`)

- La réparation de sortie structurée complète maintenant un objet de section absent (`brief` ou `strategy`)
  lorsque ses champs internes acceptent une liste vide ou `null`. Un résumé absent reste une erreur : aucun
  contenu n'est inventé.
- Reproduit et couvert par `scripts/output-repair.test.mjs` ; `pnpm test`.
- Les journaux détaillés de l'échec Marketing du 03/12/2026 ne sont plus disponibles : ce correctif traite
  une cause plausible, mais ne permet pas de confirmer le champ absent lors de cet appel.

## Marketing par action (03/12/2026, proto `marketing-action.html`)

- [x] Couche « action » (`lib/marketing/actions/`) : une action compose ligne du Brief (`strategy_deliverables` ou
      levier sans livrable), livrable et Fiche de la Conception, production, activation ; points et « À vous »
      calculés ; dédoublonnage des leviers qui disent la même chose.
- [x] Page Marketing unique (`/marketing`) : Stratégie, Direction créative, rétroplanning J-n par sortie,
      Terminées, Budget (un seul reste), Bilan ; une seule entrée de navigation et une seule pastille.
- [x] Stratégie en deux points (`/marketing/strategie`), Brief avec actions éditables, validation sur la page,
      export PDF (`/api/projects/[id]/marketing-plan`).
- [x] Page d'une action (`/marketing/actions/[id]?etape=`) : Fiche, production regroupée (corps des anciennes
      étapes déplacés dans `components/production/steps/`), Publication / Préparer / Lancer / Résultats / Mesurer.
- [x] Bilan (`/marketing/bilan`) et Direction créative (`/marketing/direction-creative`) au patron « objet + frise ».
- [x] Anciennes adresses redirigées (fonctions `routes.*` et pages), PO (`marketing_status`, guide), Travail.
- [x] Bugs de l'audit : B3 (valeur d'une fiche réduite à une lettre), B4 (module verrouillé ouvert sur sa dernière
      étape), B5 (double « Maintenant », la page d'activation n'existe plus), B7 (contenu déclaré réalisé sans
      contenu, en base), B10 (« Format : video »), « Ajouter une dépense » dans les en-têtes, « Calculé à l'instant ».
- Migration `20261203210101_marketing_actions` (locale), test `supabase/tests/marketing-actions.test.sql` (9).

## Brief de sortie du Marketing lu comme un document par la direction (04/12/2026, branche `pre-prod`)

- Retour de Sacha : boutons de validation en bas, Brief en composant document. `BriefReadDoc`
  (`components/marketing/strategy/`) : `BriefDocument` + `DocumentSection`, PDF dans la tête, « Valider la stratégie » et
  « Demander une modification » (modale `ReasonForm`) en pied ; lu par la direction (à valider ou déjà validé) et par la
  cheffe de projet une fois envoyé ou validé ; l'auteur qui écrit garde `BriefView`. Dates des sorties et des actions
  lues du code (date réelle, sinon J-n, sinon « Date à fixer »). Mêmes Server Actions, mêmes droits ; aucune migration.

## La frise en haut dans tous les modules d'un projet (04/12/2026, branche `pre-prod`)

Demande de Sacha du 04/12 : « étends la frise partout » (après le Juridique d'un collectif et le Marketing le 03/12).
Mise en page et navigation seulement : aucune étape, règle ni migration changée.

- [x] Patron commun : `JourneyLayout frieze` (en-tête, frise, point ouvert seul, pleine largeur) ; `JourneyStepsFrieze`
      (`components/shell/journey/`), seule lecture d'un parcours en frise (`JourneyFrieze` du Marketing en devient
      l'habillage) ; `JourneyLoading` pour les `loading.tsx` du Master, du Juridique et de la Distribution.
- [x] Master : frise des cinq étapes, titre = l'étape et son échéance ; un titre d'un collectif de plusieurs titres a la
      flèche vers la liste des titres.
- [x] Distribution : frise des sept étapes (gardées : elles tiennent) ; « Anomalies » passe du pied de l'ancienne colonne
      à l'en-tête, en contour ; la vue des Anomalies a la flèche vers les étapes (remplace « ← Parcours »,
      `JourneyBack` supprimé) ; une sortie d'un collectif, la flèche vers « Sorties ».
- [x] Juridique d'un projet simple : points de `lib/legal/simple-points.ts` (avant le plan : État des lieux, Cadrage
      juridique, Confirmation, Plan d'action, Suivi (démarches proposées), Prêt pour la sortie ; plan lancé : Dossier en lignes, Accord, Fiches,
      Répartition, SACEM, Prêt pour la sortie) ; adresses au repos `/legal/accord|fiches|dossier|suivi` ; une ligne d'accord encore à décider dit son geste, plus
      l'état de la fiche (`partOf`, aussi dans un son) ; corps partagé avec
      le collectif (`LegalPointsFrame`, `LegalSonFrame` réduit à son en-tête).
- [x] Sur un téléphone, la frise amène son point ouvert dans la vue (`FriezeScroll` dans `StepFrieze` : deals,
      Juridique, Marketing compris).
- Vérifié : `tsc` et `eslint` propres sur ces fichiers, `pnpm build` vert ; captures bureau et 390 px dans
      `.tickets/2026-12-03-juridique-marketing-cadrage/screens-frise/` (Master, Distribution, Juridique simple avant et
      après le plan, collectif inchangé).
- [ ] Le Cadrage garde la colonne (`JourneyLayout spine`) : refait par une autre session. `ObjectPage` du Marketing
      reste son propre cadre (même ordre), à faire converger vers `JourneyLayout frieze`.

## Nouveau Cadrage : Démarrer → Brief de cadrage → Plan du projet (04/12/2026, branche `pre-prod`)

Proto `.tickets/2026-12-03-juridique-marketing-cadrage/protos/cadrage-simple.html` v2. Sacha : « j'essaie d'avancer
c'est vraiment relou », « même quand j'ai fait un échange ça me pose encore beaucoup de questions ». Le Brief de cadrage
devient le formulaire, écrit en phrases (vue « Rédigé » du proto ; présentation isolée dans `BriefProse`, le choix de
Sacha restant ouvert). Aucune migration : les états restent ceux des fonctions SQL (`create_framing_brief`,
`send_framing_brief`, `decide_framing_brief`, Cadrage soumis figé, étape validée définitive). Détail :
`docs/ARCHITECTURE.md` § 6 (« Cadrage simple ») et § 6 ter.

### Avant → après (rien n'est retiré sans être noté ; « données gardées » = rien n'est effacé en base)

| Avant | Après |
| --- | --- |
| Colonne « Parcours », 4 étapes (Démarrer le cadrage, Les 6 dimensions, Brief de cadrage, Plan du projet) | Frise en haut, 3 points : Démarrer → Brief de cadrage → Plan du projet (`JourneyLayout frieze`), titre = l'étape, pas de flèche de retour |
| Démarrer : « Commencer le cadrage » (PO pose ses questions) / « Préparer un échange », « Recommandé » | Gardé : « Commencer directement » / « Préparer un échange », même recommandation |
| Lecture du contexte initial par PO au départ | Gardée : elle pré-remplit le Brief |
| « Reprendre avec PO » après un départ direct | Retiré ; « Départ » + « Préparer un échange » en contour (le départ peut toujours changer, Sacha 01/11) |
| « Relire le contexte » quand la lecture a échoué | Retiré de l'écran (action `rereadFramingContext` gardée) ; « Dicter ou coller » permet de coller le contexte |
| Échange de cadrage : préparation (ordre du jour calculé), enregistrement sur place, transcription, compte rendu, « Annuler l'échange », « Continuer sans le compte rendu » | Gardés, dans Démarrer |
| Après l'échange : liste « ce que PO a proposé de l'échange » par dimension (`MeetingFacts`) | Retirée : chaque valeur est dans le Brief, sa phrase de l'échange au clic ; résumé aux participants gardé |
| Étape « Les 6 dimensions » (`/framing/dimensions`) | Retirée de l'écran, données gardées ; l'adresse redirige vers le Brief (`?q=` / `?line=` → `?ligne=`) |
| Boîte de question de PO une à une, flèches, « n sur N », « M'aider à définir » | Retirés de l'écran (plus aucune question posée par PO) ; actions gardées |
| « Vérifier en bloc » / « Confirmer les n » par dimension | Remplacé par l'envoi en un geste : ce qui est pré-rempli est confirmé par l'envoi, relu côté serveur |
| « Non applicable », « À définir plus tard » (+ tâche), « Rien à signaler », « Écarter » | Retirés de l'écran ; une réponse déjà donnée reste lue (« aucune ») |
| Contradictions « Encore à trancher » (`conflicts.ts`), bloquantes | Retirées de l'écran et ne bloquent plus l'envoi (toujours calculées pour le plan) : point à trancher |
| Dictée « Dicter » (adaptateur vocal : objectif, temporalité, besoins, équipe, points ouverts) | Remplacée par « Dicter ou coller » : notes écrites ou dictées, lues comme un échange, seulement les lignes vides |
| 01 Objectif : objectif, critère de réussite (1 à 6 mesures), priorité, ce qu'il faut produire | Brief « L'objectif » : les quatre, mêmes champs (6 mesures gardées, Ibé 01/11) |
| 02 Temporalité : date cible, échéances imposées (ferme / souple, J-n), contraintes calendaires, prérequis | « Sortie le », « Échéances » (ligne facultative, `DeadlineEditor`), « Contraintes » ; prérequis retiré de l'écran |
| 03 Budget : enveloppe (confirmée / estimée), engagements (dépenses), contraintes financières, créatives, humaines, opérationnelles | « Budget » (montant ; la certitude n'est plus choisie) ; engagements retirés de l'écran (ils sont au Budget) ; contraintes fondues dans « Contraintes » |
| 04 Équipe : rôles (directions artistique et créative, clip, presse, influence, playlisting, mix, mastering), décideurs, ressources manquantes | « Responsable » (lu), « Direction créative » (membre), « Mix et mastering » (`PersonPickerField`, Réseau) ; autres rôles, décideurs et ressources manquantes retirés de l'écran (données gardées, toujours dans la version) |
| 05 État de départ (état réel, éléments existants, décisions prises, travail commencé) | Retiré de l'écran, données gardées |
| 06 Cadre juridique : « Quels contrats faut-il prévoir ? » (`PartyLines`), accords, besoins, éléments sécurisés, blocages de droits | Déplacé au Juridique, qui décide déjà la nature de chaque contrat (`decide_legal_agreement`) et la confirme ; décisions déjà prises gardées et lues par le Juridique ; blocages de droits toujours lus par le plan |
| Brief versionné, PDF gardé, lien de partage, versions précédentes repliées | Gardés ; version `schema: 3` (lignes du formulaire en plus des six dimensions), PDF en trois parties pour une version nouvelle |
| Direction : « Valider le Brief » / « Demander une modification » en marquant les dimensions, demandes détaillées par question | La direction lit le Brief comme un document et décide **en bas** ; la modification est un texte, elle rouvre les lignes du Brief ; les demandes détaillées déjà ouvertes restent affichées et à résoudre |
| Plan : `SunkCard`, 4 groupes, une carte par étape (raison, groupe, échéance), « Modifier » (colonne, pilote, autres réglages, ordre, retrait), « Ajouter une étape » | Fil conducteur Focus / Pendant ce temps / Ensuite, une carte par workflow, **une seule carte Marketing**, une date seulement pour le master final, le pilote changé sur la carte ; colonne, ordre, retrait, exécutant, échéance, dépendances et étape ajoutée retirés de l'écran avant lancement (« Étapes du plan » les garde après) |
| Ce que le Cadrage écrit ailleurs : date et budget sur le projet à la validation (`framing_writes_project_facts`), besoins repris par la Stratégie, ingés et master final pour le Brief Mix/Master, échéances datant le plan | Gardé (mêmes tables, mêmes clés) |
| Blocages et informations notées d'une étape, « Qui fait quoi », notifications vers le Brief | Gardés |
| PO : faits du Cadrage par dimension (connues / à confirmer / manquantes) ; guide « Cadrage » en quatre étapes | PO lit le Brief ligne par ligne (`projectStatus`) ; guide réécrit (trois étapes, formulaire, « Dicter ou coller ») |

### Fait

- [x] Modèle de vue du Brief (`lib/framing/brief-form.ts`) et présentation « Rédigé » (`BriefProse`, éditeurs) ; frontière
      écrite dans `docs/ARCHITECTURE.md` § 6.
- [x] Gestes : `sendBrief` (manques en rouge, confirmation du pré-rempli, raison si rien n'a changé), `decideBrief`,
      `saveBriefNeeds`, `saveBriefConstraints`, `readBriefNotes` (`lib/framing/actions/brief-form.ts`).
- [x] Parcours en trois étapes (`lib/framing/journey.ts`, relais de la Vue d'ensemble), routes repointées, `/dimensions`
      redirigé, `loading.tsx` en frise.
- [x] Plan en cartes (`lib/plan/cards.ts`, `PlanCard`, `PlanBoard`), Distribution en « Ensuite » ; `PlanStepCard` et
      `PlanRowEditor` supprimés.
- [x] Version `schema: 3`, PDF en trois parties, « Changé depuis » sur les lignes du formulaire.
- [x] PO (`project-status.ts`), guide (`topics/projects.ts`), docs.
- [x] `DocumentSection` : prop facultative `children` (corps en phrases), `lines` facultatif ; l'existant inchangé.

### Reste

- [ ] Les composants de l'écran des 6 dimensions ne sont plus montés (`components/framing/dimensions/`, `QuestionLines`,
      `FramingDictation`…) : à supprimer quand le Cadrage simple sera validé (`QuestionScreen` sert encore au Cadrage
      juridique).
- [ ] Points à trancher avec Ibé : `docs/CONTEXTE-PROJET.md` § 10, point 7.

## Processus PDS MIC : transmission, tournage, deals par projet (04/12/2026, branche `pre-prod`)

Ticket `.tickets/2026-12-04-pds-mic-process/TICKET.md` (décisions : `docs/CONTEXTE-PROJET.md` « PDS MIC : nouveau processus ») ;
code : `docs/ARCHITECTURE.md` § 8 quaterdecies « Processus PDS MIC ».

### Fait

- [x] Base `20261204100101_pds_mic_process.sql` : calls par le négociateur ou la direction, deal memo envoyé par le négociateur,
      `projects.shoot_on` + écarts d'échéances, `deals.due_on`, `transmit_participations`, `deals.outcome` + `abandon_deal`,
      rappels `flag_deal_deadlines` (`deal_due_soon`, `deal_overdue`, `project_contracts_due`), notification `deals_transmitted`.
- [x] Lib : `lib/projects/deal-schedule.ts` (S-4 / S-3 / S-1 calculés), `lib/deals/project-groups.ts`, `list-groups.ts`,
      `transmit-actions.ts`, `setProjectDealSchedule`, `abandonDeal(dealId, outcome, reason?)`, textes `lib/i18n/fr/pds-mic.ts`.
- [x] Page d'un deal : « Prendre contact » au négociateur, « En attente de <négociateur> : prendre contact » à la responsable,
      date limite, issue d'un deal arrêté, « Contacté » pour « Call prévu », « Préparer le contrat » à la responsable.
- [x] Liste `/app/deals` groupée par projet (compteurs, date limite, « Sans projet », colonne « Échéance »), `DataTableGroupFold`
      + `useFoldedGroups` (aussi dans Travail).
- [x] Titres d'un collectif : ligne Tournage et échéances, cases, « Transmettre au business manager » ; `SelectAllBox` /
      `SelectRowBox`, `alert` d'un fait de module, `--preprod-bar-clearance`.
- [x] Guide de PO (`topics/business.ts`), lecteur des deals (date limite, issue), docs.
- [x] Tests : pgTAP `supabase/tests/pds-mic-process.test.sql` (43 assertions), tests deals / memo / call adaptés ;
      `scripts/deal-schedule.test.mjs`.

### Reste

- [ ] **Migration `20261204100101` appliquée en local seulement** : la vérifier (`db push --dry-run`) puis la pousser en
      pré-prod et en prod avec l'accord de Sacha (Vercel ne pousse pas les migrations).
- [ ] Validation d'Ibé : transmission, date limite, rappels, liste groupée ; propositions du PDF non reprises (fiche artiste en
      trois parties, statuts business détaillés, « Mes deals » sur plusieurs projets).

## Réseau en dossiers et suivi des listes (04/12/2026)

Ticket Notion Retours « Réseau : catégories à l'entrée, suivi des listes… » (Ibé, réunion du 30/11). Cadrage, proto et
ticket : `.tickets/archive/2026-12-04-reseau-groupes/`. Détail : `docs/ARCHITECTURE.md` (« Réseau en dossiers et suivi des listes »).

- **Entrée par dossiers** : `/app/network` s'ouvre sur « Dossiers » (listes puis catégories par métier), « Tout » à un
  clic, recherche dans tout le Réseau, une catégorie = le tableau filtré avec « Tout ajouter à une liste ».
- **Suivi d'une liste** : À contacter → Contacté (par qui, quand) → A répondu, filtre par suivi, manager lié et étape
  du deal (ou « Créer un deal ») sur la ligne, dernier contact sur la fiche latérale.
- **« Contacter »** : un mail par personne (« Bonjour {prénom} », aperçu, choix d'écrire au manager, personnes sans
  adresse marquées à la main) ; une réponse reçue dans la boîte de PO passe la personne en « A répondu ».
- **PO** lit les listes et en prépare une (`network_lists`, `propose_network_list`) ; guide mis à jour.
- Vérifié : `network-lists.test.sql` 57/57, typecheck, lint, build, parcours joué dans un Chrome sans interface sur
  la stack locale (Dossiers, catégorie, liste, suivi, fenêtre « Contacter », 390 px). **Aucun mail réel envoyé** et la
  réponse par le cron n'a pas été jouée de bout en bout.
- Écarté par Sacha : glisser une liste dans le « À » d'un mail ou les invités d'une réunion.
- [ ] **Migration `20261204120101` appliquée en local seulement** : à pousser en pré-prod puis en prod avec l'accord de
      Sacha (`db push --dry-run` d'abord).
- [ ] Reste : réponses automatiques d'absence comptées comme une réponse ; « Coordonnées privées » plutôt que « Aucune
      coordonnée » pour un contact privé ; même entrée par dossiers pour Contrats et Fichiers (ticket Contrats) ;
      photo de profil (B3 du même ticket).

## La Planche du Marketing : Brief de sortie et page Marketing (04/12/2026, branche `pre-prod`)

Proto `docs/protos/briefs-moins-algo.html`, intention « Planche 3 », validée par Sacha le 04/12 (« tout est bon […] tu
peux coder ça pour le marketing ») ; étendue à la page Marketing le même jour (« tu ne mets pas le rétroplanning en
frise ? ») ; panneau en cadre ancré sans ombre (« je voudrais juste une nouvelle frame à droite qui s'ouvre »).
Règles : `docs/DESIGN.md` (« La Planche », « Cadre ancré à droite », § 1 « Icônes de la Planche ») ; code :
`docs/ARCHITECTURE.md` § 8 nonies bis ; points à trancher : `docs/CONTEXTE-PROJET.md` § 10 point 8.

### Avant → après

| Avant | Après |
| --- | --- |
| Brief : bloc « La sortie » en lignes « libellé \| valeur » (Sortie le / dates d'un collectif, Enveloppe, Objectif, KPIs, Priorité), ⓘ par ligne | Une carte par fait, icône avant le libellé, ⓘ dans la carte ; un collectif : les dates sont sur les voies de la planche |
| « Reste de l'enveloppe » en pied de la liste des actions | Sous l'enveloppe, dans sa carte, avec sa barre (même calcul `restOf`, partagé avec le Budget) |
| Positionnement et Public : lignes « À écrire », champ ouvert sur la ligne | Emplacements en pointillé avec icône, écrits dans la carte (Entrée / Échap), carte une fois écrite, citation de l'échange dessous |
| Narratif en ligne (s'il existe) | Carte Narratif (s'il existe) |
| Actions : liste triée « J-n · nom · budget », groupée par sortie | Planche : axe en J-n, une voie par sortie, cartes à leur jour, « À dater » ; trois échelles, pincement, clavier |
| Ligne d'action ouverte sur place (nom, Pour, date en champ date, type « contenu / sans contenu » à la création, budget, Retirer) | Panneau à droite (cadre ancré) : type parmi huit en vignettes, nom pré-rempli par le type, Pour, J-n ‹ › + raccourcis + date en clair, budget, Supprimer avec « Annuler » ; la carte suit en direct |
| « + Action » ajoutait une ligne vide | « + Action » : le type en grandes vignettes, la carte apparaît en pointillé et suit le panneau ; rien d'écrit avant « Enregistrer » |
| Changer une date : ouvrir la ligne, champ date | Glisser (accroche au jour, « J-12 · mar. 24/11 », autre voie = autre « Pour », vers / depuis « À dater »), flèches (Maj = semaine) ou panneau ; écrit tout de suite, « Annuler » |
| Proposition de PO : ⓘ avec sa citation, « Garder » / « Annuler » sur la ligne | Carte marquée d'un point d'attention ; panneau « Garder » / « Retirer », citation sous le formulaire ; ne se glisse pas |
| Besoins du Cadrage repris en lignes d'actions | Dans « À dater » ; glissés sur la frise, gardés comme actions à ce jour ; repris à l'envoi sinon (inchangé) |
| Manques en rouge sur la ligne à l'envoi, focus sur le premier | Pointillé rouge et raison dans l'emplacement, message sous la planche pour les actions, **compte à côté du bouton**, focus sur le premier ; bouton jamais désactivé (inchangé) |
| Envoi, renvoi, demande de modification (motif en tête), PDF | Inchangés ; contenu envoyé avec le type de chaque action |
| Direction : `BriefDocument` avec des `DocumentSection` en lignes, boutons en bas | `BriefDocument` (état en pastille, PDF dans la tête) avec **les mêmes cartes et la même planche en lecture** dedans (zoom, rien ne bouge), boutons en bas, motif en modale (inchangés) |
| Brief validé : le même document | Le même document, pastille « Validé » |
| Type d'une action lu de ses mots | Type choisi gardé (`action_type`), lu des mots à défaut ; type d'une action commencée affiché, non modifiable |
| Retirer une action laissait son estimation comptée dans le reste | L'estimation prévue part avec elle (« Annuler » la remet) |
| Page Marketing : une ligne par action (date, J-n, nom, état), un bloc par sortie, « Aujourd'hui · … » en ligne, « Terminées » replié | La même planche, pour suivre : la carte dit l'état (« À vous · … » en bleu), un clic l'ouvre, « Aujourd'hui » dans chaque voie, terminées atténuées avec une coche à leur place ; plus de bloc « Terminées » ni de blocs par sortie |
| Page Marketing avant validation : « Le rétroplanning se remplit à la validation de la Stratégie. » | Inchangé |
| Chargement : lignes génériques | `loading.tsx` à la forme de la planche (Brief et page Marketing) |

### Fait

- Composants : `components/marketing/planche/` (`PlancheBoard`, `BoardCard`, `BoardLaneRow` / `BoardAxis`, `BoardTray`,
  `BoardZoom`, `ActionPanel`, `PlancheLoading`, `useBoardZoom`, `useBoardDrag`, icônes de type), `components/shell/page-aside.tsx`
  (`PageAside`, `PageAsideHost`), Brief (`BriefFacts`, `BriefTextCard`, `BriefPlanche`, `useBriefPlanche`), page Marketing
  (`MarketingPlanView`). Communs étendus par props facultatives : `FactCard` / `FactSlot` (`icon`, `error`, `id`),
  `ChoiceCards` (`size="sm"`, `columns={4}`), `ObjectPage` (hôte du cadre). Icônes dessinées : `IconCompass`,
  `IconMobile`, `IconNewspaper`, `IconZoomLarge` / `Normal` / `Close`.
- Logique pure testée : `lib/marketing/planche/` (`scale`, `stack`, `types`), `scripts/planche.test.mjs` (11 tests).
- Migration locale `20261205100101_marketing_action_type` + `supabase/tests/marketing-action-type.test.sql` (6/6).
- PO : le type de chaque action dans `marketing` (lecture) ; guide (`strategy`, `marketing`) réécrit.
- Proto copié dans `docs/protos/` avec son test (`docs/protos/tests/briefs-moins-algo.cjs`).
- Joué sur la stack locale : Brief vide, manques, faits remplis, création par type en direct, quatre actions, glisser
  (pendant / après), vers « À dater » + « Annuler », clavier, trois échelles, pincement Ctrl + molette, panneau (sans
  ombre ni voile, focus), envoi, demande de modification (motif obligatoire), renvoi, validation, Brief validé ; page
  Marketing d'un single, d'un collectif, de Nadia (sans Budget), avant validation, 390 px, clic sur une carte.
  Captures : `.tickets/2026-12-03-juridique-marketing-cadrage/screens-planche/`.

### Reste

- [ ] **Migration `20261205100101` appliquée en local seulement** : à pousser en pré-prod puis en prod avec l'accord de
      Sacha (`db push --dry-run` d'abord).
- [ ] Ressenti du glisser et du pincement à juger sur un vrai Mac (headless seulement) ; deux doigts sur téléphone non essayés.
- [ ] Points à trancher : `docs/CONTEXTE-PROJET.md` § 10 point 8 (date après validation, J+n, « Pour » d'une action commencée).
- [ ] L'export PDF garde sa forme de document (lignes) : la planche n'y est pas dessinée.

### Corrections après relecture (04/12/2026)

- Vue large de la page Marketing : la carte réduite contient toujours icône, J-n entier et point (96 px ; 84 dans le Brief).
- Vue normale de la page Marketing : l'état se lit en entier (carte 200 px × 60, deux lignes au plus, nom coupé avant
  lui et entier au survol), sur la frise et dans « À dater » ; « Aujourd'hui » dans la tête de la voie, hors graduations
  et cartes.
- **Sous 640 px, la page Marketing est une liste par dates** (`BoardList`, mêmes cartes et modèle ; groupée par sortie,
  « Aujourd'hui » à sa place, « À dater » en fin) ; le Brief garde la planche. Écart écrit dans `docs/DESIGN.md`.
- Collectif joué en écriture sur « PDS Mic 29 » (dates des deux sorties rendues différentes en SQL local : 12/02 et
  12/03/2027) : création sur la bonne voie (J-14 · 29/01), glisser vers l'autre voie (J-14 · ven. 26/02, toast « pour
  « Dernier tram » »), « Pour » changé dans le panneau (la carte change de voie en direct), envoi, validation.
- Clés en double après la validation : c'était `ResultBanner` (`components/shell/module/result-banner.tsx`), qui gardait
  les étapes débloquées par leur seul nom (« Fiche », « Préparer » de plusieurs actions) ; `ResultUnlocked.key`
  (identité de l'étape, `lib/journey/outcome.ts`) sert de clé. Les cartes de la page Marketing ont pour clé type de pièce
  + id.
- Défilement automatique quand on glisse contre un bord du cadre (deux côtés, 12 px par image au plus, accroche au jour
  suivie) ; Échap pendant un glisser le laisse tomber.
- Vu en passant, non corrigé (comportement d'avant) : deux leviers qui disent la même chose (« Relations presse » et
  « Relations presse / médias ») ne font qu'une action une fois la Stratégie validée (`sameThing`, `compose.ts`).
- Reste : un toast (« Déplacée à … ») se pose 8 s sur le bas du panneau ouvert, au-dessus de ses boutons.

## Le Dossier du Juridique d'un collectif en cartes (04/12/2026, branche `pre-prod`)

Sacha, 04/12/2026 : « pour le juridique je veux des cards sauf pour les questions sur le projet qui seront des
lignes » (proto `briefs-moins-algo.html`, intention Cartes, module Juridique). Écrans : « Projet » › Questions sur
les sons, puis Confirmation. **Forme seulement, sans migration** : mêmes Server Actions, droits et fonctions SQL.
Détail : `docs/ARCHITECTURE.md` § 8 sexies « Dossier d'un collectif en cartes », règle : `docs/DESIGN.md` « Dossier en
cartes ». Captures : `.tickets/2026-12-03-juridique-marketing-cadrage/screens-juridique-cartes/` (`avant/`, `apres/`,
`proto/`).

### Avant → après (rien n'est retiré)

| Avant (03/12) | Après (04/12) |
| --- | --- |
| Un son = un cadre « disque + nom », « + Personne » en tête | Un son = pochette du Catalogue, titre, « feat. … » ; « Ajouter une personne » = carte pointillée en fin de son |
| Une personne = une ligne « nom · rôles » | Une personne = une carte (initiales, nom, rôles) ; sans rôle : pointillé « Rôle à choisir » |
| Ligne ouverte : rôles en puces, « Retirer de ce son », « Enregistrer », Échap | Carte ouverte sur toute la rangée, mêmes contrôles, Échap rend le focus à la carte |
| Personne ajoutée : `PersonPickerField` du Réseau, rôles du Réseau pré-cochés | Identique, dans la carte ouverte |
| Invité en lecture seule (featuring lu depuis sa participation) | Identique (carte sans bouton) |
| Artiste principal sans « Retirer » | Identique |
| Citation de « Dicter ou coller » sous la ligne | Sous les rôles, sur la carte ; « Dicter ou coller » inchangé (seule entrée par l'IA) |
| Oui / Non en lignes, segments au bout | Lignes « Le projet » ; questions en forme interrogative ; répondue = texte qui se rouvre au clic ; « Oui » garde ses précisions (œuvre reprise : son, élément, œuvre, auteur ; éditeur ; accord : avec qui, type) ouvertes dessous |
| Lecture seule d'un « Oui » : les champs restaient affichés | Ce qu'il nomme écrit sous la réponse (« Éditions Néon ») |
| Ce que le Cadrage a réglé n'est pas reposé | Identique (`intakeQuestions`) |
| Manques : rouge sur la ligne, compteur, focus, premier manque ouvert | Rouge sur la carte (pointillé + raison) ou la ligne, compteur, focus ; la carte n'est plus ouverte d'office ; « Enregistrer » d'une carte ne rougit qu'elle |
| Confirmation : une ligne par personne, « À choisir » en liste déroulante pointillée | Une carte par personne (rôle, accord prévu en gras) ; exception = pointillé « Choisir l'accord » qui s'ouvre sur les accords en puces, « Annuler » / « Enregistrer » |
| « Pas d'accord nécessaire » + champ motif | Motif obligatoire (zone de texte), refusé vide ou « déjà payé » ; le motif d'une décision déjà prise se lit sous l'accord |
| Règles du projet : trois lignes libellé \| valeur | Trois cartes de faits (artiste principal, invité en featuring + modèle, SACEM) |
| Modèle de participation choisi par la direction sur la règle ; sinon « En attente de … » | Identique, sur la carte de la règle (deux colonnes pendant le choix) |
| Fiche de l'artiste principal demandée seulement si la SACEM en a besoin, dans le son | Inchangé (hors de ces écrans) |
| Cadenas : Confirmation verrouillée tant que les questions sont ouvertes | Inchangé (frise et cadre) |
| Après « Confirmer le dossier » : liste des sons, « Dossier confirmé. Les N sons sont ouverts. » | Identique, vu à l'écran |
| Chargement : frise + lignes génériques | Frise, puis squelette aux formes des cartes (`SonsLoading`, `Suspense`) |

### Fait

- Composants (`components/legal/sons/`) : `PersonCard`, `SonGroup` / `SonCardGrid`, `SonPersonCard`,
  `PersonRolesEditor`, `YesNoLine`, `AgreementCard`, `AgreementEditor`, `ProjectRules`, `SonsLoading`, `sons-loaded`,
  `sons-merge`, `focus` ; retirés : `PersonLine`, `AgreementSlot`, `SonFrame`.
- `lib/legal/confirmation/sons.ts` : `coverUrl`, `guests`, motif d'un « Pas d'accord » décidé ; `sons-queries.ts` :
  `loadSonCovers`. Textes : `lib/i18n/fr/legal-collective.ts`. Guide de PO : `lib/assistant/guide/topics/workflows.ts`.
- Joué à l'écran (Lina, « PDS Mic 32 ») : manques en rouge, ajout de Karl Mixe (Réseau) avec Mixage, Oui / Non,
  « Oui » éditeur avec précision, passage à la Confirmation, manque « Choisissez l'accord de Karl Mixe. », « Pas
  d'accord » sans motif refusé, « Autre accord », confirmation, retour à la liste avec le bandeau. « PDS Mic 29 » :
  personne sans rôle en rouge (clair) ; Claire : choix du modèle sur la carte de la règle. Bureau et 390 px, sombre et
  clair.

### Reste

- [ ] Point à trancher avec Ibé : `docs/CONTEXTE-PROJET.md` (le proto montre « Envoyer à Claire Morel / Valider le
      dossier », non codé).
- [ ] Le Juridique d'un projet simple (Cadrage juridique, Confirmation) garde sa forme.
- [ ] Non joué : « Dicter ou coller » (appel au modèle), « Retirer de ce son » d'un crédit enregistré, emprunt « Oui »
      avec ses quatre champs, dix sons (le projet le plus chargé, « Assurance 30 », en a six).

### Planning / Liste et zoom par l'axe (04/12/2026)

Retour de Sacha : « pour le rétroplanning je ne veux plus des boutons pour réduire/agrandir, à la place je veux un bouton
planning ou liste pour lister les actions, je voudrais aussi pouvoir zoomer dézoomer en cliquant sur ou entre les dates
et glisser d'un côté ou de l'autre ». Un seul composant, donc le Brief, la page Marketing et le document de la direction.

| Avant | Après |
| --- | --- |
| Trois boutons d'échelle en barres (vue large, normale, rapprochée) | Choix « Planning / Liste », gardé dans l'adresse (`?vue=`) |
| Liste seulement sur la page Marketing sous 640 px | Liste choisissable partout (bureau et téléphone), une ligne par action en texte ; mêmes gestes sauf le glisser |
| Zoom : boutons, pincement, + / − / 0 | Appuyer sur l'axe des dates et glisser (droite = agrandir), jour appuyé fixe, double-clic = vue d'ouverture ; pincement et clavier restent |
| « Ajuster » dès que la frise dépassait | « Ajuster » seulement hors de la vue d'ouverture |
| « Déplacée à … · Annuler » en toast, parfois sur les boutons du panneau | À côté du titre de la planche |


### Juridique d'un projet simple : un seul Dossier, en cartes (04/12/2026)

Sacha, devant le Cadrage juridique d'un projet simple : « juridique il y a encore des questions type IA ? » ; à la
proposition d'aligner le simple sur le collectif : « ok lance ». Un seul modèle de Juridique : Questions →
Confirmation, en cartes, puis les démarches. Aucune migration. Détail : `docs/ARCHITECTURE.md` § 8 sexies ; demandes
d'Ibé changées et décisions prises seul : `docs/CONTEXTE-PROJET.md` § 10 point 10.

| Avant (projet simple) | Après | Où |
| --- | --- | --- |
| Frise : État des lieux → Cadrage juridique → Confirmation → Plan d'action → Suivi → Prêt pour la sortie | Questions → Confirmation → Prêt pour la sortie ; une fois confirmé : Dossier → Accord → Fiches → Répartition → SACEM → Prêt | `lib/legal/journey.ts`, `simple-points.ts` |
| État des lieux : faits connus / à confirmer / manquants, en lignes, chacun modifiable sur place | Retiré de l'écran. Connus : pré-remplis dans les Questions (artiste principal, featuring, crédits, ingés son du Cadrage et des sessions). À confirmer : les liens au Réseau dans Fiches (« Relier à sa fiche du Réseau », « Ajouter au Réseau »). Manquants : contrôles de « Prêt pour la sortie ». Modifier ISRC, ISWC, ℗, splits, déclarations : fiche du titre au Catalogue. Données gardées, lues par PO | `sons-queries.ts`, `sons-bases.ts` |
| « Ajouter un intervenant » non crédité (studio, avocat…) | Retiré de l'écran (point à trancher) ; les intervenants déjà ajoutés gardent leur fiche et paraissent à la Confirmation sous « Projet » s'ils ont un accord à décider | — |
| Cadrage juridique : PO pose une question à la fois, interprète la réponse (« Ce que PO a compris »), « Modifier ma réponse », « Réponses » | Formulaire : une carte par personne de chaque titre (rôles à cocher, « Ajouter une personne » du Réseau, « Retirer de ce titre ») ; questions du projet en lignes Oui / Non (« Le titre reprend-il une œuvre existante ? », « Le titre a-t-il un éditeur ? », « Un accord existe-t-il déjà pour ce projet ? »), réponse en texte qui se rouvre, précisions sous un « Oui » ; IA seulement dans « Dicter ou coller » | `components/legal/sons/` |
| « Questions que PO ne pose pas » (réglées par le Cadrage ou les données) | Toujours non posées et plus affichées ; ce que le Cadrage a dit d'une question ouverte s'affiche sous elle | `YesNoLine note` |
| Réponses déjà données au Cadrage juridique | Reprises dans le formulaire (Oui / Non, éditeur, emprunt, accord) ; un second emprunt ou un autre éditeur n'est jamais réécrit | `answersOf`, `sons-answers.ts` |
| Confirmation : « À décider », tableau par titre (Tous / À décider / À suivre / Clairs), Règles du projet à choisir, SACEM par titre, « Voir les réponses sources » | Une carte par personne avec l'accord prévu ; seules les exceptions se choisissent (« Pas d'accord nécessaire » demande pourquoi) ; Règles du projet en cartes (Invité en featuring s'il y en a, SACEM), appliquées par défaut | `SonsConfirmationView` |
| L'artiste principal : une démarche seulement s'il était crédité | Une carte comme les autres ; hors Réseau, « À ajouter au Réseau » avec le bouton ; à la confirmation, il entre au dossier juridique (interprète) et a sa démarche de contrat | `sons-prepare-actions.ts`, `proposal.ts` |
| Plan d'action : « Contrats des intervenants » (Contrats à prévoir), démarches à garder / attribuer / dater, « Lancer le plan d'action » | La Confirmation décide les accords et lance le plan (toutes les démarches, responsable du projet, échéances calculées) ; responsable et échéance se changent dans chaque démarche | `confirmSonsDossier` |
| Plan lancé : priorité, lots, vues Par actions / Par artistes / Par titres | Les points de la frise (Accord, Fiches, Répartition, SACEM) ; « Ajouter au plan » dans l'étape de la démarche | — |
| Décision de la direction sur un modèle demandé (Plan d'action) | Sur la page Confirmation (l'adresse du Plan y mène) | `ConfirmationStep` |
| « Suivi » (démarches proposées, verrouillées) | Retiré : les démarches n'apparaissent qu'une fois le dossier confirmé ; `/legal/suivi` ouvre la démarche qui attend | `legalRouteOf` |
| Vue d'ensemble : chevrons « État des lieux », « Plan d'action », raison « N questions de PO », « Plan d'action à lancer » | « Dossier », « Démarches », « N questions à répondre », « Dossier à confirmer » | `lib/workflow-status/rules.ts`, `shell.ts` |

**Cas de reprise des projets en cours (données locales, vérifiés à l'écran et en base)**

- *Au milieu de l'ancien Cadrage juridique, sans réponse* (« Audit Marketing ») : `/legal` et `/legal/inventory`
  ouvrent les Questions, les personnes pré-remplies, la question restante avec les mots du Cadrage
  (`apres/s08`, `r01`, `r02`, `s01`).
- *Cadrage juridique à moitié répondu* (« Marée basse ») : les réponses reprises (« Non » à l'emprunt et à l'accord),
  seule la question de l'éditeur reste à répondre (`apres/s03`) ; `?question=` mène aux Questions (`s10`).
- *Dossier confirmé, plan pas lancé* (« Ciel ouvert ») : la Confirmation se rouvre en cartes (Mona Lys, artiste
  principale, et Karim Haddou à choisir) ; confirmé à l'écran : plan lancé avec le contrat de Mona Lys, pas de contrat
  pour Karim (« Pas d'accord nécessaire » et son motif), dossier toujours confirmé (`t01`, `t02`, base vérifiée).
- *Plan lancé* (« Lumière froide ») : frise Dossier (Questions, Confirmation en lignes) → Accord → Fiches → SACEM →
  Prêt ; ses six démarches inchangées (Bastien Coll signé, accord d'Inès Robin à décider, autorisation sécurisée) ;
  rien de recréé ; `/legal/plan` mène à la démarche qui attend, `/legal/suivi` aussi (`s04` à `s07`, `s09`). Son
  artiste principale n'a pas de démarche d'accord (elle n'était pas créditée) : point à trancher (g).
- *Collectifs* (« Audit Juridique », « PDS Mic 32 », « PDS Mic 29 ») : inchangés (« Questions sur les sons », « Un son
  reprend-il… », PDS « Pas d'accord, artiste du label ») (`u01` à `u05`).

**Joué à l'écran** sur deux projets simples neufs créés par les vrais gestes (script SQL rejouant les fonctions de
l'app comme Claire et Lina) : « Orage lent » (Mona Lys + Aya Nour en featuring + Inès Dorval) : Questions
pré-remplies, manques en rouge, ajout de Karim Haddou depuis le Réseau, « Enregistrer » sans rôle refusé, Mixage, un
« Oui » éditeur sans précision refusé puis rempli, passage à la Confirmation, trois accords manquants en rouge,
« Pas d'accord » sans motif refusé, confirmation, frise des points. Le premier passage a révélé que l'accord de
l'artiste principale manquait au plan (lecture de l'inventaire mémorisée dans l'action) : corrigé par
`prepareSonsDossier` (requête à part) ; sur « Orage lent », son contrat se propose depuis par « Ajouter son contrat au
plan ». « Brume douce » (Lou Ardent, hors Réseau, + Inès Dorval) : « Oui » accord sans type refusé, artiste hors
Réseau en rouge à la confirmation, « Ajouter au Réseau » depuis la carte, carte à choisir, confirmation, contrat de
Lou Ardent dans le plan et dans Accord (`q01` à `q11`). Bureau et 390 px, sombre et clair.

### Reste

- [ ] Points à trancher avec Ibé : `docs/CONTEXTE-PROJET.md` § 10 point 10 (dont la nature « Contrat d'artiste »,
      l'artiste principal des dossiers déjà confirmés, « Ajouter un intervenant » non crédité).
- [ ] Non joué : « Dicter ou coller » (appel au modèle), « Retirer de ce titre » d'un crédit enregistré, un emprunt
      « Oui » avec ses quatre champs sur un projet simple, la décision d'un modèle par la direction sur la
      Confirmation (aucun modèle demandé en local).
- [ ] Textes devenus inutiles dans `lib/i18n/fr/legal.ts` (Cadrage juridique, Plan d'action) et prompts de
      `lib/ai/instructions/legal-intake.ts` non purgés ; `lib/legal/steps-done.ts`, `demarches/fold.ts`,
      `splits/compare.ts` étaient déjà sans usage avant ce lot (laissés).


## Parcours Marketing après le Brief de sortie, lots 1 à 4 (05/12/2026, branche `pre-prod`)

Audit `.tickets/2026-12-04-marketing-parcours/` (proto `marketing-parcours.html`, intention « Planche »), décisions de
Sacha du 05/12 (`.tickets/2026-12-04-audit-parcours/CODER.md`). Suivi détaillé : `SUIVI.md` du même dossier.

- [x] **Lot 1, les impasses** : la Fiche se désigne dès le Brief de sortie validé (la désignation ouvre la Conception) ;
      « Écrit aussi les fiches des contenus · Oui / Non » à la désignation de la responsable créative
      (`assign_design_creative`, trigger pour les fiches créées ensuite) ; le module d'une campagne reste atteignable en
      « Mesurer » ; la direction valide un message presse soumis, donne le bon à payer, vérifie un paiement, décide le
      bilan d'agence (`20261206100201`).
- [x] **Changement commun** : « Signaler un blocage » et « Noter une information » dans le « ⋯ » de l'en-tête, pour
      tous les modules (`StepTools` porté dans `ModuleHeader`).
- [x] **Lot 2, la Fiche en cartes** : six cartes, Sous-titres en Oui / Non, le rare derrière « + Ajouter », manques en
      rouge seulement à l'envoi, document validé en bas ; **la validation vaut transfert en Production**
      (`20261206100301`) ; dates de tournage et de montage retirées de la Fiche.
- [x] **Lot 3, la frise d'un contenu en six points** : Fiche, Devis, Tournage, Montage, Diffusion, Résultats (pochette :
      Fiche, Versions, Publication, Résultats) ; une ligne par démarche ouverte sur place ; anciennes adresses
      Préparation / Livraison redirigées.
- [x] **Dater ou déplacer une action après la validation de la Stratégie** (`move_marketing_action`,
      `20261206100401`) : glisser, flèches, panneau ancré à droite sur la page Marketing.
- [x] **Lot 4, le Devis** : « Comment organiser la préproduction ? » retirée ; le devis d'une société ne dépend plus que
      de « Qui produit ? » (la préparation devient la première ligne du Tournage) ; la société en carte de son lien
      `/p/` (envoyer, renvoyer, ouvert ou non) et « Déposer le devis à sa place ».
- [ ] Lots 5 (Direction créative en deux points), 6 (campagnes en cartes), 7 (Bilan en trois points) : à faire.
- [ ] Migrations `20261206100101` à `20261206100401` à pousser en pré-prod puis en prod avec l'accord de Sacha.

| Avant | Après |
| --- | --- |
| Fiche : nom de la cheffe de projet en rouge, sans bouton, tant que la Conception n'est pas démarrée | « Qui écrit la fiche * » dès le Brief validé ; l'attente se dit en gris |
| Responsable désigné fiche par fiche | Une fois (« Écrit aussi les fiches · Oui ») ; « Changer qui écrit la fiche » dans le « ⋯ » de la fiche |
| Fiche en 15 lignes « libellé \| valeur », 14 « Modifier », « À faire » en rouge, « Non renseigné » | 6 cartes + Sous-titres en ligne, rare derrière « + Ajouter », rouge seulement après « Envoyer » |
| Dates de tournage et de postproduction dans la Fiche | Retirées de l'écran (colonnes gardées, la Production les lit encore) |
| « Refuser » une fiche | Retiré de l'écran (une modification demandée avec motif suffit) ; gardé ailleurs |
| « Transférer en Production » après validation | Automatique à la validation ; gardé pour une fiche validée avant |
| Frise d'un clip en 8 points | 6 points ; Préparation fondue dans Tournage, Livraison dans Montage ; chaque étape = une ligne |
| « Comment organiser la préproduction ? » (PO, call, import) dans le Devis | Retirée ; mode gardé pour les productions déjà lancées ; préparation = ligne du Tournage |
| Attente du devis : « En attente du devis de … » | Carte du lien privé de la société, « Envoyer le lien », « Déposer le devis à sa place » |
| Campagne en « Mesurer » : module inaccessible | Module affiché dans les trois points |
| « À vous » sans bouton pour la direction (messages, bon à payer, bilan d'agence) | Les boutons de décision, autorisés en base |
| Deux boutons texte « Signaler un blocage » / « Noter une information » au pied de chaque étape | « ⋯ » de l'en-tête, formulaires en fenêtre |
| Planche de la page Marketing figée après validation | La cheffe de projet date et déplace (glisser, flèches, panneau) |

Tests : `marketing-parcours-impasses` (14), `marketing-fiche-transfer` (5), `marketing-move-action` (5).

## Calls et Notes : retour à la version actuelle (08/12/2026, branche `pre-prod`)

Sacha : « pour les calls on garde la version actuelle, elle est beaucoup plus simple à lire ». Revenus à l'état d'avant
le 05/12 : la page d'un call avec « Maintenant » et sa colonne latérale, « Rejoindre » puis « Commencer
l'enregistrement », le compte rendu et ses actions « Créer la tâche », le résumé en fenêtre, la clôture une fois tout
fait ; « Nouveau call » des Notes en fenêtre ; le formulaire de call des modules avec « Voir le récapitulatif ». Gardés :
les sorties d'un échange des modules du 04/12 (« Annuler l'échange », « Continuer sans le compte rendu ») et le retrait
des astérisques du modèle dans les décisions et l'e-mail du résumé (vraie correction). Migrations
`20261206140101_call_ways_out` et `20261206140201_call_objective` gardées en local (inoffensives, plus utilisées à l'écran,
non poussées). Détail : `.tickets/2026-12-04-audit-parcours/calls-sessions-plan/SUIVI.md`, « Retour à l'actuel des calls,
08/12 ». Le chantier du 05/12 ci-dessous n'est donc plus dans l'app.

## Plan du projet et Sessions studio : retour à la version actuelle (07/12/2026, branche `pre-prod`)

Sacha a comparé l'actuel et la proposition du 05/12 : « pour le Plan du projet et les Sessions studio je préfère la
version actuelle ». Revenus : le Plan (verrouillé avec son bandeau, fil en quatre groupes, pastilles du pilote avant le
lancement, cartes lancées sans geste, « Étapes du plan » repliées en tableau, écart au Brief en une phrase) et les
Sessions (onglets, page avec « Préparation » / « Informations », compte rendu en fenêtre, titres et liens en tableaux,
bandeau des contrats). Les calls et les Notes gardent la version du 05/12. Migration `20261206140301_plan_drift_checked`
retirée (jamais poussée ; annulée dans la base locale). Détail et inventaire (a / b / c) :
`.tickets/2026-12-04-audit-parcours/calls-sessions-plan/SUIVI.md`, « Retour à l'actuel du 07/12 ». Reste : le
groupement des lignes du tableau des sessions, après validation de son proto.

## Calls, sessions studio, Plan du projet : sorties, frise, cartes (05/12/2026, branche `pre-prod`)

Audit `.tickets/2026-12-04-audit-parcours/calls-sessions-plan/` (suivi détaillé, captures et cas de reprise :
`SUIVI.md`, `screens-code/`). Rien de commité. Migrations locales `20261206140101_call_ways_out`,
`20261206140201_call_objective` (tests `call-ways-out.test.sql` 13/13), à pousser avec l'accord de Sacha.
**Plan du projet et Sessions studio revenus à la version actuelle le 07/12** (Sacha : « je préfère la version
actuelle ») : leurs lignes sont retirées du tableau, la migration `20261206140301_plan_drift_checked` aussi ; proposition
sauvegardée dans `proposition-plan-sessions.patch` et `proposition-plan-sessions/`.

| Avant | Après |
| --- | --- |
| Échec du compte rendu : « Réessayer » seul | Selon l'erreur : « Réessayer » ou « Déposer un autre fichier », et toujours « Continuer sans le compte rendu » (vers la clôture) |
| Call passé jamais enregistré : déposer, rien d'autre | Déposer, ou « Continuer sans enregistrement » |
| Une action non transformée en tâche bloquait la clôture ; résumé sans « Passer » | « Pas une tâche » (réversible), « Passer » le résumé, « Clôturer le call » toujours possible |
| Astérisques dans les décisions et l'e-mail | Retirés (`withoutMarkdownMarks`) |
| Page d'un call : « Maintenant », colonne latérale, pastille d'état | Frise Préparer → Enregistrer → Compte rendu → Clôture (`?etape=`), le point seul ; préparation en cartes, compte rendu en document, points à suivre en cartes « Qui ? Pour quand ? », clôture avec l'e-mail tel qu'il partira |
| « Rejoindre » + « Commencer l'enregistrement » ; « Arrêter » puis « Envoyer » | « Rejoindre et enregistrer » ; « Arrêter et envoyer » (un enregistrement presque muet reste relu avant envoi) |
| « Modifier le call » dans l'en-tête | Dans la carte « Quand » de Préparer (objectif modifiable) ; « Annuler le call » ajouté |
| « Nouveau call » des Notes : fenêtre sans objectif ni ordre du jour | Panneau ancré, « + Objectif », « + Ordre du jour », le call en pointillé dans la liste (`calls.objective`) |

### Reste
- [ ] Le formulaire des modules (`CallPrepForm`) n'est pas fondu dans le formulaire unique : deux options dans `SUIVI.md`.
- [ ] Lot 4 (traitement côté serveur et notification) non fait : impossible de façon fiable avec la stack actuelle.
- [ ] Jamais vus : enregistrement en cours / en pause / interrompu.

## Juridique après le Dossier, lots 1 et 2 : bugs, puis « Accords » en cartes (05/12/2026, branche `pre-prod`)

Audit `.tickets/2026-12-04-audit-parcours/juridique/` (suivi : `SUIVI.md`). Rien de commité.

- **Lot 1, bugs** : B1 « Prêt pour la sortie » dit « À décider » pour un accord pas décidé (plus la pastille de la
  fiche) ; B2 la répartition et la SACEM d'un titre n'attendent que les fiches de ses créateurs (dépendance
  `fiches:<master>`, migration `20261206160101` qui recalcule les plans lancés, test pgTAP `legal-title-fiches`) ;
  B3 règle SACEM du projet appliquée aux dossiers confirmés (même migration), décision et « Changer pour ce titre »
  dans l'étape SACEM (`SacemTitleForm`) ; B4 les raccourcis du cadenas passent à la ligne à 390 px ; B5 une
  répartition verrouillée se lit sans éditeur ni bouton ; B6 « confirme ou conteste » au singulier ; B7 plus de
  « facultatif ».
- **Lot 2, « Accords »** : un point au lieu d'« Accord » et « Fiches », une carte par personne (`PointCards`,
  `lib/legal/person-cards.ts`, `PersonCardBody`), anciennes adresses redirigées, liste des sons qui dit le geste et
  sa personne, guide de PO mis à jour.

| Avant | Après |
| --- | --- |
| Points « Accord » et « Fiches », une ligne par étape (une personne sur deux ou trois lignes) | Point « Accords », une carte par personne, un état ; ouverte : accord, fiche, contrat |
| « Décider l'accord » en valeur bleue et en bouton | Une seule fois, dans la section « Accord » de la carte |
| « Ajouter son contrat au plan » en ligne séparée | Bouton de la section « Accord » (code `add_legal_plan_items` gardé) |
| Contrat pas encore généré : carte document vide | Une ligne : « Le contrat se prépare dès que sa fiche est validée » (ou qu'un modèle est choisi, ou l'accord du deal) |
| Changer un accord décidé : ancien Plan d'action (redirigé) | « Changer l'accord » sur la carte, même formulaire |
| « Sans accord · n » : « justifié » seul | Le motif sur la carte |
| Liste des sons : « À vous · Accord » | « À vous · Vérifier la fiche de Mona Lys » |
| SACEM : « Décider pour ce titre » vers une page disparue | Décidée sur place ; règle du projet appliquée ; « Changer pour ce titre » |

### Reste

- [x] Lot 3 en partie (05/12) : contrat lu comme un document (valeurs dans le texte, ⓘ de source), décision de la
      direction et envoi au pied du document, contre-signature en un dépôt, vérification en une case (grille dans
      l'ⓘ), signé replié, « ⋯ » de la carte (« Changer l'accord », responsable et échéance), rémunération corrigeable
      sans fiche, frise du Juridique qui tient à 390 px (`StepFrieze fit`), fiche reçue en cartes ; parcours joué de
      la fiche à « Signé » (Karim Haddou, « Assurance 30 »).
- [ ] Reste du lot 3 (nature « Contrat d'artiste », artiste principal des dossiers confirmés avant le 04/12,
      « Ajouter un intervenant », modèle validé sur la carte) et lots 4 à 6 : voir `SUIVI.md`.

## Aucune impasse après un échange, mail honnête, Brief de cadrage en Planche (04/12/2026, branche `pre-prod`)

Trois retours de Sacha du 04/12 (`docs/bonnes-pratiques/retours-design.md`). Rien de commité.

**1. Échanges : deux sorties partout.** Composants communs `CancelExchangeButton` et `ContinueWithoutReportButton`
(`components/calls/prep/`, ceux du Cadrage supprimés), action `cancelPlannedExchange` (`lib/calls/prep/cancel-actions.ts`),
SQL `cancel_planned_exchange` (migration locale `20261205150101`, pgTAP `cancel-planned-exchange.test.sql` 10/10).
Cadrage, Stratégie, Direction créative, Production : annuler + continuer ; Brief du Master : annuler (un échec n'y bloque
rien) ; deal : annuler (un échec ne bloque pas le deal). Message `provider_quota` sans « fournisseur ».

**2. Après le call.** `summaryDraft` n'annonce que ce qu'il contient ; `summaryHasContent` conditionne le résumé
(Cadrage, Stratégie, Direction créative, Production, page d'un call) ; « Passer » à côté de « Envoyer aux participants »
(`MeetingSummaryBlock skipHref`) et « Ouvrir le Brief de cadrage » / « de sortie » quand rien n'est à envoyer.

**3. Brief de cadrage en Planche.** `BriefCards`, `BriefCard`, `BriefPeople`, `BriefDeadlines` (+ `use-deadline-planche.ts`,
`lib/framing/deadline-planche.ts`), `brief-measures-editor.tsx` ; `brief-prose.tsx` et `DeadlinesEditor` supprimés ;
`loading.tsx` aux formes des cartes. La Planche remonte dans `components/ui/planche/` et `lib/ui/planche/` (props `title`,
`kinds`, `trayDrop`, `item.note`), le propre du Marketing reste dans `components/marketing/planche/`. `FactCard` : `prose`,
`error`, `id`, `className` ; `FactSlot className` ; `DeadlineEditor` : `onDraft`, `bare` ; `JourneyLoading children`.

Avant → après des lignes du Brief :

| Ligne du modèle | Rédigé (avant) | Planche (après) |
| --- | --- | --- |
| Projet | « X, single de Y, » dans une phrase | carte (icône disque), lecture seule |
| Titres | phrase « Titres : … » | carte, si plusieurs titres |
| Sortie le | mot cliquable | carte, ou emplacement « + Choisir la date de sortie » |
| Budget | mot cliquable | carte, ou emplacement « + Donner le budget » |
| Contraintes | « Contraintes : aucune » | carte (texte long en graisse normale), sinon « + Contraintes » |
| Échéances | phrase de toutes les échéances | Planche : une carte par échéance sur l'axe, « + Échéance », panneau à droite ; vide : « + Échéances » |
| Objectif | mot cliquable | carte, ou emplacement « + Écrire l'objectif » |
| Critère de réussite | mot cliquable | carte, ou emplacement ; en phrase : rouge « cible chiffrée » à l'envoi |
| Priorité | mot cliquable | carte, ou emplacement « + Dire ce qui prime » |
| Ce qu'il faut produire | « Il faut … » | carte, ou emplacement « + Choisir ce qu'il faut produire » |
| Responsable | nom dans une phrase | carte de personne, lecture seule |
| Direction créative | nom dans une phrase | carte de personne, ou emplacement « + Choisir qui porte la création » |
| Mix et mastering | « Mix et mastering : à choisir » | carte de personnes (deux rôles si deux personnes), sinon « + Mix et mastering » |

**Joué et vu à l'écran** (`.tickets/2026-12-03-juridique-marketing-cadrage/screens-cadrage-cartes/`) : avant / après du
Brief (Mirage, bureau, 390 px, sombre et clair), Brief vide et manques en rouge (« Test », 6 manques), carte ouverte,
panneau « Nouvelle échéance » avec la carte en création, Claire sur « PDS Mic 32 » (valeurs longues, échéances J-21, J-7,
J sur l'axe) et « PDSMIC12 » (gestes en bas) ; Stratégie de « Minuit pile » : annulation d'un échange prévu, puis échec
« saturé » avec « Réessayer » + « Continuer sans le compte rendu » → Brief de sortie ; Cadrage de « Test » après un
échange : résumé « Voici ce qui en a été retenu. » + « Passer », puis sans contenu « Ouvrir le Brief de cadrage » ;
Brief de sortie et page Marketing de « Velours » inchangés après le déplacement de la Planche. Données de test retirées.

### Reste

- [ ] Non joué : glisser une échéance à la souris, « Dicter ou coller », un vrai enregistrement (échecs simulés en base),
      l'envoi réel d'un résumé (le SMTP local est le vrai Gmail de po@ : aucun mail envoyé pendant les tests).
- [ ] Migration `20261205150101_cancel_planned_exchange` à pousser en pré-prod puis en prod avec l'accord de Sacha.


## Master et Distribution : le proto codé (05/12/2026)

Lots 1 à 4 faits, 5 à 7 en partie, 8 à peine commencé (détail, cas de reprise et reste :
`.tickets/2026-12-04-audit-parcours/master-distribution/SUIVI.md`).

| Avant | Après |
| --- | --- |
| Mixage envoyé : trois gestes sans ordre | « n choses à faire » en tête : dossier fermé, question, tarif (`StepTodos`) |
| « En attente de Lina » vu par le DG au Brief | L'attente du parcours (Nadia) |
| « demandez-la » (dérogation) sans bouton | « Demander une dérogation à … » (blocage signalé à la direction) |
| Champs du refus affichés à côté de « Valider la V1 » | « Valider » puis « Demander une modification » (fenêtre) |
| Lien `/m/` fermé sans sortie | « Demander un nouveau lien à … » |
| « D'où part » enregistré au clic | Gardé au dépôt du fichier |
| Frise débordante à 390 px | Seul le point ouvert nommé (`StepFrieze compact`) |
| Source : quatre blocs, pas de geste | Geste en titre, voix en Oui / Non, suite dite |
| Brief en grilles, choix de départ, « À décider », « Questions à l'équipe » | Cartes, Planche des dates, « + Ajouter » ; ouvert directement |
| « Lire ma réponse » (PO) puis « Ajouter au Brief » | La direction créative écrit dans les cartes (`answer_master_direction`) |
| Dossier du mixeur en grille, dérogation jaune avant l'envoi | Document ; dérogation demandée après « Envoyer » |
| Tarif, lien, fil repliés sous « Détails » | Panneau ancré « Tarif, lien et échanges » |
| Master final : Origine, Repris par, bandeau vert, budget | Carte du master (ISRC), livrables en cartes |
| Distribution : frise de 7 étapes, entrée sur la Préparation | 4 points, entrée sur le geste |
| Contrôles en blocs de quatre lignes | Une ligne d'état, ⓘ, « Marquer conformes les n contrôles cohérents » |

Migration locale `20261206120101_master_direction_in_cards` (à pousser en pré-prod puis en prod avec l'accord de Sacha).

## Marketing : cinq retours de Sacha sur le proto (07/12/2026, branche `pre-prod`)

| Avant | Après |
| --- | --- |
| Devis : deux cases à cocher avant « Soumettre à … » | Devis lu comme un document (écart au budget, dépassement signalé sans bloquer), « Envoyer à Claire Morel » / « Demander une révision » |
| « Programmer la publication » laissait croire que l'app programme ; plateformes déduites du format | « C'est programmé » (déclaration) ; plateformes choisies dans la Fiche, relues à la publication avec le fichier livré et « Télécharger » |
| Retombée = une ligne de preuve rattachée à une personne | Retombée = une parution (média, type, date, lien), Déclarée / Vérifiée |
| Playlists : viser des playlists éditoriales, « Suivre les réponses » | Un pitch par plateforme déposé et déclaré (délais), curateurs à la sortie, playlists obtenues notées, « Clore sans playlist » |
| Objectifs du Bilan en tableau de colonnes | Bloc « Résultats » (`ResultRows`), budget engagé en dernière ligne |
| « Lancer l'activation » semblait ne rien faire | Le point suivant s'ouvre après le geste (`useOpenPoint`) |

Migrations locales `20261207100101` à `20261207100601` ; tests `production-journey` (mis à jour), `marketing-sheet-platforms`,
`marketing-press-coverage`, `marketing-pitch`. Détail et cas joués : `.tickets/2026-12-04-marketing-parcours/SUIVI.md`.

## Juridique : le proto validé, codé (07/12/2026, branche `pre-prod`)

Sacha a validé le proto du Juridique (page « Accords » refaite, animation « Fondu » choisie) et demandé « code le
Juridique ». Suite des lots 1 à 5 (05-06/12) ; détail, cas joués et captures :
`.tickets/2026-12-04-audit-parcours/juridique/SUIVI.md` (« Reprise du 07/12 »), `screens-code/accords/`, `lot6/`.

| Avant | Après |
| --- | --- |
| Carte ouverte sur toute la ligne, croix pour fermer, sections « Accord / Fiche / Contrat » avec libellés et filets | La rangée ne bouge pas ; la carte devient l'onglet du détail ouvert dessous (`CardTabs`, coins rentrants, Fondu) ; le détail ne redit rien de la carte, lignes-phrases puis objet, décision en bas |
| Contrat déplié à toutes les étapes ; « En attente de la direction » redit sous le document | Replié une fois validé ; l'attente dite par la carte seule |
| Modèle refusé : le motif seul, aucun geste | « À vous · Envoyer une nouvelle version du modèle » |
| Accord sans modèle : « Compléter ce qui manque » sans geste | « Choisir le modèle du contrat » |
| « Modifier le bulletin » : les cinq sections entières | « À décider » puis « Ce que PDS OS a rempli » replié |
| Prêt pour la sortie : bandeau, trois tuiles, contrôles « libellé, pastille, Source » | Verdict en une ligne, blocages en cartes (« Corriger dans … », dérogation en contour), « À suivre » / « Fait » en lignes, politique dans « ⋯ » |
| Participations : trois pastilles par invité | Un état (deal, puis contrat) |
| Page `/c/` rangée par workflow | « Ce que PDS attend de vous » d'abord |
| Échanges d'un emprunt à l'écran | Retirés de l'écran (gardés en base) |

Aucune migration. Vues gardées : `legal-context-4`, `legal-4`, `wf-legal-4`, `journeys-11`.

## Sessions studio : « Toutes » d'abord et « Grouper » (08/12/2026)

- La liste des Sessions studio (menu, onglet d'un artiste, section d'un projet) s'ouvre sur « Toutes » ; l'ordre des
  onglets et leurs compteurs ne changent pas, `?vue=` choisi est respecté.
- « Grouper » dans la ligne d'outils : Aucun (par défaut), État, Mois (`?grouper=etat|mois`) ; en-têtes repliables dans le
  même tableau (`useGroupedRows`, `UrlGroupBy`), tri et recherche dans chaque groupe. Aucune migration.

## Réseau : listes à plusieurs et vue Dossiers en bouton (09/12/2026)

Demande de Sacha du 09/12. Migration locale `20261209100101_network_list_move_people.sql` (à pousser en pré-prod et en
prod avec accord) ; test `network-lists` (66).

- Pile d'avatars des tuiles (`AvatarStack`) : fond opaque en thème sombre, initiales entières.
- « Nouvelle liste » : les personnes se choisissent dans le formulaire (`ListPeoplePicker`).
- Page d'une liste : cases à cocher, barre « Déplacer » (autre liste ou nouvelle, le suivi suit la personne) et
  « Retirer de la liste » (confirmé).
- PO : `propose_network_list_people` (ajouter, retirer, déplacer), guide mis à jour.
- La vue « Dossiers » n'est plus un onglet : bouton à deux icônes Dossiers / Tableau ; les onglets Tout / Personnes /
  Organisations n'apparaissent que sur le tableau.

## Deals : moins de bandeaux, en-tête de projet sur les colonnes, colonne « Projet » (09/12/2026)

Demande de Sacha du 09/12 (« il n'y a pas trop d'info ? », proto `docs/protos/deals-groupes.html`, version « Les deux »
retenue, avec le projet dans une colonne). Aucune migration.

- Un projet d'au moins deux deals garde son en-tête (`splitDealRowGroups`) ; les deals seuls dans leur projet et ceux
  sans projet suivent sous « Autres deals ».
- En-tête posé sur les colonnes (`DataTableGroupRow` sans `columns`, `DataTableGroupCell`) : « n accords sur n » et sa
  jauge sous « Étape », « Accords avant le … » sous « Échéance », « n arrêtés » après le nom.
- Colonne « Projet » (lien vers le projet si le lecteur le voit, « — » sans projet), présente tant qu'une ligne est hors
  d'un en-tête ; sous `lg` le projet revient sous le nom.
- Un deal seul dans son projet reprend dans « Échéance » la date des accords du projet quand il n'a pas la sienne.
- Un nom de deal très long est coupé (320 px) au lieu de faire défiler le tableau. Guide de PO mis à jour.

## Corrections du Juridique et puces des briefs (12/12/2026)

Retours d'Ibé du 09/12 (B1, B2, B3, D6, D2), lot L5 du ticket `.tickets/2026-12-11-reunion-ibe-09-12/`.

- **B1, survol des cartes d'Accords** : aucun fantôme ni pont ne capte le clic (`pointer-events: none`) ; durcissement de
  `CardTabs` : fantômes d'une animation interrompue retirés au montage, au démontage et par un délai de secours, classe
  `is-fading` jamais gardée. Cause exacte non prouvée sans navigateur : à rejouer à l'écran.
- **B2** : « Marquer la fiche comme envoyée » (`FicheMarkSent`) passe dans la carte du lien, à droite, sous la rangée du lien.
- **B3** : « Créditer les auteurs » ajoute le compositeur ou l'auteur sur place (`TitleCreditsAdd`, `ContributorForm` du
  Catalogue en modale) puis ajoute les démarches du titre au plan lancé (`addLegalPlanItems`) : plus d'étape « Ajouter au plan »
  juste après.
- **D6** : le bloc « Signatures » du bulletin SACEM dit l'état (« Signatures attendues · n signées sur m », « Signé par tous ») et
  chaque signataire non signé montre « Envoyé le … » quand son lien privé a été envoyé.
- **D2** : une valeur longue d'une carte de brief (Cadrage, Stratégie) s'affiche en puces quand elle a plusieurs éléments
  (`bulletItems` / `BulletText`, test `scripts/bullet-items.test.mjs`).

## Réseau : familles et image des listes (12/12/2026)

Retours d'Ibé du 09/12 (D13), lot L3 du ticket `.tickets/2026-12-11-reunion-ibe-09-12/`.

- **Familles** à la place d'une tuile par métier : Artistes, Création musicale, Image, Médias et influence, Business et
  juridique, Structures, Autres (`lib/network/families.ts`), en **tuiles rondes** (`RoundFolderTile`) ; une famille ouverte
  = le tableau avec un filtre par métier (`FamilyFilter`), « Artistes » avec Tous / Repérés / Signés ; les anciennes
  adresses `?metier=<rôle>` marchent.
- **Image d'une liste** : migration `20261212110101` (`icon`, `image_path`, `set_network_list_look`, policy d'insertion du
  bucket `network-pictures`), « Changer l'image » dans le « ⋯ » et choix à la création.
- **Dans une liste** : filtre par métier (si elle en mélange plusieurs), tri par en-tête (déjà celui du `DataTable`, la
  colonne Suivi trie dans l'ordre du suivi). « Créer un projet » proposé dès qu'une personne a le rôle artiste.
- Reste : migration à jouer et `network-list-look.test.sql` à passer (Docker éteint pendant le lot), écrans à regarder à
  1280 et 390 px.

## Vue par titre d'un collectif (12/12/2026)

Retours d'Ibé du 09/12 (D8, D9), lot L2 du ticket `.tickets/2026-12-11-reunion-ibe-09-12/`.

- **Un collectif lancé s'ouvre sur ses titres** : la page du projet redirige vers « Titres » (`/titles`), la Vue
  d'ensemble reste dans la navigation (`?vue=ensemble`, `projectOverviewHref`) ; l'entrée « Titres » ouvre `/titles`.
  Vues renommées et remises dans l'ordre : « Suivi » (`/titles`) puis « Parcours » (`/tracks`). Projet simple et
  collectif non lancé inchangés.
- **Cinq étapes par titre**, dans l'ordre du chemin : Négociation → Contrat → Son → Déclaration → Distribution, une
  pastille par étape vers sa page (deal, démarche, Master du titre, Juridique du son, sortie) ; une étape en retard
  dit sa date limite dépassée dessous, en rouge (S-3 des accords, S-1 des contrats). Son : séance à venir, « Son attendu »,
  « Sans fichier », puis les mots du Master. Déclaration : Répartition puis SACEM, lus des points du Juridique.
- **Colonnes** : Artiste, Titre, les cinq étapes et « ⋯ », sans défilement à 1280 px double barre ouverte (largeurs
  calculées dans `board-columns.tsx`). Statut, Contact, Téléphone, Rôle, Notes, Taux, Fiche, Sortie et Beatmaker passent
  dans la fiche latérale (qui lit aussi Son et Déclaration). Contrat avant l'accord : « À venir ». Récap compact
  (Vue d'ensemble, page d'un titre) : Titre, Négociation, Contrat, Son.
- **« Relancer »** dans le « ⋯ » d'une ligne dont le Contrat est en retard et où la personne doit signer ou remplir sa
  fiche : son lien privé renvoyé (`nudgeTitleParticipation` → `remindContactLink`). Pas de relance de la négociation
  (aucune n'existe ; le négociateur reçoit déjà `deal_overdue` chaque jour).
- Code : `lib/projects/title-lines-steps(-rules).ts`, `lib/projects/title-nudge-actions.ts`,
  `components/projects/titles/board-step-cells.tsx`. Pas de migration. Reste : regarder l'écran à 1280 et 390 px.

## Deals automatiques d'un PDS MIC (12/12/2026)

Retours d'Ibé du 09/12 (D8, D9 : « dès qu'un artiste est ajouté, il rentre dans la machine »), lot L1 du ticket
`.tickets/2026-12-11-reunion-ibe-09-12/`. Règles : `docs/CONTEXTE-PROJET.md` « PDS MIC : deals automatiques ».

- **Un deal par artiste ajouté** à un collectif (création du projet, liste du Réseau, ajout sur un titre) : « À contacter »,
  confié au business manager (sans négociateur s'il y en a zéro ou plusieurs), date limite = date des accords (S-3), qui
  suit le tournage. Une notification groupée par geste. Rattrapage des projets existants dans la migration.
- **« Transmettre au business manager » disparaît** : les cases des Titres ouvrent « Modifier les deals » (qui négocie,
  date limite, note) ; `create_deal` reprend le deal vivant d'une participation au lieu de refuser.
- **Artiste retiré** (ou titre abandonné) : deal arrêté « Retiré du projet » ; refusé : « Refusé » ; signé : rien ne bouge ;
  remis sur le titre : nouveau deal.
- **Contrat fermé avant l'accord validé** : préparation (déjà) et envoi pour signature (nouveau) refusés en base ; le
  Juridique dit « En attente de <négociateur> : à contacter / en négociation », ou quoi faire d'un deal arrêté.
- Code : migration `20261212100101_participation_deals_automatic.sql`, `lib/deals/edit-deals-actions.ts`,
  `lib/deals/participation-edit.ts`, `components/deals/deals-edit-selection.tsx` / `deals-edit-form.tsx`,
  `lib/legal/participation-tracking-rules.ts` (`negotiationWaits`), `lib/legal/title-layout.ts`. Tests
  `supabase/tests/deals-automatic.test.sql`, `deals.test.sql` et `pds-mic-process.test.sql` adaptés.
- **Finitions** : le négociateur est prévenu d'un deal arrêté par un retrait ; « Relancer <négociateur> » dans le « ⋯ »
  d'une ligne dont la Négociation est en retard (une fois par 24 h, en base ; migration `20261212100201`) ; les cases
  des Titres suivent `dealEditable` ; l'envoi d'un contrat sans accord validé dit pourquoi ; textes morts retirés.
- Reste : jouer les deux migrations et les tests pgTAP (Docker éteint pendant le lot) ; regarder les Titres et le
  Juridique d'un collectif à 1280 et 390 px.

## Rétroplanning : échéance, lancement, période (12/12/2026)

Ibé, réunion du 09/12 (D11) : on ne savait pas si une carte du rétroplanning était une date limite ou un début. Décision
de Sacha (11/12) : trois sortes d'actions, **distinguées par la forme, la couleur reste à l'état**.

- **Forme** (`components/ui/planche/board-card-marks.tsx`) : une échéance finit sur son jour (bord droit carré, un trait
  d'arrivée qui dépasse au-dessus) ; un lancement commence sur son jour (bord gauche carré, un point de départ) ; une
  période est une barre teintée `--surface-soft` du début à la fin, avec un repère à chaque bout. Légende de trois
  signes sous la frise (`BoardLegend`), seulement quand les cartes ont une sorte. Les échéances du Cadrage, sans sorte,
  restent centrées sur leur jour (inchangées).
- **Gestes** : une période se glisse d'un bloc (longueur gardée) et s'étire par ses poignées aux deux bouts
  (`usePeriodResize`, souris et stylet) ; au clavier, flèches = la déplacer, Alt + flèches = sa fin ; dans le panneau,
  « Sorte » puis « Début » et « Fin » en J-n (‹ ›, raccourcis) ou en date (champ date de l'app) (`ActionDates`).
- **État** calculé à la lecture : « En retard · … » en rouge (dernier jour passé, l'action pas encore sortie :
  `actionLate`), « En cours » entre le début et la fin d'une période programmée ; les Résultats d'une période s'ouvrent à
  sa fin.
- **Partout** : Planning, Liste (« échéance J-7 · sam. 28/11 », « du 10 au 20 déc. · J-14 → J-4 »), liste mobile, page
  de l'action (« Pour le », « Période »), PDF (colonne de la sorte), guide de PO.
- **Modèle** : migration `20261212120101_marketing_action_timing` (`timing_kind`, `release_end_offset_days` sur
  `strategy_deliverables` et `levers`, contraintes, droits colonne ; `move_marketing_action` prend la fin et la sorte,
  garde la longueur d'une période déplacée). Nul = la sorte par défaut du type (`DEFAULT_TIMING`). Test pgTAP
  `supabase/tests/marketing-actions.test.sql` (20).
- Brief de sortie (`lib/marketing/strategy/`, `use-brief-planche.ts`) : sorte et fin écrites et lues ; PO lit la sorte et
  les jours ; Résultats d'une période dus à sa fin (`lib/journey/marketing.ts`).
- Reste : jouer la migration et les tests (Docker éteint) ; essayer les gestes dans un vrai navigateur.

### Brief en conversation (14/12/2026)

Ticket `.tickets/2026-12-14-brief-conversation/` (Ibé 09/12, D1, D2, D10 ; proto `brief-questions.html` v13 retenu par
Sacha le 14/12).

- [x] **Moteur commun** `lib/brief-talk/` : `TalkQuestion` en données, `talkState` pur (récapitulatif, questions,
      état, fil recalculé des réponses enregistrées), modèle du panneau (`panel.ts`, `panel-steps.ts`, `pencil.ts`),
      `fieldHistory` ; test `scripts/brief-talk.test.mjs` (10).
- [x] **Panneau de question partagé** `components/ui/question-panel/` : PO (`ask_user`, `AskUserPanel`) et les briefs ;
      lignes numérotées, cases + « Valider (n) », ligne crayon, étapes, compteur, état réduit, clavier local, focus.
      Bulle et texte de PO extraits (`UserBubble`, `PoText`), utilisés par le chat et le fil.
- [x] **C1, Brief de cadrage** : la conversation remplace la Planche de cartes (`BriefTalkView`), écritures par les
      actions existantes ; « Oui, c'est ça » = `confirmBriefUnderstood` (les propositions confirmées), « Passer » =
      `dismissQuestion` ; aucune migration. Document lu = le même Brief relu (`BriefSheet` / `FramingSheet`).
- [x] **C2, Brief de sortie** : la conversation en haut (`MarketingBriefTalk`, « Décidé au Cadrage »), la Planche
      dessous inchangée, l'envoi reste le bouton du bas ; `confirmBriefTexts`, `passBriefText` (`passField`) ;
      `BriefReadDoc` lit `MarketingSheet`.
- [x] Corrections de la passe à l'écran (14/12) : défilement de la fenêtre (`useTalkFrame`), colonne centrée, rangée de fin
      après le Brief relu, panneau à hauteur bornée (seule la liste défile), bulle de PO effacée sur téléphone, fil sans
      « Je passe » fantôme (marqueur et date de « Passer », `isTalkPass`), « Plus tard » sur la dernière question
      reposée, puces depuis les listes, un seul bandeau après l'envoi ; 15 tests.
- [x] **Tuiles dans la page** (retour de Sacha du 14/12 : « tout est vide sauf en bas ») : seconde présentation du même
      moteur, active (`BRIEF_LOOK = "tiles"`, `lib/brief-talk/look.ts`) ; la conversation reste, rebranchable
      (`"thread"`). `BriefTalkTiles`, `AnswerTiles`, réponses proposées partagées avec le panneau (`panelModel`).
- [ ] Reste : passe à l'écran des tuiles, le PDF du Brief de cadrage au gabarit du Brief relu, la
      dictée dans la ligne crayon (le bandeau d'écoute de `VoiceFieldControl` prend la largeur d'un champ), les autres
      briefs (Master, Fiche) sur le même moteur s'il le faut.

## Deal PDS MIC, Répartition SACEM et bulletin (15/12/2026)

D'après la spécification de PDS du 15/12 (`docs/reunions/2026-12-15-specification-sacem-pds-mic.md`) et les retours de Sacha
du jour. Ticket : `.tickets/archive/2026-12-15-sacem-deal-repartition/TICKET.md`.

- **Deal** : « Splits auteur-compositeur » devient « Droits d'auteur et édition de l'artiste » (rôle prévisionnel, part sur 100,
  éditeur, part éditoriale, statut, reste à attribuer ; jamais bloquant sous 100, refusé au-dessus) ; plus de choix d'état sur les
  autres termes (l'accord de principe exige un terme écrit) ; erreur d'un split affichée une fois.
- **Création d'un collectif** : champs « Sons » (crédités en lecture seule, « feat. … ») et « Artistes invités » séparés ;
  « Négocié par » (`create_collective_project` `p_deal_negotiator`) ; toast « N deals ouverts, confiés à … ».
- **Deal** : « Caler le call » sans phrase ni « Autre horaire », ordre du jour = termes à écrire ; en Négociation sans terme,
  « Négocier les termes » montre la section en bleu (`showZone`).
- **Répartition SACEM** : import de la part négociée (« Issu du deal », colonne `origin`), brouillon sous 100 % avec reste à
  attribuer, refus au-dessus, envoi conditionné (100 % et e-mail de chacun), « Relancer par e-mail » (24 h), rôle Adaptateur.
- **Bulletin SACEM** : générable seulement quand la Répartition du titre est confirmée par tous ; DEP/DR libellé comme la spec.
- Migrations locales à pousser : `20261215110101`, `20261215130101`, `20261215140101`, `20261215150101`, `20261215160101`.
- **Carte du call (16/12, proto « Carte du call »)** : `RecorderStart` met « Enregistrer le call » seul en plein, « Annuler le call »
  au bout de la ligne (`beside`), et sous « Enregistrer autrement » l'autre source (« Réunion sur place ») et le dépôt d'un fichier ;
  un clic montre d'abord la consigne (onglet à partager, prévenir les participants) puis « Commencer l'enregistrement » ; plus de
  ligne grise permanente. « Rejoindre » passe en contour à côté du lien de la visio (`PlannedCallInPlace join`, deals).

## Négociation d'un deal « face à l'objectif » (16/12/2026, proto `docs/protos/negociation-deal.html` v4)
- **Section « Négociation » en trois groupes comptés** : « À vérifier » (termes lus par PO, citation, Confirmer · Modifier · Écarter en toutes lettres), « Convenu » (« N hors objectif »), « À définir » (courts emplacements) ; `lib/deals/term-groups.ts` compte et range, jamais PO.
- **Encadré « Objectif de négociation »** (v4) : jauge de la part du master de PDS (zone = objectif validé, lu du deal, jamais 50-70 en dur) et avance ou cachet, valeur sur la table convenue ou lue (« À vérifier »), verdict `checkAgainstObjective` ; les badges ne sont plus répétés sur les cartes (`lib/deals/objective-band.ts`). « Pas d'avance » dit pour une avance de 0 (`formatTermValue`).
- **« Maintenant » en une action** (`DealMemoRecapNow`) : Vérifier les N termes lus → Définir les termes du deal → Rédiger le deal memo ; qui ne peut pas écrire lit « En attente de … » avec la même étape.
- **Revue guidée dans la page** (`TermReview`) et **Définir pas à pas dans un `PageAside`** (`TermDefine`), état partagé par `TermsFlowProvider` ; la page d'un deal reçoit `PageAsideHost` (`DealAsideFrame`). Aucune migration ni action serveur de plus : `setDealTerm` et `dismissDealProposal` existants, sous RLS.
- Composants généralisés : `TilesProgress` (`list` = `{ key, topic, done }`, Cadrage et Brief de sortie inchangés), `AnswerTiles warn`, `TermForm` / `TermDialog onSaved`. Textes : `lib/i18n/fr/deal-negotiation.ts` ; guide de PO mis à jour (`business.ts`, `po.ts`).
- Reste : jugé en visuel sur des données de test seulement (pas de base locale ce jour) ; surligner dans « À définir » le terme en cours du pas à pas (proto `.slot.here`) n'est pas fait.

## Calendrier : glisser pour déplacer (16/12/2026, branche `pre-prod`)

Demande de Sacha : glisser une date d'un jour à un autre (et, en semaine aux heures, d'un créneau à un
autre), **seulement ce qui n'a pas de conséquence sur le projet** (« pas de glissement, que des choses sûres
(sessions studio, etc.) », lu ainsi ; à confirmer si Sacha entendait autre chose).

**Fait**
- Se glissent : un **call** (le sien, rien d'enregistré), une **session studio** (`manage_sessions`, pas
  commencée, sans compte rendu), une **tâche de projet liée à aucun parcours** (la sienne, à faire). Sorties,
  Master, tournages, temps forts et étapes de parcours restent fixes, sans main.
- Une Server Action, `moveCalendarItem` (`lib/calendar/move-actions.ts`) : call → `rescheduleCall` (le Meet / Google
  Agenda suit), session → `moveSession` (+ Google Agenda), tâche → `moveTask` (`due_date`). Jamais un jour passé ;
  RLS partout. Aucune migration.
- Mois : un call, une session ou une tâche se glisse d'un jour à l'autre (`useDayDrag`, extrait du `MonthGrid` des
  Calls, qui l'utilise aussi). Semaine : un call comme avant (désormais jamais avant aujourd'hui), une session à
  l'heure vers un autre créneau (`useGridDrag` généralisé), une session ou une tâche sans heure vers un autre jour de
  la rangée sous les jours. Affichage optimiste, refus remis en place avec un toast (`useCalendarMoves`).
- Clavier : Alt + flèches sur une date déplaçable (jour, semaine), annoncé, focus conservé. Pas de glisser au
  doigt (téléphone : la fiche).

**Reste / à savoir**
- Les tâches de **`personal_tasks`** (« Mes tâches ») ne sont pas dans le Calendrier (il lit les `tasks` de projet) :
  pas ajoutées, hors demande.
- Une tâche n'avait aucun autre moyen de changer sa date : Alt + flèches est son seul chemin clavier.
- Non essayé à l'écran (pas de session connectée) : à jouer en pré-prod.

## Calendrier : créer depuis un jour ou un créneau (16/12/2026, branche `pre-prod`)

Origine : Ibé, réunion du 30/11 (`docs/reunions/2026-11-30-ibe.md`) : « agenda modulable : caler un rendez-vous
ou une session studio, pas seulement un call ». Demande de Sacha : cliquer un jour (Mois) ou un créneau (Semaine)
ouvre « Session studio · Call · Tâche » puis le formulaire existant, date et heure remplies. Codé sans proto.

**Fait**
- Un clic sur la partie libre d'un jour (mois) ou sur un créneau libre (semaine : clic ou glissé) ouvre un menu sous le
  curseur (`DropdownMenu`, flèches / Entrée / Échap), puis le **formulaire existant** : **Session studio**
  (`StudioSessionForm` : nouvelles props `defaults`, `stay`, `onSaved`) ou **Call** (`MeetingComposerProvider`, Meet
  compris). Date remplie ; heure du créneau (la fin d'une session seulement si le créneau dessiné dépasse 30 min).
- « Nouveau call » devient **« Nouveau »** (même menu, aujourd'hui) : chemin du clavier et du téléphone (à 390 px la grille
  n'a pas de clic). Qui ne peut créer que des calls (pas `manage_sessions`) garde « Nouveau call » et un clic qui ouvre le call.
- Droits par `creatableKinds` (`lib/calendar/create.ts`) ; un jour passé propose les mêmes choix (session et call se
  saisissent après coup).
- La page reste : `saveStudioSession` accepte `stay`, `MeetingComposerProvider createdToast` ; `router.refresh()` + toast.
- Un clic de création n'ouvre rien après un glisser (`useCalendarMoves.consumeClick`), jamais sur une date. `DropdownMenuContent`
  gagne `anchor` (ouvert sans déclencheur, comme `PopoverContent`). Aucune migration, rien dans `components/finance/planning/`.

**Reste / à savoir**
- **Pas de « Tâche »** : son seul formulaire autonome (`TaskForm`) écrit dans `personal_tasks`, absente du Calendrier
  (décision du jour, ci-dessus) : la tâche créée n'apparaîtrait pas. À trancher : afficher les tâches personnelles datées
  dans le Calendrier, puis ajouter « Tâche » (`TaskForm` demandera une `defaultDue`).
- Pas de rendez-vous libre (nouveau type), de récurrence, de synchro Google : hors lot.
- Non essayé à l'écran (pas de session connectée) ; `pnpm typecheck`, `eslint` et `pnpm build` passent.

## « Suivi » d'un collectif : retour à toutes les colonnes de l'Excel (16/12/2026, branche `pre-prod`)

Sacha : « il est trop petit comparé à celui d'Ibé, on a 6 colonnes ». Le Suivi du 11/12 (Artiste, Titre, 5 étapes, calé
sur 920 px) laissait trop peu à lire. Choix : **toutes les colonnes de l'Excel à côté des 5 étapes**, dans l'ordre
Rôle (si les rôles diffèrent), Titre, Statut, Contact, Téléphone, Négociation, Taux, Fiche, Contrat, Son, Déclaration,
Sortie, Distribution, Beatmaker, Notes (`components/projects/titles/board-columns.tsx`, cellules `ReleaseCell`,
`ContactStatePill`, `FichePill` remises). Le tableau redéfile dans son cadre (Artiste et « ⋯ » fixes) ; la Vue
d'ensemble (`compact`) garde Titre + 3 étapes. Écart voulu avec la décision du 11/12 « rien d'autre en colonne ».
- **Même jour, ajustements** : Artiste 192 px (noms entiers), Négociation / Son / Déclaration / Distribution 144 px,
  Contrat 128 px (plus d'en-tête ni de « Contractualisation » coupés) ; colonne **« Sortie label »** (mot de l'Excel
  d'Ibé, pour ne pas la confondre avec la sortie du projet ni la Distribution).
- **À trancher avec Ibé** : **Statut** (À contacter / Contacté / D'accord…) et **Négociation** (étape du deal) disent la
  même chose avec les mêmes mots, et rien ne les relie : depuis les deals automatiques (12/12), chaque artiste a son deal
  dès l'ajout, donc les deux colonnes peuvent se contredire (Statut « À contacter », Négociation « Contractualisation »).
  Piste : Statut calculé depuis le deal, ou une seule des deux colonnes dans le Suivi.

### 17/12/2026 : Questions sur les sons, une ligne par question
- Retour de Sacha (« le juridique n'est pas très clair ») : la page s'appelait « Questions » sans en poser. Proto « Lignes par
  question » retenu ; chaque son pose trois questions en lignes (écrit/composé, chante/joue, enregistré/mixé/masterisé), les
  personnes en pastilles. `lib/legal/intake/son-questions.ts`, `SonLine`, `SonCard` réécrit ; `SonPersonCard` retiré.
- Pas de réponse « Personne d'autre » ni de question obligatoire par ligne (il faudrait stocker la réponse) : à trancher.
- Même design partout (retour de Sacha) : Confirmation, Règles du projet et « Prêt pour la sortie » en lignes
  (`PersonLine`, `SonLines`, `BlockCard` en ligne). Reste en cartes : « Accords » d'un son et la Répartition.

## Brief de sortie : récap « Décidé au Cadrage » d'abord, rétroplanning en dernière question (16/12/2026, branche `pre-prod`)

- Récap « Décidé au Cadrage » en premier écran (une ligne par sujet, une seule réponse « Oui, c'est ça », tant qu'aucune
  question n'est répondue ou passée ; pas de « Corriger… », autre lot), puis les questions, **le rétroplanning comme
  dernière question** (la Planche telle quelle, pleine largeur, un segment de plus dans la barre, « Précédente ·
  Continuer », sans « Passer » : l'envoi exige une action), le Brief relu et « Envoyer à » seul en `after`. Page ouverte
  en haut.
- Moteur partagé, ajouts facultatifs : `screens` de `BriefTalk` (`TalkScreen`), `TilesDecided`, props `screen` / `focus` /
  `before` de `TilesQuestion` ; le Cadrage n'en passe aucune. Rien d'enregistré (état de la visite), aucune migration.
- Docs : `ARCHITECTURE.md` § Brief de sortie en conversation, `DESIGN.md` « Conversation de brief », `COMPOSANTS.md`, guide
  de PO (`topics/projects.ts`, Stratégie).
- Correctifs du même jour (retours de Sacha) : la question du rétroplanning garde la colonne des questions (barre, titre,
  « Précédente · Continuer »), seule la Planche passe à la largeur de la page (`TalkScreen.wide`, `@container` + `cqw`) ;
  le segment de la question où l'on en est reste cliquable quand on revient en arrière (`ProgressSegment.open`, `goTo` y
  ramène ; Cadrage aussi) ; `PageAside` ancré au bord droit de la fenêtre, du haut de la fenêtre jusqu'en bas, la page
  se resserre par `main` (`xl:has-[[data-slot=page-aside]]:pr-96`) au lieu de flotter dans la colonne de la page (toutes
  ses pages) ; panneau d'une action : « Sorte » en mots seuls, chaque jour par le seul champ date (vide = « À dater »,
  « Effacer » du calendrier), plus de ‹ › ni de pastilles J-n sauf pour une sortie sans jour.

## Stratégie : colonne de 768 px, « Démarrer » en premier écran, plus de frise (17/12/2026, branche `pre-prod`)

- **Colonne de 768 px partout** (`max-w-3xl`, la largeur du Brief relu) dans le moteur des tuiles : Cadrage compris, barre
  de segments de la même taille partout ; la Planche du rétroplanning est rendue à la largeur de la colonne (barre, titre,
  Planche et rangée aux mêmes bords ; axe J-35 → J+7, voies, « À dater », légende lisibles sans retouche de la Planche).
  ~~`TalkScreen.wide`~~, `@container` et `100cqw` supprimés.
- **Plus de frise sur la Stratégie** (`StrategyStepFrame`, `ObjectPage.frieze` facultative) ; les autres modules gardent la
  leur (écart noté dans `DESIGN.md`).
- **« Démarrer » = premier segment** : prop `opening` de `BriefTalk` (`TilesOpening`), barre commune `tilesBar` (segments
  « Démarrer », « Décidé au Cadrage », « Ce que PO a compris » s'il y en a, puis les questions). Deux tuiles « Préparer un
  échange » / « Commencer directement » (`StrategyStartWays tiles`, `startStrategyDirect`, `CallPrepForm` tels quels) ;
  l'échange prévu, enregistré, traité reste l'écran courant (`StrategyExchange` tel quel) jusqu'à son compte rendu.
  Fait = l'étape « Démarrer » du parcours (rien de nouveau en base) ; rouvert par son segment ou `?etape=demarrer`.
  Aucune migration, aucune action serveur.
- Gardé tel quel : direction, lecture seule, Brief envoyé ou validé, plan non lancé → page « Démarrer » à part par
  `?etape=demarrer` (sans frise, plus de lien visible vers elle depuis le Brief).
- Docs : `ARCHITECTURE.md` § Brief de sortie, `DESIGN.md` (« Conversation de brief », écart de frise), `COMPOSANTS.md`,
  guide de PO (`topics/projects.ts`, Stratégie).

## Deal : termes plus lisibles (17/12/2026, branche `pre-prod`)

Après deux essais (une liste en lignes, un objectif au slider) que Sacha a écartés (« on comprend rien, on remet
comme avant »), on garde les cartes et on retire :

- l'encadré « Objectif de négociation » (`ObjectiveBand`, `lib/deals/objective-band.ts` supprimés) : un terme hors
  objectif le dit en badge sur sa carte ;
- le titre « Négociation » de la section (il répétait la frise) : « Ajouter un terme » passe sur la ligne d'« À définir ».

Et on change : « À définir » en cartes de la taille des autres, en pointillés (`TermSlots`) ; valeurs des termes plus
grandes (`FactCard large`, `text-body-xl`) ; `TermDialog` et « Ajouter un terme » en modale centrée (exception écrite
dans `docs/DESIGN.md`) ; « Envoyer le deal memo à la direction » aussi à droite du titre « Deal memo » pendant que
le négociateur le réécrit (`DealMemoSendButton`, partagé avec « Maintenant »).

## Deal memo : le mail d'envoi et le rythme des relances (17/12/2026, branche `pre-prod`)

- « À » vide : « Adresse e-mail de Malo Rive » dans le champ, plus le nom sous le champ ; « Voir le PDF » à côté du
  nom de la pièce jointe, plus à l'autre bout de la ligne.
- « Relance » devient une liste : Pas de relance, Toutes les 5 h (de 9 h à 19 h), Chaque jour à 10 h (par défaut),
  Tous les 2 jours, Tous les 3 jours, Chaque semaine (à 10 h). Migration `20261217180101_deal_memo_reminder_every`
  (`deal_memos.reminder_every_hours`, `deal_memo_reminder_due`, `record_deal_memo_mailed` + `p_reminder_every_hours`,
  `due_deal_memo_reminders` rend `every_hours`), test `supabase/tests/deal-memo-reminder-every.test.sql`. Le cron
  `/api/cron/deal-memo-reminders` passe **toutes les heures** (`vercel.json`, offre Pro) et garde l'heure de Paris ;
  `lib/deals/memo-reminders.ts` porte la liste des rythmes. **Migration à pousser en pré-prod et en prod (avec accord).**

## Brief du Master en sélecteurs (21/12/2026, branche `pre-prod`)

- Retour de Sacha : « la page Master est trop compliquée, des cartes pas claires », puis, la feuille de lignes faite :
  « encore peu lisible, il faut cliquer une ligne pour découvrir comment la remplir ». Le proto « Sélecteurs » est validé
  (réf. Préférences de Snowflake, Propriétés de Productboard) : le Brief passe de **lignes à ouvrir** à **sélecteurs
  visibles**. L'étape garde l'en-tête « Brief du master » (`DocumentCard`, état en pastille) puis quatre sections,
  **Personnes, Direction artistique, Livraison, Dates**, chacune une liste de `SettingsRow` (libellé et aide à gauche,
  contrôle déjà visible à droite).
- Personnes : trois sélecteurs (avatar, nom, rôle, chevron) qui ouvrent un menu avec recherche (`BriefPersonSelect` +
  `EngineerPickList`), « Le même que le mix » en tête du mastering. Direction : zone de texte toujours visible, « Une
  direction par titre ? » en segments pour un collectif, trois zones de notes. Livraison : puces (livrables, formats),
  pas-à-pas des allers-retours, tarifs avec « € ». Dates : une ligne par date, `DatePicker` visible (Master final en
  semibold), « Modifiée · proposée le … » et « Revenir à la date proposée ».
- Tout s'enregistre champ par champ (même mécanisme que la feuille : `saveBriefFact` / `saveBriefTitleFact`), « Enregistrer
  le Brief » reste le geste qui fige. Ajoutés : `BriefPersonSelect`, `BriefTextArea`, `BriefChips`, `BriefSheetTitles`,
  `BriefSheetRevisions`, `NumberStepper` ; étendus : `SettingsRow`, `PickList` (`openList`). Supprimés : `SheetEditor`,
  `FactChange.own`, les sources des désignations, la clé i18n des sources devenues muettes, le J-n et le chargement de la
  sortie dans la page. Guide de PO mis à jour. Décisions faute de précision : `docs/ARCHITECTURE.md` § 8 septies. Aucune
  migration. Vérifié par typecheck, lint des fichiers du Brief et build ; l'écran reste à voir dans le navigateur.

## 21/12/2026 : Bulletin SACEM épuré (proto « Épurée v3 »)

- Demande de Sacha : simplifier le formulaire SACEM, avec le moins possible de libellés et de paragraphes. Trois
  versions de proto ont été faites ; la v3 est validée : une colonne, libellé au-dessus du champ, références Booking.com
  et Teachable sur Mobbin.
- `BulletinRow` réécrit en champ de formulaire. Il n'a plus de pastille « Fait / À vérifier / À faire ». Une valeur
  reprise affiche « Repris de : <source> · Confirmer ». Une ligne sans champ (répartition attendue, emprunts) est
  dans le ton d'alerte.
- `DossierSections` : « À choisir » puis « Repris par PDS OS », ouvert (plus de repli), suivi de « Tout confirmer ».
  `missedIn` est supprimé.
- Rubrique D : deux choix courts, « Comme les parts Phono » et « À parts égales ». L'explication est dans l'ⓘ. Les
  DEP et DR, en liste, ne s'affichent qu'une fois le choix fait. Retirés : « Effet de la rubrique D » et la note
  DEP / DR. La case « J'ai vérifié les parts DEP et DR » est gardée (JUR-02).
- Textes retirés : les notes sous les champs, l'introduction des participants, celle de l'éditeur, celle des
  catégories, et la phrase sous les boutons. Les deux encadrés « répartition confirmée / non confirmée » sont
  raccourcis.
- Build OK. L'écran n'a pas pu être vu : la stack locale répondait « Service momentanément indisponible ».
- Retouches après les captures de Sacha :
  - radio de `ChoiceCards` dessiné, avec un anneau `--selection` quand il est coché (dans toute l'app) ;
  - source « Fiche du titre » ;
  - bloc « Autres informations » pour les champs facultatifs vides ;
  - participants, éditeurs et catégories sans cadre (`nestedCardClass` retiré du bulletin) ;
  - provenances des parts en ligne grise ;
  - contrat d'édition signé nommé avec un lien, sans « Confirmer » ;
  - `CategoryShares` réécrit : les parts Phono en une ligne avec « Modifier », une catégorie à une seule
    personne en une ligne, les parts en champs pleine largeur ;
  - formulaire pleine largeur de sa carte.
- Puis, à la demande de Sacha : cadres `nestedCardClass` remis sur les participants, les éditeurs et
  les catégories à plusieurs personnes ; carte du bulletin centrée en `max-w-3xl`. En local, PDS Éditions
  est relié au contrat de co-édition de Karim Haddou (donnée de test, pas de migration).


## Modèles de contrat : deux bugs de la démo à Ibé (30/12/2026, branche `pre-prod`)

Origine : `docs/reunions/2026-12-21-ibe.md`, B1 et B2. Migration `20261230100101_contract_template_library_live.sql`
(en pré-prod depuis le 30/12 ; **à pousser en prod avec le code**).
- Un modèle validé (ou retiré) depuis la bibliothèque est proposé aussitôt dans le Juridique de tous les projets.
- Pour un invité en featuring, le modèle de participation passe avant une cession prévue aussi pour un interprète.
- « Nouveau modèle » depuis la bibliothèque prévient ceux qui valident les contrats (`announce_contract_template`,
  une seule fois par modèle), sans nom de projet dans le texte.
- Tests SQL : `legal-template-request-live` (14), et les quatre autres tests des modèles.

## Réunion du 21/12 avec Ibé : demandes et bugs (30/12/2026, branche `pre-prod`)

Origine : `docs/reunions/2026-12-21-ibe.md`. Migrations `20261230110101_master_rate_agreed.sql` et
`20261230120101_legal_form_self_completion.sql` (**à pousser en prod avec le code**).
- **D2** : plus aucun tarif sur la page de l'ingénieur ; la responsable note le « Tarif convenu ». Au passage, elle est
  enfin prévenue de la prise en charge (l'ancien type de notification n'était affiché nulle part).
- **D5** : la part d'un éditeur suit celle des créateurs qu'il représente (sauf coédition).
- **B3** : fiche incomplète complétable par la personne sur le même lien, un rappel par e-mail le lendemain.
- **B4** : e-mail ou fiche manquants ajoutés depuis la Répartition.
- **B5** : un workflow verrouillé, Cadrage validé, dit que le plan reste à lancer et y mène (`WorkflowLocked`,
  Distribution comprise) ; avant, il renvoyait au Cadrage.
- **B6** : le clic à côté d'une fenêtre ouverte depuis une autre la ferme et ne touche plus le bouton dessous (`DialogScrim`).
- **B7** : une action du Marketing ne naît jamais en retard (`lib/marketing/actions/born.ts`) ; les dates en base ne changent pas.
- Tests SQL déjà cassés en local avant ce lot, à remettre d'aplomb : ceux qui créent la fiche Réseau d'un artiste
  (`network_artist_taken`, créée d'office depuis le 17/12) ; `master-listen` est corrigé.
- **D1** (découpage du budget) : codé le 01/01/2027 (voir plus bas). **D3**, **D4** : protos à faire.

## Listes d'artistes, de sessions et de deals ; barre d'outils des listes (31/12/2026, branche `pre-prod`)

Origine : audit des pages liste demandé par Sacha, puis proto « Comme le Réseau » retenu. Migration
`20261231120101_record_lists.sql` (**à pousser en pré-prod et en prod avec le code**).
- Artistes, Sessions studio et Deals s'ouvrent sur des dossiers : listes à la main, puis projets ou ingés son.
- Filtres : une icône, au même endroit partout ; nouveaux filtres sur les Sessions (ingé son, artiste, projet, studio).
- « Grouper » (Sessions) et « Sélections » (Artistes) retirés ; les sélections existantes deviennent des listes partagées.
- Réseau : page d'une liste en pleine largeur, suivi à gauche ; « Ajouter des personnes » se coche puis se valide.
- Tests SQL : `record-lists` (27).

## La Fiche d'un contenu en formulaire (31/12/2026, branche `pre-prod`)

Origine : Sacha sur la fiche « Contenus réseaux » (« pas forcément ultra clair »), proto « Écrire la fiche » validé. Sans migration.
- Toutes les fiches (contenus réseaux, clip, teaser, pochette, campagne) : champs visibles, enregistrés un à un, un seul
  bouton « Envoyer à … » ; envoyée, la fiche se lit en lignes.
- Format en puces selon le contenu, avec « Autre » (liste des contenus réseaux **à confirmer avec Ibé**) ; pochette
  pré-remplie en 3000 × 3000 px, le format demandé par les plateformes.
- « M'aider à l'écrire » sur le concept : PO s'appuie sur les intentions du contenu et la direction de la sortie.
- Communs avec le Brief du Master : `SavedChips`, `SavedTextArea`, `SavedAmount` (son « Autre format » devient une puce).

## Pitch playlists et « Prix et dates » en formulaire (01/01/2027, branche `pre-prod`)

Suite de la Fiche en formulaire (oui de Sacha). Sans migration.
- **Pitch playlists** : texte et plateformes visibles, enregistrés un à un (`PitchForm`) ; lancé, le pitch se lit en lignes.
- **Dossier de distribution, « Prix et dates »** : précommande et avant-première avec leur date, catégorie, valideur en
  une liste de réglages (`PricingForm`) ; notes et UPC derrière « + ». Territoires et pochette restent des cartes, parmi
  les valeurs lues du dossier. Supprimés : `PitchTextCard`, `PitchPlatformsField`, `ParamYesNo`.
- **Brief créatif** (proto « Écrire le brief créatif » validé le 01/01) : champs visibles, propositions de l'échange sous
  leur champ avec la phrase dite, plusieurs images à la fois ou un lien, lu en lignes une fois envoyé. Garder une deuxième
  proposition s'ajoute au texte (avant, elle effaçait la première). Migration `20270101100101_clear_design_intention.sql`
  (vider un champ ; **à pousser en pré-prod et en prod avec le code**), test dans `conception.test.sql`.
- **Deals** (proto « Négocier un deal » v3 validé le 01/01) : tous les termes dans un formulaire, ce qui a été dit au call
  remplit son terme et se confirme dessous, deal memo envoyé du bas ; remplace les groupes de cartes, la revue guidée et
  « Définir pas à pas ». Sans migration.
- **Confirmation du Juridique** (proto « Confirmer le dossier » validé le 01/01) : l'accord de chaque exception dans un menu
  sur sa ligne, le motif dessous, une personne sur plusieurs sons choisie une fois ; remplace `AgreementCard` et
  `AgreementEditor`. Une panne réseau garde les choix. Sans migration.
- **Plan de sortie d'un titre** (proto « Plan de sortie d'un titre » validé le 01/01) : plateformes, placements, lien,
  intention, phases et actions se règlent sur place ; canal et validation dans la timeline ; les phrases sous les titres
  sont parties. « Reprendre d'un autre titre » copie plateformes, placements, phases et réglages des actions communes ; ce
  qui est déjà rempli n'est remplacé que si on le coche. Sans migration. `plan-view.tsx` (1 294 lignes) découpé.
- **Production, équipes et briefs d'un tournage** (proto « Équipes d'un tournage », version « Réuni » choisie le 01/01) : chaque
  équipe une fois, avec ses personnes, ce qu'elle reçoit et ses consignes ; une personne se choisit sur la ligne du poste,
  « Transmettre les N briefs » d'un geste. Migration `20270101190101_change_production_holder.sql` (**à pousser en pré-prod et
  en prod avec le code**), tests dans `production-preparation.test.sql`.

- **Les derniers formulaires** (proto « Les derniers formulaires » validé le 01/01, cinq pages sur six) : vue « ISRC et ISWC »
  des Titres d'un collectif (saisie à la suite ou liste collée) ; ISRC, ISWC et ℗ écrits sur leur ligne dans la fiche d'un
  titre ; lien d'une plateforme toujours dans son champ ; chiffres du Bilan notés sur leur ligne ; statut, contact et note
  d'un artiste changés dans sa fiche. Sans migration. La sixième (Montage) est codée à part, plus bas.
- **Montage à un seul monteur** (proto « La page Montage » validé le 02/01) : envoyer le lien au monteur ou déposer la vidéo
  soi-même, la regarder, valider ou demander des corrections ; plus d'étapes à programmer. La page du monteur reçoit le Brief et
  les références. Migration `20270102130101_montage_editor_page.sql` (**à pousser en pré-prod et en prod avec le code**).

## Test PDS Mic : les dix blocages corrigés (01/01/2027, branche `pre-prod`)

Origine : `ux-tests/2027-01-01-pds-mic/rapport.md` (C1 à C10). Migrations `20270101200101_participation_deal_negotiator.sql` et
`20270101210101_pds_mic_blockers.sql` (**à pousser en pré-prod et en prod avec le code**).
- **Calendrier** : s'ouvre de nouveau (`weekHrefs`, des adresses et non une fonction, vers un composant client).
- **Deals** : droits d'auteur gardés sans éditeur (« À confirmer ») ; un compte rendu en échec ne bloque plus ni l'envoi ni la
  validation ; un invité ajouté reprend le négociateur des autres deals du projet.
- **Contrat d'un invité** : modèle de la direction, puis de titre, puis de projet (`guest-order.ts`), jamais d'abord celui d'un artiste
  signé ; rémunération pré-remplie ; « Absents de ce modèle : … » avant l'envoi.
- **Master** : Brief, mix et mastering partent avec les titres prêts, les autres suivent ; l'ingénieur ne se verrouille plus pour tout
  le projet (`round-lock.ts`).
- **SACEM** : version à signer refusée (écran et SQL) avec un titre provisoire ou une part sans ayant droit ; brouillon possible. Seul un
  titre « Instrumental » se passe d'auteur. **Distribution** : un invité sans contrat, même en négociation, bloque la sortie.
- À faire : créditer PDS en principal sur un son rattaché après la création (Ibé, 18/11). À voir avec l'avocat : termes absents du modèle « Contrat d'artiste invité » (part du master, droits d'auteur).

## Vue d'ensemble d'un projet allégée (01/01/2027, branche `pre-prod`)

Retour de Sacha (« me paraît chargée »). `FramingDeliverable` supprimé ; encadrés de contrats non signés sans rangée de
boutons (`ContractGapsCallout`, `ShootContractNotice` : chaque nom ouvre son contrat) ; titres à nommer en une bande ; récap
« Artistes » retiré de la Vue d'ensemble d'un collectif (il reste dans Titres et sur la page d'un titre). Sans migration.

## Découper le budget d'un projet (01/01/2027, branche `pre-prod`)

Origine : `docs/reunions/2026-12-21-ibe.md`, D1, et la feuille d'Ibé. Migration `20270101220101_project_budget_breakdown.sql`
(**à pousser en pré-prod et en prod avec le code**). Détail : `docs/ARCHITECTURE.md` « Découpage du budget d'un projet ».
- Le Budget d'un projet est un tableau écrit sur place : catégories, lignes, détail, état, montant TTC, totaux en bas.
- « Partir du modèle » pose les lignes de la feuille d'Ibé à 0 € ; « Partir de zéro » crée une première catégorie.
- Envoi à la direction (notification, Travail, Validations), qui valide ou demande une modification.
- Le même découpage se lit dans Finance › Budgets › le projet.
- Retirés : les quatre tuiles (`BudgetSummary`) et « Par poste » (`BudgetByFamily`) du Budget d'un projet.
- Écartés pour rester simple : colonnes prix unitaire et quantité (le détail les dit), reprendre un projet passé (dans le proto).

## Lot « Créer un collectif par son format » (02/01/2027)

Types affichés (Musical ouvert, Contenu et Événement « Bientôt »), case dessous, un seul « Format », sons déjà prêts d'un PDS Mic, date du tournage, formulaire sans phrases
d'explication, crédit au rattachement d'un titre. Migration `20270102100101_collective_creation_format.sql`
(**à pousser en pré-prod et en prod avec le code**), pgTAP `collective-creation-format.test.sql`.

## Parcours et design du test PDS Mic (02/01/2027, branche `pre-prod`)

Origine : `ux-tests/2027-01-01-pds-mic/rapport.md` § 2 et 3, accord de Sacha du 02/01. Comparaison avant / après :
`ux-tests/2027-01-01-pds-mic/avant-apres/`. Migrations (**à pousser en pré-prod et en prod avec le code**) : `20270102100101` (création d'un
collectif), `20270102110101` et `20270102160101` (noms des titres provisoires), `20270102120101` (justifications du Master facultatives),
`20270102150101` (direction créative d'office),
`20270102170101` (accord confirmé = invité confirmé et crédité en featuring).
- **Titres et deals** : « Ajouter un invité » en deux clics, un seul état (celui du deal), un seul nom par titre, Projet sur « Nouveau deal »
  (direction et responsable ; pas le business manager, ses droits ne changent pas), retards visibles.
- **Cadrage, Juridique, Master** : « Passer » passe vraiment, Master dans le plan dès qu'il y a des titres, auteurs repris des fiches, une
  seule confirmation sur le bulletin SACEM, « Qui fait quoi » dans « … » sur tous les modules.
- **Marketing, Distribution** : la direction créative choisie à la création commence sans attendre, réglages communs des sorties, ISRC, UPC
  et pochette dans la ligne, un seul compte de ce qui manque.
- **En direct** : une fenêtre ouverte ne se ferme plus quand un collègue modifie le projet (`ProjectLive`).
- À décider : une case « Je n'ai pas d'éditeur » sur la fiche de renseignements.

## Bulletin SACEM sur une page (02/01/2027, proto V2 validé par Sacha)

Migration `20270102180101_sacem_bulletin_page.sql` (**à pousser en pré-prod et en prod avec le code**), pgTAP `legal-formalities.test.sql`
(57), `scripts/phono-lines.test.mjs`. Détail : `docs/ARCHITECTURE.md` « Bulletin SACEM sur une page ».
- À remplir : ce qui manque d'abord et compté, les participants et leurs parts en une liste, l'œuvre corrigée sur place, une confirmation.
- Généré : un seul bouton (ce qui reste à faire), les PDF en liens, signatures et parts dans la même liste.
- Nouveau : date du dépôt à la main, œuvre préexistante déclarée depuis le bulletin.
- Retirés : cadres par participant, parts par catégorie, cartes de lien sous le bulletin, « Marquer en traitement » en bouton.

## Planning de tout le projet (02/01/2027, branche `pre-prod`)

Proto validé par Sacha le 02/01 (« les catégories deals, contrats, etc. »). « Planning » revient dans le menu du projet, sous Pilotage : la
Planche du Marketing avec une ligne par catégorie (Deals, Contrats, Sons et master, SACEM, Marketing, Distribution), tournage et sortie
marqués, « n sur m » et retards comptés par le code, panneau des personnes concernées. Dates réelles seulement ; une action du Marketing
déplacée ici l'est aussi là-bas. Sans migration. Aussi ce jour : « Avant l'envoi » du dossier de livraison (à compléter / à vérifier).

## Parcours joué jusqu'à la clôture et corrections (02/01/2027, branche `pre-prod`)

Premier PDS Mic joué de la création à la clôture de la sortie (`ux-tests/2027-01-01-pds-mic/sessions/C1` à `C3`). Migrations
`20270102200101`, `20270102210301`, `20270102220101` (**à pousser en pré-prod et en prod AVANT le code**, la dernière est lue par l'écran SACEM).
- **Contrat d'un invité** : `titre.nom` rempli par le titre de la participation ; un champ de modèle inconnu se saisit à la main, jamais bloquant.
- **SACEM** : titre renommé après génération = « Le titre a changé », nouvelle version, et plus de signature possible sur l'ancienne.
- **Distribution** : état réel après clôture, contrat non signé dans « Prêt pour la sortie », dérogation accordée sur place, date de précommande
  exigée, confirmation avant la date de sortie, titre nommé dans Travail et les notifications.
- **Master** : « Lien créé, e-mail non parti » au lieu de « Dossier envoyé ». **Calendrier** : tournages et actions marketing.
- **Fiche** : « Je n'ai pas d'éditeur » (Ibé, PDS MIC 3). **Titres** : bouton principal selon le format (Ibé, 09/12).
- Reste : demande de dérogation de contrat par la cheffe de projet ; auteur crédité à rajouter au bulletin SACEM ; environ 45 clics par titre
  en distribution (liens et preuves des plateformes).

## Dérogation de contrat demandée, auteurs repris au bulletin (02/01/2027)

Migration `20270102230101_contract_waiver_request.sql` (pré-prod et prod le 02/01). La responsable du projet demande la dérogation d'un contrat
non signé là où il bloque ; la direction l'accorde ou la refuse au même endroit, notifiée, avec une ligne dans Travail. Sans participation
confirmée : « Accord à obtenir d'abord » et le lien vers le deal. Bulletin SACEM : participants repris des crédits et de la répartition, une
personne = une ligne et une signature, « œuvre non éditée » sans éditeur.

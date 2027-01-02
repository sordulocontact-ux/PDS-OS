const S = [
  {
    g: "Créer",
    id: "creation",
    t: "Nouveau projet",
    c: [
      [
        "Un PDS Mic se cachait dans « Contenu »",
        "Projet collectif, puis PDS Mic, Album, Mixtape ou Compilation",
      ],
      [
        "« Contenu » ouvert, sans être prêt",
        "« Bientôt », comme « Événement »",
      ],
      [
        "Un son se rattachait après coup",
        "« Sons déjà prêts », sans obligation",
      ],
      [
        "Les deals naissaient sans échéance",
        "« Date du tournage » : elle fixe l’échéance des deals",
      ],
    ],
  },
  {
    g: "Suivre",
    id: "titres",
    t: "Titres",
    c: [
      [
        "« Ajouter un titre », puis l’artiste : 7 clics",
        "« Ajouter un invité » : 2 clics, son titre et son deal suivent",
      ],
      ["« À contacter » à côté de « Signé »", "Un seul état, celui du deal"],
      ["Des colonnes vides", "Masquées tant qu’elles sont vides"],
      [
        "« Son attendu » même avec un fichier",
        "« Maquette », « Mix » ou « Master final »",
      ],
    ],
  },
  {
    g: "Suivre",
    id: "ajouter-titre",
    t: "Ajouter un invité",
    c: [
      [
        "Un titre d’abord, l’artiste ensuite",
        "On choisit l’artiste, le reste se crée seul",
      ],
      ["", "Un artiste inconnu se crée sur place"],
    ],
  },
  {
    g: "Suivre",
    id: "plan",
    t: "Plan du projet",
    c: [
      [
        "Un bandeau orange qui énumère chaque écart",
        "« Le Brief a changé », seulement quand c’est vrai",
      ],
      ["« À désigner » sur chaque carte", "La cheffe de projet par défaut"],
      ["Le Master à lancer à la main", "Dans le plan dès qu’il y a des titres"],
    ],
  },
  {
    g: "Suivre",
    id: "planning",
    only: 1,
    t: "Planning",
    c: [
      ["Une liste de dates, hors du menu", "Une page du projet, sous Pilotage"],
      [
        "Le rétroplanning ne montrait que le marketing",
        "Une ligne par catégorie, des deals à la distribution",
      ],
      ["", "Un clic montre qui bloque"],
      ["", "Une action déplacée ici bouge aussi dans le Marketing"],
    ],
    n: "Nouvelle page : il n’y a pas d’ancien écran à comparer.",
  },
  {
    g: "Suivre",
    id: "accueil",
    t: "Accueil",
    c: [
      [
        "« Ensuite » : une dizaine de lignes de noms",
        "Deux éléments, puis le nombre restant",
      ],
    ],
  },
  {
    g: "Suivre",
    id: "travail",
    t: "Travail",
    c: [["Le même pavé de noms", "Deux éléments, puis le nombre restant"]],
  },
  {
    g: "Négocier",
    id: "deals",
    t: "Deals",
    c: [
      ["Aucun signe de retard sur les dossiers", "« 1 en retard » en rouge"],
      ["« Nouveau deal » sans +", "Le même bouton que les autres listes"],
    ],
  },
  {
    g: "Négocier",
    id: "nouveau-deal",
    t: "Nouveau deal",
    c: [
      [
        "Un deal naissait toujours sans projet",
        "Projet, puis artiste, les invités en tête",
      ],
    ],
    n: "Le champ Projet est réservé à la direction et au responsable du projet.",
  },
  {
    g: "Produire",
    id: "master",
    t: "Master",
    c: [
      ["Trois actions en haut de page", "Une seule, le reste dans le menu"],
      ["Un invité sans son bloquait les autres", "Les titres prêts avancent"],
    ],
  },
  {
    g: "Produire",
    id: "session",
    t: "Nouvelle session studio",
    c: [
      [
        "61 titres de tout le label",
        "Les 5 du projet, les autres par la recherche",
      ],
      ["L’invité s’ajoutait à la main", "Il suit le titre choisi"],
    ],
  },
  {
    g: "Sortir",
    id: "sacem",
    t: "Bulletin SACEM",
    c: [
      [
        "Cinq paragraphes, puis le lien à signer plus bas",
        "Une page : participants, parts et signature sur la même ligne",
      ],
      [
        "« Modifier le bulletin » ouvrait un long formulaire à confirmer champ par champ",
        "Corrigé sur place, une seule confirmation",
      ],
      ["Généré même avec une part à personne", "Refusé, avec la raison"],
    ],
  },
  {
    g: "Sortir",
    id: "distribution",
    t: "Distribution",
    c: [
      ["Menu « Distribution », page « Sorties »", "Un seul mot"],
      ["ISRC, UPC et pochette sur une autre page", "Dans la ligne"],
      [
        "Le mode de sortie en bouton",
        "Toutes les actions dans un seul menu « … »",
      ],
      [
        "Une phrase pour dire de nommer le titre",
        "« Nommer le titre », sur place",
      ],
    ],
  },
  {
    g: "Sortir",
    id: "reglages-communs",
    b: "distribution",
    t: "Réglages communs",
    c: [
      [
        "Chaque sortie se réglait dans son dossier",
        "Territoires, précommande, tarif et ℗ en une fois",
      ],
      ["", "On décoche le titre qui fait exception"],
    ],
    n: "Nouvelle fenêtre, ouverte depuis le menu « … » de la Distribution : l’ancienne version n’en avait pas, à gauche c’est la page d’où l’on partait.",
  },
  {
    g: "Sortir",
    id: "dossier",
    t: "Dossier de livraison",
    c: [
      [
        "« 7 points bloquent », sans dire lesquels",
        "« Avant l’envoi » : à compléter, à vérifier, réglé sur la ligne",
      ],
      [
        "Précommande, écoute et tarif : il fallait ouvrir chaque réglage",
        "Un clic sur place",
      ],
      [
        "L’invité manquait dans les crédits",
        "Crédité en featuring dès son accord",
      ],
    ],
    n: "Photo prise en bas du dossier.",
  },
];

import type { GuideTopic } from "@/lib/assistant/guide/types";

// The Marketing by action (proto marketing-action.html, Sacha 03/12/2026):
// one page, the Stratégie (topic « strategy », projects.ts), one page per
// action, the Direction créative, the Bilan. The keys of the five former
// parts are kept so that a question about them still finds its answer.
export const marketingTopics: GuideTopic[] = [
  {
    key: "marketing",
    title: "Marketing",
    summary:
      "Une seule page : la Stratégie en une ligne, le rétroplanning des actions en planche (J-n de chaque sortie), le Budget, le Bilan.",
    keywords: ["marketing", "promotion", "communication", "campagne", "lancement", "retroplanning", "rétroplanning", "budget marketing", "echeance", "periode", "en retard"],
    projectSection: "marketing",
    where: "Dans un projet lancé › Workflows › Marketing.",
    facts: [
      "Le Marketing tient sur une page : la ligne « Stratégie », la ligne « Direction créative » une fois la Stratégie validée, puis le rétroplanning, le « Budget » et la ligne « Bilan ».",
      "Le rétroplanning se remplit à la validation de la Stratégie ; c'est la même planche que celle du Brief de sortie, pour suivre : un axe en J-n, une voie par sortie d'un collectif, « Aujourd'hui » marqué dans chaque voie, « À dater » dessous. Chaque carte dit où en est l'action : « À vous · … » en bleu, « En retard · … » en rouge (son dernier jour est passé et elle n'est pas sortie), sinon qui agit, ou « Programmée », « En cours » pendant une période. Les actions terminées restent à leur place, atténuées, avec une coche.",
      "Trois sortes d'actions, reconnaissables à leur forme (la couleur reste à l'état) : une échéance (à rendre pour un jour, la livraison d'une pochette) finit sur son jour, un trait à droite ; un lancement (le jour où ça sort ou se lance, une capsule postée, la presse lancée) commence sur son jour, un point à gauche ; une période (une campagne d'influence du 10 au 20) est une barre du début à la fin. Une légende de trois signes est sous la planche. Par défaut, une pochette, un pitch aux playlists et « Autre » sont des échéances, un clip, des contenus réseaux, la presse et un événement des lancements, l'influence une période ; la sorte se change dans le panneau de l'action (« Sorte »).",
      "Même choix « Planning / Liste » que dans le Brief (gardé dans l'adresse ; sur téléphone, Liste par défaut) et même zoom : appuyer sur l'axe des dates et glisser (droite = agrandir, gauche = réduire), double-clic ou « Ajuster » pour la vue entière, pincement, + / − / 0 ; en vue large, une carte se réduit à l'icône de son type, son J-n et un point bleu quand elle vous attend.",
      "Après la validation de la Stratégie, seule la cheffe de projet déplace une action (glisser, flèches, ou « ⋯ › Changer la date » sur la page de l'action : la date, la sortie, la sorte et la fin d'une période) ; un clic sur une carte ouvre toujours l'action ; ajouter, retirer une action ou changer son budget repasse par une révision du Brief de sortie. Une période s'étire par ses poignées aux deux bouts, ou Alt + flèche pour sa fin, ou dans « Changer la date » (Début et Fin, en J-n ou en date) ; elle se déplace d'un bloc.",
      "Une action = un objet, une page : un clic (ou Entrée) sur sa carte ouvre sa page, avec son nom, sa frise, puis l'étape ouverte seule.",
      "Le Budget dit l'enveloppe et le reste en une ligne ; déplié, le détail par sortie (collectif) ou par action, les autres dépenses du projet et « Ajouter une dépense ». « Ajouter une dépense » n'est plus dans les en-têtes des pages.",
      "Une seule entrée « Marketing » dans la navigation du projet, avec une seule pastille « À vous » qui compte tout le Marketing. Plus de pilules ni de chevron entre des parties.",
    ],
    faq: [
      {
        q: "Où sont passées la Conception, la Production et les Activations ?",
        a: "Dans les actions : la fiche, la production et la diffusion d'un clip sont les étapes de la page de ce clip. La partie globale de la Conception (intentions, références, direction artistique, Brief créatif) est la ligne « Direction créative ». Les anciennes adresses mènent à la bonne page.",
      },
    ],
  },
  {
    key: "design",
    title: "Direction créative",
    summary:
      "La part globale de la Conception : désigner le responsable créatif, intentions, moodboards et références, direction artistique validée, Brief créatif. Les fiches sont dans les actions.",
    keywords: ["conception", "creatif", "direction creative", "direction artistique", "references", "moodboard", "intentions", "brief creatif", "identite artistique", "directeur creatif"],
    projectSection: "marketing/direction-creative",
    where: "Dans un projet lancé › Marketing › Direction créative.",
    facts: [
      "La Direction créative s'ouvre après la Stratégie validée. Sa frise a deux points : Démarrer (la cheffe de projet désigne la responsable créative et dit si elle écrit aussi les fiches des contenus ; puis échange créatif ou départ direct) et Brief créatif, un seul document en cartes (Intention, Ton, Références ; Palette et Ce qu'on évite derrière « + Ajouter ») envoyé à la direction, qui le valide en bas ou demande une modification avec son motif. Les propositions d'un échange arrivent sur leur carte « À vérifier ». Une fois validé, la version en PDF s'établit sous le document.",
      "Les moodboards et références se rattachent à la direction ou à un contenu ; « À rattacher » liste ceux qui n'ont pas de cible.",
      "La fiche d'un contenu (concept, durée, formats, dates, budget prévisionnel…) n'est plus ici : c'est l'étape « Fiche » de son action. Elle n'attend ni le Brief créatif ni la Direction créative : la cheffe de projet désigne qui l'écrit dès le Brief de sortie validé.",
      "L'identité artistique de l'artiste reste sur sa fiche dans le Catalogue ; le Brief créatif la reprend.",
    ],
    permissions: ["validate", "creative_work"],
  },
  {
    key: "production",
    title: "Production d'une action",
    summary:
      "La production d'un contenu, dans la page de son action : Devis, Tournage, Montage (une pochette : Versions).",
    keywords: ["production", "tournage", "devis", "lieux", "feuille de service", "rushes", "montage", "livraison", "societe de production", "interne", "externe", "qui produit", "realisateur"],
    projectSection: "marketing",
    where: "Dans un projet lancé › Marketing › une action à contenu (un clip, une capsule, une pochette).",
    facts: [
      "Une action à contenu a pour frise : Fiche, puis sa production, puis Publication (Diffusion pour un clip), puis Résultats.",
      "La Fiche est écrite en cartes (concept, intention et ton, durée, formats, date de livraison, budget, sous-titres oui ou non ; déclinaisons, notes, dépendances derrière « + Ajouter ») par la personne que la cheffe de projet désigne (la responsable créative si elle écrit aussi les fiches ; « Changer qui écrit la fiche » dans son « ⋯ »). Elle est envoyée à la direction, qui la lit comme un document et décide en bas (« Valider la fiche » / « Demander une modification ») ; la validation l'envoie en Production, sans autre geste. Le ton vient du Brief créatif, le budget du Brief de sortie (ⓘ). Les dates de tournage et de montage se fixent en Production.",
      "La production d'un tournage se lit en trois points, une ligne par démarche ouverte sur place : Devis (qui produit, interne ou externe, et la société ; pour une société, sa carte et son lien privé envoyé par e-mail, « Déposer le devis à sa place » ; le devis versionné, lu comme un document avec son total et l'écart au budget prévu, sans rien à cocher : le chargé de production l'envoie au DG ou demande une révision, un dépassement est signalé sans bloquer, puis le DG le valide), Tournage (préparation avec PO ou call de production ; réalisation ; préproduction de la société ou équipes et matériel ; lieux, dont les décisions se remplacent sans s'effacer ; feuille de service ; contrôle avant tournage ; tournage et incidents ; rushes récupérés puis sauvegarde vérifiée), Montage (versions, retours horodatés, validation ; exports contrôlés ; livraison et transmission). Les anciennes adresses Préparation et Livraison ouvrent Tournage et Montage.",
      "Une pochette ou des teasers déclinés du clip ont une production légère, en un point Versions (versions, contrôle technique, livraison).",
      "La société de production, le réalisateur et la validation créative externe agissent sur leur lien privé, géré dans « Qui fait quoi » de l'action ; ils ne voient jamais l'enveloppe interne.",
      "« Signaler un blocage » et « Noter une information » sont dans le « ⋯ » en tête de chaque étape, dans tous les modules ; les informations notées restent au pied de l'étape.",
    ],
    permissions: ["validate"],
  },
  {
    key: "activations",
    title: "Lancer et mesurer une action",
    summary:
      "Une action sans contenu (playlists, presse, influence) : Préparer, Lancer, Mesurer. Un contenu : Publication puis Résultats, ouverts le jour de la publication.",
    keywords: ["activation", "activations", "influence", "createurs", "relations presse", "presse", "playlist", "playlists", "pitch", "agence", "preuve", "statistiques", "releves", "resultats", "mesurer"],
    projectSection: "marketing",
    where: "Dans un projet lancé › Marketing › une action.",
    facts: [
      "Une action sans contenu a pour frise : Préparer, Lancer, Mesurer. « Préparer l'action » crée son suivi (responsable, échéance à sa date) ; on y prépare le module : créateurs, concept, accord par lien privé, droits et paiement pour l'influence ; cadrage, Dossier de presse, médias, messages et relances pour la presse ; tableau de l'agence relié et « Actualiser » quand une agence s'en charge.",
      "Lancer : « Lancer » puis « Déclarer réalisée ». Mesurer s'ouvre à sa date : la preuve déclarée puis vérifiée, les relevés (« Relever les statistiques » lit TikTok, YouTube et Deezer), la clôture, avec réserves s'il le faut.",
      "Une action à contenu ne se publie qu'une fois son contenu livré : « Programmer la publication » (ou « Programmer la diffusion » pour un clip) n'apparaît qu'après la Livraison, et la base refuse de lancer ou déclarer réalisée une activation de contenu sans contenu livré.",
      "PDS OS ne publie ni ne programme rien sur YouTube, Instagram ou TikTok (07/12/2026) : l'étape « Programmer la publication » montre le jour (Brief de sortie), les plateformes écrites dans la Fiche et le fichier livré avec « Télécharger » ; la cheffe de projet programme sur la plateforme puis le déclare par « C'est programmé ». Les plateformes (YouTube, Instagram, TikTok, Facebook) sont un champ obligatoire de la Fiche, sauf pour une pochette ; une Fiche validée avant le 07/12 sans plateforme les fait choisir sur l'écran de publication, sans rouvrir la Fiche.",
      "Les résultats s'ouvrent le jour de la publication : avant, l'étape dit « Se débloque le … ».",
      "Playlists (07/12/2026) : on ne vise pas une playlist éditoriale, on dépose un pitch par plateforme et son équipe choisit. Préparer le pitch : l'angle du Brief de sortie, le texte du pitch (obligatoire), les plateformes (Spotify, Apple Music, Deezer cochées ; Amazon Music), des curateurs du Réseau ; « Lancer la campagne ». Déposer les pitchs : une carte par plateforme qui dit où déposer et avant quand (Spotify for Artists 7 jours avant la sortie, Deezer par The Orchard 7 jours avant, Apple Music par The Orchard, Amazon Music for Artists) ; PDS OS ne dépose rien : « Copier le pitch » puis « Pitch déposé » déclare le dépôt (date et auteur) ; passé le délai, « Trop tard depuis le … » ; tant que le titre n'est pas déposé à la Distribution, « Se débloque quand le titre est déposé ». Un curateur n'ajoute qu'un titre sorti : « Envoyer le pitch » à partir du jour de la sortie (e-mail avec le lien d'écoute public s'il existe), puis « Noter sa réponse ». « Clore les dépôts » demande au moins un dépôt. Mesurer s'ouvre le jour de la sortie : « Ajouter une playlist » (nom, plateforme, date, lien ; fans d'une playlist Deezer lus par le code), puis « Clore l'action » ou « Clore sans playlist ». Personne ne valide un pitch.",
      "Retombées presse (07/12/2026) : une retombée est une parution (article, interview, passage radio, chronique), pas une personne. Dans Mesurer, « Ajouter une retombée » : le média (parmi ceux de la campagne), le type, la date, le lien s'il y en a un ; elle est « Déclarée » puis « Vérifiée » (« Vérifier » : sans lien, la méthode se décrit). Une campagne de presse ne se clôt pas sans au moins une retombée.",
      "Résultats (07/12/2026) : dans le Bilan (« Voir le détail »), un bloc « Résultats » (« Objectifs » tant qu'aucun chiffre n'est relevé) : une ligne par objectif, le chiffre sur la cible, une jauge neutre et le pourcentage, verte avec « Atteint » seulement une fois l'objectif atteint ; le budget engagé en dernière ligne.",
      "La direction décide ce que le parcours lui donne : valider ou renvoyer un message soumis, donner le bon à payer et vérifier un paiement, décider du bilan de l'agence.",
      "Une action clôturée passe dans « Terminées » sur la page Marketing.",
    ],
    permissions: ["validate"],
  },
  {
    key: "review",
    title: "Bilan du Marketing",
    summary:
      "La dernière ligne de la page Marketing : Suivi, Bilan provisoire, Réserves, Clôture du Marketing.",
    keywords: ["bilan", "suivi", "rapport", "reserves", "cloture marketing", "cloture du marketing", "kpi", "recommandations"],
    projectSection: "marketing/bilan",
    where: "Dans un projet lancé › Marketing › Bilan.",
    facts: [
      "La frise du Bilan : Suivi (les KPIs notés et les recommandations, avant et après la sortie), Bilan provisoire (préparé par la cheffe de projet, figé et versionné, validé par la direction ; possible avec des actions encore ouvertes, qui restent des réserves), Réserves (arbitrées : à lever, à suivre après clôture, limite acceptée par la direction, non applicable, doublon), Clôture du Marketing (demandée par la cheffe de projet, décidée par la direction, réouverture motivée).",
      "« Où on en est » résume les actions, les preuves, les statistiques et le budget ; le détail chiffré se déplie.",
      "La clôture du Marketing est distincte de la clôture du projet.",
    ],
    permissions: ["validate"],
  },
];

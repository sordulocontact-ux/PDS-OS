# Vision produit et UX de PDS OS

Écrite le 14/10/2026, après les retours d'Ibé (13/10 et 14/10) et la refonte de la Production en
parcours. Sacha l'a validée comme **la** référence : toute nouvelle page, toute retouche d'UX et tout
proto partent d'ici. Les valeurs visuelles (tokens, typo, icônes) sont dans `docs/DESIGN.md`, le
métier de la Production dans `docs/PRODUCTION-METIER.md`, la méthode pour faire un proto dans
`docs/PROTOS.md`. Les deux protos de référence sont dans `docs/protos/`.

---

## 1. Le problème qu'on corrige

Ibé, après son test (13/10) : il avait surtout l'impression de **remplir des formulaires, sans
comprendre pourquoi, qui devait s'en occuper ni ce qui allait se passer ensuite**. Les
fonctionnalités existaient, mais en onglets juxtaposés : aucune ne disait à qui c'était le tour,
ni ce que son enregistrement débloquait.

Sa demande (14/10) : PO accompagne la production de A à Z. **Chaque étape a une logique, un
responsable, des prérequis et une suite claire**, et quand quelque chose est terminé, PO guide vers
la prochaine action sans qu'on la cherche dans les onglets. L'expérience change selon le rôle.

En une phrase : **PDS OS n'est pas une collection de formulaires, c'est un ensemble de parcours
où chacun voit ce qu'il doit faire maintenant.**

## 2. La promesse : cinq questions auxquelles chaque écran répond

Pour la personne connectée, sans qu'elle cherche :

1. **Qu'est-ce que je dois faire maintenant ?** Une action, un verbe, un bouton.
2. **Pourquoi ?** Une phrase, celle de l'étape, **dans « Qui fait quoi »**, plus sous le titre
   (Sacha, 27/11/2026 : les en-têtes étaient trop chargés ; PO sait aussi répondre).
3. **Qui d'autre ?** Qui est responsable, qui valide, et qui on attend si ce n'est pas moi.
4. **De quoi ai-je besoin ?** Tout ce que PDS OS sait déjà est là, pré-rempli, avec sa source.
5. **Que se passe-t-il ensuite ?** Ce que l'action débloque, et qui agit après.

Un écran qui ne répond pas à l'une de ces questions n'est pas fini.

## 3. Le modèle : tout est un parcours d'étapes

```
Projet
 └─ Workflows : Lancement · Cadrage · Plan du projet · Master · Juridique
                · Marketing (une page : Stratégie, rétroplanning des actions, Budget, Bilan)
                · Distribution · Clôture
     └─ Étapes
         └─ Actions, dans l'ordre, chacune faite par une personne
```

**Une étape**, c'est toujours :

| Élément | Contenu |
| --- | --- |
| Titre et « pourquoi » | Un nom court, une phrase qui dit à quoi elle sert |
| Responsable | La personne qui la porte (nom et rôle ; « lien privé » si c'est un externe) |
| Validation | Qui valide, ou « Aucune » |
| Prérequis | Les étapes qui doivent être faites avant, **même dans un autre module** (la Distribution attend le Master final et le sample sécurisé) |
| Ensuite | Les étapes qu'elle débloque |
| Faits | Ce qui est déjà connu, pré-rempli, chacun avec sa source |
| Actions | La suite ordonnée des gestes (« Transmettre au mixeur » → « Déposer le Mix V1 » → « Valider le mix »), chacun avec qui le fait |
| Issues | Ce qu'on peut répondre d'autre que oui : modification, précision, refus, toujours avec motif |

**Les statuts sont calculés, jamais saisis ni stockés** : une étape est *faite*, *en cours* (ses
prérequis sont faits) ou *plus tard* (verrouillée). Un workflow est *Non démarré*, *En cours*,
*En attente* (ne reste qu'une validation) ou *Terminé*. « Qui doit agir maintenant » est la
personne de l'action suivante d'une étape en cours. C'est la règle n° 6 du projet appliquée à
l'UX : le code dit où on en est, personne ne le coche.

**Une seule source.** L'Accueil, la page Travail, les Validations, l'Activité, les pastilles « À
vous » de la barre latérale et les cartes de la Vue d'ensemble sont tirés des mêmes parcours. On
n'ajoute jamais une liste de tâches à part.

**Une page liste n'est qu'une liste.** Réseau, Contrats, Fichiers, Calls, Artistes, Catalogue :
onglets, recherche et filtres, tableau. Ni « Maintenant », ni « Aussi à vous », ni « Ce que vous
attendez », ni pastille « n attendus » dans une colonne : le travail vit dans l'Accueil, Travail
et la fiche de l'objet, qui garde son « Maintenant ». En tête d'une fiche, l'état se met à côté
du titre et le reste dans « Informations », pas dans une ligne de faits grise. *(Sacha, 29/10,
proto des pages : « On est là pour juste regarder la liste. »)*

**Une liste aux types mélangés s'ouvre sur des dossiers.** Quand une page liste réunit des objets de natures
différentes (le Réseau : artistes, managers, influenceurs), elle s'ouvre sur un onglet « Dossiers » : des tuiles
par catégorie, calculées, jamais rangées à la main ; « Tout » reste à un clic et **la recherche traverse tout**,
pour que retrouver une personne ne coûte pas un clic de plus. Les dossiers sont de la navigation : ni « Maintenant »
ni compteur de travail. Une page dont les lignes sont du même type (Projets, Deals, Calls, Notes) n'en a pas.
Une catégorie se consulte ; **on ne contacte et on ne suit qu'une liste faite à la main**, qui a un nom, un auteur
et un suivi par personne (À contacter → Contacté, par qui et quand → A répondu). Un mail à une liste part
**séparément à chacun**. *(Ibé, réunion du 30/11/2026 : « comme Google Drive » ; proto « Réseau en dossiers » validé
par Sacha le 04/12/2026.)*

**Des objets parallèles = une liste, puis une page par objet.** Les activations ne se suivent pas
comme les étapes d'un parcours : `/activations` montre les leviers du Brief de sortie à créer dans
leur tableau titré, puis le tableau des activations (colonnes sobres, jamais les 9 colonnes retirées
le 18/10), **« Maintenant » seulement si la personne a un geste sur la page d'une activation** (Claire :
« vérifier la preuve »), jamais pour les leviers qu'on a sous les yeux ni pour dire qui on attend
(Sacha 10/11) ; une activation **s'ouvre sur sa page**, jamais sous une liste ni dans une modale (son
module ouvre lui-même des modales, et Travail doit pouvoir y mener par lien). On change d'activation,
de livrable de la Production ou de partie du Marketing **par le double chevron du fil d'Ariane**.
Créer une activation ouvre sa page. *(Sacha, 10/11/2026, remplace la page unique liste à gauche +
activation à droite du 18-19/10)*

**Le Marketing par action : une action = un objet, une page, un parcours.** *(Sacha, 03/12/2026,
proto `marketing-action.html` ; audit du 03/12 : un même clip existait sous sept objets.)* Le Marketing
d'un projet tient sur **une page** : la Stratégie en une ligne (« Validée · Brief de sortie » ou « À vous ·
… »), la Direction créative en une ligne, le **rétroplanning en planche** *(Sacha, 04/12/2026 : « tu ne mets pas
le rétroplanning en frise ? » ; avant : une ligne de texte par action, un bloc par sortie, « Terminées » replié)* : la
même planche que le Brief de sortie, pour suivre — un axe en J-n **de sa sortie**, une voie par sortie, chaque
action posée à son jour avec où elle en est (« À vous · … » en bleu), « Aujourd'hui » dans chaque voie, « À dater »
dessous, les actions terminées à leur place, atténuées avec une coche ; un clic ouvre l'action ; rien ne s'y
déplace (les dates s'écrivent dans le Brief) —, le **Budget** en une ligne (l'enveloppe et le seul « reste », détaillé par sortie ou par action une
fois déplié) et le **Bilan**. Ni pilules, ni chevron, ni parcours par partie ; une seule entrée « Marketing »
avec une seule pastille. **La Stratégie** a deux points, `Démarrer → Brief de sortie` : le seul « échange ou
direct » du Marketing, puis un Brief **en planche** *(proto `briefs-moins-algo.html`, « Planche 3 », Sacha
04/12/2026 : les lignes « libellé | valeur » faisaient « trop algorithmique »)* : une carte par fait en tête (ce que
reprend le Cadrage — date, enveloppe et son reste, objectif, KPIs, priorité — en lecture avec ⓘ ; le positionnement
et le public en emplacements à remplir), puis **les actions sur l'axe en J-n** (type, nom, « Pour » une sortie,
budget), qu'on crée par type (la carte apparaît tout de suite et suit son panneau), qu'on glisse d'un jour à
l'autre, au clavier ou par le panneau (vue en « Planning », la frise zoomée en glissant sur l'axe des dates, ou en « Liste », par dates, choix gardé dans l'adresse), le panneau étant un cadre ancré à droite qui resserre la page ; la direction
lit le même écran comme un document **sur la même page** et décide en bas (« Valider la stratégie » / « Demander une
modification » avec motif), puis la page Marketing s'ouvre. **Une action** s'ouvre sur sa page, comme un deal : son nom, la frise
(`StepFrieze`), l'étape seule en pleine largeur. Une action à contenu : Fiche → Devis, Préparation, Tournage,
Montage, Livraison (une pochette : Versions, Livraison) → Publication (Diffusion pour un clip) → Résultats ;
sans contenu : Préparer → Lancer → Mesurer. **Les résultats s'ouvrent le jour de la publication.** Une action
ne démarre qu'après la Stratégie validée. Ce paragraphe remplace, pour le Marketing, « Des objets parallèles =
une liste, puis une page par objet » et les pilules du § 4.

**Un module travaillé titre par titre s'ouvre sur ses titres, jamais sur un titre choisi par le code.**
Dans un projet collectif, le Master, le Juridique et la Distribution se font titre par titre. Ouvrir l'un
d'eux depuis le menu du projet montre **la liste** : une ligne par titre (au Juridique, « Projet » en carte au-dessus de la liste des sons, une seule ligne d'état et sans jauge : il vaut pour tout le projet, Sacha 29/11 et 03/12/2026 ;
les sorties pour la Distribution, page « Sorties »), l'étape où il en est, « À vous » en bleu ; un clic
ouvre son parcours, sur l'étape qui attend la personne. Un seul titre : on y va directement (sauf la
Distribution, dont la liste « Sorties » porte aussi le mode, les dates et les UPC : son entrée du menu y mène
toujours, et s'allume dessus). Une entrée qui
porte déjà le titre (Travail, une notification, la page d'un titre) mène droit à l'étape. **Le titre suit
d'un module à l'autre** : depuis l'étape d'un titre, « Juridique » dans le menu ouvre le Juridique de ce
titre (par son adresse, jamais une mémoire cachée), le fil d'Ariane le nomme, son chevron change de titre
et le crumb du module revient à la liste. *(Sacha, 28/11/2026, proto « Entrée du Master » : on agissait
sur un titre qu'on n'avait pas choisi.)*

**Le Juridique d'un collectif : tout se décide une fois dans « Projet », puis chaque son s'exécute.**
*(Sacha, 03/12/2026, proto `docs/protos/juridique-par-son.html`, variante « Proposition » ; on avait deux
parcours pour un même son, et ses contrats se décidaient à trois endroits.)* Le Dossier n'a que deux étapes :
**Questions sur les sons** (un formulaire : chaque son avec sa pochette, **une personne = une carte**, ce qui
manque en emplacement pointillé ; **les questions du projet en lignes**, « Œuvre reprise », « Éditeur », accord
existant, par Oui / Non une fois pour tous les sons ; « Dicter ou coller » en raccourci de PO), puis
**Confirmation** (une carte par personne avec l'accord prévu, seules les exceptions en emplacement « Choisir
l'accord », les règles du projet en trois cartes de faits ; elle décide tous les contrats et génère le plan
d'action, Ibé 30/11/2026). *(Cartes : Sacha, 04/12/2026, « pour le juridique je veux des cards sauf pour les
questions sur le projet qui seront des lignes ».)* Pas d'État des lieux (il pré-remplit les questions), pas de Plan d'action
ni de « Contrats du titre ». **Après la Confirmation, on revient à la liste** (« Dossier confirmé. Les N sons
sont ouverts. ») : on n'ouvre jamais un son choisi par le code. **Un son ne s'ouvre qu'après la
Confirmation** (avant : « Après : Confirmation », un clic mène au Dossier) et ne contient que l'exécution :
l'accord de l'invité (son deal), les fiches des personnes du son, la répartition, la SACEM. Une personne
d'un son n'est que dans ce son. La liste reste une liste (il peut y avoir beaucoup de sons) : « Projet » en
carte avec une ligne d'état, puis une ligne par son avec sa pochette, « feat. … » et « Où il en est ».
**L'artiste principal ne bloque jamais le dossier** : pas d'accord (artiste du label), et sa fiche n'est
demandée que si quelque chose en a besoin (la SACEM d'un son où il est auteur, compositeur ou arrangeur),
dans ce son ; sinon il n'a rien à faire. **Le modèle de contrat se choisit sur la règle qu'il sert** :
« Invité en featuring → Participation » porte le modèle de participation, choisi une fois par la direction
à la Confirmation ; sans lui, le dossier se confirme quand même et la règle dit « En attente de … : valider
le modèle ». *(Sacha, 03/12/2026 ; Ibé 30/11 : « il ne faut jamais bloquer le dossier ».)*

**Sa forme : une frise en haut, comme un deal** *(Sacha, 03/12/2026, même proto)*. « Projet » et chaque son n'ont
pas de colonne « Parcours » : le fil d'Ariane (« Juridique / Lignes de fuite ⌄ / Fiches »), le nom en titre, la
frise de ses points, puis le point ouvert seul, pleine largeur. **Un son a quatre points au plus : Accord → Fiches →
Répartition → SACEM.** Ce qui se fait en même temps tient sur un point : « Accord » regroupe l'accord de chaque
invité (son deal) et le contrat de chaque personne du son (et un emprunt de ce son), « Fiches » la fiche de chaque
personne. Un point est fait quand tout ce qu'il regroupe l'est ; pas de point vide (un son sans invité ni contrat n'a
pas d'Accord) ; Accord et Fiches peuvent être en cours ensemble (deux points cerclés). Un point regroupé se lit en
lignes de texte, une par démarche (« Aya Nour · Validée le 03/12 », « Karl Mixe · Envoyée ») ; un clic ouvre la
ligne sur place avec son geste, l'étape telle que sa page la montrait (envoyer, copier, relancer le lien, voir la
fiche reçue, le contrat, le deal), et sa tête ou Échap la referme. Le point qui attend la personne a **son nom en
bleu** sur la frise. Un point à venir dit « Se débloque après : … » au cadenas, avec son raccourci. **« Projet » a
trois points : Questions sur les sons → Confirmation → Prêt pour la sortie** ; les sons n'y sont plus répétés, ils
sont sur la liste. **Chaque point a son adresse** (celle de sa démarche, ou `/legal/accord|fiches?titre=…` au
repos) : Travail, une notification ou un lien `?ouvrir=` ouvrent le bon point et la bonne ligne. On ouvre un son
sur le point qui attend la personne ; un son terminé, sur son dernier point.

**Le Juridique d'un projet simple prend la même frise** *(Sacha, 04/12/2026 : « étends la frise partout »)*,
**et le même Dossier** *(Sacha, 04/12/2026, « juridique il y a encore des questions type IA ? » → « ok lance » : un
seul modèle de Juridique)*. Plus d'État des lieux, de Cadrage juridique posé par PO ni de Plan d'action à lancer :
avant la Confirmation, **Questions → Confirmation → Prêt pour la sortie**, comme « Projet » d'un collectif (les
démarches seulement proposées ne s'affichent pas : le Dossier les décide). Les Questions sont le formulaire du
collectif, en cartes (une carte par personne de chaque titre, ce que PDS OS sait pré-rempli : artiste principal,
invité en featuring, crédits du Catalogue, ingés son du Cadrage et des sessions ; questions du projet en lignes, ce
que le Cadrage en a dit sous la question). La Confirmation aussi : une carte par personne avec l'accord prévu,
seules les exceptions se choisissent. **Une différence voulue : l'artiste principal d'un projet simple a un vrai
contrat** : sa carte se choisit comme les autres (dans un collectif, c'est le label, sans accord) ; s'il n'est pas
dans le Réseau, sa carte dit « À ajouter au Réseau » avec le bouton qui l'y ajoute. « Confirmer le dossier » décide
tous les accords, confirme et ouvre les démarches (le plan, généré). Dossier confirmé : **Dossier → Accord → Fiches →
Répartition → SACEM → Prêt pour la sortie** ; « Dossier » se lit en deux lignes (Questions, Confirmation), ouvertes
sur place. Comme dans un son, « Pas d'accord nécessaire » se replie au pied d'Accord (« Sans accord · n »).
Adresses au repos : `/legal/accord`, `/legal/fiches`, `/legal/dossier` ; les anciennes (`/legal/inventory`,
`/legal/plan`, `/legal/suivi`, `?question=`) mènent au bon endroit du Dossier ou à la démarche qu'elles nommaient.
Un projet simple à plusieurs titres garde **un seul périmètre** (un Dossier, une frise, un groupe de cartes par
titre) : pas de liste de titres comme un collectif, son modèle de données n'a pas de titres de projet.

**« Accord » et « Fiches » sont un seul point, « Accords » : une carte par personne** *(audit du Juridique du
04/12/2026, « Une carte par personne », décidé le 05/12/2026 ; remplace les deux points de lignes ci-dessus)*. La
cheffe de projet suit des gens, pas des démarches : la carte d'une personne ne dit **qu'un état**, celui de l'étape
qui presse (sa fiche d'abord, puis son contrat), dans un seul vocabulaire (« À vous · Vérifier la fiche de Sami
Kader », « En attente de Aya Nour : remplir sa fiche de renseignements », « Contrat signé »). Ouverte, **la carte
reste dans sa rangée et devient l'onglet de son détail, ouvert sous la rangée** (Sacha, 07/12/2026, proto validé ;
la carte ou Échap referme ; animation « Fondu », `docs/DESIGN.md` « Rangée de cartes et détail en onglet ») ; le
détail ne redit ni le nom, ni le rôle, ni l'état ; il se lit comme un document : une ligne par fait écrite en phrase,
puis l'objet (fiche, modèle, contrat), la décision en bas ; le contrat se lit en entier tant qu'on l'écrit ou le
décide, replié une fois validé. Avant le 07/12 : elle montrait son **accord en une ligne** (nature, rémunération, modèle ; ou
« Décider l'accord de X » pour un dossier confirmé avant le 04/12 ; « Changer l'accord » tant que le contrat n'est
pas généré), puis la partie au travail sur place (sa fiche, sinon son contrat), l'autre en une ligne (« Validée le
12/11 » repliée, « Le contrat se prépare dès que sa fiche est validée », jamais un document vide). Les œuvres
reprises suivent en cartes ; « Pas d'accord nécessaire » se replie au pied (« Sans accord · n »), avec son motif ;
une personne sans accord dont la fiche sert encore à la SACEM garde sa carte jusqu'à sa fiche validée. Frise :
**Dossier → Accords → Répartition → SACEM → Prêt pour la sortie** (un son : Accords → Répartition → SACEM).
Adresses : `/legal/accords` (`?titre=` pour un son), une personne à `/legal/accords/<ref>` ; `/legal/accord`,
`/legal/fiches` et `/legal/person/<ref>` y mènent. **La répartition et la SACEM d'un titre n'attendent que les
fiches des créateurs de ce titre** ; un point verrouillé se lit sans contrôle. L'étape SACEM ne redemande pas une
décision prise à la Confirmation : elle suit la règle du projet, « Changer pour ce titre » fait une exception.

## 4. Le patron d'écran unique

Tous les modules (Lancement, Cadrage, Master, Juridique, chaque objet du Marketing,
Distribution, Clôture) ont la même forme. On l'apprend une fois.

```
                              Néons / Master / Mixage            ← fil d'Ariane, barre du haut
[←]  Mixage                                avant le …  [Qui fait quoi]
     Faits du module (Master final, Sortie…), s'ils servent ici
 ✓────────✓────────◉────────○────────○                           ← la frise des points
 Source   Brief    Mixage   Mastering Master final
 En attente de Claire Morel : valider le Mix V1   ← si le geste est à un autre
 [PO] ce que PO a pré-rempli et d'où
 Faits pré-remplis, avec source        [Modifier/Changer]
 [Action principale] [Issue avec motif]
```

- **La frise en haut, comme la page d'un deal, dans tous les modules** *(Sacha, 03/12/2026 pour le Juridique
  d'un collectif et le Marketing ; « étends la frise partout », 04/12/2026)*. Plus de colonne « Parcours » à
  gauche : le fil d'Ariane dans la barre du haut, le titre (h1) avec « Qui fait quoi » à droite et les faits du
  module dessous, la frise des points, puis **le point ouvert seul, pleine largeur, sans carte**. Sur un
  téléphone, le même ordre, la frise défilant dans sa boîte. Code : `JourneyLayout frieze` + `ProjectHeader` +
  `StepPanel` (`docs/ARCHITECTURE.md` § 3 ter). Le Cadrage aussi depuis le 04/12/2026 (Démarrer → Brief de cadrage →
  Plan du projet).
- **Le titre.** Un module à un seul objet (le Master ou la Distribution d'un projet simple) : le titre est
  **celui du point ouvert**, avec son échéance (le point est déjà cerclé dans la frise, mais le titre porte
  l'échéance et se lit d'abord). Un module à plusieurs objets (un son du Juridique d'un collectif, une action du
  Marketing, un deal) : le titre est **le nom de l'objet**, le fil finit sur le point. Un point qui regroupe
  plusieurs démarches (« Accord », « Fiches », « Dossier ») : son nom.
- **Une frise lisible a six points environ.** Un parcours plus long se regroupe en points, pour l'affichage
  seulement : chaque étape reste une étape, à son adresse, et n'est jamais retirée. Ce qui se fait en parallèle
  tient sur un point, en lignes (Accord, Fiches : une ligne par personne, ouverte sur place) ; ce qui est fait
  et ne se reprend plus se replie (le Dossier du Juridique, une fois le plan lancé). La Distribution garde ses
  sept points : ils tiennent sur la largeur et défilent sur un téléphone. Un contenu produit du Marketing en a
  six (Fiche, Devis, Tournage, Montage, Diffusion, Résultats, 05/12/2026) : les démarches d'un point en lignes,
  la ligne du lecteur ouverte d'office (`ProductionLines`).
- **Point de la frise.** Rond coché (fait), cerclé de bleu (en cours), vide (à venir) ; le point ouvert cerclé
  d'un anneau, son nom en bleu ; **le point qui attend la personne a son nom en bleu** (il remplace « À vous · »
  du Parcours). Ce que disait le sous-titre d'une étape du Parcours se lit dans le point ouvert : « En attente
  de X », « Se débloque après : X » au cadenas, l'échéance dans le titre, les blocages dans les puces
  d'attention.
- **Flèche de retour** *(Sacha, 04/12/2026)* : une page où l'on entre depuis une liste ou une page de module
  (un son, un titre du Master d'un collectif, une sortie de la Distribution d'un collectif, un objet du
  Marketing, les Anomalies de la Distribution) a une flèche avant son titre, vers cette page ; une page ouverte
  par la barre latérale n'en a pas.
- **Pas de « Maintenant » dans un module.** La carte « À vous » vers une autre étape du module,
  la ligne « À faire ailleurs » et « Rien à faire pour vous » ne sont plus affichées dans un module :
  la frise dit en bleu le point qui attend la personne (avant le 04/12 : le Parcours, « À vous · … »), et les points
  de la navigation disent les autres modules. Une carte sous le titre d'une étape, qui parle d'une
  autre étape, se lirait comme faisant partie de celle-ci *(Sacha, 10/11/2026)*. « Maintenant »
  reste la tête de l'Accueil, du Travail, de la Vue d'ensemble et des activations.
- **« En attente de X (lien privé) : … » se dit dans l'étape attendue**, en tête de son contenu
  (`StepPanel` le pose depuis le parcours ; il s'efface quand la page le dit elle-même, plus
  précisément : un contrat, une fiche), jamais au-dessus du titre.
- **Le parcours reste celui du module**, même dans une page à plusieurs écrans ouverte depuis une étape
  (générateur du Plan de sortie, 8 écrans) : ces écrans se parcourent comme les questions des dimensions,
  « ‹ 3 sur 8 › », avec « ← Étape » au-dessus du titre *(Sacha, 10/11/2026)*.
- **Étape ouverte** (sous la frise). Titre, échéance et pourquoi en tête de page, puis, dans cet ordre et
  seulement s'ils existent : « En attente de X », « Se débloque quand X est fait », le motif d'un retour, l'encadré PO, les faits, ce
  qui manque encore, l'action, le résultat final, et
  **tout en bas l'historique « Déjà fait »** : ce qui est fait ferme l'étape, sous tout ce qui
  compte encore *(Sacha 17/10)*. **Ni pastille d'état (« En cours », « Fait »…), ni grille « Exécute / Coordonne / Valide / Prérequis /
  Ensuite », ni ligne « À vous · … »** : Ibé trouvait que ça faisait trop de
  bruit (cases vides, redites). La frise et l'étape disent déjà qui agit et sur quoi, « Qui fait quoi »
  donne les rôles, le cadenas dit ce qu'une étape attend *(Ibé et Sacha, 03/11/2026)*. Quand la
  personne a un geste à faire, il passe en tête de l'étape, **sans ligne « À vous · … » au-dessus** :
  le bouton du geste suffit, et la ligne ne ferait que répéter la frise *(Sacha, 06/11 pour le
  Juridique, étendu à tous les modules le 10/11/2026)*.
- **On arrive au bon endroit.** Ouvrir un module ouvre l'étape qui attend la personne, sinon
  l'étape en cours. Quand la personne a un geste à faire, **il passe en tête de l'étape**
  (la version à valider, ses retours et la décision ; ou la question qu'on lui pose), les informations secondaires repliées dessous (qui fait quoi, versions précédentes,
  tarif, lien privé, échanges), et **un clic dans Travail ouvre ce geste**, pas le haut de la page
  ni celle du projet. *(Ibé, lot 4 « l'action principale en haut », 22/10)* Une page qui n'a plus de raison d'être (ancienne fiche à onglets) redirige
  vers cette étape.
- **Les étapes verrouillées sont visibles et lisibles**, jamais cachées : on voit ce qui vient. On
  ne peut rien y faire : ni action, ni « Modifier », ni question posée avec son champ de réponse
  (Ibé 01/11/2026 : sous le cadenas, il se croyait dans l'étape).

Les écrans transverses reprennent les mêmes briques : la **Vue d'ensemble** a en tête la
pochette du projet, puis deux zones à un seul titre, sans pastille : « Maintenant » (ma première
action en grand) et « Progression » (les étapes du Cadrage, puis une ligne par workflow et « Étape n
sur N » ; le livrable du Cadrage est son étape « Brief de cadrage », sans carte à part depuis le
01/01/2027) *(retour d'Akili du 05/11,
proto validé par Sacha le 10/11/2026 : un titre dit une chose une fois, pas « Prochaine action » et
« À faire maintenant »)*, **Travail** la liste de **mes**
actions tirées des parcours (« Module › Étape », pour quand), **Validations** les mêmes filtrées
sur les actions de type *valider* (le type de l'action, jamais le verbe de son libellé),
**Activité** le journal horodaté de tous les gestes. *(Correction du 18/10/2026, proto « Projet
complet » : Travail n'est plus « une carte par personne » ; qui on attend se lit dans
« Maintenant » et la Vue d'ensemble.)* Le **Travail global** s'ouvre sur son propre « Maintenant » (l'action
la plus pressée, son pourquoi, qui valide, ce qu'elle débloque), puis range les autres **par
échéance** (en retard, cette semaine, plus tard, sans échéance), sans jamais répéter la première.
Le **Calendrier** montre les dates que PDS OS connaît déjà dans tous les projets (sorties, dates
du master, tournages, temps forts, calls, étapes datées) ; on n'y saisit rien, chaque date
s'ouvre là où elle se décide. *(Sacha 27/10/2026.)* L'**Accueil** répond aux mêmes questions pour
toute la personne, **en cartes-phrases** *(Ibé, réunion du 30/11/2026 : « épurer à fond », des cartes selon
le rôle ; Sacha 02/12/2026, proto « Accueil par rôle », v2 en quatre colonnes, phrases à la Midday)* : « Bonjour »
et le prénom en gris à gauche, ce qui l'attend compté dessous (« 3 actions vous attendent, dont une à
valider ») ; puis une grille : le même « Maintenant » que Travail sur deux colonnes, « Aussi à vous » en liste
(trois actions, chacune s'ouvre, jamais comptées dans une phrase : Sacha 02/12), **« À venir »** en quatrième colonne
(les prochains calls du Calendrier, chacun s'ouvre), puis les cartes du rôle, choisies par les droits : la
**finance du mois** à qui lit la Finance (solde, ce qui entre et sort ce mois, le retard, la courbe), les
**projets** (une carte pour la direction, une par projet sinon : ce qu'il demande, son échéance), les
**deals** (une carte pour la direction, dans la boucle de tous les deals, avec ceux à valider ; une par deal
pour le business manager, qui dit ce qui s'est passé : « Yanis a répondu au deal memo », « la direction a
validé le deal memo »). Plus de saisie de PO au centre (sa bulle est sur toute page), ni de listes « Ce que
vous attendez », « Vos tâches », « Vos projets ».

**En-tête de module** : fil d'Ariane « Projet › Module › [sous-module ›] Étape » dans la barre du
haut, pilules des sous-modules (Marketing seul), titre = l'étape ouverte (le module sur une page
sans parcours : Anomalies, Historique), « Qui fait quoi » à droite, pourquoi, ligne de faits
(`docs/DESIGN.md` § 4, « En-tête de module »).

## 5. Règles d'interaction

Chaque règle vient d'une décision de Sacha ou d'Ibé, ou d'une correction faite en testant. Elles
valent partout, dans l'app comme dans les protos.

1. **Tout ce que PDS OS sait est pré-rempli, avec sa source.** La source est à droite de la valeur,
   dans un ⓘ avec infobulle quand c'est un lieu (27/11/2026), écrite quand c'est une parole : « Catalogue · 02/10 », « Lu par le code », « Calculé : 6 jours avant le master final »,
   « Brief de cadrage › Équipe » (le nom de la rubrique, jamais un code comme « dimension 04 »),
   ou la citation exacte du call (« « 18 pour le clip » »). L'action principale est alors de
   **confirmer**, pas de remplir. *(Ibé 13/10 ; CLAUDE.md « Formulaires : ne jamais faire
   retaper »)*
   Une valeur saisie ou choisie **dans l'étape même** ne cite pas l'étape (« Saisi dans le Brief »
   sur le Brief) : « Modifié par … » suffit. Une étape ne répète pas non plus les faits de l'en-tête
   (projet, sortie) ni l'historique (prise en charge, départ). *(Ibé, « beaucoup de bruit pour
   rien », 01-02/11/2026)*
   **Exception, un document affiché à côté** (Sacha, 02/12/2026, proto « Facture d'abord ») : quand un
   formulaire est pré-rempli depuis le document qu'on vient de déposer (facture, justificatif) et que ce
   document est à gauche, aucune valeur ne porte de source ni de « à vérifier » : le document suffit pour
   vérifier. Seul l'écart avec ce qui était prévu reste écrit (« Prévu 8 000 € »). Une valeur que le code
   n'a pas retrouvée dans le document n'est pas pré-remplie.
2. **Corriger reste toujours possible** : « Modifier » sur chaque valeur pré-remplie. Le champ
   s'ouvre sur place, la proposition et sa source restent écrites dessous pour comparer, Entrée
   enregistre, Échap annule. Une fois corrigée, la ligne dit **« Modifié par Lina Haddad »** à la
   place de la source, et l'Activité garde la trace. Seul le responsable de l'étape, ou la
   personne qui doit agir, voit le bouton, et seulement sur l'étape en cours. *(Sacha 14/10)*
3. **Un fichier ou une personne se choisit, ne se retape jamais.** « Changer » ouvre la liste : les
   versions audio du titre (la dernière détectée proposée, chacune avec « Écouter », « Importer
   une version »), les paquets de stems, les ingénieurs du Réseau (les personnes déjà liées au
   projet d'abord, « Ajouter au Réseau »), les membres de l'équipe pour un compte. Après choix : «
   Choisi par … ». *(Sacha 14/10, étape Source)*
4. **Une date est dite en entier et éditée comme une date.** « Mix V1 attendu le · Dim. 15/11/2026
   », jamais « Mix V1 · 15/11 » : le libellé dit ce que la date signifie, la valeur porte le jour de
   la semaine et l'année. On la change dans un champ date, et le code refuse ce qui casse l'ordre
   (« Les dates doivent se suivre : Mix V1, Mix final, Mastering, puis Master final. »). *(Sacha
   14/10)*
5. **On décide sur pièce.** Une étape de décision (accepter un projet, valider un Brief, un devis,
   une proposition de réalisation) montre **sur place, en lecture seule, tout ce qu'on décide**,
   et dans un encadré à part **ce qui n'est pas encore connu**. Pas de clic pour aller relire
   l'étape d'avant. Et pas de « Modifier » sur les informations d'un autre : on accepte, on
   demande une précision ou on refuse. *(Sacha 14/10, étape Acceptation)*
6. **Toute décision a ses issues, et toute issue autre que oui a un motif.** Valider, Demander une
   modification, Demander une précision, Refuser. Le motif est obligatoire (erreur rouge sinon,
   jamais de bouton désactivé). Il revient **en tête de l'étape de la bonne personne**, signé («
   Lina Haddad (demander une précision) : « Le budget inclut-il le clip ? » »), et son bouton
   devient « Répondre et transmettre à nouveau ».
7. **Après chaque geste, la suite est dite.** Un bandeau de résultat dit ce qui est fait et **qui
   doit agir ensuite** ; le toast reprend le même verbe que le bouton (« Confirmer » →
   « confirmée ») ; l'Activité l'horodate. On ne laisse jamais la personne devant une page qui ne
   bouge plus. **Le bandeau s'affiche là où on a cliqué**, dans l'étape, juste au-dessus du geste,
   jamais seulement en haut de page où on ne le voit pas (un geste répété des dizaines de fois, les
   réponses des dimensions, se dit en une ligne discrète à sa place : règle 21, 09/11). Pendant le geste, le bouton dit qu'il
   travaille (« Envoi en validation… »). Si la suite revient à la même personne sur une autre étape,
   elle **s'ouvre toute seule** avec le bandeau (« Étape ouverte pour vous : … ») ; sinon le bandeau
   et l'étape disent **qui on attend** et sur quoi (« En attente de Lina Haddad : valider le Brief
   de cadrage »). *(Ibé, lot 3 « confirmation et passage à la suite », 22/10)* Une suite d'états déclarés (un
   distributeur qui reçoit, accepte, livre) se montre en **frise** dont chaque point se coche avec
   sa date, et se déclare en **un seul geste** (on coche ce qu'on a appris), pas un bouton par
   état. *(Sacha 18/10, proto Distribution)*
8. **Pas de cul-de-sac.** Rien à faire dans ce module ? Les points de la navigation et le Travail
   mènent à l'action ailleurs. Un bloquant (Distribution) dit ce qui manque et propose **« Corriger dans X »** avec le
   lien.
9. **Chacun voit sa part.** Les mêmes données, un « Maintenant » différent selon le rôle.
   Dans un projet lancé, le responsable écrit ; le DG lit et valide ; le chargé de production
   organise ; la directrice créative valide la création. On ne fait pas remplir au chef de projet
   ce qui revient à un autre. *(Ibé 14/10)*
10. **Les externes n'ont pas l'app, ils ont un lien privé vers leur seule part** : le mixeur
    (`/m/…`, son dossier du master), la société de production (`/p/…`, son espace : devis, lieux
    proposés, avancement), le co-auteur (`/f/…`, sa fiche de renseignements). Leur page s'ouvre
    sur « Ce que PDS attend de vous ». Les vrais comptes prestataires viendront plus tard
    (marketplace). *(Ibé 14/10, choix du MVP)* Comme dans l'app, **le geste du moment passe en
    tête** (prendre en charge, déposer, répondre), encadré « À vous », les détails et les
    échanges en dessous, et la page change avec l'avancement. *(Ibé, lot 6, 22/10)*
11. **PO propose, l'humain décide.** Après un call, PO propose des actions tirées du compte rendu,
    **chacune avec la phrase qui la justifie** ; on les attribue ou on les décoche, puis on
    confirme, et elles arrivent chez chacun. PO ne valide, ne transmet, ne signe jamais, et
    n'écrit ni état, ni date, ni montant : il les recopie, le code les vérifie.
12. **Ce que PO a compris vient toujours d'une parole visible.** PO ne montre jamais une
    information sortie de nulle part : elle vient d'une réponse que la personne vient de donner
    (tapée ou dictée), d'un compte rendu de call ou d'un document, et **chaque élément porte sa
    citation mot pour mot**. Le code écarte ce qui n'est pas écrit tel quel dans la source. Aucun
    chiffre déduit (une part, un pourcentage) : seulement ce qui a été dit. Au Cadrage juridique,
    PO pose une question à la fois (calculée par le code d'après ce qui manque ; plus de pourquoi
    écrit sous la question depuis le 03/12/2026, Sacha), la réponse part de ce qui est déjà connu,
    puis « Ce que PO a compris » : on retire le faux, on enregistre. Ce que le Cadrage a déjà réglé
    (un « aucun » de sa dimension Cadre juridique) n'est pas reposé. *(Sacha 14/10 : « d'où viennent ces infos de PO ? »)*
13. **Ce qu'on livre est le vrai fichier, et on l'écoute avant de décider.** Le mixeur dépose un
    fichier audio par son lien (WAV, AIFF, FLAC, MP3, M4A, AAC ou OGG, refusé sinon, avec la
    raison) ; chaque version (Mix V1, V2…, Master V1…) a son lecteur, son statut (« À valider »,
    « Modification demandée » avec le motif, « Validée ») et reste visible de tous, mixeur
    compris. Le Master final montre le fichier validé. *(Sacha 14/10)*
14. **Une décision se remplace, elle ne s'efface pas.** Un parcours n'est pas linéaire : un lieu, un
    devis, une proposition déjà validés peuvent changer. La nouvelle version devient une nouvelle
    décision ; l'ancienne reste dans l'historique avec sa validation ; ce qui en dépend est marqué
    « à revoir » (choisi à la main pour le MVP). **Avant le tournage, un changement structurant
    rouvre le contrôle** : un nouveau lieu, une nouvelle date, une révision du devis ou une nouvelle
    version de la proposition demandés après « Préparation validée » la rouvrent, et le tournage
    attend un nouveau contrôle (le reste du parcours continue). Une fois le tournage commencé, rien ne
    se rouvre. Une information notée (appel, WhatsApp, e-mail) est « à confirmer » tant qu'une
    personne ne l'a pas décidée ; deux informations contradictoires restent toutes les deux, et tant
    qu'aucune ne fait foi, c'est un blocage. *(Ticket d'Ibé du 15/10, « Retours prototype Artefact »,
    qui disait « tout le reste continue » ; puis recette Marketing V1 du 23/10, MKT-PROD-001, qui
    interdit de tourner avec l'ancienne proposition : le dernier retour fait foi. Proto
    `docs/protos/production-v2.html` ; app : migration `20261026300101`. Dans l'app, « une étape
    validée est définitive » devra évoluer dans ce sens.)*
15. **Une décision non prise n'est pas une tâche.** Les points « À décider » ne sont jamais
    assignés ni datés.
16. **Les mots sont ceux de l'app.** Libellés repris de `lib/i18n/fr/`, verbes précis
    (« Confirmer la version source », pas « Valider »), le même mot du bouton au toast et au
    journal.
17. **Agir ne déplace rien.** Une carte, une section ou un bouton garde sa place après qu'on
    s'en est servi : seule sa pastille change (« À vous » → « Suivi »). Les étapes d'un lien
    privé suivent l'ordre du parcours **inversé**, la plus récente en haut (on ne descend pas de
    plus en plus loin), et ce qui est attendu se résume en haut avec un lien vers chaque carte.
    Une action qui retire ou lève quelque chose (un blocage) passe par la modale avec son
    explication, jamais par un simple « Êtes-vous sûr ? ». Un bouton « Ajouter » vit dans l'en-tête de sa liste, pas sous la liste, qui
    grandit. Les versions anciennes se replient, la dernière et la retenue restent ouvertes.
    *(Sacha 17/10, carte Lieux du lien de la société)*
18. **Le document qu'on décide passe en tête.** Un contrat, une licence, un bulletin : sa carte
    commence par le fichier (nom, version, « Voir le PDF »), puis les valeurs qui le remplissent,
    chacune avec sa source. Après un aller-retour, une ligne dit ce qui a changé depuis la version
    d'avant (« Changé depuis la v1 : Part de composition 50 % → 40 % (Lina Haddad) »). Le
    document se voit et se télécharge à chaque étape qui le suit (le bulletin SACEM de sa
    génération au résultat). Le modèle d'un contrat se **choisit** dans un geste à part
    (proposé d'après le rôle, « Pas d'accord nécessaire » avec motif) ; sans modèle qui
    convient, on le crée dans la modale « Nouveau modèle de contrat » (fichier, nom, rôles
    auxquels il s'applique, ce que PO a repéré) : c'est un objet de la bibliothèque, pas ce
    contrat. La direction le valide dans l'étape avant toute génération. *(Sacha 17/10, proto Juridique)*
21. **Les retours restent dans l'équipe ; l'externe reçoit ce qui est décidé.** Sur une version
    (mix, master, montage), chacun commente avec son minutage, artiste comprise par son lien ;
    l'ingénieur ne reçoit que la demande de modification du valideur, ou des retours que le
    responsable lui transmet explicitement (« Transmettre les retours sans décider »). L'écran le
    dit sous les retours. *(Sacha 18/10, proto Master)* Les retours sont **rangés dans leur
    version** (minutage, contenu, auteur, quand), marqués « Interne » ; ce que l'ingénieur a reçu
    est un encadré à part, « Demande de modification envoyée à Karim » / « Envoyé à Karim », signé
    et daté ; la version suivante s'ouvre sur « Corrections reçues : répond à la demande sur le
    Mix V1 » avec ses mots, et le lien de l'ingénieur montre la demande au-dessus de son dépôt.
    *(Ibé, lot 7, 22/10)*
22. **Une désignation dit d'où elle vient.** Une personne présélectionnée (ingénieur, valideur)
    porte la vraie raison (« Désigné au Cadrage › Équipe », citation), le Réseau n'étant qu'un
    complément ; « Changer » ouvre la liste et recalcule ce qui en dépend (tarifs, révisions).
    Personne de désigné : « À choisir », jamais une supposition. *(Sacha 18/10, proto Master)*
20. **On ne redemande que ce qui manque.** Une personne déjà connue (Réseau, fiche artiste) ne
    reçoit pas une fiche complète : son lien ne demande que les valeurs absentes du contrat, et
    montre le reste en lecture. Ce que PDS fixe (une rémunération convenue) lui est montré à
    confirmer, jamais à écrire. Ses réponses complètent sa fiche Réseau. *(Sacha 17/10, proto
    Juridique)*
19. **Ce que PDS OS sait envoyer, il l'envoie.** Le destinataire est connu (fiche, Réseau) : on
    ne fait pas recopier une adresse puis raconter l'envoi. L'étape montre l'e-mail que PDS OS
    enverra (destinataire avec sa source, objet, pièce jointe, message modifiable), et l'envoi
    est lui-même la preuve, gardée dans l'historique. « Je l'ai remis autrement » (main propre,
    outil de signature) reste en recours, avec sa date. **L'aperçu montre le lien privé tel que la
    personne le recevra**, dans un bloc fixe sous le message (ou « lien privé créé à l'envoi »
    s'il n'existe pas encore). Ce qui revient signé revient par le lien
    privé de la personne quand elle en a un ; sinon (ayants droit d'un emprunt), **la réponse
    revient dans le fil de l'e-mail** et PDS OS la rattache seul (réponse lue par PO avec ses
    citations, licence signée en pièce jointe déposée dans l'étape, l'e-mail reçu faisant
    preuve) ; coller la réponse reste le recours. Cela suppose l'accès en lecture à la boîte de
    PO (Gmail, OAuth), pas seulement l'envoi. Si PDS OS n'a pas l'adresse (c'est la fiche de
    renseignements qui la recueille), on crée le lien, on le copie, puis « Marquer comme
    envoyée » : l'étape ne passe en attente qu'à ce moment. **Un seul lien par personne : sa page du projet** (`/c/…`, la carte `PersonLinkCard`, la même au Master et
    au Juridique), jamais celui d'un workflow à côté ; **attendre quelqu'un s'écrit en bleu** (« En attente de X :
    remplir sa fiche. », comme « … : valider le Mix V1 ») *(Sacha, 06/11/2026)*. **Un lien privé reste visible dans
    son étape** (lien, « Copier le lien », « Relancer », « Nouveau lien » qui révoque l'ancien,
    créé et envoyé quand et par qui), jamais seulement dans un bandeau qu'on ferme : là où il
    sert (dans l'attente de la personne, ou pendant qu'on l'envoie), sinon en référence sous
    l'action, au-dessus de « Déjà fait ».
    Dans l'app, cela suppose de garder le jeton récupérable (chiffré), plus seulement son
    empreinte. *(Sacha 17/10, proto Juridique ; dépend du branchement de l'e-mail,
    `docs/CONTEXTE-PROJET.md` § 2)*
21. **Une proposition se tranche une par une.** Ce que PO tire d'un call (réponses de la Stratégie,
    intentions de la Conception, tâches d'un call de présentation) arrive **rangé là où il sert**
    (par dimension, par livrable), jamais en liste à cocher : rien n'est coché d'avance. Chaque
    proposition a « Confirmer », « Modifier » (corrigée, elle est confirmée et dit « Modifié par … »,
    la citation restant dessous) et « Écarter » ; chaque groupe dit son état (« À arbitrer », mot
    d'Ibé) et « n à confirmer », et
    ce dont personne n'a parlé se voit (« Rien n'a été dit pendant l'échange »). « Ajouter » est
    dans l'en-tête du groupe. Le call est une **source** des étapes, pas une étape à confirmer.
    *(Sacha 18/10, proto Marketing)*
    **Exception, le Cadrage et la Stratégie** *(le Cadrage n'en relève plus depuis le 04/12/2026 : son Brief
    est un formulaire pré-rempli, envoyé en un geste ; Sacha 29/10, proto « Suite du Cadrage » ; étendue à la
    Stratégie le 06/11, même cadre `DimensionList`, une ligne s'y modifie ou s'écarte seule)* : PO ne pose en question que
    ce qui manque ; ce qu'il a compris se lit « À vérifier » dans sa dimension, rien de coché d'avance,
    et se confirme **une dimension à la fois** (« Confirmer les n », après lecture) ; une ligne se
    corrige d'un clic dessus. Les parties juridiques et les contradictions restent une par une.
    **Une ligne cliquée s'ouvre sur place, sous elle-même** *(Sacha 09/11, proto « Les dimensions »,
    remplace « chaque ligne s'ouvre dans l'encadré de question » du 29/10)* : la page ne bouge pas,
    l'encadré de PO garde sa question (jamais la même question à deux endroits), plus de « Question
    en cours » ; « Fermer » ou Échap la referme, la ligne ouverte est en **gris clair** comme la page
    ouverte de la navigation, jamais en bleu. Sous la question, la liste s'appelle « Avancement »
    (le nom de l'étape n'est jamais dit deux fois), avec ce qui est fait et reste à droite, **le même
    compte que le Parcours et que le « n sur N » de l'encadré**, dont les flèches ne parcourent que ce
    qui reste à répondre (Sacha, 03/12/2026) ; une
    dimension dit où elle en est en mots gris (un point bleu quand c'est au lecteur), une ligne
    n'affiche à droite que ce qui lui manque (« À vérifier », « Répondre »), rien une fois faite ;
    libellé et valeur en deux colonnes. Chaque réponse se dit **en une ligne discrète là où elle a été
    donnée** (« ✓ Réponse enregistrée · Contraintes calendaires », 8 s), pas par le bandeau vert : un
    Cadrage compte des dizaines de réponses. Une question qui se répond par oui ou non (« Des
    dépenses sont-elles déjà engagées ? ») propose ses vraies réponses (« Oui… » ouvre ce qu'il faut
    remplir, « Non… », « Je ne sais pas encore » + date), pas « M'aider à définir / Écrire moi-même ».
    **Partout** (Sacha, 10/11/2026), Cadrage juridique compris (« Velours reprend-il un élément d'une
    œuvre existante ? », accords, éditeur) : `YesNoChoice`, les exemples dans le libellé de « Oui… »
    plutôt qu'en phrase grise, une seule ligne grise sous le champ (sa source, sinon l'aide).
22. **Pas d'onglets sous les chevrons.** Une information notée (appel, WhatsApp, e-mail) s'affiche
    dans l'étape qu'elle concerne, avec « Noter une information » à côté de « Signaler un blocage » ;
    la liste complète s'ouvre dans la modale depuis la pastille « n informations à confirmer ». Les
    tâches et le journal sont dans la barre du projet (Travail, Activité) et dans le « Déjà fait » de
    l'étape ; les rôles et les liens privés dans la modale « Qui fait quoi », à côté du titre. Le
    sélecteur de livrable de la Production reste à part du parcours. *(Ibé, ticket « Architecture
    globale » ; Sacha 18/10)*
23. **Ce qui vient de l'extérieur est lu, daté, et jamais confondu avec ce que PDS a décidé.** Le
    tableau d'une agence est relié (lecture seule), ses colonnes sont confirmées une fois, et
    « Actualiser » montre d'abord ce qui change (ajouts, modifications, lignes retirées gardées,
    erreurs à corriger chez l'agence) avant d'importer un instantané numéroté. Le statut de
    l'agence s'affiche tel quel à côté de la décision PDS, qui ne bouge jamais à l'import ; un écart
    (« Contacté » sans décision) est signalé, pas corrigé. Seul un changement sur ce que PDS a
    décidé (tarif, audience, angle) rouvre la question. Une déclaration (publication, retombée,
    bilan d'agence) reste « déclarée » jusqu'à une vérification à part, avec sa méthode. Un créateur
    ou une personne sans compte agit par son lien privé ; dans le proto, son geste est simulé par un
    bouton « Proto : … ». *(Ibé, tickets « Activations / Influence » et « Relations presse » ;
    Sacha 18/10)*

24. **Au repos, on lit ; les contrôles n'apparaissent que sur l'élément ouvert.** Une personne, un rôle,
    un choix se lisent sans bouton ni pastille ; un clic ouvre l'élément sur place (ses choix, « Retirer »,
    « Enregistrer »), un seul à la fois, Échap le ferme ; ce qui ne se modifie pas ici (l'invité, dont le
    featuring vient de la création) reste en lecture. Les erreurs s'affichent au premier essai, sur
    l'élément, jamais avant. **Une personne ou un objet = une carte ; une réponse courte en oui / non = une
    ligne** ; ce qui manque est un emplacement en pointillé à sa place. *(Sacha, 03/12/2026, sur les rôles
    en pastilles des Questions sur les sons : « c'est pas un peu compliqué ? » ; 04/12/2026 : « pour le
    juridique je veux des cards sauf pour les questions sur le projet qui seront des lignes ».)*

25. **Une échéance dite = sa date lue par le code ; un délai relatif reste relatif.** Ce que PO tire d'un
    call (« le tournage, il faut qu'il soit fait avant le 8 janvier ») porte un nom court
    (« Tournage », jamais la phrase) et la date que **le code** lit dans la citation : « Avant le ven.
    08/01/2027 · ferme ». Une année non dite est la prochaine occurrence après le call, seulement à moins
    de six mois, sinon la date reste à choisir. Un délai dit par rapport aux sorties se lit tel quel,
    « J-21 de chaque sortie », sans date inventée ; « fin janvier » reste « Fin janvier · date à
    choisir ». « Ferme » ou « souple » seulement à côté d'une date. Une phrase sans date ni délai (un mode
    de sortie), une condition (« si … le 4 janvier, on décale ») ou un rendez-vous n'est pas une
    échéance. La citation est dans l'ⓘ, pas répétée sous la ligne ; ni « Alimente : … », ni pastille
    « proposé » par ligne : la question dit déjà « sont-elles justes ? ». *(Sacha, 03/12/2026, capture du
    Cadrage de « PDS Mic 32 »)*
26. **Aucune étape n'est une impasse.** Un écran d'attente ou d'échec offre toujours une sortie qui ne
    dépend pas de la machine : un échange prévu s'annule tant que rien n'est enregistré, un traitement en
    échec a « Réessayer » **et** « Continuer sans le compte rendu », un envoi facultatif a « Passer ». Et un
    message n'annonce jamais un contenu qu'il n'a pas : pas de « Voici ce qui a été décidé » suivi de rien ;
    sans contenu, pas de message. *(Sacha, 04/12/2026, Stratégie › Démarrer et après le call de cadrage)*

## 6. Les parcours de référence

Le détail est dans le proto `docs/protos/pds-app.html` (toute l'application) et
`docs/protos/production.html` (la Production en interne et en externe). Le Marketing complet, sur le patron
de la Production V2 (chevrons cliquables, Décisions, Tâches, Historique, Rôles et liens), est dans
`docs/protos/marketing.html` *(17/10)*. Ce qu'Ibé demande pour chaque partie du Marketing, et ce qui
reste à faire : `docs/MARKETING-METIER.md` *(18/10)*.

- **Lancement** : le DG crée le projet (type, format, titres du Catalogue, sortie, budget,
  priorité, chef de projet) et le transmet ; le chef de projet accepte, demande une précision ou
  refuse, en voyant tout ce qui a été saisi.
- **Cadrage** *(proto `cadrage-simple.html`, Sacha 04/12/2026)* : trois points en frise, Démarrer → Brief de
  cadrage → Plan du projet. **Le Brief est le formulaire** : plus de question de PO. Il se lit **en Planche**
  comme le Brief de sortie (Sacha 04/12/2026) : une carte par fait avec son icône (Le projet, L'objectif,
  L'équipe), ce que PDS OS sait déjà écrit (création, Catalogue, Réseau, échange), une carte qu'on ouvre pour la
  corriger, sa source en ⓘ, les manques en emplacements pointillés, l'équipe en personnes, les échéances sur
  l'axe des jours avant la sortie. Avec un échange, on
  relit puis on envoie **en un geste** ; sans, on remplit (ou « Dicter ou coller »). Les manques passent en rouge
  à l'envoi. La direction lit le Brief envoyé comme un document sur la même page et décide **en bas**.
  La présentation du Brief est isolée (des composants qui lisent le modèle) ; « Rédigé » a été retiré.
  Autour d'un échange, aucune étape n'est une impasse : annuler tant que rien n'est enregistré, continuer sans
  le compte rendu s'il échoue, passer le résumé aux participants.
- **Plan du projet** : le fil de maintenant à la sortie (Focus, Pendant ce temps, Ensuite), une carte par
  workflow et une seule pour le Marketing, une date seulement pour le master final, le pilote changé sur la
  carte ; le lancer ouvre les workflows.
- **Master** : Source (version détectée, confirmée ou changée) → Brief Mix et Master (ingénieur,
  valideur, calendrier calculé depuis le master final) → Mixage (versions déposées par le mixeur
  par son lien, validées par la directrice créative) → Mastering → Master final.
- **Production** (un livrable) : **« Qui produit ? »** d'abord, interne ou externe, **par contenu** ;
  les rôles proposés d'après la fiche du livrable et le Réseau. *Externe* : call de présentation,
  devis déposé par la société, vérifié point par point par le chargé de production, validé par le
  DG ; proposition de réalisation validée par la direction créative ; préproduction tenue par la
  société ; lieux proposés en moodboard, avis puis validation. *Interne* : proposition de
  réalisation, call technique (actions proposées par PO), matériel du chef op, lieux, devis et
  budget, feuille de service. Puis, dans les deux cas : contrôle avant tournage, tournage,
  postproduction, livraison.
- **Distribution** : bloquée tant que le Master final, le sample sécurisé, la pochette validée,
  l'ISRC et la date ne sont pas là ; chaque manque a son « Corriger dans ».
- **Clôture** : bilan, puis archivage.

## 7. Ce qu'on ne refait plus

Erreurs trouvées en testant, chacune corrigée le 14/10 :

| Erreur | Pourquoi c'est faux | À la place |
| --- | --- | --- |
| Des formulaires en onglets, sans responsable ni suite | On remplit sans savoir pourquoi ni pour qui (Ibé) | Le patron d'écran du § 4 |
| Une valeur pré-remplie impossible à corriger | La machine se trompe, l'humain doit avoir le dernier mot | « Modifier » (règle 2) |
| Un champ texte pour un fichier, une personne, une date | On renomme au lieu de choisir ; le lien est perdu | Une liste, le Réseau, un champ date (règles 3 et 4) |
| « Mix V1 · 15/11 » | On ne sait pas si c'est une date, ni ce qu'elle veut dire | « Mix V1 attendu le · Dim. 15/11/2026 » |
| Accepter un projet sans voir le projet | On décide à l'aveugle, ou on revient en arrière | Tout en lecture seule sur place (règle 5) |
| « Modifier » sur les informations d'un autre | Celui qui accepte réécrirait ce que le DG a transmis | Demander une précision ou refuser |
| Un refus sans motif, ou pas d'issue « Refuser » | La personne ne sait pas quoi corriger | Règle 6 |
| « Maintenant » qui répète l'étape affichée, avec « Ouvrir l'étape » vers la page où on est déjà | Bruit, et un bouton qui ne mène nulle part | La carte disparaît ; « Aussi à vous » pour une autre action |
| Carte « À vous » ou « En attente de » sous le titre d'une étape, qui parle d'une autre étape (10/11) | Se lit comme une partie de l'étape affichée ; le Parcours le dit déjà à côté | Plus de « Maintenant » dans un module ; « À vous » en bleu dans le Parcours, l'attente dans l'étape attendue |
| « Maintenant » et « Ce que vous attendez » en tête de la liste du Réseau ou des Contrats (29/10) | On vient regarder la liste ; le travail y est en double | La liste seule ; le travail dans Accueil, Travail et la fiche |
| Un encadré PO qui affirme des faits avant toute réponse, avec un « 40 % » inventé | On ne sait pas d'où ça vient, et l'IA ne produit pas de chiffre | Question, réponse, « Ce que PO a compris » avec citations (règle 12) |
| « Déposer le Mix V1 » comme simple bouton | Ce qui se livre, c'est un fichier audio qu'on écoute | Dépôt audio et versions écoutables (règle 13) |
| Une action ou « Modifier » sur une étape verrouillée | On prépare sur des prérequis pas faits | Lecture seule et « Se débloque quand… » |
| Un « proto » qui est une page de présentation | On ne peut pas sentir le parcours | Le produit cliquable (`docs/PROTOS.md`) |

## 8. Quand une règle manque

Prendre la décision la plus cohérente avec ce fichier et les règles non négociables, l'écrire ici
(ou dans le doc métier concerné), et la signaler dans le bilan. Une règle métier ne s'invente pas :
elle part d'un ticket, d'un message d'Ibé ou de la loi, sinon c'est un « point à trancher »
(`docs/CONTEXTE-PROJET.md` § 2).

### Master et Distribution (05/12/2026)
- La frise d'un module tient à 390 px : seul le point ouvert est nommé, les autres sont des points (`compact`) ; la
  Distribution n'a que quatre points (Dossier, Dépôt, En ligne, Clôture), ses sept étapes restant dans l'app.
- Plusieurs gestes du lecteur sur une étape : « n choses à faire » en tête, dans l'ordre où ils comptent (`StepTodos`).

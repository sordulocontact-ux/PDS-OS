# Retours design de Sacha

Chaque retour design de Sacha sur un écran, noté tel qu'il l'a dit, avec la capture et ce qui a été
fait. À relire avant de toucher à l'écran concerné, et avant tout écran voisin : une remarque sur un
écran vaut souvent pour le même pattern ailleurs.

Ce fichier n'est pas `docs/DESIGN.md` : DESIGN.md dit les règles en vigueur, ce fichier garde les
retours eux-mêmes. Une règle tirée d'un retour peut ensuite y entrer.

Format d'une entrée : date, écran et geste, capture, ce que Sacha a dit, ce qu'il voulait dire, ce
qui a été fait.

---

## 26/11/2026 : « Nouveau contrat » › Déposer un contrat existant, après le dépôt

- **Capture** : `docs/bonnes-pratiques/captures/2026-11-26-nouveau-contrat-depot.png` (fichier
  `contrat_test_anonymise.docx` déposé).
- **Ce que Sacha a dit** : « c'est pas bon là ».
- **Son explication** : « tu as tout bon » : les cinq points ci-dessous sont confirmés. Il demande
  aussi pourquoi ils n'ont pas été vus dès le début : l'écran n'avait pas été regardé une fois le
  fichier déposé, voir `regarder-l-ecran.md`.
- **Ce que Claude a trouvé** (confirmé par Sacha) :
  1. Le fichier déposé revient en grande zone de dépôt vide (« Contrat / PDF ou Word »), avec son nom
     en petite ligne grise dessous : on croit qu'il reste à déposer. `ContractForm` passe le fichier à
     `FilePickField`, qui montre toujours la zone de dépôt.
  2. La phrase sous le titre (« vous ajouterez ensuite ses parties et ses fichiers ») contredit
     l'écran, le fichier est déjà là ; c'est en plus une phrase sous un titre.
  3. Presque rien n'est lu du document : titre = nom du fichier (« anonymise » sans accent), projet et
     artiste « Aucun », dates vides, alors que l'avenant donne sa date, sa fin (30 juin 2032) et ses
     parties (Nova Sound, Harbor Distribution).
  4. Les dates ne s'alignent pas : `w-fit` les rend plus étroites que Projet et Artiste au-dessus ;
     Échéance seule sur sa ligne avec une aide ; « jj/mm/aaaa » en chasse fixe.
  5. Long pour un contrat qui existe déjà : Échéance, Début, Fin, Notes, il faut défiler jusqu'au
     bouton.
- **Fait** (26/11/2026, vérifié dans le navigateur) :
  - le contrat déposé est affiché **à côté** de ses champs (idée de Sacha : « mettre le contrat à côté
    de toutes les infos pour le voir »), dans une fenêtre plus large ;
  - le fichier choisi remplace la zone de dépôt par une ligne avec « Remplacer », dans **toute
    l'app** (`FilePickField`) ;
  - plus de phrase sous « Nouveau contrat » ;
  - Échéance et Notes retirées pour un contrat qui existe déjà, ainsi que l'aide de « Responsable » ;
  - les dates prennent toute leur colonne ;
  - « PDS Records » n'est plus pris pour l'artiste « PDS ».
- **Reste** : un avenant sans ligne de titre (le fichier de test) garde le nom du fichier comme titre,
  mais le document à côté permet de le corriger d'un coup d'œil. « jj/mm/aaaa » s'affiche en Geist
  Mono, la police des chiffres (décision du 15-16/11).

---

## 26/11/2026 : « Nouveau contrat » › Partir d'un modèle, projet choisi

- **Capture** : `docs/bonnes-pratiques/captures/2026-11-26-nouveau-contrat-modele.png` (projet
  Assurance 30, une ligne ouverte).
- **Ce que Sacha a dit** : « dis-moi ce qui ne va pas ici ».
- **Son explication** :
  - Le choix en grandes cartes n'est pas le bon composant. Il préfère « le composant qui glisse »
    (`SegmentedControl`) : « moins de place et plus facile à lire ».
  - « Ce qui me choque sur l'UX » : à l'ouverture du menu « Contrat », la valeur proposée est « Pas
    d'accord nécessaire ». Ce n'est pas la bonne réponse : la vraie situation est « aucun modèle de
    contrat ».
  - Il veut pouvoir créer un nouveau modèle depuis le menu lui-même.
- **Cause trouvée** : sans modèle validé pour son rôle, le menu « Contrat » n'a qu'une option,
  « Pas d'accord nécessaire ». À l'ouverture, la liste se pose par-dessus le champ (d'où les « deux
  cadres décalés ») et c'est la seule réponse offerte. La vraie situation (aucun modèle) et le geste
  utile (en créer un) sont absents du menu. (Claude avait d'abord accusé à tort `initialOf` : sa
  ligne disait « Choisir un contrat », rien n'était choisi.)
- **Fait** (26/11/2026) :
  - le choix en `SegmentedControl`, « Déposer un contrat » choisi d'office ;
  - le menu « Contrat » : « Aucun modèle pour ce rôle » en attente quand aucun modèle n'existe,
    « + Nouveau modèle de contrat » en bout de liste (le bouton sous le menu est retiré) ;
    « Pas d'accord nécessaire » reste un choix, jamais la seule réponse affichée ; partout où ce menu
    sert (Plan d'action compris) ;
  - « Partir d'un modèle » ne montre plus le tableau du Plan d'action. Il montre les seules
    personnes qui ont encore besoin d'un contrat, chacune avec son modèle et « Créer le contrat ».
    « Confirmer les contrats nécessaires », la colonne Rémunération et les lignes « Signé » ne
    sont plus là ;
  - la phrase en double est retirée, « Fermer » passe en contour.
- **Les « deux cadres décalés »** : la liste d'un menu se posait par-dessus son champ, dans toute
  l'app. Question posée, réponse de Sacha : « sous le champ, partout ». Fait (`SelectContent`).
- **Ce que Claude a trouvé** (confirmé par Sacha) : le tableau « Contrats à prévoir » du Plan d'action a été
  mis tel quel dans la fenêtre. Il sert à décider des contrats d'un projet, pas à en créer un. La même
  erreur qu'au dépôt : un composant réutilisé sans relire son rendu dans le nouveau parcours.
  1. Rien ne se crée : aucune ligne n'a de « Générer ». Deux personnes sur trois sont déjà « Signé »,
     la troisième n'a pas de modèle. Une impasse, sans le dire.
  2. Les choix restent en haut et prennent un tiers de la fenêtre alors qu'on a déjà choisi.
  3. La ligne ouverte se contredit : le menu « Contrat » dit « Pas d'accord nécessaire » alors que
     l'état dit « Modèle manquant ».
  4. La même phrase deux fois (« Aucun modèle de la bibliothèque… »), dans la ligne et dessous.
  5. Le menu « Contrat » a deux cadres décalés l'un dans l'autre.
  6. « Fermer » est un bouton texte seul et décalé : la règle veut un contour à côté.
  7. Deux fins dans la même fenêtre : « Fermer » dans la ligne, et « Confirmer les contrats
     nécessaires » / « Annuler » en bas. « Confirmer… » valide le Plan d'action, ce n'est pas créer un
     contrat. Le bouton principal est à gauche, alors qu'il est à droite partout ailleurs.
  8. La colonne Rémunération est vide partout (« – »).
  9. Un tableau pour modifier, ce qu'Ibé trouve « algorithmique » (22/11).
- **Fait** : rien encore.

---

## 26/11/2026 : fenêtre d'un modèle de contrat, et son fichier source

- **Ce que Sacha a dit** : « il faudrait aussi mettre le design similaire de contrat dans modèle,
  contrat à gauche et information à droite. Pareil pour le fichier source, c'est pas le même
  composant. Tu dois à chaque fois vérifier les patterns similaires et corriger ceux qui n'ont pas le
  même ; si tu as des doutes, tu poses une question. »
- **Leçon** : un pattern changé sur un écran se cherche aussi là où il est fait autrement, pas
  seulement là où le même composant est utilisé (`DESIGN.md` § 0, point 3).
- **Fait** (26/11/2026, vérifié dans le navigateur) :
  - le formulaire d'un modèle (nouveau, nouvelle version, demandé pour une personne) : le contrat à
    gauche, les informations à droite, « Enregistrer » sous elles, en fenêtre `document` ;
  - le fichier source : la même zone de dépôt, puis la même ligne « Remplacer » que tout fichier
    choisi (`ChosenFileRow`), « Retirer » à côté.
- **Questions posées** (doute sur le périmètre), réponses de Sacha : oui aux deux. Fait et vérifié
  dans le navigateur :
  - la fenêtre « Voir » d'un modèle (et sa page) : le contrat à gauche ; à droite l'état, « Valider »,
    le type, « Voir le PDF », « Modifier » et les versions ;
  - « Importer un contrat » d'un deal : le même écran que « Déposer un contrat ». Le deal fixe le
    type, l'artiste et le projet ; le titre vient du document s'il en a un.

---

## 26/11/2026 : « Déposer un contrat », date et lieu du contrat

- **Ce que Sacha a dit** : « il y a pas de date de contrat et lieu ? dans les inputs ? si ça ne sert à
  rien ne mets pas », puis « fais les retours qu'on a dit ».
- **Décision** :
  - pas de lieu : rien ne s'en sert dans PDS OS ;
  - pas de « Date du contrat » à part pour un contrat non signé ;
  - les dates que le document dit sont lues par le code : Début, Fin (aussi depuis une durée en ans
    ou en mois) et le jour de signature (« Fait à …, le … ») ;
  - « Déjà signé », jamais coché d'office, fait apparaître « Signé le » et fait entrer le contrat
    directement en « Signé ».
- **Fait** (vérifié dans le navigateur avec `contrat_licence_mona_lys.docx`) :
  - le contrat est créé « Signé le 26 novembre 2026 », du 1er décembre 2026 au 30 novembre 2031,
    avec son fichier rangé comme signé ;
  - trouvé en vérifiant et corrigé : les dates coupées à deux par ligne dans la colonne étroite
    (« Mar. 01/12/2… »), et « Créer le contrat » qu'il fallait aller chercher en faisant défiler la
    colonne.

---

## 27/11/2026 : Calendrier, la barre d'outils sur une seule ligne

- **Ce que Sacha a dit** : « Tout / À vous », Semaine / Mois et « Nouveau call » sur la même ligne ; plus rien
  dans l'en-tête de la page.
- **Son explication** : pas de deuxième ligne d'outils, le bouton principal compris : tout ce qui sert à lire
  et à agir sur le calendrier tient à côté de « Aujourd'hui » et de la période.
- **Fait** : `CalendarToolbar` prend `action` (le bouton principal), à droite de la même ligne ; puis
  « Tout / À vous » retiré (Sacha : « ça fait 2 fois le même composant » à côté de Semaine / Mois) ; l'en-tête ne porte plus que le titre. Règle dans `docs/DESIGN.md` (Calendrier). Même esprit :
  l'`EmptyState` des Notes n'a que son titre (`body` facultatif), moins de texte à l'écran.
- **À retenir** : sur une page de calendrier ou de liste, ne pas empiler une ligne de filtres, une ligne de
  vues et un bouton dans l'en-tête ; une seule ligne, le bouton principal en dernier à droite.

---

## 27/11/2026 : Notes, on ne pouvait pas lier une note ; une note est un document

- **Ce que Sacha a dit** : « on veut lier une note à un projet mais aussi à un deal, un devis, etc. », puis « quand
  je crée une note je ne peux pas la lier ; pour les parcours de création/interaction, inspire-toi d'Accordee ».
- **Son explication** : une note s'écrit tout de suite, comme dans Accordee : pas de formulaire en fenêtre avec un
  champ « Projet » caché dans une liste, mais la note ouverte à droite, « Lier à… » en haut, le titre, le texte.
- **Fait** : colonne et filtre « Lié à » ; `NewNoteSheet` / `NoteSheet` = la note en document, enregistrée seule ;
  `NoteLinkMenu` (Projets / Deals / Contrats avec leur nombre, puis recherche). Règle dans `docs/DESIGN.md`
  (« Une note est un document »).
- **À retenir** : pour un parcours de création ou d'interaction, partir d'Accordee (vault, `INSPIRATION/WEBDESIGN/
  accordee/flows/`) avant de reprendre un formulaire existant ; un écrit libre (note) n'est pas un formulaire.

---

## 27/11/2026 : Sessions studio, une fiche latérale et un fait par colonne

- **Ce que Sacha a dit** : « modifie la page session pour qu'elle soit comme les autres une petite modale (note,
  réseau, contrat…), à part si tu penses que la page est trop chargée », puis « sur le tableau de session sépare et
  rajoute les données si besoin ».
- **Son explication** : ouvrir une ligne ne doit pas faire quitter la liste, comme partout ailleurs ; et une cellule
  qui empile deux faits (le type et le studio, la date et les horaires, l'ingé et la durée) se lit mal et ne se trie pas.
- **Fait** : `SessionSheet` sur le modèle du Réseau (une session est une séance datée comme un call, pas un
  enregistrement complexe comme un artiste ou un projet : la page reste derrière « Ouvrir la session ») ; tableau en
  une colonne par fait, avec Titres et « Compte rendu par » en plus. Règles dans `docs/STYLE-FINANCE-PARTOUT.md`
  § 6.7 bis et `docs/COMPOSANTS.md`.
- **À retenir** : une ligne de liste s'ouvre en fiche latérale dès que l'enregistrement se lit en un coup d'œil ; un
  tableau met un fait par colonne, jamais une sous-ligne grise qui en cache un second.

---

## 27/11/2026 : Titres › Par artiste, le bouton « Filtres » des listes

- **Ce que Sacha a dit** : « enlève les filtres et met le vrai bouton filtre qu'on a dans les listes » (pastilles
  « À contacter 1 », « Contacté 1 », « D'accord 4 » au-dessus du tableau).
- **Fait** : les pastilles `FilterChip` remplacées par `FilterPanel` (bouton « Filtres » en contour, cases du statut,
  compteur sur le bouton, « Effacer les filtres ») ; `align="start"` ajouté au panneau pour un bouton en début de ligne.
- **Puis** : « je veux qu'il soit côte à côte » : le bouton sur la ligne des vues « Par titre / Par artiste », juste
  après elles (`TitlesViewsSwitch` passé au tableau par `views`).
- **À retenir** : filtrer une liste = le bouton « Filtres » des listes, jamais une rangée de pastilles maison.

---

## 27/11/2026 : « Qui fait quoi › Liens privés », la carte du lien commune

- **Ce que Sacha a dit** : « utilise les bons composants pour les liens », « c'est dans qui fait quoi » (lignes « Bastien
  Coll · 2 éléments dans le projet », dates en gris, puis Copier le lien / Relancer / Nouveau lien / Révoquer en texte).
- **Fait** : chaque lien de la section est la carte commune `PersonLinkCard` (via `ContactLinkCard` pour la page par
  personne, directement pour les liens propres d'un module dans `PrivateLinks`) : pliée, pastille d'état, adresse à
  copier, Relancer, Nouveau lien, le reste dans « ⋯ ». Les lignes maison et `ContactLinkActions` sont supprimés.
- **À retenir** : un lien privé, où qu'il soit, s'affiche dans `PersonLinkCard` ; jamais une ligne de texte avec une
  rangée de boutons.

---

## 27/11/2026 : Master d'un collectif, l'en-tête de l'étape d'un titre

- **Ce que Sacha a dit** : « pour toi c'est normal ça ? » (capture de « Assurance 30 › Master › Marée haute ›
  Source », la zone titre, pourquoi et ligne « Assurance 30 · PDS · Échéance du projet » entourée).
- **Son explication** (mon avis, validé par « ok ») : la ligne « projet · artiste » était retirée partout ailleurs, et
  ici elle parlait du projet alors que l'étape porte sur un titre ; l'échéance du projet n'est pas la sortie du titre ;
  le pourquoi était une règle pour le code (« Jamais un master final ») ; les 4 tuiles du collectif, posées sous le
  titre de l'étape, se lisaient comme faisant partie de « Source » de ce titre, deux à « 0 · Aucun titre » ;
  « En attente de Lina » était dit trois fois avec deux verbes.
- **Fait** : faits du Master = « Master final attendu le » et la sortie (celle du titre dans un collectif), plus de
  « projet · artiste » ; « Où en sont les titres » en bas de l'étape avec son titre et « Demander des fichiers » à
  côté, tuiles à 0 retirées ; l'encadré « En attente de … : confirmer la source » retiré (l'étape le dit déjà) ;
  pourquoi de Source : « Le fichier sur lequel le mixeur va travailler. ».
- **À retenir** : entre le titre d'une étape et son contenu, rien qui parle d'autre chose ; une attente se dit une
  fois ; un pourquoi s'écrit pour la personne, pas pour le code.

---

## 27/11/2026 : jamais trois boutons à texte côte à côte

- **Ce que Sacha a dit** : « sur toutes les pages/composants où on a 3 boutons à côté comme ça, il faut soit mettre
  des icônes (icon only) soit les mettre dans un menu » (en-tête de Titres : « Ajouter un titre », « Changer
  l'artiste principal », « Participations et contrats » ; lignes des liens privés).
- **Fait** : règle écrite dans `docs/DESIGN.md` « Rangée de boutons » (au plus deux boutons à texte, le reste en
  icône seule ou dans « ⋯ ») ; `RowActions` accepte `dialog` pour ranger un bouton à modale dans le menu ; en-tête de
  Titres et 18 rangées repérées dans l'app corrigées.
- **À retenir** : avant d'ajouter un bouton à une rangée, compter ; au troisième, icône seule (geste sans ambiguïté)
  ou « ⋯ ».

---

## 27/11/2026 : des en-têtes trop chargés (pourquoi, explications, faits qui flottent)

- **Ce que Sacha a dit** : « je trouve que les header sont toujours beaucoup trop surchargés », exemples Nilo Sarrat
  (fiche et contrat), Source, Sorties : « est-ce qu'on a besoin d'expliquer : Chaque sortie a sa date, son UPC et son
  suivi… ? Il y a ça sur toutes les pages, ça crée du bruit. Le mode de sortie, etc. : des infos sous les textes qui
  flottent, mal placées, est-ce qu'elles servent ici ? ». Puis, à la question posée : pourquoi « retiré de l'écran »,
  faits « triés un par un ».
- **Son explication** : les phrases sous les titres décrivent les règles et le modèle, pas ce qu'on fait ; quelqu'un
  qui vient chaque jour ne les lit plus. Les faits sans rattachement (mode, comptes, « Aucune ») ne disent ni s'ils se
  changent ni où.
- **Fait (lot 1)** : le pourquoi de chaque étape n'est plus sous le titre, il devient la description de « Qui fait
  quoi » (`StepWhyProvider`) ; Sorties et Plans de sortie perdent leur phrase et leurs comptes ; le mode de sortie est
  le libellé de son bouton (« Sorties individuelles ⇕ »), un fait seulement pour qui ne peut pas le changer.
- **Fait (lots 2 à 5, « ok fais les autres lots »)** : `FactRow` en une ligne par fait, icône du concept devant le
  libellé, source simple en ⓘ avec infobulle (les citations restent écrites) ; fiche de Nilo sans « Déjà connu,
  pré-rempli dans sa fiche » et « Participations et contrats » en bouton discret ; lignes de faits triées (Distribution
  sans « « Néons » · artiste · format » ni « Distributeur », Production sans « livrable · Fiche Vn », Plan d'un titre
  sans version, Participations sans compteurs) ; Source : « Importer la maquette ou la mise à plat » au lieu du
  paragraphe ; Nouveau projet, Nouveau titre, Sélections et Nouveau membre sans phrase sous le titre.
- **À retenir** : rien sous le titre d'une page qui n'est pas l'objet lui-même ; un fait n'est en tête que s'il change
  ce qu'on fait ici et n'apparaît pas dessous ; un réglage se montre dans son bouton.

---

## 27/11/2026 : le tableau « Titres » par artiste

- **Ce que Sacha a dit** : le tableau n'est pas bien designé : plusieurs infos par case (Artiste : nom · « Featuring »
  puis le titre et « Nommer » ; Contact : « Manager », nom, téléphone, crayon ; Accord : étape puis « Call à caler ») ;
  il déborde (« Fiche de renseigneme… » coupé) ; deux styles d'état (Statut en pastille pleine, Accord et Fiche en point +
  mot) ; un contact vide = une icône seule au lieu de « — » ; on modifie dans les cases ; « Featuring » répété sur toutes
  les lignes ; téléphone et taux en chasse fixe ; pas d'icône dans les en-têtes.
- **Fait** : une info par colonne avec son icône, Rôle seulement s'il varie, Téléphone à part, tous les états en point +
  mot, « — » pour un vide, chiffres dans la police du texte ; rien ne se modifie dans le tableau, le nom ouvre la fiche
  latérale de l'artiste (blocs Titre, Statut, Contact, Accord, Juridique, Notes) ; toutes les colonnes de l'Excel
  restent, le tableau défile dans son cadre sans en-tête coupé.
- **À retenir** : une case = un fait sur une ligne ; une valeur identique sur toutes les lignes n'a pas sa colonne ; un
  seul style pour un état ; un tableau se lit, une fiche se modifie ; un vide se dit « — », jamais par une icône de
  geste.


---

## 27/11/2026 : « Qui fait quoi », les rôles comme une fiche

- **Ce que Sacha a dit** : « je trouve ça très mal designé, fais quelque chose dans ce style » (liste des rôles en
  blocs empilés : titre, pastille Exécute / Coordonne / Valide, avatar, phrase grise ; modèle : la fiche de
  renseignements, lignes encadrées icône + libellé / valeur / ⓘ).
- **Fait** : `RolesPanel` en `FactRows` : une ligne par rôle (icône du type et rôle, titulaire, « Changer », ⓘ avec le
  type et ce que fait le rôle).
- **À retenir** : une liste de « qui / quoi » se lit comme des faits (`FactRows`), pas en blocs empilés avec une phrase
  sous chaque titre ; l'explication va dans le ⓘ.

---

## 27/11/2026 : « Participations et contrats » en panneau, pas en page

- **Ce que Sacha a dit** : « je voudrais que Participations et contrats soit similaire [à « Qui fait quoi »], une modale,
  je trouve qu'avoir une page pour ça c'est juste relou et overkill ».
- **Fait** : panneau latéral sur « Titres » (`?participations=1`, l'ancienne page y redirige) ; dedans un bloc par
  titre et une ligne par artiste en `FactRows` (contrat et deal avec leur icône), au lieu d'un grand tableau.
- **À retenir** : une vue de consultation rattachée à une page (qui fait quoi, suivi des contrats d'un projet) s'ouvre
  en panneau sur cette page, pas sur une page à part ; une URL à paramètre garde les liens et les notifications.

---

## 27/11/2026 : « Nommer » dans le « ⋯ » de la ligne, pas à côté du titre

- **Ce que Sacha a dit** : « sur la page titre d'un projet collectif, je veux que tu supprimes le bouton nommer du
  titre, et que l'action soit dans un menu … à la fin de la table ».
- **Fait** : vue « Par titre » : plus de bouton « Nommer » à côté du nom ; une colonne « ⋯ » en fin de ligne (pour le
  responsable) avec « Nommer le titre », qui ouvre le champ dans une modale (`NameTitleMenu`).
- **À retenir** : un geste sur une ligne de tableau va dans son « ⋯ » en dernière colonne, jamais en bouton dans une
  case ; le tableau se lit, le menu agit (comme « Par artiste »).

---

## 28/11/2026 : un module d'un collectif s'ouvre sur la liste de ses titres, et le titre suit

- **Ce que Sacha a dit** : « quand on clique sur une partie master, on sélectionne directement un titre ? Est-ce que
  c'est la meilleure manière de faire ? » (mon avis : non, on agit sur un titre qu'on n'a pas choisi ; proto à deux
  variantes, « Liste des titres » retenue), puis « ça va changer pour toutes les pages » et « quand je vais sur
  juridique, je ne resterai pas sur [le même titre] ? … pour que ce soit plus fluide ».
- **Fait** : Master, Juridique, Distribution d'un collectif s'ouvrent sur leur liste (titres, étape, « À vous ») ; un
  seul titre ou une entrée qui porte le titre mènent droit à l'étape ; depuis un titre, le menu ouvre les autres
  modules sur ce titre, le fil d'Ariane le nomme et le crumb du module revient à la liste.
- **À retenir** : ne jamais ouvrir un objet parmi plusieurs à la place de la personne ; une liste d'abord, l'objet
  ensuite ; le contexte choisi (un titre) suit la personne d'un module à l'autre, par l'adresse, et se voit toujours.

---

## 28/11/2026 : « Rattacher au Catalogue », une question et ses deux réponses

- **Ce que Sacha a dit** : « c'est quoi ce design ? il est vraiment moche » (deux sections à gros titres « Déjà au
  Catalogue » / « Pas encore au Catalogue », un champ de 1 400 px, « Annuler » sans rien à annuler, pastille du titre
  avant le h1, « Déposer un audio » qui sortait du projet).
- **Fait** : `ChoiceCards` « Ce titre est-il déjà au Catalogue ? » (Oui, il y est / Non, pas encore) ; le choix ouvre
  le seul formulaire utile, à la largeur d'un formulaire, bouton principal seul ; l'audio se dépose sur place ; le
  titre n'est plus qu'au fil d'Ariane.
- **À retenir** : deux façons de faire la même chose = une question avec ses vraies réponses, jamais deux formulaires
  empilés ; pas d'« Annuler » hors d'une modale quand rien n'est saisi ; un geste ne fait pas quitter le parcours.

---

## 28/11/2026 : Master › Source, « Ce que PDS OS a vérifié »

- **Ce que Sacha a dit** : « est-ce que ça sert à quelque chose ? » (bloc « Où en est le mix · Mix à faire · aucun mix
  au Catalogue » et « Pistes séparées · Aucune piste séparée au Catalogue », pastilles « À faire »). Mon avis : non ;
  « oui » pour le retirer.
- **Fait** : bloc retiré de l'étape Source (`SourceChecked` supprimé). Le mix « à faire » redisait l'étape (un mix
  existant a déjà son propre formulaire), les pistes séparées restent demandées avant l'envoi au mixeur, où elles
  bloquent, les voix définitives redisaient la réponse que la personne venait de donner.
- **À retenir** : un fait n'a sa place que s'il change ce que la personne fait à cette étape ; pas de bloc « ce que la
  machine a vérifié » qui redit l'étape, une réponse déjà donnée ou une vérification faite plus loin.

---

## 29/11/2026 : barre de gauche en groupes, Paramètres dedans

- **Ce que Sacha a dit** : « déplace la page des paramètres dans la nav, aussi je veux que tu crées des groupes de
  page comme Accordee » (19 pages à plat, Paramètres caché dans le menu du compte).
- **Fait** : Accueil et PO en tête, puis trois groupes titrés qui se replient (Mon espace, Label, Business), et
  Équipe, Retours, Paramètres à la suite, comme la barre d'Accordee (Agents, Dashboard… puis Your Space,
  Company, Finance, puis Settings). Paramètres quitte le menu du compte.
- **Puis Sacha** : « retours et paramètre ne doivent pas être en fixe » (ils avaient été fixés au-dessus du compte,
  hors de la zone qui défile). Ils suivent les autres pages et défilent avec elles.
- **À retenir** : au-delà d'une dizaine de pages, une barre se range en groupes nommés par ce qu'on y fait, pas par
  le code ; une page qu'on cherche ne se cache pas dans un menu de compte ; un seul chemin vers chaque page ; ne pas
  épingler une partie de la navigation hors de la liste qui défile sans qu'on le demande.

## 29/11/2026 : la ligne sous le titre d'un module, trop loin

- **Ce que Sacha a dit** : « je trouve que le header avec le texte en dessous sont trop éloignés » (Master d'un
  collectif : « Master » puis « Échéance du projet Sam. 05/12/2026 » une cinquantaine de pixels plus bas).
- **Fait** : dans `ModuleHeader`, les faits du module passent dans le bloc du titre (6 px dessous) au lieu d'un bloc
  à part, 20 px sous une ligne rehaussée par les boutons. Tous les modules en profitent.
- **À retenir** : ce qui qualifie un titre (échéance, sous-titre) se colle au titre ; l'espace d'une section sépare
  des blocs, pas un titre de sa propre ligne.

## 29/11/2026 : deux colonnes de titres côte à côte, « Projet » comme un titre

- **Ce que Sacha a dit** : sur la Source du Master d'un collectif, « sidebar de parcours et des titres, tu penses
  vraiment que c'est la même chose ? […] on n'a vraiment pas beaucoup d'espace sur la droite pour le contenu » ; au
  Juridique, « Projet » « a la même taille de tableau, presque tout pareil » que les titres. Proto à deux sujets,
  puis « on peut partir sur tes deux choses recommandées […] les typos sont très grosses ».
- **Fait** : la liste des titres de la Source (maquette d'Ibé du 15/11, d'avant le Master titre par titre) est
  retirée ; le titre se choisit dans le fil, dont le menu montre l'état de chaque titre, et « n titres prêts · n à
  confirmer » reste en tête. Au Juridique, « Projet » sort du tableau : une carte (`LegalProjectCard`) avec son
  étape et ses trois parties (Dossier, Suivi, Sortie), au corps du tableau. Le titre de « Maintenant » de la Vue
  d'ensemble passe de 24 à 18 px, son explication de 15 à 14.
- **À retenir** : un seul sélecteur pour un même choix ; le parcours d'un titre ne se met pas à côté de la liste
  des titres qui le change. Ce qui vaut pour tout le projet ne se range pas comme une ligne de plus parmi ses
  parties : sa forme le dit, sans phrase. Un titre de carte reste à la taille d'un titre de section, pas d'un h1.

## 29/11/2026 : le tableau des titres d'un module, moins bon que les autres

- **Ce que Sacha a dit** : « Le tableau des titres comparé aux autres, il est vraiment pas bon. Dans la page
  distribution, » (message coupé ; référence prise : le tableau « Sorties »).
- **Fait** : `ModuleScopesList` (entrée du Master et du Juridique d'un collectif) quitte ses deux colonnes à moitié
  (anneau, étape, « À vous » en bleu sur deux lignes) pour le modèle de « Sorties » : le nom prend la place, les
  invités dessous (au Juridique aussi, plus « Titre · Invité » sur une ligne), puis Étape, Avancement (barre et
  n/N, comme les parties de la carte « Projet ») et État en pastille (`WorkflowStateBadge`). La carte « Projet »
  dit son état avec la même pastille.
- **À retenir** : les tableaux d'un même projet parlent la même langue : une colonne par information, à la largeur
  de ce qu'elle dit, l'état en pastille, jamais deux colonnes à 50 % qui laissent du vide.

## 29/11/2026 : « À contrôler » sur une Source cochée

- **Ce que Sacha a dit** : « c'est normal que le master doit être contrôlé mais la source est check ? » (titre reçu
  avec son master final, Source « Fait à l'extérieur »).
- **Fait** : sur la Source, la carte du master final reçu passe en pastille neutre « Master final reçu » et le lien
  vers le contrôle en contour (`ReceivedSource`) ; le compteur « n titres prêts · … » n'y est plus (`SourceStep`).
  L'alerte et le geste principal restent au Master final, là où le parcours dit « À vous ».
- **À retenir** : une page montre l'état de **son** étape. Une étape cochée n'affiche jamais une couleur d'alerte ni
  un bouton principal qui appartiennent à une autre étape ; au plus un lien discret vers elle.

## 29/11/2026 : bloqué sans raccourci, et changé de page sans le demander

- **Ce que Sacha a dit** : « J'ai validé la source, ça m'a changé de page sans que je demande […] ça me dit que je
  suis bloqué, mais ça ne me donne pas de raccourci pour aller, ni comment on fait. »
- **Fait** : « Se débloque quand … » porte un bouton par endroit où lever le blocage (`JourneyPrereq.links`,
  `StepPanel`) : au Brief et au Mixage d'un collectif, « Confirmer / Importer la source de « titre » » pour chaque
  titre en attente. Après un geste, l'étape ouverte d'elle-même garde le titre de la page (`titledOpen`) : un
  compteur qui baisse ne fait plus quitter la page pour la liste des titres.
- **À retenir** : un blocage dit **quoi** faire et **où**, avec le lien ; jamais une condition seule. Un geste
  n'emmène ailleurs que vers une étape réellement nouvelle, et sur le même objet.

## 29/11/2026 : un blocage qui ne dit ni quel son ni où

- **Ce que Sacha a dit** : « s'il n'y a pas une source validée sur un titre on ne peut pas avancer mais on ne
  sait pas c'est quel son et où le faire […] je veux que tous les parcours possibles soient fluides ».
- **Fait (écrans)** : la Source nomme le titre (« D'où part « Ciel bas » ? ») et ses compteurs nomment chaque
  titre avec un lien vers sa Source ; une étape verrouillée ne redit plus son blocage dans un encadré inerte
  (`HIDDEN_IN_LOCKED_STEP`) et les blocages signalés / informations notées restent utilisables (slots de
  `StepPanel`) ; « À décider » ouvre le champ et lui donne le focus (`StepDecisions target`) ; un Brief refusé
  mène au premier manque, ouvert, en rouge avec sa raison ; « Ajouter les pistes » visible sur sa ligne.
- **À retenir** : chaque blocage nomme ce qu'il attend (le titre, la personne) et mène au geste en un clic ;
  jamais deux encadrés qui disent la même chose ; jamais un bouton mort, y compris dans un contenu inerte.

## 29/11/2026 : des animations simples, comme Accordee

- **Ce que Sacha a dit** : « regarde les animations simples d'Accordee, par exemple la fermeture ouverture des
  groupes dans la nav, les filtres des tableaux, etc. pour améliorer l'expérience utilisateur ».
- **Relevé sur la démo d'Accordee** : une seule courbe (`cubic-bezier(.16, 1, .3, 1)`) et cinq durées
  (150 / 200 / 240 / 280 / 300 ms) ; groupe de la barre replié par la hauteur (`grid-template-rows` 1fr → 0fr) et
  l'opacité en 200 ms, chevron qui tourne d'un quart ; popover de filtres qui grandit depuis son bouton (95 % →
  100 %, 200 ms, sortie 150 ms) ; puces et onglets en couleur seule ; **lignes filtrées sans animation** ; barre
  d'actions groupées toujours montée, qui monte et redescend (300 ms) ; contenu d'une page en fondu montant de 6 px.
- **Fait** : la courbe devient notre `--ease-out` ; repli animé de la barre de gauche, des sections repliables et
  de tout `<details>` (`FoldRegion`, `::details-content`) ; la barre de sélection redescend au lieu de disparaître
  d'un coup. Déjà là, gardé : popovers et menus depuis leur bouton, indicateur d'onglet qui glisse, survol des
  lignes, cases à cocher.
- **Pas repris, exprès** : animer les lignes quand un filtre change (Accordee ne le fait pas non plus, une liste
  qu'on filtre vingt fois par jour doit répondre tout de suite) ; le fondu de chaque page (nos `loading.tsx` font
  déjà la transition, un fondu de plus retarderait chaque clic de la barre).
- **À retenir** : une animation accompagne un changement d'état (ouvrir, replier, apparaître, partir), jamais un
  geste répété au clavier ; ce qui part part plus vite que ce qui arrive ; une seule courbe pour toute l'app.

## 30/11/2026 : les charges récurrentes séparées des dépenses

- **Ce que Sacha a dit** : « c'est un très mauvais design de séparer les dépenses normales et récurrentes. Elles doivent
  être sur la même page, sur le même bouton, il faut juste choisir au début si c'est une dépense récurrente ou non ».
- **Cause** : la charge récurrente avait été pensée comme un objet de la base (un modèle qui crée des dépenses), d'où une
  page, un bouton et un formulaire à elle ; pour qui l'utilise, c'est une dépense qui revient.
- **Fait** : « Ajouter une dépense » demande d'abord « Ponctuelle / Récurrente » ; les charges sont une vue
  « Récurrentes » de Finance › Dépenses, plus une page à part.
- **À retenir** : une variante d'un même geste (une fois / qui revient) est un choix en tête de son formulaire et une vue
  de sa liste, jamais un bouton ni une page de plus. Partir du geste de l'utilisateur, pas de l'objet en base.

## 30/11/2026 : vues, recherche et action sur une seule ligne

- **Ce que Sacha a dit** : « est-ce que ça serait pas possible de tout mettre sur la même ligne » (Projets : vues
  et « Nouveau projet » sur une ligne, recherche pleine largeur et « Filtres » sur la suivante). Puis, après une
  première version qui suivait le § 6.1 (recherche, filtres, vues, action) : « c'est pas le beau design que je
  voulais » : le segmenté à gauche, la recherche, « Filtres », les boutons d'action au bout.
- **Règle** : une seule ligne d'outils au-dessus du tableau : **vues → recherche → Filtres → action à droite**.
  Les filtres s'ouvrent depuis le bouton « Filtres », jamais en listes déroulantes sur cette ligne (elles la
  coupaient en deux sur Réseau). Une recherche de 900 px pour un texte d'aide de 40 caractères gaspille une ligne.
- **Fait** : dans les briques communes, pas sur Projets seul : `DataTableViews` passe vues et action à
  `ListToolbar` (`ui/list-views.tsx`), `FilterBar` passe en bouton « Filtres » sur cette ligne ; toutes les listes
  à recherche suivent. Trop étroit (Réseau à 1400 px : 4 vues, « Mes listes », « Nouveau contact »), l'action
  passe dessous, calée à droite.

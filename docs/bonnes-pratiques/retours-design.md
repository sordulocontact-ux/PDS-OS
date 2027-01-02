# Retours design de Sacha

Chaque retour design de Sacha sur un écran, noté tel qu'il l'a dit, avec la capture et ce qui a été
fait. À relire avant de toucher à l'écran concerné, et avant tout écran voisin : une remarque sur un
écran vaut souvent pour le même pattern ailleurs.

Ce fichier n'est pas `docs/DESIGN.md` : DESIGN.md dit les règles en vigueur, ce fichier garde les
retours eux-mêmes. Une règle tirée d'un retour peut ensuite y entrer.

Format d'une entrée : date, écran et geste, capture, ce que Sacha a dit, ce qu'il voulait dire, ce
qui a été fait.

---

## 04/12/2026 : Page d'un call, après l'enregistrement

- **Contexte** : après la pastille de l'app Mac, Sacha demande si la page du call est bonne ; Claude la
  regarde sur un call vide (réunion enregistrée depuis le Mac) et sur un échange de cadrage plein, la
  compare à la note de réunion de Notion, liste six problèmes. **Ce que Sacha a dit** : « je te fais
  confiance code le direct ».
- **Ce qui n'allait pas** : décisions et actions listées deux fois (« Décisions et actions » puis
  « Compte rendu ») ; transcription repliée tout en bas alors que l'app Mac y envoie ; durée fausse d'une
  réunion lancée du Mac (« 10:51 – 11:51 · 1 h » pour 3 minutes) ; phrases sous les titres et ligne
  « À vous · … » qui redit le titre ; « audio/mpeg · 0,8 Mo » ; carte « Participants (0) ».
- **Ce qui a été fait** : deux onglets **Résumé** / **Transcription** (`CallTabs`) ; chaque décision
  porte son état de l'étape, « Compte rendu » devient « Points à trancher » (les seules questions
  ouvertes) ; vraie fin d'une réunion du Mac à l'envoi ; phrases, ligne « À vous », type et poids du
  fichier retirés ; pas de carte Participants vide pour qui ne la modifie pas.
- **Reste** : un titre plus parlant que « Réunion du 3 décembre à 10:51 » (le reprendre du call rattaché,
  ou une proposition de PO validée par la personne).

---

## 03/12/2026 : Juridique d'un collectif, « c'est pas un peu compliqué ? » et « c'est bizarre qu'on passe sur un son quand on confirme »

- **Capture** : aucune (proto `docs/protos/juridique-par-son.html`, variante « Proposition »).
- **Ce que Sacha a dit** : « c'est pas un peu compliqué ? » sur les rôles des personnes en pastilles, chacune
  avec son ✕ et son menu ; puis « c'est bizarre qu'on passe sur un son quand on confirme » : après la
  Confirmation, le proto ouvrait tout seul le premier son.
- **Ce qu'il voulait dire** : une liste qu'on relit se lit en texte ; les contrôles n'ont rien à faire là tant
  qu'on ne modifie pas une ligne. Et un geste qui vaut pour tout le projet ne doit pas nous déposer dans une
  partie choisie par le code : on revient d'où l'on vient, avec ce qui a changé.
- **Ce qui a été fait** : au repos, une personne = une ligne de texte (« PDS · Composition, Paroles »), un clic
  l'ouvre sur place (rôles, « Retirer de ce son », « Enregistrer »), une seule ouverte, Échap ferme ; l'invité en
  lecture seule. Après « Confirmer le dossier », retour à la liste du Juridique avec « Dossier confirmé. Les N sons
  sont ouverts. » Règles : `docs/VISION-UX.md` § 5 règle 24 et § 3 (Juridique d'un collectif), `docs/DESIGN.md`
  « Liste à éditer ».
- **À retenir** : au repos, du texte ; les contrôles sur la ligne ouverte. Après un geste global, la liste, jamais
  une partie choisie par le code.

---

## 03/12/2026 : Cadrage et Cadrage juridique, « énormément d'information pour rien »

- **Capture** : aucune (passe faite à l'écran sur le projet local « Audit Juridique », compte de Lina Haddad).
- **Ce que Sacha a dit** : « il y a vraiment énormément d'information pour rien » sur le Cadrage du projet
  (Démarrer, Les 6 dimensions, Brief, Plan) et le Cadrage juridique.
- **Ce qu'il voulait dire** : chaque écran répète ce que dit un autre (trois compteurs pour la même chose, un
  stepper de thèmes au-dessus du « 1 sur N », « Créée par … le … » sous une pastille « Brief validé »), explique
  ce qu'il fait (phrase sous la question, sous les cartes, à côté de « Confirmer les n ») et écrit ses valeurs
  comme une machine (« PDS · Artiste principal · Aucun contrat artiste · Automatique »).
- **Ce qui a été fait** :
  - Démarrer le cadrage : plus de « Ce que le projet sait déjà » ni de phrase de recommandation ; les deux
    cartes en une ligne chacune. La phrase de raison sous `StartChoices` est retirée partout (Stratégie,
    Conception, Brief du Master) : la pastille « Recommandé » suffit.
  - Les 6 dimensions : un seul compte (`stillToAnswer`) pour « Avancement », chaque dimension, le Parcours et
    le « n sur N » de l'encadré, dont les flèches ne parcourent plus que ce qui reste ; « Encore à trancher »
    sous l'encadré, une question par artiste (Ibé, 30/11) ; « M'aider à définir » à côté de « Confirmer » ;
    plus de faits Titres / Responsable / Valide le Brief dans « Avancement » ; plus de phrase à côté de
    « Confirmer les n » (Cadrage, Stratégie, Conception) ; « Les 6 dimensions sont complètes » seulement
    pendant le cadrage.
  - Brief et Plan : plus de « Créée par … · validée par … » ni de « Lancée par … » ; les sources en ⓘ ; les
    questions vides sur une seule ligne « Non renseigné » ; les parties juridiques écrites en phrase, sans
    « Rôles non attribués » répété (déjà dans l'Équipe).
  - Cadrage juridique : plus de frise des thèmes ni de compteurs, plus de phrase sous la question, plus d'aide
    sous le champ quand « Oui… » la dit ; « Réponses » sans compteur ; les deux choix du projet deviennent deux
    lignes de « Réponses » (ils débordaient de la page) ; ce que le Cadrage a déjà réglé n'est plus reposé ;
    « Oui » ne se coche plus sous un Cadrage qui dit « aucun accord » (bug de normalisation) ; le Dossier fait
    se replie dans le Parcours, « Règles du projet » passe sous les titres à la Confirmation (Ibé, 30/11).
- **Règles qui en sortent** (`docs/DESIGN.md` « Texte à l'écran : le strict minimum ») : un nombre se dit une
  fois, avec un seul calcul, partout où il apparaît ; pas de phrase qui justifie une recommandation ou explique
  un bouton ; ce qu'un autre écran a déjà fait confirmer ne se redemande pas ; une valeur se lit comme une
  phrase, pas comme une suite d'étiquettes.

---

## 03/12/2026 : Cadrage › Temporalité, « Ces échéances sont-elles justes ? »

- **Capture** : envoyée en conversation (Cadrage de « PDS Mic 32 », échéances tirées du call « Échange de
  cadrage »), non gardée dans `captures/`.
- **Ce que Sacha a vu** : chaque échéance avait pour nom la phrase du call, répétée en source dessous ; « date à
  choisir » alors que la date était dite (« avant le 8 janvier ») ; « les sorties se font son par son, puis la
  compilation » rangée en « Livraison au distributeur » ; « Si un contrat n'est pas signé le 4 janvier, on décale
  le tournage » en échéance ; sous chaque ligne « Alimente : … », la citation et la pastille « proposé · à
  confirmer » ; un bloc « Sources des propositions » qui redisait tout en bas.
- **Ce qu'il voulait dire** : une échéance se lit en une ligne, son nom et sa date ; une date dite se lit, ne se
  redemande pas ; ce qui n'a pas de date n'est pas une échéance ; tout ce qui est pour la machine ou déjà dit par
  la question disparaît.
- **Ce qui a été fait** : nom court vérifié dans la citation, date lue par le code (`findSaidWhen`), « J-21 de
  chaque sortie » pour un délai relatif, conditions, rendez-vous et phrases sans date écartés par le code, source
  dans l'ⓘ ; au repos une ligne de texte « Tournage · Avant le ven. 08/01/2027 · ferme », un clic l'ouvre sur
  place (nom, type, date ou jours avant chaque sortie, ferme ou souple, « Retirer », « Enregistrer »). Les
  contraintes du Cadrage passent aussi leur source dans l'ⓘ (même liste, même page). Règle : `docs/VISION-UX.md`
  § 5 règle 25.
- **À retenir** : une valeur que le code peut lire dans la parole s'affiche lue, avec la parole dans l'ⓘ ; une
  information pour la machine (le workflow alimenté) n'a pas sa place sur la ligne.

---

## 03/12/2026 : App Mac, la carte d'un enregistrement en cours

- **Capture** : `docs/bonnes-pratiques/captures/2026-12-03-pastille-enregistrement-notion.png` (pastille de
  Notion sur un Meet, donnée en exemple).
- **Ce que Sacha a dit** : « quand on démarre une réunion avec le raccourci et la pop-up automatique je veux
  que quelque chose comme ça apparaisse, et pouvoir le déplacer dans les 4 coins et au milieu horizontal et
  vertical de l'écran ».
- **Ce qu'il voulait dire** : pendant un appel, l'enregistrement se fait oublier : une pastille sombre, sans
  texte, qu'on écarte de ce qu'elle cache ; les seuls gestes sont Pause et Arrêter.
- **Ce qui a été fait** : `RecordingPill` en pastille (monogramme, onde, Pause, Arrêter rouge), glissable,
  aimantée sur huit points (coins et milieux des bords), point gardé ; vraie pause côté app (rien d'écrit
  pendant la pause). Fond sombre dans les deux thèmes, la pastille de la dictée aussi (`docs/APP-MAC.md`).
- **Deuxième retour, le même jour** (captures : la nôtre à côté de celle de Notion, et le « Still there? » de
  Notion, `captures/2026-12-03-notion-toujours-la.png`) : « Enregistrer » restait longtemps grisé ; la pastille
  de Notion est plus jolie (logo arrondi, ou carte moins arrondie, ou logo sans fond), plus petite, icônes plus
  grosses ; poser la question après un long silence ; en silence, voir quand même les points.
  Fait : calls chargés d'avance et capture lancée au clic ; **logo sans fond** (un carré blanc dans une pilule
  jurait, un rond blanc se lirait comme un bouton) ; pastille de 42 px, boutons de 32 px, icônes de 20 px ;
  points du son au repos dans tout `AudioMeter` (une barre n'est jamais moins haute que large) ; « Toujours là ? »
  après 10 minutes sans son.
- **Troisième retour, le 04/12** (sur son téléphone, captures demandées dans la conversation) : fond trop noir et
  contour trop blanc, « beaucoup trop contrasté » ; le logo sans fond est bien mais collé au bord (« on dirait que
  t'as pas vraiment regardé ») ; mettre le logo du service (Meet, Discord…) ; sur les côtés gauche et droit, les
  informations en colonne comme Sordulo OS ; onde trop haute et pas assez large. Fait : #262626 et filet à 6 %,
  18 px avant le logo, logos des services, colonne sur les côtés, onde de 80 × 16 px. **Leçon** : capturer chaque
  état et le regarder avant de rendre, pas seulement vérifier le DOM.

---

## 02/12/2026 : Accueil, trop de texte dans les cartes

- **Capture** : `docs/bonnes-pratiques/captures/2026-12-02-accueil-trop-de-texte.png`.
- **Ce que Sacha a dit** : « il y a trop de texte pour rien. "Encore 2 actions" ne sert à rien vu qu'on
  liste 2 actions, et le texte est souvent trop long. »
- **Ce qu'il voulait dire** : une phrase qui annonce une liste est du bruit ; quand on liste, on liste.
  Les phrases restantes tiennent en une ou deux lignes, sans redire le titre de la carte.
- **Ce qui a été fait** : `CardLinks` pour « Aussi à vous », « À venir » et les deals à valider (sans
  phrase) ; phrases raccourcies (finance « Solde … En décembre : +…, −…, … en retard », projets, deal du
  business manager sans son nom répété). Règle dans `docs/DESIGN.md` « Accueil ».

---

## 02/12/2026 : Accueil, la forme des cartes

- **Capture** : `docs/bonnes-pratiques/captures/2026-12-02-accueil-midday.png` (accueil de Midday,
  donnée en exemple).
- **Contexte** : retour d'Ibé du 30/11 (« épurer à fond », des cartes selon le rôle) ; proto « Accueil par
  rôle » : Sacha garde la v2 (tout en cartes), demande une grille de 4 avec les appels dans une colonne, puis
  compare quatre formes de cartes (Phrase, Chiffre, Liste, Visuel).
- **Ce que Sacha a dit** : « pour la forme je veux des phrases mais qui peuvent avoir des chiffres/visuel.
  Comme ça. »
- **Ce qu'il voulait dire** : la carte se lit d'abord comme une phrase, les chiffres en gras dedans ; le pied
  porte, quand c'est utile, un chiffre en grand ou un petit visuel (courbe, barres, liste). Ni la carte
  « Chiffre » seule, ni la liste.
- **Ce qui a été fait** : l'accueil en `SentenceCard` (remontée dans `components/ui/`), « À venir » en
  quatrième colonne (`docs/DESIGN.md` « Accueil »). La forme vaut pour tout tableau de bord de l'app.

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
- **Fait** : la courbe devient notre `--ease-out` (**retiré le 30/11**, voir plus bas) ; repli animé de la barre de gauche, des sections repliables et
  de tout `<details>` (`FoldRegion`, `::details-content`) ; la barre de sélection redescend au lieu de disparaître
  d'un coup. Déjà là, gardé : popovers et menus depuis leur bouton, indicateur d'onglet qui glisse, survol des
  lignes, cases à cocher.
- **Pas repris, exprès** : animer les lignes quand un filtre change (Accordee ne le fait pas non plus, une liste
  qu'on filtre vingt fois par jour doit répondre tout de suite) ; le fondu de chaque page (nos `loading.tsx` font
  déjà la transition, un fondu de plus retarderait chaque clic de la barre).
- **À retenir** : une animation accompagne un changement d'état (ouvrir, replier, apparaître, partir), jamais un
  geste répété au clavier ; ce qui part part plus vite que ce qui arrive ; une seule courbe pour toute l'app.
- **Correction du 30/11/2026** : la courbe d'Accordee avait changé l'animation des boutons. Sacha : « on la remet
  partout ; quand je parlais d'Accordee je parlais pas du easing mais des endroits des animations ». `--ease-out`
  redevient `cubic-bezier(0, 0, 0.2, 1)`. À retenir : « comme X » vise ce que X anime, pas ses réglages ;
  changer un token global change tous les composants qui le lisent, à vérifier un par un.

---

## 30/11/2026 : Projets, les seuls onglets soulignés

- **Ce que Sacha a dit** : « la page projet est la seule page à avoir ce composant de filtre » (onglets
  « Tous (25) · Brouillons (6) · Actifs (19) · Archivés (0) » soulignés, comptes entre parenthèses).
- **Cause** : en nouveau style, `DataTableViews` ne dessinait les vues en segmenté que si chacune était un lien ;
  Projets filtre sur place (`onSelect`), donc gardait les onglets de l'ancien style.
- **Fait** : `SegmentedLinks` prend aussi un segment-bouton (`onSelect`) ; `DataTableViews` dessine toujours le
  segmenté en nouveau style, comme Contrats, Réseau ou Dépenses.
- **À retenir** : un composant commun qui choisit sa forme selon un détail technique (lien ou bouton) finit par
  laisser une page seule sur l'ancien style ; la forme se décide par le style, jamais par la plomberie.


---

## 30/11/2026 : Finance, trop d'information sur les cartes et les pages

- **Ce que Sacha a dit** : « j'aimerais que tu fasses un audit du design de la page Finance, il y a trop
  d'information sur les cards/pages ».
- **Ce que Claude a trouvé** (audit, vu dans le navigateur pour Vue d'ensemble, Trésorerie, Planning et
  Rapprochement ; lu dans le code pour les autres sections) :
  1. La même information à quatre endroits : les retards et les dépassements sont dans la cloche (13), dans
     « À surveiller » (13), dans la légende et les lignes d'« À encaisser » / « À payer », et dans la carte des
     budgets ; puis encore dans la page Alertes et le calendrier de Trésorerie.
  2. Trésorerie redit la Vue d'ensemble : la même carte « Solde du compte » (même chiffre, même phrase) et la
     même carte « Disponible sur les budgets » ; la répartition par poste est aussi sur Budgets.
  3. Des cartes à cinq étages : titre, lien, gros chiffre, légende sur deux lignes, puis trois lignes à deux
     étages. Les textes sont coupés partout (« Reversement The Orcha… », « prévue le 30/10 ·… »).
  4. Les tableaux de Finance ont encore des sous-lignes grises qui portent un second fait (« Entrée · Prestation ·
     En retard · prévue le 30/10 », « Dépense · même mo… », le HT sous le TTC), alors que la règle du 27/11 dit
     « une case = un fait ». Le retard est dit deux fois dans la même ligne (sous-ligne et Statut). Trésorerie
     et Rapprochement défilent à l'horizontale.
  5. Des chiffres redits sur une même page : Factures a quatre tuiles puis des onglets qui recomptent les mêmes
     listes ; Budgets a deux camemberts au-dessus d'un tableau qui donne la même répartition.
  6. Le rouge est partout (retards dans trois cartes, barre dépassée, sous-lignes) : il ne signale plus rien.
- **Fait** (30/11/2026, « code pour le moment que les modifications sur certains tableaux, touche pas aux filtres
  ni à l'ergo des pages ») : point 4 seulement, vérifié à 1440 px sur la base locale.
  - **Calendrier de Trésorerie** : plus de sous-ligne « Entrée · Prestation » (elle reste dans la fiche) ; la date
    est celle prévue ; un retard se dit une fois, par le statut « En retard ».
  - **Rapprochement** : la référence a sa colonne ; la proposition se réduit à son nom, avec ce qu'elle est, son
    montant et pourquoi elle est proposée dans un ⓘ ; « Rattacher » à côté d'elle, plus dans le Statut. Le tableau
    tient sans défilement horizontal, les deux colonnes larges coupent leur texte (entier au survol).
  - **Dépenses** : plus de HT sous le TTC (il est dans la fiche) ; une dépense née d'une charge récurrente porte ↻
    au lieu du mot « Récurrente » en gris.
  - **Factures** : numéro, entrée, client et projet / artiste dans leurs colonnes. Projet / artiste et Relance ne
    s'affichent qu'à partir de 1536 px. Le tableau, qui débordait déjà (1 549 px pour 1 106), tient maintenant.
  - **Factures** (« dans statut il doit que avoir le statut », « qu'il ressemble à celui du rapprochement ») :
    Échéance (la date seule), Entrée, Facture, Reste TTC, Client, Statut (l'état seul) ; plus de « 31 jours de
    retard » ni de « 3 600 € sur 7 200 € ». Icônes d'en-tête sur le Rapprochement.
  - **Justificatifs** : fournisseur seul (qui l'a envoyé et comment restent dans la fiche), la dépense proposée avec
    son budget et sa raison dans le ⓘ et « Rattacher » / « Vérifier » à côté, le Statut seul.
- **Reste** : les points 1, 2, 3, 5 et 6 (cartes et pages), en attente du proto « Finance allégée ».

## 30/11/2026 : le titre de l'onglet d'une page Finance

- **Ce que Sacha a dit** : « quand je suis sur la vue d'ensemble, la page est "Vue d'ensemble", alors qu'elle doit
  être Vue d'ensemble Finance, et pareil pour les autres pages ».
- **Fait** : `app/(app)/app/finance/layout.tsx` pose le modèle « page · Finance · PDS OS » ; la Vue d'ensemble, au même
  niveau que le layout (Next n'y applique pas le modèle), écrit le même titre en `absolute`. Vérifié sur les onze pages.
- **À retenir** : l'onglet nomme la page puis sa section, comme les pages d'un projet (« Piégé · Cadrage · PDS OS ») ;
  une section à plusieurs pages pose son modèle de titre dans son layout.

## 30/11/2026 : une recherche dans la colonne Finance

- **Ce que Sacha a dit** : « pourquoi dans la finance il y a un onglet recherche dans la 2e sidebar ? », puis « oui » à la
  fusion proposée.
- **Cause** : reprise de Midday (lot 5, 15/11) ; elle prenait le ⌘K sur les pages de Finance, et la recherche de l'app ne
  trouvait rien de Finance : deux champs à l'écran, un ⌘K qui changeait de sens selon la page.
- **Fait** : une seule recherche, celle de l'app, qui trouve aussi les pages, budgets, dépenses, entrées, justificatifs et
  opérations de Finance pour qui y a accès, en premier dans Finance. Le champ quitte la colonne et le bandeau mobile.
  « Ajouter une entrée » n'est plus dans la recherche (il reste sur la Vue d'ensemble et Factures).
- **À retenir** : une section n'a pas sa propre recherche ; un raccourci garde le même sens sur toutes les pages.

## 30/11/2026 : les charges récurrentes séparées des dépenses

- **Ce que Sacha a dit** : « c'est un très mauvais design de séparer les dépenses normales et récurrentes. Elles doivent
  être sur la même page, sur le même bouton, il faut juste choisir au début si c'est une dépense récurrente ou non ».
- **Cause** : la charge récurrente avait été pensée comme un objet de la base (un modèle qui crée des dépenses), d'où une
  page, un bouton et un formulaire à elle ; pour qui l'utilise, c'est une dépense qui revient.
- **Fait** : « Ajouter une dépense » demande d'abord « Ponctuelle / Récurrente » ; les charges sont une vue
  « Récurrentes » de Finance › Dépenses, plus une page à part.
- **À retenir** : une variante d'un même geste (une fois / qui revient) est un choix en tête de son formulaire et une vue
  de sa liste, jamais un bouton ni une page de plus. Partir du geste de l'utilisateur, pas de l'objet en base.

## 30/11/2026 : dépenses récurrentes séparées des autres

- **Ce que Sacha a dit** (proto « Finance allégée », onglet « Charges récurrentes » de Dépenses, et page à part de
  la branche des charges récurrentes) : « c'est un très mauvais design de séparer les dépenses "normales" et
  récurrentes. Elles doivent être sur la même page, sur le même bouton, faut juste choisir au début si c'est une
  dépense récurrente ou non ».
- **Pourquoi il a raison** : une charge récurrente est une dépense qui revient. La mettre à part oblige à savoir
  où chercher et double le geste (deux boutons pour ajouter une dépense). Midday fait pareil : on marque une
  dépense comme récurrente depuis la dépense elle-même.
- **Fait** (proto, version « Une seule liste ») :
  - un seul « Ajouter une dépense », qui commence par « Une fois / Récurrente » (`SegmentedControl`) ;
  - une seule liste, où chaque série montre son échéance des 31 prochains jours, marquée ↻ ;
  - « Récurrentes » devient un filtre ;
  - le « ⋯ » d'une échéance propose « Modifier la série » et « Arrêter la série ».
- **À retenir** : une variante d'un objet (récurrente, ponctuelle) se choisit dans son formulaire et se filtre
  dans sa liste, jamais dans une page ou un onglet à part.

## 30/11/2026 : Vue d'ensemble et Trésorerie, une seule page

- **Ce que Sacha a dit** : maquette Figma de la nouvelle Vue d'ensemble, puis « est-ce que Trésorerie et Vue
  d'ensemble sont obligées d'être deux pages si elles se ressemblent tant ? » ; à ma proposition de fusion : « code
  direct ». Puis « je veux les entrées et sorties au-dessus de À surveiller… pour dynamiser le design ».
- **Fait** : une seule page (voir `docs/FINANCE-V2.md`), réserve en orange pointillé comme ailleurs (la maquette la
  mettait en rouge), répartition par poste laissée à Budgets, calendrier de la Trésorerie en Planning › Liste.
- **À retenir** : deux pages qui montrent les mêmes blocs n'en font qu'une ; ce qui n'appartient qu'à l'une
  (réserve, relevé) va sur le bloc qu'il concerne.

## 30/11/2026 : créer une dépense comme on l'ouvre

- **Ce que Sacha a dit** : « pour les modales, par exemple dépense, quand on l'ouvre elle est magnifique, mais
  quand on la crée ou modifie c'est ultra complexe ; je voudrais que la création soit presque le même design que
  l'ouverture ».
- **Fait** : règle dans `docs/DESIGN.md` (« Créer ou modifier a la forme de la fiche ») ; `BudgetLineForm` et le
  formulaire des récurrentes en en-tête + lignes (`SpendFormHead`, `FormRows`).
- **À retenir** : un formulaire a l'anatomie de la fiche qu'il remplit ; pas de bloc titré en carte au milieu.

## 30/11/2026 : la lecture de la courbe au survol

- **Ce que Sacha a dit** : « je voudrais que le jour / solde au survol du graphique apparaisse à l'endroit du
  graphique, et qu'il se déplace, pas qu'il se téléporte. Toujours un peu de retard (sauf s'il est trop loin) ».
- **Fait** : `ChartReading` (règle dans `docs/DESIGN.md`, « Lecture d'un graphique au survol »).

## 30/11/2026 : audit des modales de création et de modification

- **Ce que Sacha a dit** : « j'ai modifié la modale de création d'une dépense, elle était compliquée pour rien et ne
  ressemblait pas à la modale qu'on ouvrait ; pareil pour les contrats […] fais un audit de ce type de modale, regarde
  sur toute l'app ».
- **Ce que Claude a trouvé** (155 fichiers à `FormDialog` lus ; vus dans le navigateur : dépense, entrée, contact) :
  1. `FormRows` ne sert qu'à la dépense et à la charge récurrente ; toutes les autres modales empilent des `Field`
     libellé au-dessus, sans en-tête.
  2. **Entrée** (`income-form.tsx`) : le cas le plus net. Grilles 2-3 colonnes, bloc « Facture » en carte
     (`invoice-section.tsx:43`), « Projet / Artiste / Deal » en trois selects alors que la dépense a un seul « Pour »,
     TTC alors que la dépense se saisit HT, phrase sous « Responsable ». « Modifier » est caché dans le « ⋯ » de la fiche
     de l'entrée, visible dans celle de la dépense.
  3. **Dépense elle-même** : la fiche dit « Prévue », le formulaire « Estimé » (`lib/i18n/fr/budget.ts:8,29`) ; la fiche
     montre le TTC, le formulaire le HT ; « Date » est un `DatePicker`, « Échéance » un champ natif « jj/mm/aaaa » ;
     ordre différent de la fiche (Fournisseur loin) ; le budget (« Mirage ») de la fiche disparaît en modification ;
     poste proposé avec sa raison (« le libellé dit "tournage" ») ; 12 champs visibles d'emblée.
  4. **Pied de modale** : 110 formulaires ont `DialogFormActions` (principal à gauche, « Annuler » à droite) ; une
     vingtaine ont un pied maison inversé, à droite et avec filet (contact, call, contrat, projet, titre, artiste…).
  5. **Oui / non en case à cocher** : « Déjà signé » du contrat, « Partagée » d'une liste, « Bloquant », « Vérifié »
     d'un lieu, droits d'un créateur, impacts d'un incident, plan de sortie (3 cases).
  6. **Un même objet, plusieurs formulaires** : artiste (création ≠ modification), call (`CallPlanForm` /
     `CallPrepForm`), lieu (2), devis (3, justificatif en URL collée), tâche (5, la personne nommée de 6 façons),
     arbitrage d'une réserve (2), participation (ajout et statut séparés, artiste en `SearchSelect` à la main).
  7. **Blocs titrés** : séance studio (3 `FormSection`), relance d'une entrée, enveloppe d'artiste, titre (fieldset
     « optionnel »), création d'artiste.
  8. **Personnes en texte libre** : contrepartie d'un mouvement, fournisseur d'un justificatif (≠ `SupplierField` de la
     dépense), participants et « confirmé par » d'une opportunité presse, bénéficiaire d'un paiement ; `HolderSelect`
     au lieu de `PersonPickerField` dans toute la Production.
  9. **Texte sous les titres** : une phrase sous le titre dans la plupart des modales, y compris la dépense (`budget-line-sheet.tsx:44`).
  10. Matériel de tournage : 16 champs d'emblée pour 4 colonnes affichées.
  11. Divers : chargement dit « Chargement… » ici, « Préparation du formulaire… » là ; `MasterForm` sert à 6 modales
      du Master et du Juridique (une correction les aligne toutes) ; `framing/option-select.tsx` double
      `projects/option-select.tsx` ; `production/schedule/schedule-button.tsx` n'est importé nulle part ;
      `DESIGN.md` dit « un filet entre les lignes », `form-row.tsx` « no line between the rows ».
- **Bon modèle déjà là** : le contact n'affiche que l'essentiel et ajoute le reste par « + E-mail », « + Téléphone »…
- **Proto** « Modales comme la fiche » (Aujourd'hui / Forme de la fiche / Fiche + compléments) : Sacha « ok c'est
  cool » ; version retenue « Fiche + compléments ».
- **Ce que Sacha a dit ensuite** : « ce que je voulais chercher c'était pas les modifications sur la dépense mais
  sur les frames qui n'étaient pas redesignées, toutes les modales de l'app qui ne sont pas très claires, donc fais
  les modifications et après recherche-les toutes ».
- **Fait** (30/11/2026) : la forme de la fiche portée par les briques communes, donc partout d'un coup
  (`FormDialog` → `FieldFrame` pour tous les champs libellés, oui / non en segments, `FormSection` sans carte,
  fichier en ligne, `FormHeadTitle`, `FormMore`), puis chaque modale reprise domaine par domaine : nom en tête,
  grilles défaites, champs rares derrière « + », phrases sous les titres et aides explicatives retirées, pieds
  faits main remplacés par `DialogFormActions`. L'entrée a maintenant la forme de sa fiche (un seul « Pour »,
  « + Facture », « + Note »). Règle dans `docs/DESIGN.md`.
- **Reste** (signalé, pas fusionné) : formulaires en double (call, lieu, tâches, arbitrage d'une réserve, artiste
  création / modification) ; formulaires sur des pages (non concernés).
- **À retenir** : une règle de mise en page de formulaire se pose dans la brique commune (un contexte lu par chaque
  champ), pas modale par modale ; un formulaire long garde ouvertes les lignes de la fiche et range le reste
  derrière « + ».

## 30/11/2026 : le choix Mois / Liste du Planning collé au titre

- **Ce que Sacha a dit** : « le mois/liste je trouve est mal placé non ? tu le mettrais où ? »
- **Règle** : sur une barre de période, à gauche *où on est* (Aujourd'hui, ‹ ›, la période), à droite *ce que ça
  donne* (totaux) puis *comment on le regarde* (vues), en dernier avant le bouton principal. Un choix d'affichage
  collé au titre se lit comme un réglage de la période. « Mois » à côté de « Novembre 2026 » se confondait avec la
  période : la vue s'appelle « Calendrier ».
- **Fait** : `CalendarToolbar` prend `views` et `summary` ; Finance › Planning les utilise (même place que Semaine /
  Mois du Calendrier).

## 30/11/2026 : deux segmentés empilés sur Travail

- **Ce que Sacha a dit** : le contrôle segmenté sert bien à filtrer (Sessions studio : à venir, terminées…), mais
  il sert aussi à changer de vue (Travail : « Actions des projets | Mes tâches ») et on retrouve juste en dessous
  un autre segmenté qui filtre ; il voulait le composant « avec un contour en bas », les onglets soulignés.
- **Règle** : un **onglet souligné** (`TabBar`) change *ce qui est listé* (deux sections de nature différente) ;
  un **segmenté** *filtre* la liste (vues avec comptes, `DataTableViews`). Jamais deux segmentés empilés : on ne
  sait plus ce qui navigue et ce qui filtre. Écart voulu au § 6.1 de `STYLE-FINANCE-PARTOUT.md` (onglets interdits
  sur une page liste), provisoire : à revoir avec Ibé (piste : deux pages de la section Travail).
- **Fait** : Travail, « Actions des projets | Mes tâches » en `TabBar` dans les deux styles, « Ajouter une tâche »
  au bout de la ligne, le filet sous les deux ; « Tout | À faire | À valider » passe par `DataTableViews` (comptes).
  « Liste | Matrice » de Mes tâches reste un segmenté (choix d'affichage).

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

## 01/12/2026 : proto « Parcours d'un deal » › « Écrire l'objectif de négociation »

- **Capture** : `docs/bonnes-pratiques/captures/2026-12-01-proto-deal-objectif.png`.
- **Ce que Sacha a dit** : « on évite de mettre du texte pour rien et mettre des frames dans des frames ; si t'es
  obligé ok, mais là je pense pas, on doit rester assez simple et clair ».
- **Ce qu'il voulait dire** : dans la carte « Maintenant », une phrase sous le titre (« Ce que Glen doit obtenir… »),
  une ligne « Ce que PDS OS sait : … » et un deuxième cadre autour des champs. Les deux règles existaient déjà
  (`docs/DESIGN.md`, « Pas de cadre dans un cadre », « Pas de phrase sous un titre ») : le proto les enfreignait.
- **Fait** (partout dans le proto, pas seulement l'objectif) : plus aucune phrase d'aide sous un titre, dans
  « Maintenant » comme dans les fenêtres latérales ; le formulaire, l'objectif pendant le call, le deal memo à
  valider, le mail à envoyer et la réponse reçue se posent dans la carte sans contour (un filet sépare deux
  parties) ; ce que PDS OS sait pré-remplit le champ (« Pourquoi », avec sa source dessous) au lieu d'être écrit
  en phrase ; le titre du call ne répète plus la date affichée dessous.

## 01/12/2026 (suite) : même formulaire, « mal hiérarchisé »

- **Capture** : `docs/bonnes-pratiques/captures/2026-12-01-proto-deal-objectif-hierarchie.png`.
- **Ce que Sacha a dit** : « je trouve ça quand même mal hiérarchisé ».
- **Ce qu'il voulait dire** : trois niveaux de libellés à la suite (« Part du master pour PDS », puis « Au moins »
  et « Viser » au-dessus de chaque champ), presque du même poids que le titre, et chaque champ empilé en pleine
  largeur : l'œil ne sait pas où se poser.
- **Fait** : la forme de fiche de l'app (`FormRow`, 30/11) : une ligne par champ, libellé à gauche en 14 px gris,
  champ à droite. Une fourchette tient sur sa ligne (« PDS entre … % et … % ») au lieu de deux champs libellés ; un
  libellé reste court pour ne pas passer à la ligne. Appliqué aussi au mail à envoyer et aux fenêtres latérales.

---

## 01/12/2026 : l'icône de l'app, d'après Accordee

- **Ce que Sacha a dit** : « pour l'icône de l'app inspire-toi de celle d'Accordee avec des effets subtils », « je parle
  de l'icône de l'app dans le navigateur », « voilà c'est en mode glassmorphism ».
- **Relevé sur Accordee** (`demo.accordee.app/icon.png`) : carré arrondi presque noir, biseau clair sur le bord
  (lumière d'en haut), face dégradée, pictogramme blanc qui passe au gris en diagonale.
- **Fait** : `app/icon.svg` refait avec ce traitement sur le monogramme « po » (un peu réduit, 86 %), `favicon.ico`,
  `apple-icon.png`, `public/icon-192.png` et l'icône de l'app Mac tirés du même dessin ; règle dans `docs/DESIGN.md`
  « Icône de l'app ». Premier essai écarté : des dégradés flous colorés (les logos d'espaces d'Accordee), ce n'était
  pas l'icône de l'app.
- **À retenir** : « l'icône de l'app » = d'abord celle de l'onglet du navigateur ; un effet « subtil » doit survivre
  à 16 px sans salir le monogramme : le biseau et le dégradé disparaissent en petit, la forme reste.
- **Suite (même jour)** : sur la capture du Dock, Sacha : « l'icône c'est pas Mac qui l'a faite là, la lumière
  interne / le dégradé doit être proche de celle d'Orca », puis « soit tu la dessines, soit tu la fais sur Icon
  Composer ». Dessinée, d'après les valeurs relevées dans `Orca.app/Contents/Resources/icon.icns` (dégradé de la face,
  lumière du bord, relief du pictogramme). **À retenir** : macOS n'ajoute rien à une icône `.icns` (Orca aussi est
  dessinée) ; Icon Composer donne le verre d'Apple, pas une lumière choisie. Relever les valeurs d'une icône de
  référence plutôt que les deviner, et vérifier le dégradé en grand (bandes).
- **Fin (même jour)** : Sacha a dessiné les icônes dans Figma (page LOGO, une noire et une blanche) : « mets-les dans
  l'app ». Installées telles quelles (`docs/DESIGN.md` « Icône de l'app ») ; l'icône dessinée par Claude est retirée.
  **À retenir** : quand Sacha fournit le visuel, on l'installe fidèlement, on ne le redessine pas ; deux variantes
  claire et sombre = une par thème (ici celui du navigateur).

---

## 01/12/2026 : app Mac, le logo dans la navigation et dans la barre des menus

- **Ce que Sacha a dit** : « sur l'app dans la nav on devrait pas avoir de logo » ; sur la capture de la barre des menus
  (icône carrée noire à côté des icônes blanches d'Outlook, Notion, Teams) : « je veux que le logo soit blanc ».
- **Fait** : dans l'app Mac, le logo de la barre latérale est masqué (`data-app-brand`, attribut `data-desktop-app` posé
  par l'app) ; l'icône de la barre des menus devient le monogramme seul en image modèle (`icons/tray.png`), que macOS
  teinte en blanc sur une barre sombre et en noir sur une claire.
- **À retenir** : dans la barre des menus, une icône est un pictogramme monochrome en image modèle, jamais l'icône de
  l'app ; dans l'app de bureau, ne pas répéter ce que la fenêtre et le Dock montrent déjà.


---

## 01/12/2026 : la conversation de PO, d'après Accordee

- **Ce que Sacha a dit** : « change le design du chat de PO, il est pas très beau, inspire-toi de celui d'Accordee » ;
  « les icônes dans l'input n'ont pas de contours » ; « le plus ne doit pas qu'ajouter des images, je voudrais pouvoir
  lier plein de choses » (capture du menu « + » d'Accordee : *Add to message* / *Ask the agent to*). Aussi, plus tôt :
  « réduis le logo de PDS OS dans la nav » (60 → 40 px).
- **Fait** : saisie de PO en carte blanche (filet, ombre douce retirée ensuite, arrondi 8), texte en haut, rangée d'icônes nues
  (« + », « @ », micro) et envoi plein ; « + » = *Ajouter au message* (image, élément de PDS OS) et *Demander à PO de*
  (cinq demandes courantes) ; « @ » = lier un élément tout de suite. Bulle de PO en panneau haut à la manière du Quick
  Chat : en-tête « PO / titre », « Ouvrir en grand », état vide centré, saisie au pied.
- **Suite (même jour)** : « enlève l'ombre portée » de la saisie : la carte n'a plus que son filet.
- **À retenir** : dans une saisie, les icônes d'outil sont nues (pas de carré à filet) : seul l'envoi est plein. Un
  « + » de saisie ouvre un menu (ajouter, demander), pas un sélecteur de fichier.
- **Suite (même jour)** : le logo masqué laissait une ligne vide, sous une barre de titre macOS classique. Sacha, avec
  les captures de Claude, Teams et Notion : « les actions (fermer, créer) doivent être à côté des actions pour fermer /
  agrandir la fenêtre ». Fait : plus de barre de titre, la première ligne de la barre latérale en tient lieu (trois
  boutons de la fenêtre, puis « replier » et « + »). **À retenir** : une app de bureau n'a pas de barre de titre séparée
  quand elle a une barre latérale ; ses commandes de fenêtre et ses premières actions partagent la même ligne.


## 01/12/2026 : toutes les modales, libellé au-dessus

- **Capture** : la modale « Nouveau deal » (libellés à gauche, choix serrés).
- **Ce que Sacha a dit** : « pourquoi dans les modales les inputs sont à droite des autres ? », puis, après le proto
  « Toutes les modales » (294 modales, libellé à gauche / au-dessus / côte à côte) : « code ça ».
- **Ce qu'il voulait dire** : la règle du 30/11 (« la modale a la forme de la fiche », libellé à gauche) convient
  à une fiche qu'on lit, pas à une modale qu'on remplit : dans 520 px, la colonne des libellés prenait un tiers de
  la largeur, « Partenariat de marque » touchait le bord, l'œil faisait des allers-retours.
- **Fait** : `FormRow` (le champ d'une modale) met son libellé au-dessus, en 14 px gris (`fieldLabelClass`), 16 px
  entre deux champs ; `FormDialog` garde le mode modale « rows » (oui / non en segments, pas de titre de bloc,
  ligne « Joindre »). La fiche garde ses faits libellé à gauche ; une page garde ses libellés. Règle dans
  `docs/DESIGN.md`.
- **Erreur corrigée le même jour** (relecture indépendante) : j'avais d'abord passé les modales en « stack », la
  disposition des pages, ce qui avait défait les règles du 30/11 (segments, sections sans titre, ligne fichier) et
  mis le libellé gris sur les pages. **À retenir** : « rows » voulait dire « dans une modale », pas seulement
  « libellé à gauche » ; changer l'apparence d'un mode, jamais basculer vers l'autre mode.
- **Suite (même jour)** : « quand on referme la barre, l'icône se déplace en dessous » puis, repliée, les trois boutons
  posés sur le trait de la barre d'icônes ; et non à la barre qui disparaît (« quand on rentre dans les paramètres ou un
  projet ça supprime la barre latérale »). Fait : « replier » épinglé après les trois boutons, trait de la barre sous la
  ligne de titre, ligne de titre sur toute la largeur au-dessus d'une colonne de section. **À retenir** : tester chaque
  état (ouverte, repliée à la main, repliée d'elle-même dans un projet, Finance, Paramètres) et mesurer, pas seulement
  l'état qu'on vient de toucher ; ne jamais cacher une navigation que d'autres pages replient d'elles-mêmes.
- **Suite (même jour)** : « comme Notion, Teams, Outlook ou Orca, un contour qui sépare les actions de la fenêtre, le nom
  de l'app et l'action pour fermer la barre, au même endroit que le contour des noms des pages ». Fait : bande de 56 px
  fermée par le trait du bandeau des pages, tout centré à 28 px. **À retenir** : la barre de titre d'une app de bureau
  est une bande alignée sur la grille de la page (même hauteur, même trait), pas une ligne qui flotte.
- **Suite (même jour)** : capture de Travail barre repliée, « déplier » absent et « Travail » collé aux boutons de la
  fenêtre. Le bandeau de la page (collé en haut, `z-20`) couvrait le bouton, et son texte commençait sous lui. Fait : la
  barre passe au-dessus, le bandeau commence après « déplier ». **À retenir** : mesurer aussi ce qui est au premier plan
  (`elementFromPoint`), pas seulement les positions : un élément bien placé peut être caché.


### Deals, objectif de négociation (01/12/2026)

- « Pourquoi c'est apparu après avoir envoyé l'objectif ? » (section avec « Modifier » pendant la validation, cadres
  Contacts et Rappel vides) puis « pour contact et rappel supprime-les ». Fait : pas de « Modifier » tant que la direction
  valide ; Contacts et Rappel quittent la page pour « Informations ». **À retenir** : une section vide qui n'aide pas
  l'étape en cours n'a rien à faire sur la page ; une action qui changerait un objet en cours de décision disparaît.
- « Modifie un peu le design de l'objectif, rajoute un fond et des icônes aux infos. » Fait : faits de l'objectif sur un
  fond `--surface-sunken`, parts et termes séparés par un trait, une icône par fait. **À retenir** : un bloc de lecture
  dense se repère mieux posé sur un fond et rythmé par des icônes qu'en lignes nues sur la page.
- « Je ne veux pas que le texte se souligne quand on est sur l'étape, je veux un contour bleu autour du rond » (capture
  d'un rond bleu cerclé, titre en bleu). Fait : dans `StepFrieze`, l'étape ouverte a un contour bleu après un liseré de
  la couleur de la page, et son nom en bleu, sans soulignement. **À retenir** : l'étape choisie se marque sur le point,
  pas en soulignant le texte.
- « Pourquoi c'est gris et pas blanc, l'objectif de négo ? » : le fond creusé tranchait avec les cartes blanches de
  « Pour la négociation » juste au-dessus. Fait : carte blanche à contour, comme elles. **À retenir** : « un fond » sur
  une page de cartes = le fond des cartes voisines, pas un gris de plus. Et « avec seulement deux parties, je veux voir
  les deux parts » : la part de l'artiste (le reste) s'affiche toujours, la direction valide un partage, pas un chiffre seul.
- « Pourquoi la couleur des contours n'est pas la même partout ? » : la carte de l'objectif avait le contour par défaut
  (`--border-default`) à côté de cartes en `--border-hairline`. Fait : gris clair. **À retenir** : une carte prend le
  contour de ses voisines (`--border-hairline`), jamais celui par défaut de `border`.
- « Je ne peux pas rejoindre le call depuis la carte ? C'est pourtant ce que tu as fait sur le proto » : la carte du call
  d'un deal n'avait que le lien vers sa page. Fait : « Rejoindre » et « Commencer l'enregistrement » sur la carte d'un
  call à venir qui a un lien visio. **À retenir** : coder un proto validé, c'est en reprendre chaque geste, pas
  seulement la mise en page.
- « "entre" n'a pas de majuscule, et "part" n'est que sur PDS » : la valeur commençait en minuscule et seul PDS portait
  « Part du master pour … ». Fait : un titre « Part du master » au-dessus de toutes les parts, chaque ligne par son seul
  nom, valeurs « Entre 3 % et 100 % ». **À retenir** : une valeur lue seule commence par une majuscule ; un libellé commun
  à plusieurs lignes devient leur titre, jamais le libellé de la première seulement.
- « Pourquoi quand je clique sur enregistrer ça me fait changer de page ? » : « Commencer l'enregistrement » menait à la
  page du call, contre la règle du 07/11 (un call s'enregistre là où on travaille). Fait : `PlannedCallInPlace` dans la
  section Calls du deal (et dans Négociation tant que le call n'est pas traité). **À retenir** : un geste ne fait jamais
  quitter la page où il est proposé ; avant de faire un lien vers une autre page, chercher le composant « sur place ».

### Finance, tableau des Entrées (02/12/2026)

- « Pourquoi le tableau Entrées n'a pas d'icônes, et pourquoi tu ne les as pas ajoutées directement ? » : ses en-têtes
  de colonnes n'avaient pas l'icône que portent ceux de Dépenses, Budgets ou Rapprochement (`DataTableHead icon`,
  `lib/ui/column-icons.ts`). La page a été renommée (Factures → Entrées) et placée à côté de Dépenses sans que son
  tableau soit regardé. Fait : une icône par colonne (date, élément, facture, montant, contact, lien, statut, prochaine
  action). **À retenir** : un écran qu'on touche, même pour un renommage, est comparé à son voisin direct ; un écart de
  pattern visible (icônes d'en-tête, densité, actions) se corrige dans la même tâche, sans attendre qu'on le demande.

- 02/12 : « Ce bouton ne sert à rien » (capture de « Mes deals » d'Élise, poste business : « Ouvrir un deal » entouré). Il n'ouvrait
  qu'une fenêtre « un deal s'ouvre par la direction… demandez-leur ». Fait : retiré, seul qui peut ouvrir un deal a le bouton.
  **À retenir** : un bouton qui n'agit pas (il explique seulement pourquoi on ne peut pas) n'a rien à faire sur l'écran ;
  l'absence du geste suffit, l'explication va au guide de PO.
- 02/12 : « Quand je suis Élise Fabre, sur la première étape je peux créer le call, on devrait attendre ou prévenir que
  Lina est en train de le faire, pareil pour DG. » Fait : « Maintenant » de la négociatrice et de la direction =
  « En attente de Lina Haddad : caler le call avec Élise Fabre. », plus de « Caler le call » ni de « Prendre contact » chez
  elles (ni dans Travail). **À retenir** : un geste qui a un propriétaire dans le parcours n'apparaît que chez lui ; les
  autres voient qui le fait, comme toutes les attentes de la page.
- 02/12 : « Je veux que l'ordre du jour soit de base fermé » (capture du call calé dans « Maintenant » d'un deal, dix
  points qui repoussaient l'enregistreur sous la ligne de flottaison). Fait : dans `CallPlanBlock` (tous les calls calés,
  tous les modules, et le récapitulatif avant « Confirmer et inviter »), « Ordre du jour » puis « 10 points › » replié
  (`Fold`). **À retenir** : une liste longue qui n'est pas le geste de l'étape se replie sous son compte ; le geste
  (enregistrer) reste visible sans défiler.
  Suite (même jour) : « le fold doit être sur ordre du jour, pas 10 points » : le libellé lui-même se replie (`Fold
  variant="row"`), sans compte. **À retenir** : on replie un bloc par son titre, on n'invente pas un second libellé.
- 02/12 : « Sur l'app je ne pense pas que ce soit utile d'avoir ces frames vu que le micro enregistre automatiquement le
  Google Meet, Zoom. On laisse juste un bouton Enregistrer le call en secondaire pour les réunions sur place. » Fait :
  dans l'app Mac (`useInDesktopApp`), l'enregistreur n'a plus « Que faut-il enregistrer ? » ni le mode d'emploi : un
  bouton en contour qui lance le micro. **À retenir** : un choix que l'environnement fait déjà (l'app détecte la visio)
  disparaît ; le geste restant est secondaire puisque ce n'est plus le chemin principal.
- 02/12 : « Que faut-il enregistrer ? » (deux cartes à radio, ~200 px) jugé trop gros. Fait (`RecorderStart`, tous les
  calls) : le choix et le geste fusionnés en deux boutons, la voie habituelle en plein (« Enregistrer le call » : l'onglet
  pour un call en visio, le micro sinon), l'autre en contour (« Réunion sur place » / « Call en visio »), une ligne
  d'aide ; onglet indisponible ou partage raté : le micro seul. **À retenir** : un choix binaire suivi d'un bouton
  devient deux boutons ; le mode d'emploi tient en une ligne sous les gestes.
- 02/12 : « Je veux que les 3 boutons Confirmer / Modifier / Écarter soient juste des icônes » (carte d'un terme lu par
  PO). Fait (`TermProposalActions`) : `IconAction` (coche pleine, crayon en contour, croix sans contour), le mot dans
  l'infobulle et pour les lecteurs d'écran. **À retenir** : dans une grille de cartes répétées, les gestes de chaque carte
  passent en icônes ; le texte reste pour le geste principal de la page.
- 02/12 : « Pourquoi il y a une icône ? » puis « enlève-la » (étincelle devant « Royalties », terme confirmé lu par PO).
  Fait : `FactCard` n'a plus d'étincelle (props `read` / `proposed` retirées) ; le passage du call et son lien disent déjà
  d'où vient la valeur, et les cartes « À vérifier » n'en avaient pas. **À retenir** : pas de marque « fait par l'IA »
  quand la source est déjà écrite sous la valeur ; une icône qui n'apparaît que sur certaines cartes d'une grille se lit
  comme une différence d'état.
- 02/12 : « Après avoir vérifié, les icônes ne sont pas au même endroit qu'avant, mets l'icône modifier en bas à droite. »
  Fait (`FactCard` `onEdit`) : le crayon passe du coin haut droit (au survol) au bas droit, toujours visible, en contour
  comme sur la carte à vérifier ; l'état et l'auteur au-dessus l'un de l'autre à sa gauche. **À retenir** : un geste
  garde sa place quand la carte change d'état ; pas de geste caché au survol à côté de gestes visibles.
- 02/12 : « C'est toujours du call du Mer. 02/12, pourquoi le mettre à chaque fois ? », « je voudrais avoir dans
  l'objectif ou pas » à la place de « À vérifier », « le vérifier sert en fait mais plus subtil », et le crayon après
  validation « comme avant, au survol ». Fait : le call n'est nommé sur chaque carte que si les termes viennent de
  plusieurs calls (sinon le passage lui-même ouvre la transcription) ; en tête de carte, « Dans l'objectif » / « Hors
  objectif : … » (`ObjectiveCheckBadge`, `objectiveCheckTone`) ; « À vérifier » devient l'état en bas à gauche (point,
  comme « Notre proposition »), les trois icônes à sa droite ; crayon des cartes vérifiées revenu en haut à droite au
  survol. **À retenir** : une information identique sur toutes les cartes se dit une fois ; la place forte de la carte
  (en tête à droite) va à ce qui aide à décider (l'objectif), l'état de travail reste discret en bas.
- 02/12 : « Pourquoi certains titres sont plus grands et gras que d'autres ? » puis « harmonise les titres ». Les valeurs
  des termes avaient trois tailles (chiffre en grand, mots en lecture, répartition en petit). Fait : `FactCard` (prop
  `text` retirée), `TermProposalCard` et `TermShareList` à une seule taille, lecture en gras, sans chiffres à chasse fixe.
  **À retenir** : dans une grille de faits de même poids, une seule taille de valeur ; et `tabular-nums` passe ici en
  police à chasse fixe (Geist Mono) : à réserver aux colonnes de chiffres d'un tableau.
- « J'aime beaucoup le design de cette modale [fiche d'une facture de Midday] : moins de contours entre les infos, des
  contours seulement pour séparer les choses » : les fiches de Finance mettaient un filet sous chaque fait
  (`SheetFacts`) alors que la fiche de référence du Réseau n'en met aucun. Fait : `SheetFactBlocks` (lignes
  « icône · libellé · valeur » de la fiche du Réseau, en blocs titrés), gestes sous le montant, `SheetFacts` supprimé.
  **À retenir** : la hiérarchie se fait par l'espace et les titres de blocs ; un trait sépare des groupes, jamais deux
  lignes d'un même groupe (hors tableaux, où le filet aide à suivre une ligne).
- 02/12 : « À quoi ça sert de savoir si c'est leur proposition ou la nôtre ? » : un seul état « Proposition » à l'écran
  (la base garde le côté). « Le deal memo devrait être dans un composant document » : la direction le valide sur sa carte
  `DealMemoDoc`. « Je veux des traits de séparation » : `MemoTermsCheck` filet entre chaque terme. « Enlève le À valider,
  il ne peut que le valider » : pas de pastille d'état quand le lecteur est celui qui décide (`withStatus={false}`).
  **À retenir** : un état qui redit le titre de l'étape est du bruit ; une liste de termes se lit en lignes séparées.
- « Enlève toutes les icônes "lu par IA" » puis « enlève tout "Lu sur… à vérifier" quand on crée une facture ou une
  dépense » (proto « Facture d'abord ») : chaque valeur lue dans le PDF portait une étincelle et « Lu dans la facture »,
  la photo « Lu sur la photo, à vérifier », et les valeurs étaient surlignées sur la page. Fait : plus aucun marqueur,
  les valeurs sont simplement là, modifiables ; seul l'écart avec ce qui était prévu reste (« Prévu 8 000 € »), parce
  que c'est une information sur l'argent, pas sur la machine. **À retenir** : dans un formulaire de création
  pré-rempli depuis un document, on ne dit pas d'où vient chaque valeur ; le document affiché à côté suffit à vérifier.
- 02/12 : « Même validé je voudrais pouvoir le modifier, un bouton menu … où on peut voir, télécharger et modifier, et
  supprime Rédigé par …, mets juste validé. » Fait : `DealMemoDoc` = nom, puis son état en point (« ● Validé »), « ⋯ »
  (`DealMemoMenu` : Voir, Télécharger, Modifier → confirmation, le memo revient en négociation et la version suivante
  repart à la direction, `reopen_deal_memo`). **À retenir** : sur une carte document, les gestes secondaires vont dans
  « ⋯ » ; un objet validé reste modifiable, la modification repart en validation (VISION-UX règle 14).
- 02/12 : « Je voudrais que le DG puisse envoyer le deal memo mais seulement depuis les … » et « je devrais pouvoir ajouter
  un email ou écrire le mail sans mail, et après l'avoir écrit on demande si on l'enregistre dans le deal ». Fait :
  « ⋯ › Envoyer » pour la direction (le même formulaire en modale, « Maintenant » reste l'attente) ; « À » toujours
  modifiable, vérifié à l'envoi ; après un envoi vers une adresse nouvelle, « Enregistrer <adresse> dans le deal ? »
  (contact mis à jour ou créé et lié, jamais en silence). **À retenir** : un geste de secours d'un autre rôle va dans
  « ⋯ », pas dans « Maintenant » ; un manque (pas d'adresse) se comble dans le formulaire, pas par un renvoi ailleurs.
- 04/12 : « Quand on est sur une page je voudrais avoir une flèche pour retourner à la page d'avant (que dans les pages où on
  rentre : Stratégie, Juridique d'un son, etc.). » Fait : la flèche en bouton contour avant le titre (`BackLink icon`, prop
  `back` de `ProjectHeader`) sur toute page d'objet du Marketing (`ObjectPage` : Stratégie, Direction créative, une action,
  Bilan) et sur « Projet » ou un son du Juridique d'un collectif (`LegalSonFrame`). Elle mène à la page parente (Marketing,
  liste des sons), pas à l'historique du navigateur ; une page un niveau plus bas (Dossier de presse) remonte à son étape.
  **À retenir** : une page où l'on entre depuis une liste ou une page d'accueil de module porte **une** flèche de retour
  avant son titre ; une page ouverte par la barre latérale n'en a pas.
- 04/12 : « Les boutons valider / demander des modifications devraient être en bas et il faudrait pas plutôt lui mettre en
  composant document à Claire Morel ? » (Brief de sortie du Marketing vu par la direction). Fait : la direction lit le Brief
  dans `BriefDocument` (sections « libellé | valeur », état en pastille, « Exporter en PDF » dans la tête), « Valider la
  stratégie » et « Demander une modification » (motif en modale, `ReasonForm`) sous la lecture ; après validation, la
  direction et la cheffe de projet lisent ce même document ; l'auteur qui écrit garde sa page. Les sorties sans date
  disent « Date pas encore fixée » au lieu de « — ». **À retenir** : celui qui valide lit un document et décide **après**
  l'avoir lu ; les boutons de décision sont toujours sous le contenu, jamais en tête de page ; un champ inconnu se dit
  en mots, pas par un tiret.

## 04/12/2026 : la Planche du Marketing (Brief de sortie, puis page Marketing)

- Proto « Briefs moins algorithmiques », intention « Planche 3 » : « tout est bon […] tu peux coder ça pour le
  marketing ». Les lignes « libellé | valeur » du Brief de sortie faisaient « trop algorithmique, beaucoup de tableaux »
  (Sacha et Ibé). Fait : faits en cartes avec leur icône, Positionnement et Public en emplacements, actions posées sur
  un axe en J-n (voies par sortie, « À dater », zoom, glisser, panneau). **À retenir** : un plan dans le temps se pose
  sur le temps ; une liste triée par date cache ce qui tombe le même jour et ce qui reste à dater.
- « Quand on crée une nouvelle action on la voit apparaître à droite avec son nom qui change, la date, etc. » Fait :
  dès le type choisi, la carte apparaît en pointillé sur la planche et suit le panneau ; rien n'est écrit avant
  « Enregistrer ». **À retenir** : ce qu'on crée se voit à sa place pendant qu'on le remplit, pas seulement après.
- Icônes de la frise : en vue large seulement (la carte s'y réduit à l'icône et au J-n) ; en vue normale et rapprochée,
  le nom, sans icône. Pas d'interrupteur « avec / sans ». Nucleo Sharp seulement, pas de couleur par type. **À
  retenir** : une icône remplace un mot quand la place manque ; quand le mot tient, il suffit.
- « Tu ne mets pas le rétroplanning en frise ? » (page Marketing). Fait : la même planche, pour suivre (état de chaque
  action, « Aujourd'hui », un clic ouvre l'action, terminées à leur place avec une coche, plus de bloc « Terminées »).
  **À retenir** : un pattern adopté à un endroit vaut partout où le même objet s'affiche ; un seul composant, deux
  usages.
- « La modale de création action, je ne voudrais pas qu'elle ait d'ombre portée, je voudrais juste une nouvelle frame à
  droite qui s'ouvre. » Fait : `PageAside`, un cadre ancré à droite qui resserre la page (filet à gauche, surface de la
  page, ni ombre ni voile ni flou), la planche reste utilisable derrière ; en bas sur téléphone. **À retenir** : un
  panneau qui accompagne un espace de travail qu'on continue d'utiliser est un cadre ancré, sans ombre ni voile ; l'ombre
  et le voile sont réservés à ce qui interrompt.


## 04/12/2026 : le Dossier du Juridique d'un collectif en cartes

- Proto « Briefs moins algorithmiques », six présentations comparées sur « Questions sur les sons » et la
  Confirmation : « pour le juridique je veux des cards sauf pour les questions sur le projet qui seront des lignes ».
  Avant : des cadres de lignes « nom | rôle », « trop algorithmiques, beaucoup de tableaux » (Sacha et Ibé). Fait :
  chaque son avec sa pochette et ses invités, une carte par personne (initiales, nom, ce qu'elle fait), ce qui manque
  en pointillé (« Ajouter une personne », « Rôle à choisir », « Choisir l'accord »), les contrôles sur la carte ouverte
  seulement ; les questions du projet restent des lignes, la réponse lue en texte et rouverte d'un clic ; les règles du
  projet en cartes de faits. Captures : `.tickets/2026-12-03-juridique-marketing-cadrage/screens-juridique-cartes/`.
  **À retenir** : une personne ou un objet = une carte ; une réponse courte en oui / non = une ligne. Ce qui manque est
  un emplacement à sa place, jamais une cellule « À choisir » au bout d'une ligne.
- « Pour le rétroplanning je ne veux plus des boutons pour réduire/agrandir, à la place je veux un bouton planning ou
  liste pour lister les actions, je voudrais aussi pouvoir zoomer dézoomer en cliquant sur ou entre les dates et glisser
  d'un côté ou de l'autre. » Fait : « Planning / Liste » à la place des barres (gardé dans l'adresse), zoom en glissant sur
  l'axe (droite = agrandir, le jour appuyé reste sous le curseur, double-clic = vue d'ouverture). **À retenir** : un
  réglage se fait sur l'objet qu'il règle (l'échelle sur l'axe des dates), pas par des boutons à côté ; et un écran qu'on
  suit doit pouvoir se lire en liste : la forme graphique est un choix, pas une obligation.



## 04/12/2026 : aucune impasse après un échange, un mail honnête, le Brief de cadrage en cartes

- Stratégie du Marketing › Démarrer, après « Préparer un échange » : l'échange enregistré, la transcription faite, le
  compte rendu en échec (« Quota du fournisseur atteint ») et **un seul bouton, « Réessayer »**. « J'ai créé un call que
  je ne pouvais pas annuler pour commencer direct, si la transcription échoue je suis bloqué. » Fait : dans **chaque**
  module qui enregistre un échange (Cadrage, Stratégie, Direction créative, Production, Brief du Master, deals), «
  Annuler l'échange » à côté de « Enregistrer… » tant que rien n'est enregistré (retour au choix de départ), et «
  Continuer sans le compte rendu » à côté de « Réessayer » dès qu'une étape échoue (on arrive à l'étape suivante, vide
  de ce que l'échange aurait pré-rempli ; la transcription reste dans Notes). Deux composants communs
  (`components/calls/prep/`), plus une copie par module. Le message d'erreur dit « Le service d'IA est saturé pour
  l'instant », sans « fournisseur ». **À retenir** : aucune étape n'est une impasse ; chaque écran d'attente ou
  d'échec a une sortie qui ne dépend pas de la machine.
- « Quand le call de cadrage est fini, dans le mail c'est écrit qu'on donne les choses enregistrées mais c'était vide,
  et je voudrais aussi pouvoir skip cette partie. » Le brouillon du résumé disait toujours « Voici ce qui a été décidé. »,
  même sans rien de décidé. Fait : la phrase d'ouverture dit seulement ce que le message contient (« Voici ce qui en a
  été retenu. », « Voici la suite. », ou rien), et le résumé n'est plus proposé du tout quand le compte rendu n'a rien
  donné de gardé (`summaryHasContent`), dans le Cadrage, la Stratégie, la Direction créative, la Production et la page
  d'un call ; « Passer » à côté de « Envoyer aux participants » mène à l'étape suivante sans rien envoyer. **À
  retenir** : un mail n'annonce jamais un contenu qu'il n'a pas ; un envoi facultatif se passe d'un geste.
- « Pour le cadrage je voudrais qu'il soit en planche comme le marketing, là c'est rédigé alors que je ne le voulais
  pas. » La vue « Rédigé » (le Brief écrit en phrases, chaque valeur un mot cliquable) est retirée. Fait : la Planche du
  Brief de sortie — une carte par fait avec son icône, un emplacement en pointillé qui dit quoi y mettre, un facultatif
  vide derrière « + », la correction dans la carte (Entrée, Échap), l'équipe en cartes de personnes, les échéances sur
  l'axe des jours (la même planche que le rétroplanning, panneau à droite). Avec un échange réel, une valeur longue
  (contraintes en plusieurs phrases) prend deux colonnes ou la ligne entière, en graisse normale. **À retenir** : un
  Brief se lit en cartes de faits, pas en phrases ; une phrase cache la valeur dans le texte, une carte la montre et
  dit ce qui manque.


## 04/12/2026 : le Juridique d'un projet simple aligné sur le collectif

- « Juridique il y a encore des questions type IA ? » (Cadrage juridique d'un projet simple : PO posait une question
  à la fois, « Ce que PO a compris — Retirez ce qui est faux »), puis « ok lance » à la proposition d'aligner le simple
  sur le collectif. Fait : un seul modèle, Questions → Confirmation en cartes, mêmes composants, « titre » au lieu de
  « son » par les textes ; plus d'État des lieux ni de Plan d'action ; l'artiste principal d'un projet simple est une
  carte comme les autres (vrai contrat). Captures :
  `.tickets/2026-12-03-juridique-marketing-cadrage/screens-juridique-simple/` (`avant/`, `apres/`). **À retenir** :
  deux variantes d'un même parcours se paient deux fois (deux écrans à apprendre, deux codes à tenir) ; une différence
  métier (l'artiste du label ou non) se dit sur une carte, pas par un autre parcours. Et une question déjà réglée par
  les données n'est jamais posée par une IA : c'est un formulaire pré-rempli.

## Une personne, une carte, un état (Juridique « Accords », 05/12/2026)

- **Le retour** (audit du 04/12, décidé par Sacha le 05/12) : la même personne avait quatre états à quatre endroits
  (« Décider l'accord » et « Attend la fiche » dans Accord, « Créer le lien » dans Fiches, un cadenas dans la
  Répartition, « Validée » dans Prêt pour la sortie), dont deux se contredisaient. Le découpage du code (une étape par
  démarche) était devenu l'écran. **À retenir** : on regroupe par ce que la personne suit (des gens), pas par la
  structure des données ; une carte dit l'état de l'étape qui presse, une seule fois, avec le geste en tête ; les
  autres parties se lisent en une ligne dans la carte ouverte. Un état calculé se dit avec les mêmes mots partout
  (liste des sons, carte, Prêt pour la sortie). Et un écran verrouillé se lit, il ne montre aucun contrôle grisé.

## Un call, une séance, le plan : une sortie à chaque attente (05/12/2026, retiré de l'app les 07-08/12)

- **Audit « Calls, sessions, plan »** (`.tickets/2026-12-04-audit-parcours/calls-sessions-plan/`, Sacha : « prends les
  décisions logiques »). Trois impasses venaient de la même erreur : l'écran attendait que tout soit fait avant d'offrir
  la suite (un échec n'offrait que « Réessayer », une action qui n'était pas une tâche bloquait la clôture, un call
  jamais enregistré restait « À enregistrer »). **À retenir** : chaque échec a deux sorties choisies selon sa cause
  (réessayer quand le service est saturé, un autre fichier quand rien n'est audible, et toujours « continuer sans ») ;
  chaque élément à traiter a un « Pas une tâche » / « Passer » ; la clôture est toujours possible, ce qui reste est dit
  au-dessus du bouton, jamais à la place du bouton. Un formulaire qui crée un objet d'une liste s'ouvre à côté de la
  liste (panneau ancré) et y dessine l'objet en pointillé pendant qu'on le remplit.

## Le parcours Marketing après le Brief : rien qui dise « à faire » sans le geste (05/12/2026)

- **Le retour** (capture de Sacha, « qu'est-ce que je dois faire ici ? ») : la Fiche montrait le nom de la cheffe de
  projet en rouge, sans bouton, tant qu'un autre module n'était pas démarré. **À retenir** : un écran qui dit « à vous »
  porte le geste ; si le geste dépend d'un autre module, c'est le code qui ouvre ce module au moment du geste, pas la
  personne qui doit deviner où aller. Une attente n'est jamais rouge.
- **Fiche en grille** : 15 lignes « libellé | valeur », « À faire » en rouge avant tout envoi, « Non renseigné ». **À
  retenir** : cartes de faits, emplacements en pointillé qui disent quoi y mettre, le rare derrière « + Ajouter », le rouge
  seulement après « Envoyer » ; une fois envoyée, la fiche se lit comme un document et se décide en bas.
- **Deux boutons texte au pied de chaque étape** (« Signaler un blocage », « Noter une information ») : rangés dans le
  « ⋯ » de l'en-tête, pour tous les modules à la fois.
- **Vérifier à l'écran avant d'empiler** : trois lots écrits sans les voir avaient laissé passer une erreur de
  compilation, une régression d'ordre (le devis attendait une étape rangée après lui) et un cache de vues qui servait
  l'ancienne frise. Un lot = code, compilation propre, parcours joué, puis le suivant.

## Plusieurs gestes sur un écran : rangés, nommés, en tête (Master, 05/12/2026)

Quand la personne a plusieurs choses à faire sur une étape (dossier fermé, question, tarif), elles viennent **en tête,
dans l'ordre où elles comptent**, chacune une carte avec son bouton, « 3 choses à faire » au-dessus ; ce qui n'est que
du suivi (tarif engagé, lien, échanges) passe dans un panneau ancré. L'attente nomme la personne réellement attendue,
une seule fois. Un choix ne s'enregistre jamais au clic sans geste (« D'où part » : gardé avec le fichier).

## Plusieurs propositions de PO : une à la fois, un clic chacune (07/12/2026)

- **Le retour** (test du budget depuis un Excel : « je dois relire et valider 8 demandes ») : huit formulaires ouverts
  l'un après l'autre pour huit lignes déjà lues dans le tableau. Un premier essai, « Enregistrer les 8 » d'un seul clic,
  a été écarté aussitôt : « s'il y a des choses à valider, c'est une par une ». **À retenir** : quand l'IA propose
  plusieurs objets d'un coup, une seule carte les montre un à la fois (« Proposition 3 sur 10 »), chacun avec
  « Valider » (un clic, sans formulaire) et « Modifier » (le formulaire) ; la suivante vient seule. Jamais un formulaire
  obligatoire pour accepter ce qui est déjà juste.
- **Puis, le même jour** : « je veux presque pas de validation ». **À retenir** : quand l'utilisateur demande d'ajouter,
  ce qui est complet et vérifié par le code est fait tout de suite, et dit (une carte « 17 ajouts enregistrés », un lien
  chacun) ; seuls les doutes (montant introuvable, nom approché) restent à valider, un par un. Demander une validation
  pour ce qui ne pose aucune question, c'est faire travailler la personne pour rien.
- **Le tableau dans la réponse de PO** : « un peu trop de gras ». Pas de gras dans les cellules d'un tableau
  (`AnswerTable`) : la colonne distingue déjà le nom, l'en-tête garde son style. Et la réponse ne recopie pas en tableau
  ce que la carte sous la réponse montre déjà.

## L'input d'un chat : petit, et le fil en fondu (07/12/2026)

- **Le retour** (capture de la conversation avec PO, un tableau coupé net par l'input) : « dans un chat l'input doit être
  plus petit et comme dans la nav on doit avoir un dégradé pour que ce soit plus fluide ». **À retenir** : au pied d'une
  conversation, l'input fait une ligne et ses boutons (`AssistantComposer compact`), la place va aux réponses ; tout fil
  qui défile passe en fondu au bord qui en cache (`FadeScroll`, même fondu que la navigation), jamais une coupure nette.

## L'assistant regarde avant, et demande dans une fenêtre (07/12/2026)

- **Le retour** (budgets validés, puis « Un budget porte déjà ce nom », coincé ; dépenses réimportées en double) : « il
  doit réfléchir et regarder avant ». **À retenir** : avant d'écrire, l'outil lit ce qui existe ; ce qui est déjà là
  est dit (« Déjà là »), jamais une erreur qui bloque, jamais un doublon. Un bouton qui peut être recliqué (rechargement,
  second essai) ne fait rien de plus la deuxième fois.
- **Les questions** : « s'il a des questions, il doit les poser comme Claude ou Orca, avec la fenêtre qui remplace le
  chat ». **À retenir** : une question de l'assistant prend la place de l'input, avec ses réponses en boutons et une
  réponse libre ; jamais une question noyée dans un paragraphe, jamais une liste d'étapes à faire à la main.

## Cinq retours sur le proto du parcours Marketing (Sacha, 07/12/2026)

- **Pas de case à cocher pour prouver qu'on a lu** : un devis se lit comme un document (son total, l'écart au budget prévu
  calculé par le code) ; on l'envoie ou on demande une révision. Un dépassement s'écrit sous le document, sans bloquer.
- **L'écran ne promet que ce que l'app fait** : l'app ne programme rien sur YouTube ou TikTok, le bouton dit « C'est
  programmé » (on déclare) ; ce dont le geste a besoin (plateformes, fichier) se lit à côté, avec « Télécharger ».
- **Un objet n'est pas une personne** : une retombée est une parution, avec l'icône de presse, jamais une pastille
  d'initiales ; une playlist, une plateforme aussi.
- **Partir des faits du métier** : un pitch se dépose par plateforme, chacune avec son délai ; un curateur ne prend qu'un
  titre sorti. Un parcours infaisable dans la réalité (viser une playlist éditoriale) se refait, il ne se décore pas.
- **Un résultat se lit en ligne** : le chiffre sur la cible, une jauge neutre, vert et « Atteint » seulement atteint, jamais
  la couleur seule ; un composant commun (`ResultRows`).
- **Pas des cartes partout** (Sacha, 07/12/2026) : la carte n'est pas la forme par défaut. On choisit la forme d'après ce
  qu'on montre : des éléments de même nature qu'on parcourt ou compare = un tableau ou une liste ; des fichiers, des liens,
  des références = un rangement proche d'un explorateur de fichiers (nom, type, source, ouvrir / écouter) ; un visuel = son
  image ; un texte = du texte. La carte reste pour une personne, un objet ou un fait isolé. Exemple : les « Références »
  du Brief du Master (des titres de référence) sont une liste de fichiers, pas une carte de texte.

## Accords du Juridique : la rangée ne bouge pas, le détail en onglet dessous (Sacha, 07/12/2026)

Sacha a fait refaire la page « Accords » du proto, puis l'a validée :
- **Cliquer une carte ne l'agrandit pas.** La rangée reste en place ; la carte choisie devient un **onglet** relié au
  cadre du détail ouvert **sous la rangée** : même fond, la carte perd sa bordure du bas, **coins rentrants arrondis**
  (courbe concave au rayon des cartes, filet qui suit la courbe sans trait en double). Première et dernière carte :
  leur bord prolonge celui du détail en ligne droite. Pas de contour bleu.
- **Le détail ne répète rien de la carte** (ni nom, ni rôle, ni état) et se lit comme un document : une ligne par
  fait écrite en phrase, puis l'objet sur lequel on agit, la décision tout en bas ; plus de petits libellés gris ni de
  filets ; un seul niveau de cadre.
- **Moins de doublons** : le contrat se lit en entier tant qu'on l'écrit ou qu'on le décide, se replie une fois validé ;
  la ligne de l'accord disparaît quand le contrat est déplié ; « Échanges » retiré de l'écran.
- **Animation : le « Fondu »**, choisi parmi plusieurs : l'ancien onglet s'éteint pendant que le nouveau s'allume
  (≈ 200 ms, sans déplacement), le contenu arrive en fondu court, la hauteur suit sans claquer ; interruptible ; mouvement
  réduit = fondu court. Règle : `docs/DESIGN.md` « Rangée de cartes et détail en onglet » ; composant `CardTabs`.

## Le motif d'une décision se demande après le clic, jamais avant (finitions du Juridique, 07/12/2026)

Vu sur le contrat à valider : sous le document, un champ « Ce qu'il faut changer (une clause, ou une valeur à corriger
à sa source) » restait affiché en permanence, avec « Revient signé en tête de l'étape de Lina Haddad. » Le proto validé
dit l'inverse :
- **On lit, puis on décide en bas** : « Valider le contrat » (plein) et « Demander une modification » (contour). Le
  motif n'est demandé **qu'après le clic** sur le geste qui en a besoin, dans sa fenêtre (`ReasonForm` ;
  `DecisionPanel reasonInDialog`), obligatoire, en rouge seulement après un essai.
- Pas de phrase qui explique où la réponse revient : c'est écrit « pour la machine ».
- Même règle partout dans le Juridique : refuser un modèle, redemander ce qui manque à une fiche (le message
  pré-rempli s'ouvre dans la fenêtre), dérogations, réponses de la SACEM.
- **L'en-tête d'un document dit sa nature et sa version** (« Contrat d'artiste · v1 »), jamais le nom du fichier ni
  celui de la personne que la carte dit déjà, et **son état en clair** (« À valider », « Modification demandée »,
  « Signé par Mona le 06/12 »).

## Plan du projet et Sessions studio : on garde l'actuel (07/12/2026)

- Plan du projet et Sessions studio : Sacha garde la version actuelle (07/12) ; on ne refait pas un écran qui marche pour
  le mettre en cartes. La proposition du 05/12 (cartes lancées avec leurs étapes, compte rendu de séance sur la page,
  liste en groupes) est sauvegardée dans `.tickets/2026-12-04-audit-parcours/calls-sessions-plan/`.

## Sessions : onglet « Toutes » par défaut, tableau groupable par état ou par mois (08/12/2026)

Sacha garde le tableau actuel des Sessions studio, ouvert sur « Toutes » (l'ordre des onglets ne bouge pas) et avec un
« Grouper » (Aucun, État, Mois) à côté de la recherche : en-têtes repliables dans le même tableau pour que les colonnes
restent alignées, tri et recherche dans chaque groupe, choix gardé dans l'adresse. Règle : grouper est une capacité
commune du tableau (`useGroupedRows`), pas un tableau à part ; une liste reste une liste, sans « Maintenant ».

## Calls : on garde l'actuel (08/12/2026)

- Calls : Sacha garde la version actuelle, plus simple à lire (08/12) ; on améliore l'existant par petites touches, on ne
  le refait pas. La page d'un call en frise, le formulaire unique, « Pas une tâche » et la clôture toujours possible du
  05/12 sont sauvegardés dans `.tickets/2026-12-04-audit-parcours/calls-sessions-plan/` (`proposition-calls-notes.patch`).

## Deals : trop d'information, un bandeau par deal (09/12/2026)

- **Ce que Sacha a dit** : « Pour la partie deals, est-ce qu'il n'y a pas trop d'info ? », puis « il n'y a pas une
  version différente qu'on pourrait faire pour les groupes ? », puis, sur le proto : « code la version recommandée mais
  je voudrais le titre du projet dans une nouvelle colonne, c'est mieux non ? ».
- **Ce qui n'allait pas** : cinq bandeaux pour sept deals, dont trois pour un seul deal ; trois compteurs à pastille
  après le titre, qui répètent la colonne « Étape » ; le projet d'un deal isolé en sous-ligne grise.
- **Fait** : bandeau seulement pour un projet d'au moins deux deals, les autres réunis sous « Autres deals » ; résumé du
  projet posé sur les colonnes (« 4 accords sur 5 » sous « Étape », la date sous « Échéance ») ; projet dans sa colonne.
  Le suivi par projet demandé par Ibé pour PDS MIC (02/12) reste.
- **À retenir** : un bandeau de groupe se mérite à deux lignes ; un résumé de groupe est un chiffre sous sa colonne, pas
  une suite de compteurs ; ce qu'un bandeau disait d'une ligne seule prend une colonne (« un fait par colonne »), pas une
  sous-ligne. Règle dans `docs/DESIGN.md`, « Bandeau de groupe ».

## 15/12/2026 — « Nouveau projet » d'un collectif : des sons et des artistes, pas qui participe à quoi

- **Ce que Sacha a dit** : « à quoi sert le bouton plus sur un son ? et pourquoi je peux enlever un artiste d'un son ?
  je trouve ça extrêmement bizarre comme interaction », puis « on invite les sons, ça invite les artistes
  automatiquement sur le son. Je pense pas qu'on doit pouvoir modifier les personnes dans un son depuis cette page,
  elle n'est pas faite pour ça ».
- **Ce qui n'allait pas** : chaque son était une carte avec « + Invité » et des puces ✕ pré-remplies par le Catalogue ;
  on ne voyait ni d'où venaient les noms ni qu'une puce ouvre un deal ; le formulaire refaisait en petit les gestes de
  « Titres ». « Invité sans son », lien caché sous les cartes, était le chemin principal d'un vrai PDS Mic.
- **Fait** : les sons choisis sont des cartes en lecture seule, leurs crédités écrits dessous (« feat. Mona Lys,
  Aya Nour »), seul ✕ = retirer le son ; un champ « Artistes invités » à part (« + Artiste ») pour les artistes sans son ;
  un artiste qu'un son amène n'y est pas proposé (« Mona Lys vient avec Orage lent. ») ; le champ « Sélection
  d'artistes » n'apparaît plus quand il n'y a aucune sélection.
- **À retenir** : un formulaire de création fixe le périmètre (quoi, qui), il ne gère pas les relations entre eux :
  ça se fait sur la page de l'objet créé. Ce que l'app met d'office se montre en texte, avec sa conséquence, pas en
  puces modifiables qu'on croit avoir choisies.

## 15/12/2026 — « Caler le call » d'un deal : rien de ce que la page dit déjà

- **Ce que Sacha a dit** : « il y a des infos inutiles : Avec Élise Fabre et le manager de l'artiste. autre horaire,
  Où en est le deal · Étape : À contacter dans l'ordre du jour ».
- **Ce qui n'allait pas** : une phrase sous le titre qui redit qui participe (les invités sont dans le formulaire) ;
  un point d'ordre du jour qui redit l'étape du deal (sur la page, en tête) ; un bouton « Autre horaire » à côté des
  créneaux libres, qui sont le choix.
- **Fait** : phrase et point retirés ; l'ordre du jour ne garde que les termes à négocier (« Tous les termes sont
  confirmés. » quand il n'en reste aucun) ; les créneaux libres seuls, les champs jour et heures seulement quand ses
  créneaux n'ont pas pu être lus.
- **À retenir** : un dialogue ne redit ni ce que la page derrière affiche ni ce que ses champs montrent ; une sortie
  de secours (« Autre horaire ») ne s'affiche que si le chemin normal échoue.

## 15/12/2026 — Deal en Négociation : « Maintenant » suit la négociation, pas le deal memo

- **Ce que Sacha a dit** : « on veut direct cliquer sur le deal memo, alors qu'on doit faire la négociation, et déjà on
  dirait que le deal memo n'est pas lié avec la négociation alors que si ».
- **Ce qui n'allait pas** : à l'entrée en Négociation, aucun terme écrit, « Maintenant » proposait déjà « Rédiger le deal
  memo » et son bouton d'envoi, qui répondait par une erreur rouge ; rien ne disait que le memo est fait des termes de la
  section Négociation juste dessous.
- **Fait** : tant qu'aucun terme n'est écrit, « Négocier les termes » et « Définir les termes », qui mène à la section ;
  dès un terme écrit, « Rédiger le deal memo » avec « Il reprend : Part du master, Crédits. » au-dessus du bouton.
- **À retenir** : « Maintenant » propose le geste faisable maintenant, jamais un geste qui ne peut que répondre par une
  erreur ; quand un objet est fait d'un autre (le memo des termes), le dire en données (la liste), pas en phrase.
- **Suite (même jour)** : « je suis déjà sur la page, je voudrais que quand je clique dessus ça me montre la zone en
  bleu ». Un bouton de « Maintenant » qui mène plus bas sur la même page fait défiler **et** entoure la zone de bleu un
  instant (`showZone`), au lieu d'un simple saut d'ancre où l'œil cherche ce qui a bougé.

## 15/12/2026 — termes d'un deal : pas d'état à choisir, une erreur une seule fois

- **Ce que Sacha a dit** : l'« État » d'un terme (Proposition / Confirmé / À définir) ne sert à rien, ce qui confirme
  l'accord c'est la réponse de l'autre partie au deal memo ; dans le formulaire d'un split, « La répartition doit faire
  100 % : il manque 50 % » apparaissait sous le champ **et** dans un encadré rouge ; les splits auteur-compositeur
  bloquaient à 50 % alors qu'au deal on ne connaît ni le beatmaker ni les autres auteurs (réponse d'Ibé : spec du 15/12).
- **Ce qui n'allait pas** : un choix sans effet demandé à chaque terme et affiché en pastille partout ; le même message
  d'erreur deux fois ; un formulaire qui exigeait toute la répartition d'une œuvre qui n'existe pas encore.
- **Fait** : plus de champ « État » ni de pastille d'état (cartes, memo, PDF, ordre du jour) ; un terme est écrit ou vide,
  « Effacer le terme » le vide ; l'erreur d'un split dite une fois, sous le champ (le `FormMessage` ne compte les manques
  que s'il y en a plusieurs) ; « Droits d'auteur et édition de l'artiste » ne demande que la position de l'artiste, le reste
  « Non attribué » calculé, jamais bloquant sous 100, les points de trop dits exactement au-dessus.
- **À retenir** : un champ qu'aucun calcul ni aucune décision n'utilise n'a pas à être demandé ; une erreur se dit à un
  seul endroit, sous le champ en faute ; un formulaire ne demande que ce qu'on peut savoir au moment où on le remplit.

## Juridique : une page changée, les autres oubliées (17/12/2026)

- **Ce que Sacha a dit** : « Questions sur les sons » passée en lignes, la Confirmation restée en cartes : « pourquoi la
  page confirmation n'a pas le même design ? […] faut que ça soit le même design partout », y compris « Prêt pour la
  sortie » et les pages des sons. Aussi : le titre d'une question calé en haut de sa ligne, pas centré sur les pastilles.
- **Ce qui n'allait pas** : un pattern changé sur un seul écran d'un parcours ; deux pages voisines du même dossier qui ne
  se ressemblent plus.
- **Fait** : Confirmation, Règles du projet et « Prêt pour la sortie » en lignes (`PersonLine`, `RuleLine`, `BlockCard`
  en ligne, `ControlLines` en deux colonnes) ; libellé centré sur la hauteur d'une pastille.
- **À retenir** : changer le design d'une étape = changer toutes les étapes du même parcours dans le même lot, et le
  vérifier écran par écran avant de dire que c'est fini.


## Juridique, panneau d'une personne : la même chose dite trois fois (17/12/2026)

- **Ce que Sacha a dit** : « Rôles sur le projet / Nom d'artiste / E-mail ne sert à rien, on a déjà toutes ces infos » ;
  « pourquoi le mail est aussi éloigné du À » ; « à quoi sert le bouton Relancer ? il est perdu » ; « beaucoup de
  répétition » ; « c'est écrit à compléter mais je ne peux rien faire » ; SACEM : « gros problème de répétition, plus
  bouton disabled » ; un nom seul en bas de page.
- **Ce qui n'allait pas** : chaque bloc (participation, contrat, deal, fiche, lien) porte son statut et ses gestes, donc
  la même information revient ; un geste en double hors de sa carte ; ce qui bloque dit après un long texte ; un bouton
  grisé à côté d'un cadenas qui dit déjà pourquoi ; une valeur sans libellé.
- **Fait** : bloc des faits connus retiré avant le mail ; colonne des libellés du mail à 6 rem (`--fact-label-w`) ;
  « Relancer » seulement dans la carte du lien, en contour avec son icône, « Nouveau lien » en texte avec la sienne ;
  « Envoyer par e-mail » dans le « ⋯ » d'un lien jamais envoyé ; ce qui manque au contrat en tête ; `**titres**` du modèle
  rendus en gras ; SACEM verrouillée : le cadenas seul, sans bouton grisé ; « Responsable : … » ; icône du deal.
- **À retenir** : une information à un seul endroit ; ce qui bloque se dit en premier, avec où le régler ; jamais de
  bouton grisé quand l'écran dit déjà ce qu'il attend ; une valeur a toujours son libellé.

## Choisir une personne, ordre des boutons, largeur d'une étape (17/12/2026)

- **Ce que Sacha a dit** : en ajoutant une personne à une question sur les sons, « quand on sélectionne, ça met la
  pastille directement dans la carte, donc c'est compliqué à modifier » : le champ doit rester, la pastille venir à
  « Enregistrer » ; « Retirer de cette question » sur une personne qu'on vient d'ajouter → « Annuler » ; « à droite ou
  à gauche ? » pour toute l'app ; « pourquoi ça ne prend pas toute la largeur ? » (étape « Ce titre est-il déjà au
  Catalogue ? ») ; nommer un titre là où on lit « à nommer ».
- **Fait** : personne nouvelle = champ du Réseau qui reste modifiable, hors de la ligne jusqu'à « Enregistrer » ;
  « Annuler » (et Échap) remet la personne comme elle était ou retire celle qu'on ajoutait ; principal à droite en
  dernier, « Annuler » juste avant, destructif à part à gauche, dans `DialogFormActions` et partout ; l'étape audio
  : la question et la zone de dépôt sur toute la largeur, le nom et l'état côte à côte à leur taille (corrigé
  le même jour : la colonne de 768 px laissait un vide à droite) ; le h1 d'un son au Juridique se nomme sur place (`TitleHeading`).
- **À retenir** : un choix n'est posé qu'à l'enregistrement, jusque-là il reste un champ qu'on corrige ; « Annuler »
  et « Retirer » ne sont pas le même geste ; une page = une colonne, jamais deux largeurs l'une sous l'autre.

## Rétroplanning et Brief prêt (17/12/2026)

- **Ce que Sacha a dit** : le bouton « + Action » doit avoir la taille de « Planning | Liste » ; une fois le type
  choisi, revoir les huit types dans le formulaire, « il y a trop d'actions » : dire le type choisi (Clip) et pouvoir
  le changer ; une action en création ne se déplace pas sur la Planche comme les autres ; « Votre Brief est prêt »
  aligné à gauche avec l'en-tête, « Modifier » mal placé sous la carte.
- **Fait** : boutons de la barre de la Planche en taille normale (`PlancheBoard`) ; type en menu avec son icône
  (`TypeSelect`), les tuiles seulement au premier pas ; le brouillon se glisse comme une carte et son panneau suit ;
  l'écran du Brief relu calé à gauche, « Modifier » en petit bouton à icône en haut à droite de la carte
  (`BriefSheet onEdit`, Cadrage et Brief de sortie).
- **À retenir** : un choix déjà fait se montre seul, changeable, pas la liste entière ; une action sur un document
  se pose sur le document ; tout objet visible sur un axe se manipule pareil, brouillon compris.
- **Suite (même jour)** : la frise du rétroplanning sous le Brief lu comme document, « pas ouf ». **Fait** : dans le
  document, le rétroplanning est une section de la fiche (titre comme « Décidé au Cadrage », une ligne par action
  dans l'ordre des dates, `BoardList flush` via `BriefPlanningRead`) ; la frise reste pour écrire et suivre le plan.
  **À retenir** : un document se lit, il ne se manipule pas ; pas d'outil (zoom, bascule de vue, légende) dans une
  page à lire.

## Juridique : une carte par objet (17/12/2026)

- **Ce que Sacha a dit** : choisi la variante « Proposé v2 — cartes » du panneau d'une personne ; « le fond est très
  clair » ; garder le filet sous l'en-tête d'une carte, comme la carte du lien.
- **Ce qui n'allait pas** : des blocs empilés (participation, « Le contrat se prépare… », deal, faits, mail, lien) qui
  disaient chacun l'état ; des fonds de plus en plus clairs, cadre dans cadre ; l'e-mail et le lien séparés de la fiche
  qu'ils envoient.
- **Fait** : trois cartes à plat, Fiche de renseignements, Contrat, Deal (`DocumentCard` + `badge`), chacune son état,
  son geste, son « ⋯ » ; la carte du geste du moment en tête, seul bouton principal ; l'e-mail dans la carte Fiche, le
  lien à sa place une fois envoyée, « Validée le … » repliée ; le contrat lu dans sa carte (texte qui défile), ce qui
  manque en tête, « Modifier la rémunération » dans son « ⋯ », l'envoi et la signature dans la carte ; détail en contour
  sur un seul fond (`--doc-card-bg`, `--doc-head-bg`, plus de `--tab-item`).
- **À retenir** : un objet = une carte, son état dit une fois, en pastille ; ce qu'on envoie est dans la carte de ce
  qu'on envoie ; dans un cadre qui a déjà son fond, les cartes sont en contour, jamais un fond de plus.


## Juridique : plus de point « Dossier » une fois confirmé (17/12/2026)

- **Ce que Sacha a dit** : « Questions enregistrées, dossier confirmé : j'ai jamais vu un design aussi moche […] je vois
  pas la différence avec dossier confirmé, c'est littéralement la même chose. Pour moi ça sert à rien. »
- **Fait** : une fois le dossier confirmé, Questions et Confirmation quittent la frise (projet simple et « Projet » d'un
  collectif) ; corriger les réponses passe par le « ⋯ » de l'en-tête (« Modifier les questions sur les sons »,
  `DossierMenu`) ; l'ancienne adresse `/legal/dossier` ouvre l'entrée du Juridique.
- **À retenir** : une étape finie ne reste pas à l'écran pour dire qu'elle est finie (pas d'historique, Ibé 23/11) ;
  le geste rare qui la rouvre va dans le « ⋯ ».


## Deal : la négociation, « on sait pas quoi faire » (17/12/2026)

- **Ce que Sacha a dit** : « Cette page deals avec le maintenant, négociations et convenu, on sait pas quoi faire. » Puis,
  sur le proto : le slider de l'objectif sous son libellé, la fourchette en badge à côté (« je veux un badge, pas une
  bulle »), qu'on puisse le déplacer ; la modale d'un terme centrée (« le panneau à droite éloigne le curseur ») ; un
  composant qui ne prend que la largeur de son contenu ; le rôle de l'artiste pas en segments sur deux lignes.
- **Fait** : « Maintenant » met « Définir les N termes restants » en principal tant qu'il en reste, l'envoi du memo en
  contour ; « Convenu » et « À définir » deviennent une seule liste de lignes (« 1 terme défini sur 9 ») ; « Ajouter un
  terme » sous la liste ; l'objectif en badge + slider déplaçable ; `TermDialog` centré.
- **À retenir** : le bouton principal est le geste qui fait avancer, pas celui qui conclut trop tôt ; une même chose
  (les termes) vit dans une seule liste, pas en trois blocs avec trois façons d'en ajouter un ; plus de quatre options
  = liste déroulante ; un sélecteur segmenté épouse son contenu.
- **Correctif (même jour)** : « Toujours pas la même taille, fais attention aux détails » : le nom était un `Input`
  brut (32 px) à côté d'un `OptionSelect` (40 px). **À retenir** : un champ de formulaire passe toujours par `Field` /
  `OptionSelect`, jamais un `Input` nu, pour que deux champs voisins aient la même hauteur.


## Point fermé : un état vide, pas un bandeau bleu (17/12/2026)

- **Ce que Sacha a dit** : sur la Répartition fermée, « la carte de bleu pour dire que c'est pas [ouvert] », des boutons
  « chelou » sous le texte, et les cartes grisées dessous : « avoir des informations disable te sert pas à grand-chose ».
  Sur le proto : l'état vide en tirets, avec ce qui manque nommé ; la deuxième fiche en bouton secondaire, pas en lien
  souligné ; attention au gap.
- **Fait** : `StepPanel` verrouillé = `EmptyState` (cadenas, « Se débloque après : … », premier endroit en principal,
  les autres en contour), contenu de l'étape caché. Vaut pour tous les parcours.
- **À retenir** : ce qui ne se fait pas encore ne s'affiche pas ; un point fermé dit ce qu'il attend et mène où
  l'obtenir. Le bleu n'annonce pas un blocage.
- **Second passage, même jour** : « C'est grave pas clair […] il y a trop d'informations, on ne comprend rien. » Retirés :
  la valeur et le verdict répétés dans l'objectif, le compteur « N termes définis sur M », les citations du call sous
  chaque terme, « À définir » à côté de « Définir », le deal memo déplié qui recopiait la liste. **À retenir** : une
  information s'affiche une fois, là où on agit dessus ; un badge seulement quand il faut regarder (« Hors objectif »),
  jamais pour dire que tout va bien.
- **Troisième passage** : « En fait je préfère l'ancienne version avec les cards […] on remet comme avant. » Retour aux
  cartes, sans l'encadré d'objectif ni le titre « Négociation » (« négociation, puis un autre titre, ça fait
  beaucoup ») ; « À définir » en grandes cartes en pointillés (« elles sont cachées ») ; valeurs plus grandes.
  **À retenir** : améliorer l'existant par petites touches plutôt que refondre (déjà noté le 07-08/12) ; un titre de
  section qui répète la frise est de trop.

## Répartition : une liste d'ayants droit (17/12/2026)

- **Ce que Sacha a dit** : choisi « Proposé v3 — Répartition » ; « les cartes ont un fond, c'est important » ; supprimer
  la case « Instrumental, pas de paroles » ; « Ajouter une personne » à droite du titre ; pas de croix pour retirer ;
  « nous on a pas de couleur » (ni avatar teinté, ni barre multicolore).
- **Ce qui n'allait pas** : quatre sections (paroles, musique, parts, éditeurs) qui faisaient chercher la même personne
  à quatre endroits ; une case qui demandait ce que le code sait déduire ; des croix à côté des champs.
- **Fait** : une carte par créateur (ou par créateurs d'un même éditeur), l'éditeur une fois dessous en retrait, la part
  sur la ligne ; instrumental déduit (personne aux Paroles) ; « Retirer de la répartition » dans le « ⋯ » ; total en grand,
  barre d'une encre, rouge seulement pour le trop ; brouillon et envoi depuis l'écran ; la même liste en lecture, avec
  la pastille de chacun.
- **À retenir** : une personne = une ligne, tout ce qui la concerne dessus ; ne jamais demander ce qui se déduit ; une
  couleur dit un état, jamais « qui ».
- **Suite (même jour)** : sur la page Marketing, cliquer une action ouvrait un panneau, puis « Ouvrir l'action » :
  « c'est pas bizarre ? ». **Fait** : un clic sur une carte ouvre l'action pour tout le monde ; le glisser et les flèches
  déplacent ; la date à la main est dans « ⋯ › Changer la date » de la page de l'action (choix de Sacha,
  `ActionDateGesture`). **À retenir** : le clic va au geste le plus fréquent ; un réglage rare va dans le « ⋯ ».

## 21/12/2026 : Bulletin SACEM épuré (proto)

- **Contexte** : proto « Épurée » du formulaire SACEM, qui retire libellés et paragraphes d'aide.
- **Ce que Sacha a dit** : « il y a quand même beaucoup de problèmes de design, déjà le texte n'est
  pas bien aligné sur la droite, et il y a beaucoup de traits ».
- **Ce qu'il voulait dire** : les éléments de droite ne tombaient pas au même bord. La source et
  « Confirmer » étaient à droite sur certaines lignes et absents sur d'autres, et un « Modifier »
  invisible gardait sa place. Un trait sous chaque ligne et sous chaque rangée du tableau hachait la
  page.
- **Ce qui a été fait** : la version v2 du proto pose une seule grille (libellé, valeur, action), dont
  la colonne d'action a une largeur fixe et est alignée à droite. La source passe sous la valeur. Les
  lignes ne sont plus séparées par des traits : les blocs sont séparés par l'espace, et la
  hiérarchie vient des titres de bloc.
- **Suite, sur la v2** : « je n'aime pas, c'est pas clair, en plus pourquoi il y a des lettres en
  majuscules ». La grille libellé / valeur / action ne se lisait pas comme un formulaire, et les titres
  de bloc étaient en capitales. La v3 est donc un formulaire classique en une colonne, sur le modèle de
  Booking.com et de Teachable (Mobbin) : le libellé au-dessus du champ, des titres en minuscules,
  aucune capitale décorative.
- **Suite, sur l'écran codé** : des questions sur des captures (« c'est normal ça ? », « pourquoi
  c'est gris ? », « le contrat est vide, c'est normal ? », « c'est ça les contrats ? »), puis « les
  inputs et les sélecteurs ne prennent pas toute la place, […] c'est bizarre ». Les problèmes :
  - des radios natifs gris dans le thème sombre ;
  - « Repris de : Titre » qui ne disait rien ;
  - des champs facultatifs vides mêlés aux valeurs reprises ;
  - des participants et des catégories dans des cadres gris, l'un dans l'autre ;
  - une bonne nouvelle (« parts reprises ») dans un encadré d'alerte ;
  - le contrat d'édition signé affiché comme une case vide à confirmer ;
  - « Total : 100 % » en chasse fixe ;
  - un formulaire limité à `max-w-2xl` dans une carte pleine largeur.
- **Ce qui a été fait** :
  - le radio de `ChoiceCards` est dessiné, avec un anneau `--border-field` qui devient
    `--selection` quand il est coché, partout dans l'app ;
  - la source est nommée « Fiche du titre » ;
  - les champs facultatifs vides vont dans un bloc « Autres informations » ;
  - aucun cadre dans le bulletin : les blocs sont séparés par l'espace ;
  - les provenances sont une ligne grise ;
  - le contrat signé est nommé, avec un lien, sans « Confirmer » ;
  - les parts Phono tiennent en une ligne avec « Modifier » ;
  - les champs prennent toute la largeur de la carte.
- **Règle** : dans un document qu'on compose, les champs prennent la largeur de leur carte, sans
  colonne étroite au milieu d'une carte large. Une information n'est jamais dans un cadre dans un
  cadre. Un fait déjà réglé (un contrat signé) se lit, il ne se confirme pas.
- **Suite, le même jour** : « remets --surface-tint sinon on se perd » et « réduis la width du
  document et mets-le au centre ». Sans cadre, un participant se confondait avec le suivant : un
  groupe de champs qui se répète (participant, éditeur) garde son cadre teinté, ce sont seulement les
  lignes de lecture qui n'en ont pas. Le bulletin est centré en `max-w-3xl`, ses champs prennent toute
  sa largeur.
- **Règle corrigée** : un document qu'on compose est une carte de largeur de lecture, centrée, et ses
  champs la remplissent. Un groupe de champs répété garde son cadre `nestedCardClass`.

## Brief du Master : une feuille de lignes, les dates bien visibles (Sacha, 21/12/2026)

- **Retour** : « la page Master est trop compliquée, des cartes pas claires ; une feuille de lignes comme les autres
  pages ; les dates doivent bien se voir, une par ligne ».
- **Ce qui a été fait** : le Brief du Master est un seul document (`DocumentCard` + `FactRows`), comme le Brief de
  cadrage ; les cartes, le tableau des titres et la Planche des dates sont retirés. Les quatre dates ont chacune leur
  ligne (jour de la semaine et date en colonne, le Master final en gras puisque tout en dépend), sous un libellé
  « Dates ».
- **À retenir** : un écran de saisie de faits = des lignes qui s'ouvrent sur place, pas un mur de cartes ; ce qui se
  compare (des dates) s'aligne en colonne, une par ligne, jamais en une longue phrase.

## Brief du Master : des sélecteurs apparents, pas des lignes à cliquer (Sacha, 21/12/2026)

- **Retour** : la feuille de lignes est encore peu lisible, il faut cliquer une ligne pour découvrir comment la remplir ;
  « des sélecteurs directement apparents plutôt que de cliquer une ligne ». Références : Préférences de Snowflake et
  Propriétés de Productboard (libellé et phrase d'aide à gauche, contrôle déjà visible à droite). Proto « Sélecteurs » validé.
- **Ce qui a été fait** : le Brief du Master est en quatre sections (Personnes, Direction artistique, Livraison, Dates), chaque
  champ montrant son contrôle : bouton-menu avec recherche pour une personne, zone de texte, puces, pas-à-pas, champ date.
- **À retenir** : sur un écran de saisie, le contrôle d'un champ se voit sans rien déplier ; une ligne qui cache son
  contrôle derrière un clic oblige à deviner. Une feuille de faits à lire se garde en lignes ; un formulaire à remplir
  montre ses contrôles.

## Protos « Listes » et « titre d'un PDS Mic » : surchargés, puis « grand public » (Sacha, 30/12/2026)

- **Premier retour** (tableau de quarante dates, sept rangées de contrôles) : « impossible à comprendre », « trop
  d'informations, c'est illisible », « Sélections, je sais pas ce que ça veut dire ». Il autorise un proto à supprimer ou
  déplacer l'existant.
- **Deuxième retour** (téléphone d'abord, grandes images, presque plus de données) : « tu penses vraiment que c'est utilisable
  dans une application ? », « c'est d'abord desktop first, il faut que toutes les informations soient lisibles, seulement les
  informations nécessaires, on surcharge pas », « regarde les références » (Accordee, Revelator).
- **Ce qui a été fait** : repartir des vraies pages à 1440 px et des références du vault. Artistes : une liste est un onglet de
  plus (Accordee), recherche et bouton dans la barre du titre, cinq colonnes sur une ligne, barre d'actions quand on coche.
  Marketing d'un PDS Mic : plan commun en un bandeau, dix titres sur quatre colonnes (sortie, prochaine action, en plus),
  détail et ajout d'un clip dans le panneau de droite. En attente de son avis.
- **À retenir** : un proto de PDS OS est un écran de travail, à 1440 px, dans le style de l'app. Ouvrir Accordee et Revelator
  avant de dessiner. Montrer la prochaine chose à faire plutôt que toutes les dates ; le détail va dans le panneau.

## Liste des projets : le type se lit d'un coup d'œil (Sacha, 31/12/2026)

- **Retour** : « il faudrait rajouter le type de projet, si c'est un single, un PDS Mic ». La colonne existait, masquée sous
  1536 px, avec trois informations à la suite (« Musical », « EP », « Projet collectif »).
- **Ce qui a été fait** : une seule pastille, le format, dans la teinte du type, juste après Artiste et dès 1024 px ; Priorité
  passe à 1536 px. Le filtre Type propose les formats présents dans la liste.
- **À retenir** : ce qui distingue deux lignes au premier regard vient avant ce qui les qualifie. Une colonne masquée sur un
  portable n'existe pas pour l'équipe : vérifier à 1440 px.

## Pages liste : trop compliquées, à simplifier (31/12/2026)

- **Ce que Sacha a dit** : le bouton « Filtres » n'a pas besoin de texte, l'icône suffit ; « Sélections » (Artistes) et
  « Grouper » (Sessions studio) ne servent à rien ; sur une liste du Réseau les colonnes se resserrent et le filtre est à
  droite, « tout doit être du même côté » ; ajouter quelqu'un à une liste ne doit pas se faire au clic sans validation, et
  dans une modale centrée, l'actuelle est trop grosse ; pouvoir créer des listes sur la plupart des pages.
- **Ce que l'audit a trouvé** : page d'une liste et d'une sélection bridées à `max-w-5xl` (tableau de 958 px au lieu de
  1 144 à 1 440 px d'écran) ; largeur des colonnes dictée par le contenu (« Nom » : 290 px dans Réseau, 177 dans
  Artistes du Réseau, 192 dans une liste) ; trois ordres de barre d'outils pour le seul Réseau ; `AddPeopleButton` écrit
  à chaque clic, dans le panneau de droite.
- **Remplace** : « Grouper » des Sessions (demandé le 08/12/2026), une fois le lot codé.
- **À retenir** : une liste est une vue du même tableau (mêmes colonnes, même largeur, mêmes outils à la même place), pas
  une page à part.
- **Suite, sur le proto** : la rangée de listes sous les outils est refusée (« sur deux lignes ça fait bizarre, on a
  beaucoup d'informations au-dessus »). Sacha préfère le Réseau : ses listes en dossiers, puis le tableau entier que l'on
  trie par liste. **À retenir** : une seule ligne d'outils au-dessus d'un tableau ; les listes sont une entrée, pas une
  barre de plus. Codé le 31/12/2026.

## Fiche d'un contenu : un formulaire visible plutôt que des cartes à ouvrir (Sacha, 31/12/2026)

- **Retour** : la fiche « Contenus réseaux » en cartes pointillées n'est « pas forcément ultra claire » ; des questions comme
  au Cadrage, ou une liste de champs « vu qu'il n'y en a pas beaucoup » ? Proto des deux écrans côte à côte : « c'est
  extrêmement bien ».
- **Ce qui a été fait** : une colonne de champs déjà ouverts, enregistrés un à un, un seul bouton pour envoyer. Une fois
  envoyée, la fiche se lit en lignes.
- **À retenir** : quelques réponses courtes et indépendantes = un formulaire dont les contrôles se voient. Les questions une à
  une se gardent pour démêler ce qui a été dit (Cadrage, Brief de sortie). Une carte qu'on ouvre, remplit et enregistre seule
  coûte trois clics par champ et cache ce qu'on attend.
- **Suite (01/01/2027)** : « c'est vraiment beaucoup mieux comme chose » ; étendu au pitch playlists, à « Prix et dates » de la
  Distribution et au Brief créatif, proposé pour les termes d'un deal. **À retenir** : ce que PO a lu dans un échange se
  décide sous le champ qu'il remplit, avec la phrase dite, jamais sur une carte ou un écran à part.
- **Proto des deals, V1 (01/01/2027)** : « t'as repris trop le design des deals, avec les cards pour les parts du master ; c'est
  le même fond que les choses à confirmer ». V2 : chaque partie est une ligne nom + champ, à droite comme les autres
  contrôles. En attente de son avis. **À retenir** : un fond = un seul sens (le gris = à confirmer) ; quand un écran change de
  forme, ses morceaux changent aussi, on ne transporte pas l'ancien composant dedans.
- **V2, ses captures (« c'est normal ? »)** : champs vides avec la réponse écrite juste dessous, grand vide à gauche des termes
  à plusieurs champs, flèche des menus collée au bord. V3 : ce qui a été dit au call remplit les champs, une seule ligne grise
  dessous (la phrase, Confirmer, Écarter) ; plusieurs champs = côte à côte sous le titre, libellé au-dessus. En attente de son
  avis. **À retenir** : ne jamais montrer un champ vide et sa valeur proposée l'un sous l'autre ; un contrôle seul va à droite
  de son libellé, plusieurs prennent toute la largeur dessous.
- **V3 des deals, puis la Confirmation du Juridique** : validées et codées le 01/01/2027. **À retenir** : la même personne à
  plusieurs endroits d'un formulaire se choisit une fois, les autres lignes le répètent en disant d'où ça vient.
- **Plan de sortie d'un titre (01/01/2027)** : proto validé du premier coup, avec « Reprendre d'un autre titre » proposé en
  plus et accepté. **À retenir** : quand le même formulaire se remplit une fois par titre, proposer de reprendre ce qui est
  commun ; ce qui est déjà rempli n'est jamais remplacé sans être coché.
- **Équipes d'un tournage (01/01/2027)** : entre « Formulaire » (deux écrans) et « Réuni », Sacha choisit « Réuni ». **À
  retenir** : deux écrans qui listent les mêmes choses (les cinq équipes) n'en font qu'un ; on n'écrit pas à quelqu'un avant
  de savoir qui c'est.
- **Les derniers formulaires (01/01/2027)** : « tout est presque parfait », sauf le Montage, « vraiment moche et vraiment pas
  claire », avec ses étapes à passer à la main de « À faire » à « Fait ». **À retenir** : un état que l'app peut déduire (une
  version déposée, validée) se calcule, on ne le demande pas ; une page de travail commence par ce qui est en cours et qui doit
  agir, les consignes et les références viennent après. La même valeur à remplir pour dix titres = une liste où l'on colle.
- **La page Montage (01 et 02/01/2027)** : les étapes, même à l'état automatique, étaient encore « trop compliquées » (« on dirait
  qu'on peut programmer un truc ») ; puis « c'est quoi, copier son lien de dépôt ? » ; puis le lien d'abord, comme au Master et au
  Juridique, le bouton d'envoi après ce qu'on envoie, des pièces avec leur icône, sans traits entre elles, repliées une fois
  envoyées. **À retenir** : tant qu'on ne sait pas comment quelqu'un travaille, le chemin le plus court (une personne, un dépôt,
  une décision). Deux façons de faire = la principale d'abord, l'autre dite « Ou … vous-même ». Un trait sépare deux gestes,
  jamais deux informations. Une pièce jointe ressemble à une pièce, pas à un lien souligné. En simplifiant, relire la page
  d'origine fonction par fonction : un ajout de référence, une alerte, un mot pour la personne se perdent sans bruit.

## Vue d'ensemble d'un projet : trop chargée (Sacha, 01/01/2027)

- **Retour** : « la vue d'ensemble me paraît chargée » (PDSMIC 4, avant le plan).
- **Ce que l'audit a trouvé** : l'action du moment écrite deux fois (« Maintenant » et le bouton du « Livrable du cadrage ») ;
  les artistes sans contrat nommés dans l'encadré puis sur trois boutons ; neuf titres à nommer, neuf lignes de tirets ; un
  second tableau « Artistes » qui répète la page Titres, où le projet s'ouvre déjà.
- **Ce qui a été fait** : carte du livrable retirée (l'étape « Brief de cadrage » est dans la Progression) ; les noms de
  l'encadré sont les liens, partout où il sert ; « À nommer 9 » en une ligne ; tableau « Artistes » retiré.
- **À retenir** : sous un texte qui nomme des choses, pas de rangée de boutons qui les renomme : le nom est le lien. Une vue
  d'ensemble ne liste pas des lignes vides, elle les compte.

## 01/01/2027 : Budget d'un projet, les boutons sur la ligne du titre

- **Ce que Sacha a dit** : « comment on ajoute une catégorie ? » (le bouton était sous le tableau, hors de l'écran), et un grand
  vide entre « Budget » et le tableau : mettre « Envoyer à valider » à droite du titre.
- **Fait** : « Ajouter une catégorie » et « Envoyer à valider » dans `actions` du `ProjectHeader`, l'état en pastille à côté du titre.
- **À retenir** : les gestes d'une page vont sur la ligne de son titre, jamais dans une bande vide au-dessus du tableau ; un geste
  qu'on ne voit qu'en faisant défiler n'existe pas.

## 02/01/2027 : Bulletin SACEM déposé, trois boutons et deux fois les mêmes personnes (proto V2)

- **Ce que Sacha a dit** : une fois déposé, « les trois boutons, c'est bizarre » ; « Participants et parts » : « c'est pareil ».
- **Fait** (V2 validée puis codée le 02/01) : une seule liste (personne, signature, part) ; les PDF en liens sous le titre ; un seul bouton, le
  geste qui reste à faire. « En traitement » devient une réponse de la SACEM dans la même fenêtre.
- **À retenir** : deux listes des mêmes personnes sur un écran = une liste avec une colonne de plus. Un document à ouvrir est un
  lien, pas un bouton à côté de l'action principale.

## 02/01/2027 : Distribution, trop de boutons ; types de projet toujours visibles ; Planning

- **Ce que Sacha a dit** : « Réglage commun plus un bouton trois petits points… c'est quand même beaucoup de boutons. » Types : « le
  contenu, événements, ça va arriver pour bientôt ». Planning : « je le trouve pas très beau ».
- **Fait** : un seul « … » en tête de la Distribution (`ReleaseActions`), le mode en vigueur dit dans son libellé ; « Nouveau projet » montre
  toujours Musical, Contenu et Événement, les deux derniers « Bientôt », même pour un projet collectif.
- **À retenir** : un bouton à côté d'un « … » dont les actions ont le même poids = tout dans le « … ». Une option à venir reste visible,
  grisée, jamais retirée. Une page hors du menu (`/planning`) ne se présente pas comme un écran de l'équipe.
- **Dossier de livraison** : « la partie il manque 7 éléments, je la trouve mal designée » (une colonne de liens soulignés). Refait en « Avant
  l'envoi » : une ligne par manque, son geste à droite, « À compléter » séparé de « À vérifier ». **À retenir** : ce qui manque se règle
  sur sa ligne ; jamais une liste de liens nus.
- **Planning de tout le projet** : proto montré le 02/01 (https://claude.ai/artifact/R8G95yWKC1g7Q4cF7eFrvr). Sacha : « j'aime bien ce que tu
  as fait avec les catégories deals, contrats, etc., ça nous permet de voir plus facilement ». Retenu : la Planche du Marketing, une ligne
  par catégorie, tournage et sortie marqués ; ni calendrier, ni vue par artiste.

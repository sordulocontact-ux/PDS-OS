# Audit PDS Mic : parcours complet, sans son et avec sons (01/01/2027)

Deux projets joués par l'interface, en local : **UXA PDS Mic 40** (aucun son au départ) et **UXB PDS Mic 41** (une maquette et un
mix déjà au Catalogue). Quatre rôles : Claire (DG, joue Ibé), Malik (business manager), Lina (cheffe de projet), Nadia (directrice
artistique), plus un artiste et un ingénieur par lien privé. Participants simulés : les bugs sont sûrs, les ressentis sont à
confirmer avec l'équipe.

**Mise à jour du 01/01/2027, soir : C1 à C10 corrigés** (`docs/AVANCEMENT.md`). Rejoués à l'écran : C1 à C7 et C9. C8 : test SQL. C10 :
relu dans le code, cas exact non rejoué. Les points de parcours (P) et de design (D) restent à faire.

**Oui** = rejoué ou relu dans le code par l'analyste ; **testeur** = vu à l'écran ou en base par le testeur seul.

## En 30 secondes

- Le parcours **va de la création au contrat signé, au master final et au bulletin SACEM**. Il ne va pas jusqu'au dépôt en distribution.
- **Trois documents ou états juridiques sont faux** : contrat d'invité, bulletin SACEM, « contrats signés » en Distribution.
- **Un PDS Mic est un groupe, l'app le traite encore souvent titre par titre** : un son manquant bloque tous les autres, et la
  distribution se refait dix fois.
- Le design est homogène (rayons, hauteurs, titres). Le défaut dominant est le **texte en trop** et les **noms qui changent**.

## 1. Ce qui casse (à corriger d'abord)

| #   | Problème                                                                                                                                                                   | Vérifié        | Cause et correction                                                                                                                                                                                                                                                    |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| C1  | **Le Calendrier ne s'ouvre plus** (« Lecture impossible »), pour tous. Même code sur `main` depuis le 16/12 : très probablement cassé en production (non testé en ligne)   | Oui            | `calendar/page.tsx:166` passe la fonction `weekHref` à `calendar-board.tsx`, devenu composant client. Passer les adresses, pas une fonction                                                                                                                            |
| C2  | **Le contrat d'un invité est le mauvais** : article 1 « enregistrer en exclusivité », article 5 « Exclusivité : Non ». Ni le 60/40 ni le cachet de 500 € négociés n'y sont | Oui (PDF lu)   | Depuis un deal, l'app recommande « Contrat d'artiste » (artiste signé par PDS) avant « Contrat d'artiste invité » : `lib/deals/contract-generate-actions.ts:75`. Invité de collectif = modèle d'invité ; lister avant validation les termes négociés absents du modèle |
| C3  | **Bulletin SACEM généré avec 50 % sans ayant droit** (aucun auteur), titre « (à nommer) », « interprétée par PDS » sans l'invitée                                          | Testeur        | Refuser la version à signer sans ayant droit ou sans vrai titre. Règle à confirmer avec le règlement SACEM                                                                                                                                                             |
| C4  | **La Distribution dit « Contrats des participations : Signés »** alors que l'accord d'Elio est en négociation                                                              | Testeur        | Une participation sans contrat prévu doit compter comme manquante                                                                                                                                                                                                      |
| C5  | **Un invité sans son bloque le mix de tous les autres** : « Se débloque après : Source de… »                                                                               | Testeur        | Brief et mix ouverts pour les titres prêts                                                                                                                                                                                                                             |
| C6  | **Master bloqué si un titre est déjà mixé** : « Ingénieur du mix * » obligatoire, mais sans aucun choix possible                                                           | Oui            | Un mix validé verrouille le champ pour tout le projet : `brief-sheet-people.tsx:40`, `lib/master-workflow/brief.ts:268`. Verrouiller par titre                                                                                                                         |
| C7  | **Droits d'auteur d'un deal perdus sans message** s'il manque l'éditeur                                                                                                    | Testeur (base) | Enregistrer, ou signaler le champ manquant                                                                                                                                                                                                                             |
| C8  | **Invité ajouté en cours de route : deal sans business manager**, personne n'est prévenu                                                                                   | Oui            | Le négociateur choisi n'est mémorisé qu'à la création ; repli muet s'il y a deux business managers (cas de la base locale). Le garder sur le projet                                                                                                                    |
| C9  | **Deal coincé si l'IA ne répond pas** : sans compte rendu, l'envoi à la direction n'apparaît jamais                                                                        | Oui            | `deal-view-sections.tsx:165`. Proposer « Continuer sans compte rendu »                                                                                                                                                                                                 |
| C10 | **Contrats › Nouveau contrat tourne en rond** : « confirmez l'État des lieux » alors qu'il l'est. Depuis le deal, le contrat marche, même sans son                         | Oui            | `lib/legal/contracts/project-contracts.ts:51` : même message pour « rien à prévoir ». Envoyer vers le deal                                                                                                                                                             |

## 2. Parcours : ce qui fait perdre du temps

| #   | Où                 | Aujourd'hui                                                                                                            | Proposition                                                    |
| --- | ------------------ | ---------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| P1  | Création           | On choisit les artistes, jamais leurs sons : 10 clics pour en rattacher 2, dans une liste de tout le Catalogue         | Sous chaque invité, ses titres ou « nouveau son » (0 à 1 clic) |
| P2  | Création           | La date du tournage n'est pas demandée : les deals naissent sans échéance                                              | La demander pour un PDS Mic                                    |
| P3  | Titres             | Ajouter un invité : 7 clics en deux fenêtres, « Ajouter un titre » ne demande pas l'artiste                            | « Ajouter un invité » : 2 clics                                |
| P4  | Titres             | Un invité refusé puis retiré laisse un titre vide dans Titres, Master, Distribution et Sessions                        | Proposer d'abandonner le titre en même temps                   |
| P5  | Titres             | « Son attendu » alors que la maquette ou le mix est au Catalogue                                                       | Dire « Maquette » ou « Mix »                                   |
| P6  | Titres             | « Statut : À contacter » à côté de « Négociation : Validé »                                                            | Un seul état, celui du deal                                    |
| P7  | Contrat            | Cachet à retaper ; Malik reçoit « À vous : préparer le contrat » alors que c'est à Lina                                | Pré-remplir ; notifier Lina                                    |
| P8  | Contrat            | Après le PDF signé, l'écran attend toujours : la « Preuve de signature » est exigée sans le dire                       | La marquer obligatoire                                         |
| P9  | Plan               | Master absent du plan d'un PDS Mic sans son : à lancer à la main                                                       | L'ajouter dès qu'il y a des titres                             |
| P10 | Répartition        | L'auteur déclaré sur sa fiche n'est pas proposé ; écran « Ajouter au plan » en plus                                    | Le proposer ; ajouter tout seul                                |
| P11 | Master             | Justification écrite pour l'absence de pistes séparées et pour un mix déjà fait                                        | Facultatif                                                     |
| P12 | Direction créative | Nadia est choisie à la création, puis à redésigner, puis attend que Lina « choisisse comment commencer »               | Reprendre Nadia et la laisser démarrer                         |
| P13 | Distribution       | Dix dossiers un par un (environ 50 contrôles et 30 choix identiques) ; nom, pochette, ISRC et ℗ se saisissent ailleurs | Réglages communs + tableau ISRC / ℗ / pochette                 |
| P14 | Distribution       | « 7 points bloquent », « 6 informations manquent », « Aucune anomalie » en même temps                                  | Un seul compte, celui du titre                                 |
| P15 | Cadrage, Stratégie | « Passer » fait revenir la question en boucle                                                                          | Passer vraiment, ou marquer « * »                              |
| P16 | Session studio     | Une soixantaine de titres de tout le label, ceux du projet en bas                                                      | Titres du projet d'abord                                       |
| P17 | Fiche Clip         | « 3 minutes » fait perdre durée et format sans message (« 3 min » marche)                                              | Accepter les deux                                              |
| P18 | Nouveau deal       | Pas de champ Projet : on ne peut pas rouvrir un deal dans un PDS Mic                                                   | Ajouter le projet                                              |

## 3. Design et textes

| #   | Écran            | Constat                                                                                                                    | Proposition                               |
| --- | ---------------- | -------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| D1  | Accueil, Travail | Pavé « Ensuite : … » d'une dizaine de lignes de noms                                                                       | 2 éléments puis « +20 », ou rien          |
| D2  | Partout          | Un même son a trois noms : « Titre 1 », « Titre d'Aya Nour (à nommer) », « Sans titre · Aya Nour · UXA PDS Mic 40 »        | Un seul libellé                           |
| D3  | Nouveau projet   | Quatre explications longues (pochette, chef de projet, direction créative, transmission)                                   | Retirer, ou infobulle                     |
| D4  | Plan du projet   | Bandeau orange qui énumère 7 points, même après un geste normal (ajouter un invité) ; « À désigner » sur chaque carte      | « Le Brief a changé · Voir »              |
| D5  | Planning         | « Aujourd'hui » (1er janvier) rangé sous « Février 2027 » ; « Sortie prévue » écrit deux fois. `planning-timeline.tsx:124` | Repère au-dessus du mois                  |
| D6  | Budget           | Une phrase d'explication sous chacun des 4 chiffres                                                                        | Le reste seul, la définition en infobulle |
| D7  | Listes           | « Nouveau deal » et « Ajouter un titre » sans « + », « Nouvel artiste » et « Nouveau contrat » avec                        | « + » partout                             |
| D8  | Distribution     | Menu « Distribution », page « Sorties »                                                                                    | Un seul mot                               |
| D9  | Titres           | Colonnes Contact et Téléphone vides, défilement horizontal à 1440 px                                                       | Les masquer quand elles sont vides        |
| D10 | Deals            | Dossiers de projet tous identiques, aucune alerte d'échéance                                                               | Pastille « en retard »                    |
| D11 | SACEM            | Au moins cinq « Confirmer », deux « Générer »                                                                              | Une confirmation en bas                   |
| D12 | Master           | « Brief » et « Demander des fichiers » en boutons, « Qui fait quoi » en texte à côté                                       | Garder une action, le reste dans « … »    |
| D13 | Pré-prod         | La barre « Voir comme » recouvre le bouton du bas de page                                                                  | Marge en bas                              |

Phrases à retirer : « Dites qui édite sa part : PDS OS ne le devine pas. », « c'est ce que l'historique gardera », « PDS OS n'a pas encore
l'adresse de… : c'est justement la fiche qui la recueille » (faux en plus), « Généré depuis le modèle … Le modèle n'est pas modifié. »

Icônes seules possibles (avec infobulle) : filtre et changement de vue le sont déjà ; candidats : « Qui fait quoi » et « Demander des
fichiers ». Garder le texte sur l'action principale de chaque page.

## 4. Ce qui marche bien

Deals créés seuls et Malik prévenu ; Brief et Stratégie rapides même sans IA ; validation du DG en un clic ; contrat préparé, validé et
signé depuis le deal, qui avance seul ; fiche artiste pré-remplie ; un seul Brief et un seul lien d'ingénieur pour tous les titres ; le mix
existant saute le mixage ; stratégie commune à tout le PDS Mic ; **« Pousser un titre » (demande d'Ibé du 21/12) fonctionne en 3 clics**.

## 5. À trancher avec Ibé

1. **Artiste principal d'un single PDS Mic : Ibé a déjà répondu.** Réunion du 18/11/2026 (45:32 à 46:18) : « PDS est en artiste
   principal », « c'est comme si un artiste sortait un album et qu'il n'a que des feats ». Donc PDS principal, invité en featuring (décision 10,
   inchangée). Son ticket du 15/11, plus ancien, disait « PDS et l'artiste invité comme artistes principaux ». Reste un défaut de l'app :
   un son rattaché après la création ne reçoit pas le crédit de PDS, d'où le « non conforme » en Distribution.
2. Le contrat type d'un invité : doit-il porter le partage du master, le cachet, les crédits et la promo ?

## 6. Limites

- IA absente en local : le compte rendu du call d'Aya a été **simulé en base** pour pouvoir jouer la suite. PO n'a pas été testé.
- E-mails et agenda coupés exprès. Dépôt chez le distributeur, son déjà masterisé, budget découpé (pas encore codé) : non testés.
- Le dépôt contenait des modifications non commitées d'autres sessions : C9 est à revérifier une fois ce travail fini.
- Lenteurs non retenues : un jeu et un rendu vidéo saturaient le Mac.

## Détail et données

Sessions : `sessions/A-sans-son.md`, `A2-accord-contrat-master.md`, `A3-master-distribution.md`, `A4-marketing-juridique.md`,
`B-avec-sons.md` (clics par étape et liste de ce qui a été créé). Les projets et artistes UXA / UXB sont **gardés en base locale** pour
rejouer les corrections.

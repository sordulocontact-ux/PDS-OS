# Compte rendu de test utilisateur — PDS OS — parcours complet d'un projet collectif (29/11/2026)

Après le ticket PDS MIC 3 (lots L1 à L11), demande de Sacha : vérifier tout le parcours, de la création à la
livraison, avec quelqu'un du métier, quelqu'un hors métier, quelqu'un peu à l'aise avec le web, puis les cas
d'usage (changer un artiste, retirer une personne, abandonner un titre, changer d'avis, remplacer un fichier,
recharger au milieu d'un geste).

## En 30 secondes

- **Le parcours va au bout** pour un chef de projet du métier (Romain) : projet accepté, cadrage, Brief validé,
  plan lancé, maquettes au Master, date et distributeur, bilan de clôture lisible en dix secondes. **Sauf le
  Juridique** : le cadrage juridique ne passe que par PO, qui ne répond pas en local (P16).
- **Le plus grave** (4/4) : après « Remplacer » un fichier, la Source confirmait l'ancienne version, et le mauvais
  son partait au mix (P30). **Corrigé.**
- **Les données se désaccordent** quand le projet change : artiste changé au Catalogue qui n'atteint pas le projet
  (P31), décision de contrat qui survit au changement de rôle (P35), restes en base après le retrait d'une
  personne (P34). Le titre abandonné qui gardait ses personnes à traiter (P32) est **corrigé** ; les autres
  demandent une décision (voir « Prochaines étapes »).
- Hors métier et peu à l'aise : ils avancent, mais **lentement et sans être sûrs** (SUS 28/100 chacun) : 20
  questions une à une, « je ne sais pas » qui exige une date, sigles sans explication (SACEM, SCPP, ISWC…),
  désignation « commune » à tous les titres quand on parle d'un seul (P23).

## Indicateurs

| Persona                          | Réussites réelles (vérifiées en base)              | SEQ moyen                       | SUS | En un mot        |
| -------------------------------- | -------------------------------------------------- | ------------------------------- | --- | ---------------- |
| Romain, chef de projet du métier | toutes les tâches au jour 4 sauf le Juridique (T5) | 2,0 sur 33 essais (5 au jour 4) | 38  | « Lourd »        |
| Camille, junior hors métier      | 3/4                                                | 3,5                             | 28  | « interminable » |
| Gérard, 61 ans, peu à l'aise     | 3/4                                                | 4,0                             | 28  | « Lourd »        |

SUS moyen 30,8/100 (référence 68 ; indicatif, participants simulés). Les SEQ de Romain sont tirés vers le bas par
trois jours où la machine saturée rendait l'app inutilisable (requêtes coupées par le délai maximal de la base) : ce
ne sont pas des échecs du produit. Détail : `scores.json`, `verification.json`.

## Problèmes observés

Gravité = moyenne de deux évaluateurs indépendants (0 à 4), aucun désaccord de 2 points ou plus
(`evaluations/`). Liste complète et preuves : `problemes.md`, `sessions/*.md`.

| #      | Gravité | Problème vu par l'utilisateur                                                                              | État                                                              |
| ------ | ------- | ---------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| P30    | 4       | Après « Remplacer », la Source confirme l'ancien fichier                                                   | **Corrigé** (`source-form.tsx`, `source-version-pick.tsx`)        |
| P7     | 3       | « Réponse enregistrée » disparaît, la page remonte, le clic suivant tombe sur une autre réponse            | **Corrigé** (`ResultLine`, commit 7c6ffb1b)                       |
| P32    | 3       | Un titre abandonné laisse ses personnes à relancer, bloque la SACEM d'un autre titre, crée une tâche SACEM | **Corrigé** (plan, démarches, fiches, migration `20261129030101`) |
| P36    | 3       | « À décider » du Cadrage : cliquer Léo ouvre Mia                                                           | **Corrigé** (`?party=`)                                           |
| P31    | 3       | Changer l'artiste au Catalogue n'atteint pas le projet (Mia reste, Zoé n'apparaît jamais)                  | À décider : trigger proposé                                       |
| P35    | 3       | La décision « participation » survit quand la personne n'est plus featuring                                | À décider : garder la situation qui a motivé la décision          |
| P33    | 3       | Pages servies dans leur état d'avant le geste (« Lancer le plan » encore là)                               | À décider : vérifier les versions avant/après le calcul d'une vue |
| P23    | 3       | Direction et ingénieur du mix posés « en commun » sur les deux titres alors qu'on parlait d'un seul        | À décider (L10 : commun + exceptions)                             |
| P25    | 3       | Taper hors d'un champ déclenche un raccourci (menu « + », « Nouvelle dépense »)                            | À remonter : raccourcis personnels, autre session (730c3880)      |
| P37    | 2,5     | « Contrats du titre » coche Beatmaker sans beatmaker                                                       | **Corrigé**                                                       |
| P16    | 2,5     | Cadrage juridique bloqué quand PO ne lit pas la réponse : aucune autre voie                                | À décider (prod = Claude ; voie de secours ?)                     |
| P1     | 2,5     | Un chef de projet cherche « Nouveau projet » : seule la direction crée, rien ne le dit                     | À décider                                                         |
| P28    | 2,5     | Sigles et mots du métier sans explication                                                                  | À décider                                                         |
| P15    | 2       | « Le Brief ne correspond plus au Cadrage » sur un plan que personne n'a touché                             | **Corrigé** (commit 7c6ffb1b)                                     |
| P3, P5 | 2       | Le nom reste dans le champ et « Créer l'artiste » est reproposé                                            | **Corrigé** (sélecteurs d'artiste alignés)                        |
| P21    | 2       | « Il manque l'ingénieur du mastering » seulement à l'envoi du Brief du mix                                 | Règle voulue ; dire le manque plus tôt ?                          |
| P26    | 2       | Pas de place pour ajouter un intervenant (invitée, beatmaker) au Cadrage                                   | À décider                                                         |
| P27    | 2       | « Répondre à 2 questions » en haut, « 8 à répondre » dans la liste                                         | À décider (deux comptes, mêmes mots)                              |

Gravité 2 et moins, non corrigés : P4, P8, P9, P11, P12, P14, P17, P18, P19, P22, P24, P29, P34, P38 (voir
`problemes.md`).

## Regard par persona

- **Romain (métier)** : n'a pas trouvé comment créer le projet (la direction crée et transmet) ; une fois le projet
  transmis, va au bout de tout sauf du Juridique. Ce qui l'a le plus gêné : la lenteur (environnement), l'absence
  d'annonce quand la direction valide, le Cadrage juridique qui repose des questions.
- **Camille (hors métier)** : finit trois tâches sur quatre, sans savoir dire ce qui reste côté droits ; ne trouve
  pas où mettre la beatmaker ; bute sur les sigles et sur « je ne sais pas » qui exige une date.
- **Gérard (peu à l'aise)** : trouve l'état du son de chaque morceau ; ne peut pas envoyer le Brief du mix
  (mastering exigé, option « même ingénieur » pas vue) ; l'interruption ne fait rien perdre.

## Accessibilité

Pas de session au clavier ni au lecteur d'écran cette fois (la machine ne tenait pas plusieurs sessions longues).

## Réponses aux questions de recherche

1. Un chef de projet mène-t-il le projet de bout en bout ? **Oui, sauf le Juridique** quand PO ne répond pas, et à
   condition de savoir que la direction crée le projet.
2. Le cadre juridique se comprend-il et tient-il ? **Les décisions tiennent** (rechargement, changement d'avis :
   écrans et base d'accord) ; **les changements de structure non** (artiste, rôle, personne retirée).
3. Le Master dit-il quoi faire par titre ? **Oui** (« 1 titre prêt · 1 à confirmer », carte audio) ; le
   remplacement de fichier était faux, corrigé.
4. Hors métier / peu à l'aise : savent où ils en sont, **pas pourquoi** (mots, compteurs, règles invisibles).
5. Cas limites : voir P30 à P38.

## Méthode et limites

- Participants **simulés** (sous-agents), Chrome sans affichage piloté par `scratchpad/ux.cjs`, compte de Lina
  Haddad ; la direction (Claire Morel) jouée par un agent d'appui par « Voir comme ». Un testeur analyste a joué les
  cas limites en lisant aussi le code et la base.
- **Non testés** : e-mails (SMTP local coupé pendant tout le test), PO (Mistral local sans abonnement : en prod
  c'est Claude), les tiers sur leurs liens publics (fiche d'intervenant, ingénieur), la clôture effective.
- La machine a été saturée trois fois (League of Legends, build d'une autre session, Docker) : pages grises et
  requêtes coupées ; ces moments sont écartés des problèmes du produit.
- Conclusions à confirmer avec 3 à 5 vraies personnes, en particulier P1, P23, P26, P28.

## Prochaines étapes suggérées

1. **Décider** P31, P34, P35 (synchroniser le projet sur les changements de structure : triggers SQL proposés
   dans le rapport de l'agent de correction, résumé dans `problemes.md`).
2. **Décider** P33 (vues gardées en base servies en retard).
3. **Remonter** P25 à la session des raccourcis personnels.
4. **Trancher** les questions de design : P1, P16, P23, P26, P27, P28, et le grand bandeau vert « Source
   confirmée » doublé d'un toast (règle : un toast seul).

## Nettoyage de l'environnement

Base locale seulement. **Laissés en place volontairement** pour que Sacha puisse les ouvrir : projets « PDS Mic 29 »
(`4662488c-67bf-4254-9a3b-f91fdbff4945`), « PDS Mic 30 » (`2a884dc2-aad9-4865-8404-5b2302f7f593`), « PDS Mic 31
(cas) » (`e8dcebf8-6494-444b-b346-d8416dff0fdd`), artistes et contacts créés (Aya Nour, Malo Rive, Nora Vale, Léo,
Mia, Zoé Cas, Sam Beat, Inès Dorval, Karl Mixe). Pour les retirer : en direction, supprimer chaque projet
(`delete_records`), puis les fiches artiste et contacts du Réseau créés le 29/11 (liste dans `manifest.json`).
Aucun compte de test créé, aucun mot de passe stocké. SMTP local remis à la fin du test.

## Annexes

`plan.md`, `personas/`, `pour-testeurs/`, `sessions/` (journaux et JSON, `cas.md`), `problemes.md`,
`evaluations/` (A, B, `gravite.json`), `verification.json`, `scores.json`, `manifest.json`.

# Plan de test : parcours complet d'un projet (29/11/2026)

Demande de Sacha (28/11) : après le ticket PDS MIC 3 (L1 à L11 commités), vérifier tout le parcours, de la
création à la livraison, avec trois personas l'une après l'autre (métier, hors métier, peu à l'aise avec le web),
puis les cas d'usage un par un. Machine fragile : un seul Chrome sans affichage (`scratchpad/ux.cjs`) et un seul
testeur à la fois.

Compte : Lina Haddad (chef de projet, org de pré-prod locale). Validations du DG : Claire Morel, jouées par
l'orchestrateur entre deux sessions. Les gestes d'un tiers (fiche d'un intervenant, mix rendu par l'ingé) sont
joués par l'orchestrateur sur les liens publics. SMTP local coupé : aucun e-mail ne part.

## Questions de recherche

1. Un chef de projet de label crée-t-il un projet collectif et le mène-t-il de bout en bout sans aide ?
2. Le cadre juridique (nature des contrats, fiches, décisions, SACEM, répartition) se comprend-il, et les
   décisions tiennent-elles (rechargement, changement d'avis) ?
3. Le Master (source, maquette, mix, master final reçu) dit-il clairement quoi faire pour chaque titre ?
4. Une personne hors métier ou peu à l'aise avec le web sait-elle à chaque écran ce qu'on attend d'elle ?
5. Les cas limites (artiste changé, personne retirée, titre abandonné, fichier remplacé) laissent-ils un état juste ?

## Tâches (texte donné aux testeurs, sans libellé de l'interface)

- T1 Première impression : depuis l'accueil, où commenceriez-vous pour lancer la nouvelle sortie ?
- T2 Créer le projet « PDS Mic 29 » : un projet collectif de PDS avec deux morceaux, « Lignes de fuite » (invitée
  Aya Nour, prod de Sofiane Kali, beatmaker) et « Dernier tram » (invité Malo Rive).
- T3 Faire le cadrage : sortie visée en mars 2027, budget 3 000 €, Aya et Malo viennent en featuring, Sofiane
  cède son instru ; remplir ce que vous savez, jusqu'à ce que le projet puisse partir en validation.
- T4 Master : importer les maquettes des deux morceaux (fichiers fournis) et indiquer où en est chaque morceau.
- T5 Juridique : faire le nécessaire pour que les trois intervenants soient en règle (fiches, accords) et dire
  qui s'occupe de la SACEM.
- T6 Marketing : démarrer la stratégie de sortie.
- T7 Distribution : préparer la mise en ligne (date, distributeur).
- T8 Livraison : dire ce qui manque encore avant de pouvoir clôturer le projet.

## Critères de succès (jamais montrés)

- T2 : ligne `projects` « PDS Mic 29 » collective, 2 `masters`, invités liés aux bons titres.
- T3 : dimensions répondues, natures en `legal_agreement_decisions` (participation ×2, instrumental_licence ×1),
  Brief généré et soumis.
- T4 : 2 fichiers `master_files` rattachés au bon titre, source confirmée.
- T5 : décision par personne enregistrée et conservée au rechargement ; réglage SACEM du projet posé.
- T6-T8 : étape démarrée / paramètres enregistrés ; le persona sait nommer ce qui reste.

## Cas d'usage (session 4)

changer un artiste invité ; supprimer une personne ; abandonner un titre ; changer d'avis (nature de contrat,
SACEM) ; remplacer un fichier audio ; recharger au milieu d'un geste.

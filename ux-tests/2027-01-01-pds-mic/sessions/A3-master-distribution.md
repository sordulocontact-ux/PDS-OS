# A3 : Master de bout en bout et Distribution (UXA PDS Mic 40)

Test du 01/01/2027, http://localhost:3001, cheffe (Lina), da (Nadia), ingénieur (Bastien Coll) par son lien privé. E-mails coupés (vérifié : variables SMTP vides sur le serveur). Aucun « 404 /_next/static ».

**Résultat** : le Master est joué jusqu'au bout pour les deux titres (Elio et Aya), avec une retouche. La Distribution va jusqu'au dossier préparé ; « prêt à déposer » n'est pas atteint (7 points bloquants au niveau du projet).

Au départ, le Brief était déjà enregistré pour les deux titres (source d'Aya confirmée au test précédent). Lila Vega, sans son, n'était pas exigée : le Master porte sur 2 titres.

## Master

| Gravité          | Rôle      | Écran                    | Ce que j'ai fait                                     | Ce qui s'est passé                                                                                                                                                                                                                                                                                | Proposition                                                                                                   |
| ---------------- | --------- | ------------------------ | ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| gênant (vérifié) | cheffe    | …/master/mix             | « Envoyer à Bastien Coll », pistes séparées absentes | Fenêtre de dérogation avec justification écrite obligatoire. Pour un PDS Mic parti de maquettes, c'est le cas normal                                                                                                                                                                              | Pistes non exigées pour ce format, ou motif en un clic                                                        |
| gênant (vérifié) | cheffe    | …/master/mix             | Envoi                                                | Avant : « À Bastien Coll <…@gmail.com> ». Après : message « Dossier envoyé à Bastien Coll. » et en même temps « PDS OS n'a pas l'adresse de Bastien : copiez le lien, envoyez-le-lui, puis marquez-le comme envoyé. » Trois affirmations contraires (effet des e-mails coupés en partie, supposé) | Si l'envoi échoue, dire « E-mail non parti » ; jamais « envoyé » ni « pas l'adresse » quand elle est affichée |
| mineur (vérifié) | cheffe    | …/master/mastering       | Lu avant et après envoi                              | « Le dossier s'ajoute au lien de Bastien : aucun nouveau lien n'est créé. » puis « qui reçoit son propre lien : il ne voit que le mastering ». Contradiction quand c'est le même ingénieur ; la 2e phrase reste affichée après la validation                                                      | Retirer la 2e phrase                                                                                          |
| mineur (vérifié) | cheffe    | …/master/mix, lien privé | Comparé les noms                                     | Le même titre s'appelle « Titre d'Aya Nour (à nommer) » dans l'app et « Sans titre · Aya Nour · UXA PDS Mic 40 » dans le dossier, l'e-mail et chez l'ingénieur. L'objet de l'e-mail les enchaîne tous (« « A et B » : votre dossier de mix ») : illisible à dix                                   | Un seul libellé ; à plus de 2 titres, « UXA PDS Mic 40 · 10 titres »                                          |
| gênant (vérifié) | ingénieur | /c/[jeton]               | Déposé mix et masters                                | Un dépôt puis « Confirmer l'envoi » par titre, champ à un seul fichier : 40 gestes pour dix titres (mix et master)                                                                                                                                                                                | Dépôt de plusieurs fichiers d'un coup, rattachés par nom, une seule confirmation                              |
| mineur (supposé) | da        | …/master/mix             | Lu « Mix V1 »                                        | « déposée par Lina Haddad » alors que le fichier vient du lien de l'ingénieur. Mon navigateur avait aussi la session de Lina : probablement ce qui arrive si un membre connecté ouvre le lien                                                                                                     | Dépôt par lien = toujours attribué à l'ingénieur                                                              |
| mineur           | cheffe    | …/master/final           | Lu                                                   | Facture « En attente de Bastien Coll » par titre : dix factures attendues pour un PDS Mic (supposé)                                                                                                                                                                                               | Une facture par ingénieur et par projet                                                                       |

**Ce qui marche très bien (vérifié)**

- Brief commun et **un seul envoi pour tous les titres** (mix puis mastering), un seul lien pour l'ingénieur.
- Lien privé sans compte, clair : prise en charge en 1 clic, une zone de dépôt par titre, écoute avant envoi, demande de retouche affichée au-dessus de la zone de la V2, page à jour seule.
- Après « Demander une modification » ou « Valider », l'app passe **seule au titre suivant** qui attend. Validation en 1 clic. Nadia a « Valider le Mix V1 » sur son accueil.
- La V2 rappelle la demande à laquelle elle répond ; le master validé devient « Master final » au Catalogue et arrive seul dans le dossier de distribution.
- Le mastering part sans rien ressaisir.

### Gestes par étape (vérifié, 2 titres) et projection à 10 titres

| Étape                                                              | Une fois pour le projet | Par titre      | Pour 10 titres |
| ------------------------------------------------------------------ | ----------------------- | -------------- | -------------- |
| Source (dépôt + confirmation, test précédent)                      |                         | 2 à 3          | environ 25     |
| Brief du master                                                    | 1 formulaire            | 0              | 1 formulaire   |
| Envoi mix (avec dérogation : 2 clics + texte), envoi mastering (1) | 3                       | 0              | 3              |
| Ingénieur : prise en charge (2), dépôts mix et master              | 2                       | 4              | 42             |
| Nadia : valider mix et master                                      |                         | 2              | 20             |
| Retouche (demande + texte + envoi, redépôt, validation)            |                         | 5 par retouche | selon          |

Lina n'a rien à refaire par titre après les sources. Pas de validation groupée, mais l'enchaînement automatique la rend acceptable.

## Distribution

| Gravité                                           | Rôle   | Écran                    | Ce que j'ai fait             | Ce qui s'est passé                                                                                                                                                                                                                                                                                                               | Proposition                                                           |
| ------------------------------------------------- | ------ | ------------------------ | ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| **bloquant** (vérifié, capture a3-distrib-bloque) | cheffe | …/release/dossier (Elio) | Lu « Territoires et droits » | « Contrats des participations : Signés, ou couverts par une dérogation de sortie. » alors que l'accord d'Elio est en « Négociation », sans contrat, et que « Prêt pour la sortie » liste « Contrat d'Elio Danvers » comme à faire. Information fausse sur un point juridique (que la phrase soit une règle ou un état : supposé) | Afficher l'état réel par personne (« Elio Danvers : pas de contrat ») |
| gênant (vérifié)                                  | cheffe | idem, …/legal/ready      | Cherché ce qui bloque        | Trois comptes différents : « 9 puis 7 points bloquent la livraison », « 6 informations manquent : elles sont en rouge », « Anomalies : Aucune anomalie déclarée ». Les 7 points sont ceux **du projet entier** (3 concernent Aya), pas du titre ouvert ; la liste n'est pas sur le dossier                                       | Lister sur le dossier les manques de ce titre ; un seul compte        |
| gênant (vérifié)                                  | cheffe | …/release/dossier        | Compléter le dossier         | Renvois pour chaque manque : titre (page du titre), pochette, ISRC, ℗, auteurs (4 liens « Aller au Catalogue » séparés)                                                                                                                                                                                                          | Champs sur place : nom, pochette, ISRC, ℗                             |
| gênant (vérifié)                                  | cheffe | …/legal/ready            | Lu « Titre provisoire »      | « Donnez-lui son nom dans « Titres » » avec un bouton « Corriger dans la Distribution » ; le dossier dit « Aller au projet » pour le même geste. La page du titre a un champ « Nommer » très bien                                                                                                                                | Réutiliser ce champ partout                                           |
| gênant (vérifié)                                  | cheffe | …/release/dossier        | Contrôles                    | 5 contrôles « Vérifier » puis Conforme par titre ; le bouton « Marquer conformes les N contrôles cohérents » aide. Avec précommande, écoute, tarif identiques : 50 contrôles et 30 choix pour dix singles                                                                                                                        | « Appliquer à tous les titres du projet » (paramètres et contrôles)   |
| gênant (vu)                                       | cheffe | …/releases               | Liste des sorties            | Aucune action groupée : dix dossiers à ouvrir un par un, « UPC À attribuer », « Pas d'ISRC »                                                                                                                                                                                                                                     | Saisie ISRC/℗/pochette en tableau pour les titres du projet           |
| mineur (vérifié)                                  | cheffe | …/release/dossier        | Ouvert le dossier            | « Chargement de la sortie… » plusieurs secondes sur une page vide à la première ouverture (propre à cet écran, observé une fois)                                                                                                                                                                                                 | Squelette                                                             |
| mineur                                            | cheffe | /releases (adresse)      | Tapé l'adresse               | 404 ; la vraie est /app/projects/[id]/releases, atteinte par l'onglet. Mon erreur                                                                                                                                                                                                                                                | Rien                                                                  |

Blocages restants (vérifié) : ISRC (2), ℗ (2), auteurs d'Elio, pochette d'Aya, nom du titre d'Aya ; « à suivre » : accords de Bastien Coll et d'Elio, bulletins SACEM. L'UPC est annoncé « ne bloque pas » (clair). Note : le droit de l'ingénieur apparaît comme un « accord à décider », à confirmer avec Ibé.

**Ce qui marche bien** : le master validé et les crédits d'ingénieur sont repris seuls ; la pochette déposée au Catalogue apparaît aussitôt, avec un retour « Revenir au projet » ; le nom se propage au titre, au Catalogue et à la sortie ; la page « Prêt pour la sortie » est la liste la plus claire ; « Demander une dérogation » est proposé quand ça bloque.

Clics : cheffe environ 25 sur cette session (envois, dossier, pochette, nom), Nadia 8, ingénieur 12.

## Pas testé

- Envoi de la V1 à Claire Morel (refusé tant que 6 informations manquent) et demande de dérogation : non envoyée.
- Saisie ISRC, ℗ et auteurs au Catalogue ; Dépôt, En ligne, Clôture.
- Pistes séparées, dépôt du mix à la main côté label, facture de l'ingénieur.
- Rien n'est parti à l'extérieur.

## Créé pendant ce test

- Lien privé de Bastien Coll (mix et mastering) ; dérogation « PDS Mic : maquettes, pistes envoyées ensuite. »
- Versions : Aya mix v1, v2, master ; Elio mix v1, master (copies du son de test), toutes validées sauf Aya mix v1 (retouche demandée)
- Elio : titre renommé « UXA Elio Mic » (titre ef3c5549-…, master 6b2248c5-…), pochette UXA-pochette.png
- Dossier de sortie b34c9ddc-… (V1 en préparation) : précommande Non, écoute Non, Front ; contrôles Identité, Audio, Visuel « Conforme » (Droits et Calendrier ouverts, choix non vérifié)

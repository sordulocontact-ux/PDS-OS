# Scénario B : PDS Mic avec des sons déjà commencés (préfixe UXB)

Test du 01/01/2027 sur http://localhost:3001. Les lenteurs dues à la machine (avant 18 h 59) ne sont pas comptées.

## 1. Préparation au Catalogue (cheffe = Lina)

Lina a le droit de créer artistes et titres : pas besoin du DG.

| Gravité | Rôle   | Écran (URL)              | Ce que j'ai fait                                                                    | Ce qui s'est passé                                                                                                                                                                                       | Proposition                                         |
| ------- | ------ | ------------------------ | ----------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| mineur  | cheffe | /app/catalog/masters/new | Créé « UXB Kilo Nuit » (maquette + auteur/compositeur) puis « UXB Rima Aube » (mix) | Simple et sur une seule page ; l'artiste est proposé dans « Chercher dans le Réseau ». Dépôt d'un fichier = une tâche « Examiner … V1 » créée aussitôt, même pour un son ancien qu'on ne fait que ranger | Permettre de dire « version déjà validée » au dépôt |
| mineur  | cheffe | fiche titre du Catalogue | Lu la fiche après création                                                          | Phrase d'aide longue et inutile : « La famille du titre : l'original et ses variantes (acoustique, instrumentale, remix, live…), reliées à lui. Chacune garde ses fichiers, ses crédits et son ISRC. »   | Retirer                                             |

## 2 et 3. Création du projet, deals, reprise de l'existant

| Gravité            | Rôle       | Écran (URL)                             | Ce que j'ai fait                        | Ce qui s'est passé                                                                                                                                                                                                                | Proposition                                                                      |
| ------------------ | ---------- | --------------------------------------- | --------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| gênant             | dg         | /app/projects/new                       | Créé le PDS Mic avec 3 invités          | On ne choisit que des artistes, jamais leurs sons. Les 3 titres sont créés « à nommer » alors que deux sons existent. Il faut ensuite, ligne par ligne : menu « Actions » > « Rattacher un titre du Catalogue » (4 clics par son) | Sous chaque invité choisi, proposer ses titres du Catalogue (ou « nouveau son ») |
| gênant             | dg         | /app/projects/[id] > Rattacher un titre | Ouvert la liste sur la ligne d'UXB Kilo | Tout le Catalogue est proposé, le premier de la liste est le son d'un autre artiste (UXB Rima Aube) : risque d'erreur                                                                                                             | Ne proposer d'abord que les titres de l'artiste de la ligne                      |
| bloquant (vérifié) | dg, cheffe | /app/projects/[id]/titles               | Rattaché la maquette et le mix          | La colonne « Son » affiche « Son attendu » pour les deux titres qui ont un fichier au Catalogue                                                                                                                                   | Reprendre l'état réel : « Maquette », « Mix »                                    |
| mineur             | bm         | /app/deals?dossier=…                    | Regardé les 3 deals automatiques        | Créés d'un coup et confiés à Malik (message « 3 deals ouverts, confiés à Malik Durand. »). Mais le deal sans son s'appelle « Léo Cas · Titre 3 » quand le projet dit « Titre de Léo Cas (à nommer) »                              | Même libellé partout                                                             |
| mineur             | dg         | création                                | Échéance du projet                      | Aucun champ « date du tournage » à la création (seulement « Échéance ») ; elle se saisit plus tard dans Titres (« Ajouter la date du tournage »)                                                                                  | La demander à la création d'un PDS Mic                                           |

## 4. Acceptation, Cadrage, plan

| Gravité          | Rôle   | Écran (URL)     | Ce que j'ai fait                         | Ce qui s'est passé                                                                                                                         | Proposition                                 |
| ---------------- | ------ | --------------- | ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------- |
| mineur (supposé) | cheffe | …/framing/brief | « Oui, c'est ça » puis les six questions | Aucun retour visible après un clic : la question suivante arrive bien après, on reclique (machine chargée au moment du test, à revérifier) | Passer à la question suivante tout de suite |
| mineur           | cheffe | …/framing/brief | Question « En combien de temps ? »       | Toucher « 3 mois » le coche seulement ; il faut encore « Continuer »                                                                       | Un clic = réponse prise                     |
| mineur           | cheffe | …/framing/brief | Récapitulatif                            | Le Brief ne dit rien des trois titres ni des sons existants (« Contenu · PDS Mic · 3 titres » seulement)                                   | Lister les titres avec leur état            |

## 5. Deal et contrat (bm)

NON TESTÉ jusqu'au bout. Vérifié : les 3 deals s'ouvrent seuls, sont confiés à Malik, la fiche du deal propose « Prendre contact / Caler le call ». La page deal a ensuite été cassée par une reconstruction de l'app (artefact du test, non retenu), et le budget d'actions a manqué. Négociation, accord, validation DG, contrat et reprise des conditions : non testés.

## 6. Master (cheffe)

| Gravité                               | Rôle   | Écran (URL)                     | Ce que j'ai fait                                                                                                                            | Ce qui s'est passé                                                                                                                                                                                                                                                                                                                   | Proposition                                                                                       |
| ------------------------------------- | ------ | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------- |
| bloquant (vérifié, après redémarrage) | cheffe | /app/projects/[id]/master/brief | Rima : « Utiliser ce mix comme mix final ». Puis brief (ingénieur mastering Bastien Coll, direction artistique) et « Enregistrer le Brief » | Refus « Il manque l'ingénieur du mix. » alors que le champ « Ingénieur du mix* » n'a AUCUN contrôle, juste « – » (même chose sur le brief ouvert pour la maquette UXB Kilo Nuit, qui a besoin d'un mix). Mixage et Mastering restent fermés : le Master s'arrête là. Cause supposée : mélange d'un titre déjà mixé et d'une maquette | Afficher le choix de l'ingénieur du mix dès qu'un titre a besoin d'un mix ; ne pas l'exiger sinon |
| gênant                                | cheffe | …/master/source                 | Confirmé le mix existant                                                                                                                    | Champ obligatoire « Pourquoi ce mix est le bon » (« Dites pourquoi ce mix est le bon : c'est ce que l'historique gardera. ») : saisie imposée pour un historique                                                                                                                                                                     | Facultatif, ou supprimé                                                                           |
| mineur                                | cheffe | /app/projects/[id]/master       | Liste des titres                                                                                                                            | Les trois titres affichent « Source 0/5 · À vous », rien ne dit qu'un mix ou une maquette est déjà là                                                                                                                                                                                                                                | Afficher « Mix au Catalogue », « Maquette au Catalogue »                                          |

Ce qui marche bien : la Source propose le fichier du Catalogue avec format, durée, auteur et date du dépôt ; pour le mix existant, le choix « le titre passe directement au Mastering » est très clair et Mixage est marqué fait (« Non nécessaire »). La maquette demande seulement si les voix sont définitives. Le brief est pré-rempli (validatrice Nadia, dates calculées).
Non testé : master déjà fini (seuls une maquette et un mix ont été déposés), mix, mastering, version finale.

## 7. Juridique (cheffe)

| Gravité          | Rôle   | Écran (URL)                      | Ce que j'ai fait                                                                | Ce qui s'est passé                                                                                                                                                         | Proposition                                       |
| ---------------- | ------ | -------------------------------- | ------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| gênant (vérifié) | cheffe | …/legal/framing et /confirmation | Répondu aux questions et passé à la confirmation, sans auteur sur UXB Rima Aube | « Qui a écrit ou composé ? » vide sur Rima : la confirmation s'ouvre quand même, sans signaler le manque                                                                   | Marquer le champ obligatoire                      |
| mineur (supposé) | cheffe | …/legal/confirmation             | Lu le dossier                                                                   | « Accord de UXB Kilo* · Choisir l'accord » et un « Accord de Bastien Coll* » pour un ingénieur ajouté depuis le Master : le lien avec le deal déjà ouvert n'est pas montré | Dire « deal en cours : à contacter » sur la ligne |

Ce qui marche très bien : auteur et compositeur de la maquette et l'ingénieur choisi au Master sont repris sans ressaisie ; les manques passent en rouge avec un compte (« 1 réponse manque »).
Non testé : confirmation du dossier, répartition en pourcentages, SACEM.

## 8. Marketing (cheffe)

| Gravité | Rôle   | Écran (URL)           | Ce que j'ai fait          | Ce qui s'est passé                                                                                                                                                                 | Proposition           |
| ------- | ------ | --------------------- | ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------- |
| mineur  | cheffe | …/marketing/strategie | « Commencer directement » | Stratégie GLOBALE au projet (conforme au 21/12), pré-remplie depuis le Cadrage. « La réussite » affiche « 100000 écoutes 3 mois » (le Brief disait « 100 000 écoutes sur 3 mois ») | Même écriture partout |

Non testé : fin de la stratégie (arrêt à la 2e question), validation DG, planche, direction créative (da2 non utilisé), fiche d'action.

## 9. Distribution et Budget (cheffe)

| Gravité            | Rôle   | Écran (URL)                         | Ce que j'ai fait                   | Ce qui s'est passé                                                                                                                                                                                                                                                                                                                          | Proposition                                                                                                 |
| ------------------ | ------ | ----------------------------------- | ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| bloquant (vérifié) | cheffe | …/release/dossier?sortie=ea41d343-… | Ouvert le dossier de UXB Kilo Nuit | 3 anomalies « PDS doit être l'artiste principal du titre au Catalogue. » (piste, artistes, featuring). Or dans un PDS Mic le titre est celui de l'invité (le Catalogue dit UXB Kilo principal, le Juridique du même projet dit PDS principal). Un son rattaché depuis le Catalogue ne sera jamais conforme sans aller le modifier à la main | Trancher la règle du PDS Mic (le rôle de PDS) et l'appliquer au rattachement ; ne pas renvoyer au Catalogue |
| gênant             | cheffe | même écran                          | Lu le dossier                      | Presque tous les manques renvoient ailleurs (« Aller au Catalogue » x5 pour ISRC, ℗, artistes ; « Aller au Master »)                                                                                                                                                                                                                        | Saisir ISRC et ℗ sur place                                                                                  |
| gênant             | cheffe | …/releases                          | Liste des sorties                  | Deux « Sorties individuelles » à préparer une par une (pochette, paramètres, dépôt), sans réglage commun alors que tout sort le même jour ; la 3e (Léo Cas) attend son master. Rien ne représente la vidéo PDS Mic                                                                                                                          | Paramètres communs (date, label, pochette) puis exceptions par titre                                        |

Ce qui marche bien : date de sortie, artiste, label, format et crédits pré-remplis ; dépense ajoutée avec seulement libellé et montant (600 € HT), reste 7 400 € mis à jour aussitôt.
Non testé : paramètres, pochette, dépôt (bloqués par les anomalies et le master absent).

## Clics

Compteur du pilote (il ne compte pas tous les clics directs, donc minimum réel un peu supérieur).

| Étape                                     | Clics relevés | Minimum possible (estimé)  |
| ----------------------------------------- | ------------- | -------------------------- |
| 2 artistes + 2 titres avec son et crédits | environ 20    | environ 16                 |
| Création du PDS Mic (3 invités)           | 12            | 11                         |
| Rattacher les 2 sons                      | 10            | 2 si choisis à la création |
| Accepter, Brief, envoyer, valider, lancer | environ 20    | environ 14                 |
| Mix existant utilisé comme final          | 3             | 1                          |

## Écarté du rapport

Lenteurs, délais dépassés, boutons muets et pages « This page couldn't load » (404/500 sur /_next/static) : machine chargée et reconstruction de l'app par une autre session.

## Créé pendant le test

- Projet « UXB PDS Mic 41 » : eab938ac-0380-4bf9-8ff4-106ea4150c2f (Brief envoyé et validé, plan lancé)
- Artistes : « UXB Kilo » 2f1b1c5b-7911-4848-bac2-42793d5add64, « UXB Rima » 0275db68-544d-4aad-b537-3897219c10cf (Léo Cas, existant, choisi en 3e invité)
- Titres au Catalogue : « UXB Kilo Nuit » a938d787-afe9-4c2f-a1db-37e73f778207 (maquette, source confirmée), « UXB Rima Aube » 0cd259d4-7257-403e-a395-ca5ca1fdb1b9 (mix, utilisé comme mix final) ; titre de Léo Cas « à nommer »
- Deals : 327b6d89-6cc0-4c68-a204-02f48ded427e (Kilo), 678e1416-c666-4911-9746-34a1afe4ca75 (Rima), b157a13d-afe1-4472-95e9-baaa2f391638 (Léo Cas)
- Sorties : ea41d343-dc87-4088-8a7a-4f2bff4e8e66 et 6552964a-2793-49c7-be30-96432ed9e978
- Dépense « UXB Location studio tournage », 600 € HT, estimée
- Juridique : réponses « non » aux trois questions du projet ; Stratégie commencée

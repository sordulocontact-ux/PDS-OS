# Spécification PDS : négociation du deal, répartition SACEM, bulletin (15/12/2026)

Document de travail de PDS envoyé à Sordulo le 15/12/2026, réponse aux deux questions posées par Sacha (que négocie-t-on quand le beatmaker est inconnu, où se finalise la répartition). Original : `2026-12-15-specification-sacem-pds-mic.docx`. **Fait foi** sur le terme « Splits auteur-compositeur » des deals et la Répartition SACEM du Juridique.

PDS MIC
Négociation du deal, répartition SACEM et génération du bulletin
Spécification fonctionnelle et UX à destination de Sordulo et de l’équipe de développement PO

Décision produit
PO doit permettre de valider un deal PDS MIC sans connaître tous les contributeurs. La répartition complète n’est exigée que plus tard, dans le Juridique, avant l’envoi aux ayants droit et la génération du bulletin SACEM.

Document de travail PDS - 15 décembre 2026

1. Réponse directe aux deux questions
Question 1 - Que négocie-t-on si le beatmaker n’est pas encore connu ?
Au stade du deal PDS MIC, PO doit enregistrer uniquement les droits et conditions de la personne avec laquelle PDS négocie. Si le morceau n’existe pas encore, il est normal que le beatmaker, les autres auteurs, les compositeurs ou leurs éditeurs soient inconnus.
Le deal doit donc pouvoir être enregistré avec une répartition partielle ou prévisionnelle. Les parts non attribuées restent visibles comme « à attribuer », sans empêcher la validation du deal.
Règle essentielle
Le deal ne doit jamais être bloqué parce que le total SACEM n’atteint pas encore 100 %. En revanche, la répartition définitive ne peut pas être envoyée aux ayants droit ni transformée en bulletin SACEM tant que le total n’atteint pas exactement 100 %.
Question 2 - Où finalise-t-on la répartition complète ?
Une fois le morceau créé et les contributeurs identifiés, PO reprend automatiquement les conditions déjà négociées et ouvre la répartition complète dans « Juridique → Répartition SACEM ». Le responsable ajoute les auteurs, compositeurs, arrangeurs, adaptateurs et éditeurs manquants, puis fait confirmer la version finale par chaque ayant droit.
2. Comprendre la SACEM sans venir de la musique
Pour concevoir la bonne interface, il faut d’abord distinguer l’œuvre du master. Ce sont deux objets juridiques différents, même lorsqu’ils concernent le même titre.

Figure 1 - L’œuvre relève des droits d’auteur ; le master relève des droits sur l’enregistrement.

Terme
Définition simple
Exemple
Auteur
Personne qui écrit les paroles.
L’artiste qui écrit son couplet.
Compositeur
Personne qui crée la musique ou le beat.
Un ou plusieurs beatmakers.
Éditeur
Personne ou société qui administre et exploite les droits sur l’œuvre.
PDS Corp ou l’éditeur personnel d’un auteur.
Ayant droit
Toute personne ou société qui détient une part sur l’œuvre.
Auteur, compositeur ou éditeur.
PHONO SACEM
Clé contractuelle de reproduction mécanique inscrite sur le bulletin SACEM.
Une part exprimée en points sur un total de 100.
Master
Enregistrement sonore final.
Le fichier audio distribué sur les plateformes.
Attention au vocabulaire
Dans ce document, « PHONO SACEM » ne désigne pas le partage des royalties du master. PO doit conserver deux modules et deux calculs séparés : « Répartition SACEM de l’œuvre » et « Répartition du master ».
3. Parcours utilisateur cible

Figure 2 - Le parcours complet, de la négociation au bulletin SACEM.
Négocier le deal artiste avec les seules informations connues.
Créer le morceau et identifier les personnes qui ont réellement contribué.
Compléter la répartition SACEM dans le Juridique jusqu’à 100 %.
Envoyer une version numérotée à tous les ayants droit pour confirmation.
Générer le bulletin SACEM prérempli lorsque toutes les confirmations sont obtenues.
4. Écran du deal PDS MIC
Le deal doit contenir une section courte intitulée « Droits d’auteur et édition de l’artiste ». Elle sert à fixer la position de l’artiste sans demander à l’utilisateur de construire toute la répartition du futur morceau.

Figure 3 - Proposition d’interface pour enregistrer un deal avec une répartition encore incomplète.
Champs à afficher
Champ
Valeurs ou comportement
Rôle prévisionnel
Auteur, Compositeur, Auteur-compositeur, Arrangeur, Adaptateur ou À confirmer.
Part négociée
Pourcentage PHONO exprimé sur le total de 100. Le libellé doit préciser la base pour éviter toute ambiguïté.
Éditeur de l’artiste
Aucun, PDS, autre éditeur ou À confirmer.
Part éditoriale
Pourcentage distinct de la part de créateur. Ce champ reste facultatif tant que l’édition n’est pas déterminée.
Statut
Prévisionnel, À confirmer ou Validé.
Reste à attribuer
Calcul automatique : 100 % moins les parts déjà renseignées.
Comportement du bouton
« Valider le deal » reste actif même si la répartition est inférieure à 100 %.
« Envoyer la répartition aux ayants droit » reste désactivé tant que la répartition n’est pas complète.
Toute part inconnue est matérialisée par une ligne « Non attribué » ; elle ne doit pas être affectée artificiellement à PDS ou à l’artiste.
Si le total dépasse 100 %, l’enregistrement est bloqué et l’interface indique le dépassement exact.
5. Écran Juridique - Répartition SACEM
Quand le morceau existe, l’utilisateur ouvre la répartition complète. PO importe les lignes déjà négociées dans le deal, mais elles restent identifiables comme « issues du deal » afin que l’équipe sache d’où vient chaque donnée.

Figure 4 - Proposition d’interface pour finaliser et faire valider la répartition SACEM.
Ajouter un ayant droit
Type : personne physique ou société.
Nom, prénom, pseudonyme ou dénomination sociale.
Qualité : auteur, compositeur, arrangeur, adaptateur ou éditeur.
Code international SACEM, lorsqu’il est connu.
Part PHONO avec deux décimales au minimum.
Éditeur associé et contrat d’édition, lorsque cela s’applique.
Adresse électronique utilisée pour envoyer la confirmation.
Une personne, plusieurs qualités
PO doit créer une ligne par couple « ayant droit + qualité ». Une même personne peut donc apparaître une première fois comme auteur et une deuxième fois comme éditeur, avec deux pourcentages distincts.
Contrôles automatiques
Situation
Réaction attendue de PO
Total inférieur à 100 %
Autoriser l’enregistrement en brouillon et afficher le reste à attribuer.
Total égal à 100 %
Activer l’envoi pour validation si les identités et contacts obligatoires sont complets.
Total supérieur à 100 %
Bloquer l’enregistrement et afficher le nombre de points en trop.
Ayant droit sans contact
Autoriser le brouillon, mais signaler que la validation ne pourra pas être envoyée.
Même personne dans deux qualités
Autoriser deux lignes distinctes et ne pas les fusionner.
Modification après un premier envoi
Créer une nouvelle version et annuler les validations de la version précédente.
6. Comprendre les trois clés SACEM
La SACEM distingue plusieurs types de droits. PO ne doit pas demander aux équipes de recalculer manuellement les règles. L’utilisateur saisit principalement les parts PHONO ; le système conserve ensuite le choix de répartition applicable aux DEP et aux droits radio-mécaniques.
Clé
À quoi elle correspond
Règle produit
PHONO
Reproduction mécanique de l’œuvre sur un support ou un enregistrement.
Partage contractuel saisi dans PO et totalisant 100 %.
DEP
Exécution ou représentation publique : concerts, radio, télévision et autres diffusions publiques.
Les enveloppes réglementaires par catégorie sont appliquées ; le partage interne peut suivre le PHONO lorsque l’option est choisie.
DR
Droits dits radio-mécaniques liés à certaines diffusions à partir de supports enregistrés.
Même logique : PO mémorise le choix de partage et génère le bulletin sans calcul manuel de l’utilisateur.
Référence officielle : SACEM - Répartition des droits d’auteur et Guide pratique de l’éditeur SACEM.
UX recommandée
Présenter un choix compréhensible : « Appliquer, au sein de chaque catégorie, les mêmes proportions que la répartition PHONO ». Une aide contextuelle explique que les catégories réglementaires restent conservées. Éviter d’exposer les utilisateurs à des sigles seuls.
7. Exemple concret : l’œuvre Focus
Le bulletin fourni par PDS montre une répartition complète de 100 points PHONO. Les signatures et codes individuels ne sont pas reproduits ici ; seules les données nécessaires à la compréhension de l’UX sont utilisées.

Figure 5 - Répartition PHONO de Focus, transformée en représentation lisible pour l’équipe produit.
Ce que l’exemple démontre
Khaly Kamara apparaît à la fois comme auteur à 25 % et comme éditeur à 25 %. Les deux beatmakers possèdent chacun 12,50 % comme compositeurs. Les autres parts éditoriales sont réparties entre PDS Corp, KLA Éditions et Sonnetique. Le total atteint exactement 100 %.
8. Validation par les ayants droit
Lorsque la répartition atteint 100 %, le responsable clique sur « Envoyer pour validation ». Chaque ayant droit reçoit un lien personnel vers une page courte qui présente uniquement ses informations et le tableau complet de la version proposée.
Action de l’ayant droit
Effet dans PO
Confirmer
La personne, sa qualité et son pourcentage passent au statut « Validé » pour cette version.
Contester
La personne indique un motif ; la version repasse en modification.
Ne pas répondre
PO affiche « En attente » et permet une relance sans modifier la répartition.
Une modification de nom, de qualité ou de pourcentage après l’envoi crée une nouvelle version. Les confirmations antérieures ne doivent pas être conservées comme si elles validaient la nouvelle proposition.
9. Génération du bulletin SACEM
Le bulletin SACEM ne doit pas devenir l’interface de travail de l’équipe. Il constitue un document de sortie produit à partir des données structurées et validées dans PO.
Conditions d’activation du bouton « Générer le bulletin SACEM »
Le titre et les informations obligatoires de l’œuvre sont renseignés.
La répartition PHONO atteint exactement 100 %.
Tous les ayants droit de la version ont confirmé leurs informations.
Les qualités, codes internationaux disponibles et informations d’édition sont complets.
Le choix relatif au partage DEP/DR est enregistré.
Les contrats de cession et d’édition nécessaires sont associés ou leurs informations sont renseignées.
PO génère ensuite le bulletin prérempli, l’envoie dans le circuit de signature, conserve la preuve de signature et permet d’enregistrer la preuve de dépôt SACEM.
10. Données minimales à prévoir
Objet
Données principales
Œuvre
Titre, sous-titre, durée, genre, date de première exploitation, interprète, territoire et ISWC si disponible.
Ayant droit
Identité, pseudonyme ou dénomination, type personne/société, contact et code international.
Participation
Œuvre, ayant droit, qualité, part PHONO, source de la donnée et statut.
Répartition
Version, total, reste à attribuer, option DEP/DR, auteur de la version et date.
Validation
Ayant droit, version validée, décision, commentaire, date et preuve.
Édition
Créateur concerné, éditeur, date et référence du contrat, territoire et pièce jointe.
Bulletin
PDF généré, version source, signatures, date d’envoi, date de dépôt et réponse SACEM.
11. Critères d’acceptation pour les développeurs
☐ Un deal peut être validé avec seulement la part de l’artiste et un reste non attribué.
☐ Les données du deal sont reprises automatiquement dans le Juridique sans ressaisie.
☐ Le système accepte plusieurs auteurs, compositeurs et éditeurs.
☐ Une même personne peut cumuler plusieurs qualités sur des lignes distinctes.
☐ Le total et le reste à attribuer sont recalculés immédiatement après chaque modification.
☐ Un total supérieur à 100 % est impossible à enregistrer.
☐ L’envoi pour validation est impossible avant 100 %.
☐ Chaque envoi correspond à une version immuable et traçable.
☐ Toute modification d’une version envoyée provoque une nouvelle demande de validation.
☐ Le bulletin SACEM est généré depuis les données validées, sans ressaisie manuelle.
☐ La répartition SACEM et la répartition du master restent deux objets séparés dans toute l’application.

12. Décisions produit retenues et point à confirmer
Sujet
Décision proposée
Répartition pendant le deal
Partielle et non bloquante.
Base d’affichage
Points PHONO sur un total de 100, libellés explicitement.
Parts inconnues
Ligne « Non attribué », jamais attribution automatique.
Répartition finale
Obligatoirement égale à 100 % avant validation.
Validation
Par chaque ayant droit, version par version.
Bulletin
Généré automatiquement après validation complète.
Master
Module distinct, sans réutilisation des pourcentages SACEM.
Point à confirmer par PDS
Si, dans certains deals, la négociation est formulée en « pourcentage de la catégorie auteur » plutôt qu’en points sur le total PHONO, PO devra obliger l’utilisateur à préciser la base du pourcentage et afficher sa conversion. La recommandation produit est de négocier et stocker directement des points sur 100 dès que possible.
Conclusion
L’objectif n’est pas de numériser le bulletin papier écran par écran. PO doit guider les équipes avec une interface métier simple : négocier ce qui est connu, conserver les parts restantes, compléter la répartition lorsque le morceau existe, obtenir les validations, puis produire le bulletin automatiquement. Cette séparation évite de bloquer les deals tout en sécurisant la déclaration finale.

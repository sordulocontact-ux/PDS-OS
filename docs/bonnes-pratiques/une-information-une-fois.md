# Une information, une fois

**D'où** : retour de Sacha du 03/12/2026 sur le Cadrage et le Cadrage juridique (« énormément
d'information pour rien »), `retours-design.md`.

## Le geste

Avant de poser un texte, un compteur ou une ligne sur un écran, chercher s'il est déjà dit ailleurs sur
la même page (le Parcours à gauche, l'en-tête, l'encadré de PO, une pastille d'état) :

1. **Un nombre se dit une fois, d'un seul calcul.** « 1 sur 20 » dans l'encadré, « répondre à 9
   questions » dans le Parcours et « 19 à répondre » sous « Avancement » comptaient trois choses
   différentes ; une seule fonction (`stillToAnswer` au Cadrage) les donne tous. Un stepper de thèmes
   avec ses « 0 / 3 » au-dessus d'un « 1 sur 7 » est un deuxième compteur : on le retire.
2. **Pas de phrase qui explique** une recommandation (la pastille « Recommandé » suffit), un bouton
   (« Tout est juste ? Confirmez-les… » à côté de « Confirmer les n »), ni le pourquoi d'une question
   sous son titre. Une ligne grise au plus sous un champ : sa source, sinon l'aide, et rien quand le
   libellé du choix la dit déjà.
3. **Ce qu'un autre écran a fait confirmer ne se redemande pas.** Le Cadrage juridique ne repose pas
   ce que la dimension « Cadre juridique » a réglé ; il le dit dans « Questions que PO ne pose pas ».
4. **Une valeur se lit comme une phrase**, pas comme une suite d'étiquettes séparées par des points :
   « PDS (Néons) : artiste principal, aucun contrat artiste », pas « PDS · Artiste principal · Aucun
   contrat artiste · Automatique ».
5. **Ni qui ni quand sous un document dont la pastille dit l'état** (« Créée par … le … · validée
   par … ») : Activité le garde.
6. **Rien ne doit élargir la page** : un bouton au long libellé dans une rangée déborde ; une liste de
   choix se fait en lignes (`FactRowFrame`), pas en boutons.

## Pourquoi

Le chef de projet lit l'écran pour agir. Chaque redite est un nombre de plus à rapprocher des autres, et
quand deux comptes divergent, il ne sait plus lequel croire.

# DESIGN.md

Design system de PDS OS, reconstruit section par section. Ce fichier fait foi pour
l'apparence de l'interface. Une section absente = pas encore décidée : demander, ne pas
inventer.

Valeurs : `app/globals.css`. Couches, `tokens.json` généré, contrat des composants, marche à suivre
pour changer de design system et miroir Figma (variables, composants, écrans clés) :
`design-system/README.md`.

---

## 0. Regarder l'écran et le parcours à chaque modification (Sacha, 26/11/2026)

Un écran n'est pas fini quand le build passe. Il est fini quand on l'a vu, avec le parcours autour.
Cela vaut pour chaque modification, même petite.

1. **Voir chaque état rendu.** Faire une capture dans le navigateur à chaque étape du geste : avant,
   pendant, après, vide, erreur. Si le serveur de Sacha est éteint, en lancer un (worktree et
   `next start`, Docker si besoin) plutôt que de livrer sans avoir regardé.
2. **Critiquer la capture comme une capture de Sacha.** Vérifier :
   - qu'aucun élément ne contredit l'état de l'écran (texte, zone vide, bouton) ;
   - le texte (§ « Texte à l'écran ») ;
   - les alignements de la grille ;
   - qu'il ne faut pas défiler jusqu'à l'action ;
   - les champs inutiles dans ce cas précis.
3. **Rejouer le parcours entier, pas seulement l'écran touché.** Vérifier ce qui vient avant, ce qui
   vient après, le retour en arrière, et les autres écrans qui utilisent le même composant (règle 7
   de `CLAUDE.md`). Le reste doit rester fluide.
   **Chercher aussi les patterns semblables qui n'utilisent pas le même composant** (Sacha, 26/11/2026)
   et les aligner. Exemple : le dépôt d'un contrat montre le contrat à gauche et les informations à
   droite, donc le modèle aussi ; un fichier choisi s'affiche partout de la même façon. **En cas de
   doute sur un écran à modifier, poser la question** avant de le changer.
4. **Un composant réutilisé se relit dans son nouveau contexte.** Ce qui convenait ailleurs peut
   devenir absurde ici. Exemple : une zone de dépôt qui reste vide alors que le fichier est déjà
   déposé.
5. **Un résultat retombé sur la valeur par défaut est un échec.** Exemple : un titre pris du nom du
   fichier, ou « Aucun » partout dans un pré-remplissage. Il se signale, il ne se compte pas comme
   réussi.
6. **Ce qui n'a pas pu être vu se dit en tête du bilan**, comme un risque, jamais en fin de liste.

Origine : « Nouveau contrat » du 26/11/2026, livré sans avoir regardé l'écran après le dépôt du
fichier (`docs/bonnes-pratiques/retours-design.md`).

---

## 1. Icônes

### Famille

**Nucleo Sharp**, et uniquement elle. Angles vifs, extrémités de trait carrées
(`strokeLinecap="square"`), jonctions en onglet, trait de 2 px dessiné sur une grille de
24 × 24. Aucune autre famille ne se mélange avec elle.

`lucide-react` a été retiré. Piège : `components.json` déclare encore
`"iconLibrary": "lucide"`, donc un composant ajouté par `shadcn add` arrive avec des
imports Lucide : les remplacer avant de commiter.

### Où prendre une icône

1. **Dans `nucleo-sharp-essential`** d'abord.
2. **Sinon, dans `components/icons/`** : icônes dessinées par nous dans le même style,
   exportées par `components/icons/index.ts` (`import { IconCopy } from "@/components/icons"`).
3. **Absente des deux** : la dessiner dans `components/icons/`, un fichier par icône,
   en réutilisant le composant `Icon` de Nucleo et le groupe `SharpStroke`
   (`components/icons/sharp-stroke.tsx`) : grille 24, trait de 2, bouts carrés,
   jonctions en onglet, tracés alignés sur des coordonnées entières, marge de 2 à 3
   unités au bord. Jamais de SVG copié d'une autre famille.

### Paquet

- **Aujourd'hui : `nucleo-sharp-essential`** (npm public, gratuit, ~180 icônes, 24 px).
  Choisir d'abord dans ce jeu ; la liste est dans
  `node_modules/nucleo-sharp-essential/dist/components/`.
- Plus tard, peut-être : `nucleo-sharp` (paquet complet, licence payante, clé dans
  `NUCLEO_LICENSE_KEY`, jamais commitée). Le jeu gratuit en est un extrait : le
  passage ne devrait changer que le chemin d'import (à vérifier le moment venu).

```tsx
import { IconCheck } from "nucleo-sharp-essential";
```

### Licence : 250 icônes par projet

La licence Nucleo autorise **250 icônes différentes au plus par projet**, et interdit de
redistribuer les SVG. Avant d'introduire une nouvelle icône, vérifier qu'une icône déjà
utilisée ne fait pas l'affaire.

### Tailles

Taille réglée par classe Tailwind, jamais par la prop `size` :

| Usage                                   | Classe   |
| --------------------------------------- | -------- |
| Dans une ligne de texte, un badge       | `size-4` |
| Bouton, champ                           | `size-5` |
| Navigation (barre latérale, tiroir)     | `size-6` |
| Icône isolée, état vide                 | `size-6` |

Le trait est fixé à 2 dans la grille de 24 : il s'affine avec la taille (1,33 px à
`size-4`). C'est voulu, ne pas le compenser.

### En-têtes de tableau

Essai de Sacha (25/11/2026) : chaque colonne d'un tableau de liste porte une icône `size-4` avant
son nom, dans la couleur de l'en-tête (`DataTableHead icon`). L'icône dit **ce que contient la
colonne**, pas son libellé : elle est choisie dans `lib/ui/column-icons.ts`, jamais au cas par cas,
pour que « Responsable » ou « Échéance » aient la même icône partout ; la colonne d'un objet
(Projet, Artiste, Contrat…) reprend son icône de la navigation. Pas d'icône sur la colonne « ⋯ ».

**Texte coupé** (Sacha, 25/11/2026) : tout texte d'un tableau coupé par « … » se lit entier au survol,
dans une bulle posée sur lui (`OverflowHintArea`, intégré à `DataTable`) ; plus de `title` natif.

**Bandeau de groupe** (Sacha, 09/12/2026, liste des deals) : un groupe n'a son bandeau qu'à partir de **deux lignes** ;
les lignes seules sont réunies sous un seul bandeau en fin de tableau (« Autres deals »), et ce que le bandeau aurait
dit d'elles prend **sa colonne** (« Projet »), vide sous un bandeau qui le dit déjà. Quand un bandeau résume son
groupe, le résumé est **posé sur les colonnes** (`DataTableGroupCell`) : un seul chiffre sous la colonne qu'il résume
(« 4 accords sur 5 » sous « Étape », la date sous « Échéance »), jamais une suite de compteurs après le titre.

**Un fait par colonne** (Sacha, 25/11/2026) : une cellule ne superpose jamais deux informations
(« Rattaché à » + son type, un contrat + son état, une date + son motif) ; chacune a sa colonne.
Seule la cellule du nom garde une sous-ligne grise (`DataTableMedia`), pour ce qui précise le nom
(version, variante, organisation) ou, sur téléphone, les colonnes masquées. **Jamais une date sous un
titre** : la date a sa colonne (Notes, rappel de Sacha du 27/11/2026). L'icône d'une ligne sans image
(`DataTableIcon`) est **seule, sans rond**, grise, avant le nom (Sacha, 27/11/2026, d'après Accordee) ;
parmi des photos (Réseau), elle garde leur largeur (`size-9 justify-center`) pour aligner les noms.
Toutes les icônes de ligne font **18 px**, celle d'un fichier aussi (`FileTypeIcon md`), dans la **teinte vive**
de son type (`--hue-*-icon`, `hueIconClass` : le `-fg` des pastilles était « trop sombre, désaturé », Sacha
27/11/2026). Une **pastille de teinte** (`StatusBadge` avec une teinte : projet, deal…) a son texte en **13 px, sans
gras** (22 px de haut en `sm`, 24 en `md`) : en 12 px semi-gras elle se lisait « très petite », Sacha 27/11/2026.
Le tableau **« Titres » par artiste** d'un collectif suit cette règle depuis le 27/11/2026 (Sacha) : une info par
colonne, chacune avec son icône (Rôle seulement si les rôles diffèrent, Téléphone à part du Contact, Notes sur une
ligne coupée), tous les états en point + mot, **rien ne se modifie dans une case** (ni crayon, ni « Nommer », ni icône
d'ajout) : le nom de l'artiste ouvre sa fiche latérale (`TitleArtistSheet`), où tout se lit en entier et se change.
Écart voulu avec « 5 à 6 colonnes visibles » : c'est le tableau de suivi d'Ibé (son Excel), toutes ses colonnes
restent ; il défile dans son cadre, Artiste fixe à gauche, sans colonne cachée sur bureau ni en-tête coupé.

### Couleur

Les icônes sont en `currentColor` : elles prennent la couleur du texte qui les porte.
Jamais de couleur en dur sur une icône ; changer la couleur du parent.

### Rangée de boutons

**Le bouton principal de création** d’une page liste porte « + » (`IconPlus`, `data-icon="inline-start"`,
ou `icon={IconPlus}` de `DialogButton`) : « Nouveau deal », « Nouveau projet », « Ajouter un titre » (02/01/2027).

**Jamais trois boutons à texte côte à côte**, nulle part (Sacha, 27/11/2026, après le 24/10/2026 qui ne
le disait que des rangées denses) : au plus **deux** boutons avec un libellé (le geste principal, et un
secondaire), le reste soit en **boutons-icônes seuls** (`IconAction`, `DialogButton iconOnly` : icône
`size-5`, `aria-label` et infobulle avec le libellé ; pour des gestes que leur icône dit sans ambiguïté :
copier, PDF, modifier, supprimer), soit dans le **« ⋯ »** (`RowActions` : `onSelect`, `href`, ou `dialog`
pour un formulaire en modale). Le « ⋯ » et les icônes seules ne comptent pas dans les deux. Les deux
boutons d'un pied de modale (`DialogFormActions`) ne sont pas concernés.

**« Signaler un blocage » et « Noter une information » sont dans le « ⋯ » de l'en-tête du module**, à côté de
« Qui fait quoi », dans tous les modules (05/12/2026, audit des parcours) : plus de deux boutons texte seuls au
pied de chaque étape. Les informations notées restent au pied de l'étape (`StepToolsBlock`).

**Lien privé** (maquette Figma PDS OS, node `229:2257`) : en-tête = icône lien, « Lien privé
de … », pastille d'état ; dessous, l'URL dans une pastille avec son bouton-icône « Copier »
(icône copy), puis « Relancer » et « Nouveau lien » en texte, le reste (« Marquer comme envoyé »,
« Révoquer l'accès ») dans « ⋯ » (27/11/2026 : jamais trois boutons à texte). Ni
sous-titre ni ligne de dates : seuls « Révoqué le … » ou « Expiré le … » s'affichent.

### Icônes de la Planche (04/12/2026)

Le Brief de sortie et la page Marketing (la Planche) ont **une icône par fait** et **une icône par type
d'action**, Nucleo Sharp seulement, sans fond, à l'encre secondaire, **jamais de couleur par type** (la couleur
reste aux états) :

- faits : Sortie le `IconCalendarDays`, Enveloppe `IconMoneyBillCoin`, Objectif `IconTarget`, KPIs
  `IconChartBarTrendUp`, Priorité `IconStar`, Positionnement `IconCompass` (dessinée), Public `IconUsers2`,
  Narratif `IconFeather` ;
- types (`components/marketing/planche/type-icons.tsx`) : clip / vidéo `IconFilm`, contenus réseaux `IconMobile`
  (dessinée), playlisting `IconUnorderedList`, presse `IconNewspaper` (dessinée), influence `IconUsersHeart`,
  pochette / visuel `IconImage`, événement `IconMicrophone`, autre `IconGridCirclePlus` ;
- plus d'icônes d'échelle : le contrôle à trois niveaux a été retiré (Sacha, 04/12/2026), le zoom se fait sur l'axe.

**Sur la frise, l'icône du type n'apparaît qu'à petite échelle (« vue large »)** (Sacha, 04/12/2026), où la carte se réduit à l'icône et
au J-n ; en vue normale et rapprochée, le nom suffit (il dit déjà le type). Pas d'interrupteur « avec / sans ».
Les icônes restent sur les vignettes de type du panneau et sur les cartes de faits.

### Accessibilité

Le composant Nucleo n'ajoute pas `aria-hidden` tout seul :

- icône à côté d'un libellé → `aria-hidden` sur l'icône ;
- icône seule dans un bouton → `aria-hidden` sur l'icône **et** `aria-label` sur le
  bouton, texte tiré de `lib/i18n/fr/`.

---

## 2. Typographie

> **Depuis le 16/11/2026, le style de Finance est celui de toute l'app** (`docs/STYLE-FINANCE-PARTOUT.md`,
> qui fait foi sur ce fichier où ils diffèrent). L'ancien style reste entier derrière l'interrupteur de
> Réglages tant qu'Ibé n'a pas validé (§ 13 du guide) : ses valeurs sont **entre parenthèses** ci-dessous.

### Familles

- **Google Sans Flex** pour tout : titres, texte, boutons, tableaux. Licence OFL,
  chargée par `next/font/google` dans `app/layout.tsx` (axe de graisse variable seul).
- **Geist Mono** pour les identifiants, si un écran en a besoin.
  Servie depuis le dépôt (`app/fonts/geist-mono-latin.woff2`, OFL, `next/font/local`) et non plus par
  `next/font/google` : le 02/12/2026, Google a renvoyé des URL `fonts.gstatic.com/l/font?…&…` que Turbopack ne sait
  pas résoudre, ce qui cassait toute l'app en dev.
- **Sharp Grotesk** est la typo de titre des maquettes Figma, mais elle n'est **pas
  utilisable** : le vault n'en a qu'une version d'essai, sans licence commerciale, et
  PDS OS est un projet client. Si une licence web est achetée, il suffira de changer
  `--font-heading` dans `app/globals.css`.

### Échelle

Tokens dans `app/globals.css` (`--type-*`), classes Tailwind `text-display-*`,
`text-body-*` :

| Usage                                         | Token          | Taille | Graisse |
| --------------------------------------------- | -------------- | ------ | ------- |
| Salutation de l'accueil                       | `display-xl`   | 36 px (46)  | 500  |
| Titre de page                                 | `display-lg`   | 28 px (36)  | 500  |
| Sous-titre de l'accueil                       | `body-xl`      | 18 px (22)  | 450 (500)  |
| Texte d'introduction sous le titre, champ de recherche | `body-lg` | 16 px (18) | 450 (500) |
| Texte courant, cellules et en-têtes de tableau | `body-md`     | 15 px (16)  | 450 / 550 (500 / 600) |
| Bouton, navigation, état                      | `body-sm`      | 14 px (15)  | 550 (600) |
| Légende, sous-ligne, titre gris d'une carte    | `caption`      | 13 px (14)  | 450 (500) |
| Micro-chiffre d'un graphique ou d'un calendrier | `micro`       | 12 px (13)  | 450 (500) |

**Taille : 15 px pour le texte courant, 13 px pour une légende, 12 px seulement pour un
micro-chiffre** (style classique : 16 px courant, 14 px au plus petit, hors pastille de
compteur). Échelle agrandie d'un facteur 8/7 le 27/09/2026 à la demande de Sacha (14 → 16,
12 → 14), rapports entre paliers conservés : display 46 / 36 / 28 / 20, chiffres 32 / 22 /
16, texte 22 / 18 / 16 / 15, légende et en-tête de colonne 14, surtitre 13. Les classes
par défaut de Tailwind (`text-xs`, `text-sm`, `text-base`, `text-lg`…) sont branchées
sur ces paliers dans `app/globals.css` : `text-sm` = 16 px, `text-xs` = 14 px. Ne jamais
écrire une taille en pixels dans un composant.

**Exception 13 px (décision C0 du 18/10/2026, proto « Projet complet »)** : seulement pour
les **sources** (« Catalogue · le 02/10 », sous une valeur), les **libellés de la grille d'une
étape** (Exécute, Prérequis…) et les **pastilles** (`StatusBadge`), via le token
`--type-micro` (13 px, classe `text-micro`), jamais une valeur en dur. Tout autre texte reste à
14 px au moins. Le titre d'une page de module (h1 de `ModuleHeader`) est à **28 px** (30 px jusqu'au 10/11/2026, réduit quand il est devenu le nom de l'étape, Sacha)
(`--type-display-module`, classe `text-display-module`), et c'est aussi le titre de l'étape ouverte ;
la carte « Maintenant » à 22 px (`text-figure-lg`).

**Graisse (nouveau style) : 450 par défaut, 550 pour ce qui ressort, 650 rare** ; `font-medium`
vaut le texte courant ; la hiérarchie se fait par la taille et le gris (§ 2.2 du guide). **Style
classique :** **Graisse : medium (500) au minimum, partout.** Jamais de regular ni plus léger (demande
de Sacha, 27/09/2026) ; semi-bold (600) et bold (700) si besoin de hiérarchie. `body`
est en medium, et `font-normal` / `font-light` sont ramenés à 500 dans le bloc `@theme`
de `app/globals.css` : une classe héritée de shadcn ne peut pas réintroduire du 400.
La hiérarchie se fait par la taille, la couleur (`--text-secondary`, `--text-tertiary`)
et le semi-bold, pas en allégeant.

Espacement des lettres : **-4 %** sur les titres (`--type-display-tracking`), **-2 %**
sur tout le reste (`--type-body-tracking`). Le -2 % est posé sur **chaque élément**, pas
sur `body` seul : un `em` hérité se fige en pixels à la taille de `body` (un texte de
20 px recevrait l'espacement d'un texte de 14 px).

---

## 3. Couleurs d'état

Un état métier s'affiche dans un `StatusBadge` : pilule, fond pâle, texte foncé. Six
tons sémantiques, et seulement six (`--tone-*` dans `globals.css`) :

| Ton       | Sens                                   | Exemples                                  |
| --------- | -------------------------------------- | ----------------------------------------- |
| `neutral` | rien à faire pour l'instant, ou écarté | étape non commencée, brouillon, sans date |
| `info`    | en cours                               | étape en cours, projet lancé, transcription, sortie prévue |
| `warning` | attend l'action de quelqu'un           | validation attendue, transmis, invité, proposé |
| `success` | fait, en ligne                         | validé, prêt, approuvé, en ligne          |
| `danger`  | bloqué, refusé, en échec               | refusé, échec, en retard, citation introuvable |
| `action`  | une validation attend une décision | étape « À valider », carte « Validations qui m'attendent » |

Le ton `action` est **gris** (fond `--tone-neutral-bg`, texte encre) depuis le 18/10/2026
(décision C0, proto « Projet complet » ; ticket « Architecture globale » d'Ibé : « noir,
blanc, gris, sans violet ») : il garde son nom et son sens, sa pastille ne se distingue plus
par la couleur mais par son libellé (« À valider », « ✦ PO »).

Dans le style actuel, un état s'affiche en **point de couleur et mot** (sans fond, `globals.css`).
Un **tag** (`StatusBadge tag`) garde sa pilule à fond pâle : il était réservé à l'**état principal
d'une ligne** quand plusieurs colonnes d'états se suivent (Maël 25/11/2026, Statut de « Titres et artistes »).
**Retiré de ce tableau le 27/11/2026** (Sacha : deux styles d'état sur une même ligne) : le Statut y est en point +
mot comme les autres colonnes ; la prop reste pour un écran qui en aurait besoin, aucun ne l'emploie.

- **État d'une information** (un fait, un champ, une dimension, une valeur) : trois mots et
  trois tons, les mêmes dans tous les modules (Ibé, 01/11 : « « à faire » serait plus
  compréhensible » ; Sacha, 06/11/2026) : **À faire** (`warning`, il manque quelque chose),
  **À vérifier** (`info`, connu mais pas encore confirmé par une personne : proposé, déduit,
  déclaré, noté), **Fait** (`success`). « Plus tard », « Non applicable » en `neutral`.
  Plus de « Manquant », « Connu », « À renseigner », « À compléter », « À confirmer » comme
  état d'une ligne ; la provenance (déclaré, déduit…) se dit dans la source sous la valeur.
  **Une information manquante n'est jamais rouge** : `danger` reste aux refus, échecs et
  blocages, et au champ manquant après un essai d'enregistrement (§ 4). **Une attente n'est jamais rouge non
  plus** (Sacha, 10/11/2026) : décision requise, en attente de quelqu'un, modifications ou corrections
  demandées, retard transmis à la direction sont en `warning` ; la colonne du parcours dit « À vous : … »
  quand l'étape attend la personne qui la regarde. Les cycles de vie
  d'un objet (versions, plans, déclarations, matériel…) gardent leurs propres mots.
- La correspondance état → ton vit **uniquement** dans `lib/ui/state-tones.ts`. Un écran
  n'écrit jamais une couleur, il passe `tone={…Tone[état]}`.
- Le libellé porte toujours le sens : la couleur ne fait que le renforcer
  (daltonisme, impression).

## 3 bis. Sélection

Le **bleu est l'accent unique de sélection** (décision de Sacha, 27/09/2026) : jeton
`--selection` (#155dfc depuis le 07/10/2026, Figma « Checkbox base » ; #64a2ff avant), avec `--selection-border` (contour) et `--selection-bg` (fond
pâle). Classes Tailwind `accent-selection`, `outline-ring`, `border-ring`. Il habille :

- le **focus** clavier, partout (`--focus-ring` = `--selection`, aussi dans la modale) ;
- un **champ en saisie** (`Input`, `Textarea`, `Select`, saisie de PO) : contour bleu ;
- une **radio** native (`accent-selection`) ;
- une **case à cocher** : toujours le composant `Checkbox` (`components/ui/checkbox.tsx`),
  d'après le Figma « Checkbox base » (49:12665) : 16 px (`sm`, rayon 4) ou 20 px (`md`,
  rayon 6) ; au repos contour `--border-default` sur fond blanc ; survol, focus, cochée ou
  demi-cochée : contour `--selection` et fond `--selection-bg`, coche ou tiret bleu en trait
  arrondi ; désactivée : fond `--surface-soft`, coche grise. Jamais d'`<input
  type="checkbox">` brut ni de case pleine bleue ; la case des menus (`SelectItem
  indicator="checkbox"`) reprend le même dessin (`CheckboxMark`) ;
- une **carte de choix** cochée (`ChoiceCards`, tuile ou non) et une option retenue de la
  Stratégie (`optionClass`) : contour `--selection-border`, fond `--selection-bg`.

À changer dans `app/globals.css` seulement (la modale, en verre clair, garde le même
`--selection-bg`). Ce n'est pas un ton d'état (§ 3) : le bleu `info` reste réservé à
« en cours ». Les pastilles `FilterChip` (filtres qui se combinent) restent en encre pleine :
un filtre actif n'est pas une sélection de formulaire. Un choix unique (`ChipChoice`) est un
`SegmentedControl` gris (§ 4, « Onglets et filtres de liste »). **Une ligne ouverte ou
sélectionnée** (une ligne de liste ouverte sur place, la ligne dont l'objet est ouvert dans
l'encadré de PO : `FactRow current`) est **gris clair** (`--surface-sunken`, comme la page ouverte
de la navigation), jamais teintée de bleu (Sacha 09/11/2026) ; le bleu reste au contrôle coché.

## 3 ter. Teintes de catégorie

Pour reconnaître d'un coup d'œil une **catégorie** dans un tableau, sans aucune valeur
d'état : l'**étape** d'un projet (Cadrage bleu ciel, Stratégie indigo, Conception rose,
Production orange, Livraison sarcelle, Défense jaune, Bilan ardoise) et son **type**
(Musical violet, Contenu vert tilleul, Événement sable), distincts des étapes puisqu'ils
sont sur la même ligne. Jetons `--hue-<teinte>-bg` / `-fg` (`app/globals.css`), variantes
de `StatusBadge`, correspondance dans `lib/ui/category-hues.ts` seulement.
Le **type d'un fichier** est aussi une catégorie (`FileTypeIcon`, d'après Accordee, Sacha 24/11/2026) : icône
seule dans la teinte de son type, sans disque autour (Sacha 25/11/2026), devant son nom, PDF rouge, tableur vert, texte bleu ciel, présentation orange, image violet, audio indigo,
vidéo rose, archive sable, autre ardoise (`fileTypeHue`). Le rouge et le vert (`--hue-red-*`, `--hue-green-*`)
sont réservés aux types de fichier : ailleurs ils se liraient comme un état.
Le **titre d'une ligne** dans les tableaux du Juridique est aussi une catégorie : un tag dans
une colonne « Titre », une teinte par titre selon sa place dans le projet (`titleHue`). Il
n'est jamais ajouté au sous-titre de la ligne (demande de Sacha, 04/10/2026).

Liste des projets : la colonne « Étape » ne montre **que l'étape** (jamais « En cours »,
« À venir » : cet état se lit sur le projet), ou « Brouillon », « Terminé », ou avant le
lancement le statut de transmission (« Transmis, à accepter »…).

Formulaire long en **blocs titrés** (`FormSection`) : une carte blanche à filet par groupe
(« Le projet », « Informations initiales », « Équipe »), sans la carte dans une modale. **Fiche à beaucoup de champs facultatifs en modale** (contact du Réseau, Sacha
05/11/2026 : « trop d'informations d'un coup » ; Attio, Linear) : une colonne (`FormDialog
size="medium"`, 640 px), l'essentiel toujours affiché, les autres champs affichés seulement s'ils
ont une valeur, les vides réduits à des boutons « + E-mail », « + TikTok »… sous les champs, qui
ouvrent le champ et y mettent le focus ; un champ refusé par le serveur reste ouvert. Pas de texte
d'aide sous un champ dont le libellé suffit. Essayés puis écartés le même jour : deux colonnes, puis
blocs titrés avec le titre à gauche (toujours trop de champs à la fois).

**Cartes de section** (`sectionCardClass`, `components/ui/section-card.ts`) : fond `bg-card`,
filet `--border-hairline`, `rounded-xl`, marge intérieure 16 px puis 24 px dès `md`. Les
mêmes pour `FormSection` et pour `PageSection card`. Fiche titre (Figma « PDS OS » 1:3,
04/10/2026) : **chaque bloc de chaque onglet est une carte** (y compris la bibliothèque de
l'onglet Fichiers), les tuiles de la Vue d'ensemble restent hors carte.
**Rien d'encadré dans une carte** (demande de Sacha, 04/10/2026) : ni contour, ni carte
imbriquée, ni traits entre les lignes. Les listes y sont des `DataTable` comme partout
(artistes interprètes avec le rôle en pastille et sans numéro, l'ordre n'ayant pas de sens ;
sorties de la Distribution), le dossier du titre une liste sans filet. Les pièces partagées
perdent leur cadre dans une carte par la variante `in-[.section-card]:` (classe posée par
`sectionCardClass`) : `FactList` passe en grille sans contour (faits côte à côte tant que la
largeur le permet), `EmptyNote` en simple ligne grise, le journal sans traits.
**Exception, les tableaux hors projet** (Sacha, 06/11/2026) : sur les pages hors d'un projet
(fiche titre et fiche artiste du Catalogue, page de session studio, fiche contact du Réseau), un
tableau dans une carte **garde son cadre, sa bande d'en-tête et sa marge de 16 px**
(`DataTable framed`), exactement comme la liste des projets : sans marge, le survol d'une ligne
collait au texte, et sans en-tête on ne savait plus ce que disait chaque colonne. Leurs listes
de lignes (`SectionRows`, supprimé) sont devenues ces tableaux. Les pages d'un projet gardent le
tableau sans cadre pour l'instant : Sacha les reprend à part.
**Tuiles qui filtrent** (État du master) : une tuile de chiffres peut être le filtre de sa page
(`StatTiles` `view`) ; active, elle passe à l'encre (contour `foreground`, fond `muted`), comme
une pastille de filtre active, et un nouveau clic la retire.
**Espacements d'un bloc** (`PageSection`, partout) : 2 px entre le titre et sa description,
20 px entre l'en-tête (titre + description) et le contenu.

---

## 3 quater. Thème sombre

Demande de Sacha du 10/10/2026 : toute l'application existe en clair et en sombre.

- **Choix** : menu du compte (pied de la barre latérale) et tiroir mobile, « Thème » :
  **Système** (défaut, suit le réglage de l'ordinateur), Clair, Sombre. `next-themes`
  pose la classe `.dark` sur `<html>` avant le premier
  affichage, sans éclair blanc. Le choix est une préférence d'affichage du navigateur,
  pas une donnée métier : il reste dans le stockage de `next-themes` (clé `pds-theme`),
  pas dans Supabase. Le changement est instantané (transitions coupées pendant la bascule).
- **Un seul endroit** : le bloc `:root.dark` d'`app/globals.css` redéfinit les tokens
  sémantiques (texte, surfaces, bordures, navigation, tons, teintes, sélection, jauges,
  contrôles, élévation, pont shadcn). **Jamais** la palette `--po-*`, **jamais** un
  composant. Un composant qui lit un token marche dans les deux thèmes ; une couleur brute
  de la palette (`text-ink-800`, `bg-[var(--po-…)]`) ne s'inverse pas : ne pas l'employer
  pour du texte ou un fond (gris moyens `text-grey-400`, points d'état : tolérés, lisibles
  sur les deux fonds).
- **Règles** : plus une surface est haute, plus elle est claire (`--surface-app` #0a0a0a
  → page #0f0f0f → carte #161616 → menu #1c1c1c) ; fonds discrets (doux, creux, survol,
  appuyé) en blanc translucide, lisibles sur la page comme sur une carte ; texte principal
  #ededed, jamais blanc pur ; le bouton principal, l'action définitive et le carré du logo
  passent en clair ; tons d'état et teintes de catégorie en fond sombre teinté **opaque**
  et texte clair (≥ 7:1) ; bleu de sélection éclairci (#3b7bff) pour garder 3:1 sur le
  noir ; ombres plus denses, les filets portent la forme.
- **Modale « verre »** en sombre : le même verre (88 % de `--surface-raised`, donc sombre),
  filet `--border-default` pour se détacher de la page (§ 4, « Modale »).
- Hors périmètre : les PDF exportés (Brief, contrats, bulletin SACEM) restent clairs.

---

## 3 quinquies. Le Marketing par action (03/12/2026)

- **Page d'un objet du Marketing** (Stratégie, action, Direction créative, Bilan) : `ObjectPage` — titre = le nom de
  l'objet, « Qui fait quoi » à droite, fil « Projet / Marketing / Objet », puis `StepFrieze` (points liés,
  `mine` pour celui qui attend la personne), puis l'étape seule, sans carte : le patron de tous les modules (« Patron
  d'étape : la frise en haut »). Pas de pilules.
  **Flèche de retour avant le titre** (`BackLink icon`, prop `back`, Sacha 04/12/2026) : vers la page Marketing ; même
  flèche sur « Projet » ou un son du Juridique d'un collectif (`LegalSonFrame`), vers la liste des sons ; sur un titre du
  Master d'un collectif de plusieurs titres, vers la liste des titres ; sur une sortie de la Distribution d'un collectif,
  vers « Sorties » ; sur les Anomalies de la Distribution, vers ses étapes (elle remplace « ← Parcours »). Une seule flèche
  par page, vers la page parente (jamais l'historique du navigateur) ; une page ouverte par la barre latérale n'en a pas.
- **Page Marketing** : `PlanLine` (un objet en une ligne, l'état à droite, « À vous · … » en couleur de sélection),
  `PlanBlock` (bloc repliable natif `<details>` : Budget). **Le rétroplanning est la Planche** (04/12/2026, « La
  Planche » ci-dessous) : une carte par action, son état en seconde ligne, terminée atténuée avec une coche à sa place
  (plus de bloc « Terminées »), « Aujourd'hui » dans chaque voie, un clic ouvre sa page.
- **Brief de sortie** : **la Planche** (04/12/2026) : les faits en cartes avec leur icône, Positionnement et Public en
  emplacements, les actions sur l'axe en J-n ; la direction lit le même écran en document (« La Planche » ci-dessous).
  Remplace les lignes `BriefFact` / `BriefTextLine` / `BriefActions` (« trop algorithmique », Sacha et Ibé).
- **`FactRowFrame`** : libellé et valeur côte à côte selon la largeur de la **ligne** (requête de conteneur
  `@lg`), plus celle de la fenêtre ; valeur au moins 10 caractères (B3).
- **« Ajouter une dépense »** n'est plus dans les en-têtes : dans le bloc Budget de la page Marketing (et Budget,
  Finance).

## 4. Coquille, surfaces et arrondis

Source : maquette Figma « Desktop - 11 » (accueil) et « Devis Sordulo » nœuds 120:47 /
120:74 (navigation), fichier « Devis Sordulo ».

### Coquille

- Fond de l'application `--surface-app`. La barre latérale est **collée au bord de
  l'écran, pleine hauteur, sans arrondi ni ombre**, un filet `--nav-border` à droite
  (Figma « PDS OS », nœuds 47:12055 dépliée et 47:12047 repliée, 07/10/2026 ; avant :
  carte flottante à 16 px du bord, `--shell-inset` vaut désormais 0). Largeur
  `--nav-width` (218 px) ou `--nav-width-collapsed` (68 px), marge intérieure 8 px.
  `components/shell/sidebar.tsx`.
- **Pages en groupes (Sacha, 29/11/2026, d'après Accordee)** : Accueil et PO en tête sans titre, puis « Mon
  espace » (Travail, Calendrier, Notes, Mails), « Label » (Projets, Sessions studio, Artistes, Catalogue, Fichiers,
  Repérage) et « Business » (Réseau, Contrats, Deals, Dépenses, Finance) ; puis, sans titre, Équipe,
  Retours et **Paramètres** (sortis du menu du compte), à la suite dans la même liste qui défile, **pas fixés en
  bas** (Sacha, 29/11/2026). Le titre d'un groupe (13 px, `--nav-fg-muted`, chevron) le
  replie ou le déplie, pour la visite ; ouvrir une page d'un groupe replié le rouvre. Un groupe sans page permise au
  lecteur n'apparaît pas. Barre repliée en icônes : un filet entre les groupes, rien ne se replie. Un groupe de plus
  = une valeur de `NAV_GROUPS` et son titre dans `fr.shell.nav.groups`.
- En haut, le monogramme PDS OS (`PdsLogo`, `Logo.svg` du 30/10/2026, 36 px de large, couleur
  `--nav-brand-fg`) dans un carré noir de 60 px arrondi 16 px (`--nav-brand-bg`) et le bouton pour replier / déplier (icône 20 px). Dessous, la navigation
  (`lib/ui/nav-items.ts`) : éléments de 40 px, icône 20 px (nouveau style : 36 px, texte 15, icône 18, 2 px entre eux), fond `--nav-item-active-bg`
  sur la page ouverte, `--nav-item-hover-bg` au survol. Repliée : icônes seules,
  centrées, libellé en `Tooltip`. Sur un écran trop court, seules les pages défilent, sans barre, avec un
  fondu au bord qui en cache (`useScrollFade`, comme Vercel et Supabase) ; le logo et le compte restent fixes. En bas, sur un filet : l'avatar (initiales) et le nom
  de la personne connectée, qui ouvrent un menu (nom, email, « Envoyer un retour »,
  « Se déconnecter » ; `AccountMenu`), et la cloche ronde à droite, point bleu
  `--nav-unread-dot` s'il y a du non lu. Repliée : la cloche au-dessus de l'avatar
  (absente du Figma replié, gardée pour ne pas perdre les notifications dans un
  projet). Le texte reste en `body-md` (16 px) : le Figma est dessiné à 14 px, avant
  l'agrandissement 8/7 de l'échelle (§ 2).
- **Le « + » (Sacha, 27/11/2026)** : en tête de la barre, à gauche du bouton qui la replie (même
  bouton icône ; à côté de « Rechercher… ⌘K », il coupait le libellé ; repliée : sous la loupe ;
  téléphone : dans l'en-tête, à la place de l'ancien « + Dépense »), un bouton icône qui
  ouvre un menu de créations : Nouvelle conversation, Écrire un mail, Ajouter une dépense, Nouvelle
  réunion, Nouveau contact, Nouveau deal (ordre fixe, filtrées par droit, `lib/shell/quick-actions.ts`).
  Touche **N** par défaut hors d'un champ (pas C, qui lance la capture d'une zone pour un retour),
  modifiable dans Paramètres › Raccourcis clavier. Les mêmes actions forment le groupe « Créer » du ⌘K (en tête champ
  vide, filtrées par le texte). **Règle d'admission** : seulement un objet qui existe hors d'une étape
  (jamais un geste d'étape, qui reste dans son étape), sept au plus ; chaque entrée ouvre le **vrai**
  formulaire et finit comme sur sa page. Pas de bouton flottant (geste de mobile, l'app est d'abord
  pour l'ordinateur). Références : Linear, Notion, Plain (le « nouveau » en tête de barre).
- **Paramètres en double barre (Sacha, 27/11/2026, d'après Accordee)** : seconde colonne « Paramètres »
  (Mes paramètres, puis Administration pour la direction), une page par sujet : bandeau, titre, puis des
  groupes de lignes (`Rows` + `SettingsRow` : libellé et au besoin une phrase à gauche, réglage à droite)
  ou une carte pour un formulaire. Onglets sur téléphone.
- **⌘K, groupes séparés (Sacha, 27/11/2026)** : un filet au-dessus de chaque titre de groupe à partir du
  deuxième (« Créer » puis « Pages »…), dans toute recherche ⌘K (`SearchGroupLabel`).
- **Raccourcis clavier (Sacha, 27/11/2026)** : chacun change les siens dans Paramètres › Raccourcis
  clavier (`/app/settings/raccourcis`) : Rechercher (⌘K), Créer (N), Ouvrir PO (Espace Espace), Capturer
  une zone pour un retour (C). Une ligne par raccourci, ses touches en `Kbd`, « Modifier » (contour)
  puis « Appuyez sur la nouvelle touche… », Échap annule ; « Rétablir » (texte, à côté) quand il diffère
  du défaut. Refusés avec leur raison : touche déjà prise par un autre raccourci, ⌘ + une touche du
  navigateur (copier, rechercher, onglet…), autre chose qu'une lettre ou un chiffre (Espace : deux fois).
  **Toute touche affichée à l'écran** passe par `ShortcutKeys` / `shortcutText` (barre, infobulle du « + »,
  phrase sous PO, accueil), jamais écrite en dur.
- **Raccourcis personnels (Sacha, 28/11/2026)** : sous les raccourcis de l'app, « Mes raccourcis » liste
  ceux qu'on s'est créés (touches, « Retirer » en texte à côté de « Modifier » en contour), puis le bouton
  « Nouveau raccourci » : une fenêtre comme le ⌘K (recherche, accents ignorés ; liste rangée Créer, Pages,
  Finance, Paramètres, seulement ce qu'on peut ouvrir et qui n'a pas encore de raccourci). Choisir ajoute la
  ligne en écoute ; Échap la retire. Deux touches à la suite affichées en deux `Kbd` (« G puis F » dans une
  phrase). Conflit avec un de ses raccourcis : « Remplacer » ; avec un raccourci de l'app : refus. Les
  touches d'une action ou d'une page s'affichent à droite dans le menu « + » et dans le ⌘K. Choix de la
  fenêtre plutôt qu'une ligne vide par action : une quarantaine de cibles, une liste à emplacements ne
  tenait plus.
- Repliée par défaut sur une page d'un projet lancé, dépliée partout ailleurs ; le
  chevron l'inverse pour la visite en cours seulement, rien n'est mémorisé.
- Un item sans page encore reste visible, grisé, non cliquable (`disabled` dans `NavItem`),
  jamais retiré de l'ordre du Figma (le Calendrier l'a été jusqu'au 27/10/2026).
- **Sidebar contextuelle d'un projet lancé** (`components/projects/project-sidebar.tsx`,
  Figma « PDS OS » nœud 47:12056) : 200 px (`--project-nav-width`), contre la barre
  principale repliée, même géométrie (`sticky`, pleine hauteur, filet `--nav-border` à
  droite), **sans arrondi ni marge
  extérieure** (demande de Sacha, 07/10/2026). En haut, sur un filet, le **sélecteur de
  projet** (`ProjectSwitcher`) : le titre et un double chevron ouvrent les projets
  visibles (lus à l'ouverture, ordre de la liste Projets) avec une recherche, comme
  Vercel ou Supabase ; choisir un projet lancé garde la section ouverte (seulement la
  section : un call ou une étape du Juridique n'a pas de sens dans l'autre projet), un
  projet non lancé ouvre sa première page ; « Tous les projets » en pied. Puis les sections en groupes
  titrés (ticket « Architecture globale », 08/10/2026) : **Vue d'ensemble** puis
  **Cadrage**, sans titre de groupe, au-dessus de tous les workflows ; **Workflows**
  (Master, Juridique, Marketing, Distribution, menés en parallèle ; un « ⓘ » donne la légende
  de leurs points de statut, un point gris dit où se lancer) ; **Pilotage** (Travail, Équipe,
  Planning, Budget, Validations, Activité) ; **Ressources** (Calls, Livrables, Fichiers ;
  plus « Production », nom d'une étape du Marketing, test UX du 09/10/2026). Plus rien ne s'appelle « Processus » ni « Workflow ». Liste et groupes :
  `lib/ui/project-sections.ts`. Chaque section a sa page (Marketing = Stratégie,
  Conception, Activations, entrée par la Stratégie ; Distribution = la Sortie ; Master,
  ouvert par son État du master ; Juridique, ouvert par son État des lieux). Sans
  `manage_legal`, le Juridique reste listé, **grisé avec un cadenas** et sa raison, jamais
  un lien (sa page répond toujours 404) ; en onglets, il n'a pas d'onglet.
- **En-tête de module** (`ModuleHeader`, `components/shell/module/`, décision C0 du
  18/10/2026, proto « Projet complet ») : remplace le titre de section (`ProjectPageTitle`, 28 px,
  fil dans le h1) et les chevrons (`SectionSteps`). De haut en bas :
  1. **fil d'Ariane dans la barre du haut** (Figma PDS OS 304:20801, Sacha 29/10/2026) : une barre
     de `--project-bar-height` (56 px filet compris, aligné sur la tête de la colonne du projet et le bandeau d'une section) avec un filet
     dessous, sur toute la largeur de la colonne ; le fil à 24 px du bord, 16 px medium
     `--text-tertiary`, séparateur « / » : « Module / [sous-module /] Étape », **sans le projet**
     (la barre latérale du projet le nomme) ; chaque segment sauf le dernier est un lien, le
     dernier (`aria-current="page"`) en `--text-primary` ; **un segment qui a des frères porte un
     double chevron** (`IconChevronExpandY`, `CrumbSwitcher`, Sacha 10/11/2026, comme le sélecteur
     de projet) : le sous-module du Marketing (les cinq parties, avec la coche verte et le compteur
     « à vous » des pilules), l'activation ouverte (les autres activations, type · phase), le
     livrable de la Production (les autres livrables, qui produit · livré). Le libellé reste un lien
     vers sa page (sous une activation ou un livrable, « Activations » / « Production » remonte à la
     liste, jamais là où le sous-module s'ouvre), le chevron est un bouton à part qui ouvre la
     liste (recherche au-delà de 8) ; sur le dernier segment, libellé et chevron forment un seul
     bouton ;
  2. **pilules des sous-modules**, Marketing seul (Stratégie · Conception · Production ·
     Activations · Suivi & bilan) : pilule 36 px, fond `--surface-soft`, texte
     `--text-secondary` 15 px ; active = encre pleine (`--surface-inverse`) ; sous-module fait =
     rond vert 16 px coché avant le libellé ; compteur « à vous » (rond bleu `--selection`) après ;
  3. **ligne de titre** : h1 à **28 px** (`text-display-module`, 30 px avant le 10/11/2026). **Sur une page à parcours, c'est
     le titre de l'étape ouverte** (retour d'Ibé du 07/11, Sacha 10/11/2026 : le fil nomme déjà le
     module), son échéance en légende à droite (rouge en retard, `StepDue`) ; ailleurs le titre du
     module. **Rien sous le titre** (Sacha, 27/11/2026 : « les header sont toujours beaucoup trop
     surchargés ») : ni le pourquoi de l'étape, qui devient la description de « Qui fait quoi »
     (`StepWhyProvider`, PO sait aussi y répondre), ni une phrase qui explique la page (« Chaque
     sortie a sa date, son UPC… »). Un sous-titre ne reste que s'il nomme l'objet (« Mona Lys ·
     Single » de la Vue d'ensemble, les artistes d'un titre). Pastille de statut facultative à côté (Distribution, hors étape), actions à droite
     (« Qui fait quoi » en `ghost sm`, « Ajouter une dépense » du Budget) ; une page ouverte depuis
     une étape sans en être une (Plan de sortie) a la flèche de retour avant son titre, comme la
     page d'une activation ;
  4. **ligne de faits** (`ModuleFacts`), seulement quand le module donne les siens, et **un fait n'y
     est que s'il change ce qu'on fait sur la page et n'apparaît nulle part dessous** (Sacha,
     27/11/2026) : un réglage devient le libellé de son bouton (le mode de sortie des Sorties), un
     compte se lit dans sa liste, ce qui n'existe pas ne se dit pas (« Compilation Aucune ») (Master,
     Distribution, fiche de Production…) : 15 px `--text-secondary`, valeurs en semi-gras
     `--text-primary` (« Master final **Ven. 20/11/2026** », « Sortie **Sam. 05/12/2026** »), dates
     toujours par `formatDay`. La ligne du projet par défaut (« Néons · Mona Lys · Single »,
     Budget, Responsable, Sortie) n'est plus affichée (Figma 304:20801), ni l'état et les faits de
     la Vue d'ensemble, qui garde son nom seul. Sur l'étape d'un **titre d'un collectif**, la sortie
     est **celle du titre** (sinon de la compilation), jamais l'échéance du projet, et le titre n'est
     pas répété (le fil le nomme) (Sacha, 27/11/2026, Master d'« Assurance 30 »). **Rien d'autre que
     l'étape entre son titre et son contenu** : une vue de plusieurs objets n'y va pas. Dans un
     collectif, la vue des titres d'un module est **son entrée** (Sacha, 28/11/2026, proto « Entrée du
     Master ») : « Master », « Juridique » ouvrent la liste de leurs titres (`ModuleScopesList` ; au Juridique, « Projet » en carte au-dessus, `LegalProjectCard`, Sacha 29/11/2026), plus
     « Où en sont les titres » en bas de chaque étape.
  Le **Master et la Distribution n'ont plus de chevrons** (leurs étapes sont sur la frise),
  ni le Juridique ni le Cadrage. Le layout du projet rend un en-tête par défaut, tiré de l'URL ;
  une section qui a ses propres faits ou actions rend son `ModuleHeader` en tête de page, et
  celui du layout s'efface (règle et mécanisme : `docs/ARCHITECTURE.md` § 3 ter). Projet non
  lancé : son titre et son type restent l'en-tête.
- **Navigation du projet** (décision C0, construite au lot « coquille ») : celle du proto —
  Vue d'ensemble, Cadrage, **Workflows** (Master, Juridique, Marketing, Distribution),
  **Pilotage** (Travail, **Calls**, Validations, Activité, **Budget**, ticket MKT-S1-15). Calls y
  revient le 05/11/2026 (Sacha) : seconde porte vers les mêmes calls, comme Travail (un call
  ouvert là reste dans le projet, fil « Calls / titre » ; ouvert depuis Calls de la barre
  principale, il reste dans Calls avec « Projet : X › »). Équipe, Planning, Livrables et Fichiers
  sortent de la barre : leurs routes restent, joignables depuis leurs étapes. **Mobile** : la navigation du projet en **puces horizontales** défilantes
  au-dessus du contenu. Exception assumée à « une pastille = un filtre » (§ « Onglets et
  filtres ») : ces puces sont des liens de navigation, signalés comme tels (`nav`,
  `aria-current`), jamais mêlées à des filtres sur la même ligne.
- **Patron d'étape : la frise en haut** (`JourneyLayout frieze`, `StepPanel`, `docs/VISION-UX.md` § 4 ; Sacha
  03/12/2026 pour le Juridique d'un collectif et le Marketing, **« étends la frise partout » le 04/12/2026**) :
  colonne de contenu de **1180 px** au plus, comme la page d'un deal. De haut en bas : l'en-tête (`ProjectHeader`,
  titre et « Qui fait quoi » à droite, faits du module), les puces d'attention (écart 20 px), la frise (`StepFrieze`
  par `JourneyStepsFrieze` pour un point par étape, `LegalFrieze` pour des points regroupés ; écart 24 px), puis
  **le point ouvert seul, pleine largeur, sans carte** (écart 24 px). Plus de colonne « Parcours » : le Master, la
  Distribution, le Juridique (simple et collectif), les objets du Marketing (`ObjectPage`) et le Cadrage (04/12/2026). Sur un téléphone, le même ordre ; la frise
  défile dans sa boîte, chaque point garde au moins 96 px pour que les noms ne se touchent pas. **Titre** : celui
  du point ouvert avec son échéance pour un module à un objet (Master, Distribution, Juridique simple ; le nom du
  point pour un point de lignes : « Accord », « Dossier ») ; le nom de l'objet quand le module en a plusieurs (un
  son, une action, un deal). **Une frise lisible a six points environ** : au-delà, des points regroupés
  (`lib/legal/simple-points.ts`, `lib/legal/points.ts`), jamais une étape retirée ; la Distribution garde ses sept.
  **Écart voulu, la Stratégie du Marketing n'a pas de frise** (Sacha, 17/12/2026) : « Démarrer » est le premier segment
  de la barre de sa conversation (`opening` de `BriefTalk`), l'en-tête suivi directement de l'écran ; le Cadrage, le
  Master, la Distribution, le Juridique et les autres objets du Marketing gardent la leur.
  **Squelette** : `JourneyLoading` (la ligne de faits, les points de la frise au nombre du module, les lignes de
  l'étape). **« Anomalies » de la Distribution**, au pied de l'ancienne colonne, passe dans l'en-tête en contour à
  côté de « Qui fait quoi ». **Pas de carte « Maintenant » dans un module** ; elle reste en tête de l'Accueil, du
  Travail, de la Vue d'ensemble et des activations, avec le même filet que les autres cartes, `--border-hairline`,
  **sans ombre** (Sacha, 30/10/2026).
- **Juridique en frise** (proto `juridique-par-son`, Proposition, Sacha 03/12/2026 ; projet simple le 04/12/2026) :
  un collectif, le fil « Juridique / son ⌄ / point », le nom du son (ou « Projet ») en h1 ; un projet simple, le fil
  « Juridique / point », le titre du point. Puis la frise (l'étape qui attend la personne au nom bleu, `mine`), puis
  le point ouvert seul, pleine largeur. « Accord », « Fiches », « Dossier » et « Suivi » (d'un projet simple : le Dossier une
  fois son plan lancé, les démarches proposées avant) se lisent en lignes de texte (`FactRows`, une par démarche ou par étape, « Aya Nour · Validée
  le 03/12 ») ; un clic ouvre la ligne sur place (fond `--surface-sunken`) avec ses gestes, sa tête ou Échap la
  referme ; une seule ligne : ouverte d'office. Un point à venir : « Se débloque après : … » au cadenas, ses lignes en
  lecture (`LegalPointsFrame`, `docs/ARCHITECTURE.md` § 8 sexies).
- **Tout cadre et tout champ ont un fond** (Sacha, 10/11/2026) : l'étape n'est plus dans une
  carte, donc le fond de l'app (`--surface-app`) passe dessous. Un bloc dessiné par son contour
  (liste, carte de document, zone de dépôt, état vide) prend `bg-card`, jamais un contour seul ; un
  champ (`Input`, `Textarea`, `Select`, `DatePicker`, éditeurs) aussi, en clair comme en sombre,
  pour rester lisible sur un cadre plus foncé (`--surface-soft`, `--surface-sunken` : le bulletin
  SACEM). Un nouveau composant en contour naît avec `bg-card`.
- **Sidebar ou onglets : un seul interrupteur**, `DOUBLE_SIDEBAR` dans
  `lib/ui/project-sections.ts` (liste des sections partagée par les deux). `true` : la
  sidebar contextuelle ci-dessus, la barre principale repliée. `false` : une seule
  rangée d'onglets sous l'en-tête (`ProjectTabs`, même `TabBar` que l'artiste et le
  titre), la barre principale garde sa largeur ; Équipe, Activations, Validations et
  Activité n'ont pas d'onglet : listées dans « Aussi dans ce projet » sur la Vue
  d'ensemble, elles allument l'onglet Vue d'ensemble. Jamais les deux à la fois. Sous
  les onglets : le fil des étapes du Workflow ou rien — les filtres appartiennent à la
  page, une pastille veut toujours dire « filtre », jamais « autre page ».
- Ce qui attend quelqu'un se compte dans une pastille noire (`CountBadge`), jamais dans
  un bandeau : notifications non lues sur la cloche de l'en-tête mobile (un point bleu
  sur celle de la barre latérale, Figma), demandes d'accès en attente à droite
  d'« Équipe » (et sur le bouton du menu en mobile).
- Mobile : même navigation (pleine largeur) dans un tiroir blanc, ouvert depuis l'en-tête ;
  la navigation du projet y est la rangée de puces (`ProjectNavChips`, ci-dessus), toutes ses
  entrées (Validations, Activité et Budget compris, pour qu'aucune page ne soit sans accès).
- **« + Dépense » dans l'en-tête du téléphone** (BUD 4, 11/11/2026 : « t'es dans le rush, tu ajoutes
  une dépense après avoir commandé au grec ») : bouton contour `sm` à gauche de la cloche, sur toutes
  les pages, pour qui peut saisir une dépense (`read_artist_budgets` ou `pilot_projects`). Pas de
  bouton flottant ; sur ordinateur, l'entrée est sur la page Dépenses et dans chaque Budget. Le
  formulaire est celui de toute dépense, dans l'ordre justificatif (photo) → montant → libellé →
  poste → projet ou artiste (les derniers utilisés en tête) → statut (Payé par défaut) et date.
- Carré du logo en tête de la barre dépliée : **40 px, monogramme 24 px** (Sacha, 01/12/2026 : il faisait 60 et 36),
  à la hauteur du « + » et du bouton de repli. Barre principale repliée (dans un projet) : le logo s'efface,
  le bouton de dépliage reste seul ; « Travail » porte le nombre de mes actions
  du projet ouvert (`CountBadge size="sm"` 16 px au coin de l'icône).

### Barre de défilement

- **La nôtre, jamais celle du système** (retour du 09/11/2026), partout : page, barre latérale,
  modales, menus. Piste transparente, pouce en pilule de 6 px dans une largeur de 12 px
  (`--scrollbar-size`), couleur `--scrollbar-thumb` (= `--border-hover`), `--scrollbar-thumb-hover`
  (= `--text-tertiary`) au survol ; le thème sombre suit par ces tokens. `app/globals.css`, bloc base.
- **Sa place est toujours réservée** (`scrollbar-gutter: stable` sur `html`) : une page qui devient
  plus haute que l'écran (passer d'« Actions des projets » à « Mes tâches », ouvrir un pli) ne saute
  plus de côté, ni à l'ouverture d'une modale.

### Icône de l'app (Sacha, 01/12/2026)

**Source : Figma « PDS OS », page LOGO** (`m53Pg64HxLmuTNSebK5kgl`, node `617:4762`) : deux icônes, noire (« Frame 90 »)
et blanche (« Frame 94 »), carré arrondi (rayon 26 % du côté), lumière interne le long du bord et « po » en relief,
d'après Accordee puis Orca. Dessinées, pas rendues par macOS (une icône `.icns` est affichée telle quelle).
- **Onglet du navigateur** : la noire quand le navigateur est en thème clair, la blanche en thème sombre
  (`metadata.icons` de `app/layout.tsx`, `public/icons/`) ; `app/favicon.ico` (la noire) pour les vieux navigateurs.
- **iPhone** (`app/apple-icon.png`, carré, iOS l'arrondit), **notifications et e-mails** (`public/icon-192.png`),
  **app Mac** (`desktop/app-icon.png`, carré de 824 px dans 1 024 avec une ombre douce) : la noire.
- Pour la changer : exporter le cadre en PNG ×4 depuis Figma, retirer le gris du canevas dans les coins (masque du
  carré arrondi, bord dé-mélangé du gris), puis tirer les tailles. Le rendu SVG local des ombres intérieures diffère
  de Figma : partir du PNG.
Le logo de la coquille (`PdsLogo`) reste le monogramme plat, à la couleur du texte.

### Barre de titre de l'app Mac (Sacha, 01/12/2026)

Écart voulu de l'app Mac (`html[data-desktop-app]`, `app/globals.css`) : pas de barre de titre macOS ni de logo dans la
barre latérale. Son en-tête devient la barre de titre, comme dans Notion, Teams, Outlook ou Orca : **une bande de 56 px,
fermée par un trait à la même hauteur que celui du bandeau du titre des pages** (même `--border-hairline`), d'un bord à
l'autre de la barre. Sur sa ligne médiane (28 px) : les trois boutons de la fenêtre, « replier » épinglé juste après eux
(jamais déplacé, ouverte ou repliée), le nom « PDS OS », « + » à droite, en taille de barre de titre (boutons 28 px,
icônes 16 px). Repliée (aussi d'elle-même dans un projet, Finance, Paramètres), la barre d'icônes garde sa bande ; son
trait vertical commence sous la bande ; l'en-tête d'une colonne de section (56 px aussi) continue la bande, son titre
décalé après « déplier » ; sans colonne de section (Travail, Calendrier…), c'est le contenu du bandeau de la page
(`SectionTopbar`) qui commence après « déplier ». La barre latérale passe au-dessus du bandeau de la page, qui couvrait
« déplier ». Vérifié par mesure dans la fenêtre (positions et élément visible au premier plan) : Travail et calendrier
ouverts et repliés, Paramètres, Finance, un projet.

### Fenêtres flottantes de l'app Mac (01/12/2026)

La carte « Réunion détectée » (en haut à droite, comme celle de Notion) et la pastille de dictée (en bas au centre,
noire, comme Wispr Flow) sont les seules surfaces hors de la coquille : `FloatingCard` (variantes `card` et `pill`), carte
`bg-card`, filet, rayon `rounded-xl`, **sans ombre CSS** : la fenêtre a la taille exacte de la carte, macOS arrondit ses
coins (rayon lu sur la carte) et dessine l'ombre, comme pour un panneau natif. Une marge transparente autour de la
carte, même avec une ombre qui y tenait, était voilée de gris par la vue web (Sacha, 01/12/2026, deux captures). Pas de titre de
fenêtre ni de phrase d'explication : le service détecté, le call à rattacher, un bouton (`docs/APP-MAC.md`).

### Écran d'entrée

Une seule fois par onglet, en arrivant sur `/`, `/login`, `/signup` ou `/app…` ; jamais sur
une page partagée par lien, ni au rechargement, ni en naviguant dans l'app. Demande de Sacha
d'après une vidéo de référence (30/10/2026), dont les temps de mouvement sont mesurés image
par image.

- Fond noir (`--po-black`, comme l'icône de l'app, quel que soit le thème), monogramme blanc de
  72 px au centre, qui apparaît en 150 ms (opacité + flou de 8 px). Il reste 1 s au total :
  raccourci par rapport à la vidéo (2,4 s), puisqu'on le voit chaque jour et qu'il ne fait
  pas attendre plus que le chargement.
- Le logo rejoint **le logo de la page à sa place et à sa taille** (carré de la barre latérale,
  en-tête mobile ou écran de connexion) en 370 ms (`--ease-entry`), sans rotation, sa couleur
  allant vers celle du logo d'arrivée. À 160 ms, le noir s'efface et le contenu (`main`) monte de
  24 px en 250 ms. Dès ce départ, la page reçoit les clics.
- Page lente : le logo attend celui de la page ; au bout de 3 s sans lui, l'écran s'efface
  sur place. Sans JavaScript ou si le script échoue, la page revient seule à 8 s (CSS).
- Mouvement réduit : ni flou ni trajet, 400 ms puis fondu.
- `components/shell/entry-splash.tsx` : décision avant le premier affichage (script en ligne,
  `sessionStorage`, préférence d'affichage et non donnée métier), `entryLanding` sur `PdsLogo` =
  logo d'arrivée ; tokens `--duration-entry-*`, `--delay-entry-reveal`, `--ease-entry`.

### Présentation de la première connexion

D'après la maquette HTML du 30/10/2026. Quatre écrans dans la modale de l'app, large :
qui vous êtes ici, chaque projet est un parcours, ce qui est à vous vient à vous (avec
l'activation des notifications du navigateur), PO prépare et vous décidez. Remplace la carte
« Bienvenue » de l'accueil.

- **Quand** : à l'arrivée sur l'accueil d'un membre approuvé depuis moins de 30 jours qui ne l'a
  pas terminée (`member_welcomes`), après l'écran d'entrée. Terminée ou passée, elle ne
  revient plus. Fermeture : « Passer », « C'est parti » ou Échap, jamais un clic à côté.
- **Revoir** : « Revoir la présentation » dans le menu du compte et le tiroir mobile, sur place,
  sans rien écrire.
- **Texte** choisi par permission (`welcomeVariantOf`), jamais par le nom ; le poste est dit
  avec le libellé de l'app (« Votre poste : Chef de projet »), jamais accordé à une personne.
- **Visuels** : le nom et le poste de la personne sont les vrais. Le reste est un projet
  inventé, marqué « Exemple » ; ses dates sont calculées depuis aujourd'hui pour ne pas vieillir.
- **Mouvement** : le texte glisse dans le sens de la lecture (260 ms), le parcours avance seul
  en boucle. Mouvement réduit : fondu, parcours immobile.
- **À la fermeture**, « Maintenant » s'allume une fois (1,8 s) quand la page en a un.
- Clavier : ← →, Échap ; le focus reste sur le bouton principal.

### Bulle de PO (Ibé 30/11/2026, codée le 01/12)

Réunion du 30/11 : « une bulle en bas à droite, comme si c'était PO, tu cliques pour lui parler » ; le « + »
de création reste où il est. Sacha : qu'on puisse la déplacer.

- **Bouton rond de 48 px, noir (`bg-primary`), étincelle de PO**, à 16 px des bords, en bas à droite par
  défaut, sur toute page sauf celle de PO (qui a sa saisie en bas). Ombre `elevation-2` : elle flotte sur la page.
- **Se glisse** : tenue, elle se soulève (1,06) et suit le doigt ; lâchée, elle rejoint le **bord gauche ou
  droit** le plus proche, à la hauteur où elle tombe (têtes de discussion), avec un léger rebond
  (`--ease-spring`, 420 ms). La vitesse du lâcher la porte : un lancer suffit. Au-delà de l'écran, elle résiste.
  Sa place est gardée dans le navigateur (préférence d'affichage, pas une donnée métier). Pourquoi un bord et
  pas quatre coins : en haut à droite sont les actions de page, en bas à gauche le compte ; la hauteur libre
  laisse chacun l'écarter de ce qu'elle cache.
- **Un clic ouvre la conversation à côté d'elle** (au-dessus si elle est basse, dessous si elle est haute),
  sans voile : la page reste utilisable, un clic ailleurs ne la ferme pas ; Échap ou la croix la ferment, la
  bulle devient une croix tant qu'elle est ouverte. La conversation **reprend** à la réouverture ; le « + »
  de l'en-tête en commence une autre. Espace Espace et « Nouvelle conversation » du « + » l'ouvrent sur une
  nouvelle conversation (la première en écoutant).
- Les toasts (en bas à droite) **montent au-dessus** quand elle est dessous.
- **Sa conversation, d'après le Quick Chat d'Accordee** (Sacha, 01/12/2026) : panneau de 448 px sur 640 au plus,
  sans marge ; en-tête de 52 px sur un filet, « PO / titre de la conversation » (« Nouvelle conversation » avant la
  première question), puis « + » (nouvelle conversation), « Ouvrir en grand » (la page de la conversation) et la
  croix ; vide, l'étincelle de PO, « Nouvelle conversation avec PO » en `display-sm` et une ligne grise, centrés ;
  ensuite le fil, qui défile seul, et la saisie au pied avec la mention de PO.

### Saisie de PO (Sacha, 01/12/2026, d'après Accordee)

Partout où l'on écrit à PO (accueil, page de PO, bulle, « Je veux… » de Finance) : **une carte blanche** (filet
`--border-default`, sans ombre portée (Sacha, 01/12/2026), arrondi `--radius-xl` ; à angles droits pour « Je veux… »), le texte en
haut, puis une rangée d'**icônes nues** (sans filet, grises, teinte au survol) : « + », « @ », et à droite le micro et
l'envoi plein (noir). Le filet fonce un peu au focus, sans anneau bleu.

- **« + »** ouvre un menu en deux groupes : *Ajouter au message* (« Joindre une image », « Lier un projet, un
  artiste… ») et *Demander à PO de* (ce qui m'attend aujourd'hui, ce qui est en retard, préparer mon prochain call,
  rédiger un mail, faire le point sur ma semaine). Une demande part tout de suite, sauf « Rédiger un mail », qui
  attend la fin de la phrase dans la saisie.
- **« @ »** et « Lier… » ouvrent la recherche du ⌘K au-dessus de la saisie, ses fiches seulement (projet, artiste,
  titre, contact, contrat, deal, call, session) ; chaque élément lié devient une pastille dans la saisie, puis sous la
  question envoyée, où elle ouvre sa page.

### Accueil

- **Cartes-phrases depuis le 02/12/2026** (Ibé 30/11 : « épurer à fond » ; Sacha 02/12, proto « Accueil par
  rôle » v2, capture de Midday) : « Bonjour » puis le prénom en `--text-tertiary` (`display-xl`), à gauche
  comme la Vue d'ensemble de Finance, le sous-titre `body-md` dessous ; plus de saisie de PO au centre.
- Grille `HOME_GRID` (`components/home/home-grid.ts`) : 4 colonnes dès `xl`, 2 dès `md`, 1 sur téléphone,
  12 px entre les cartes. « Maintenant » (`WorkLead`) sur deux colonnes (trois sans « Aussi à vous »),
  « À venir » en quatrième colonne sur deux rangées, les cartes du rôle dessous.
- Chaque carte est une `SentenceCard` (`components/ui/`) : icône et sujet en `caption`, une phrase dont les
  chiffres sont en gras, puis au pied un chiffre en grand ou un petit visuel (courbe du solde, liste des
  prochains calls), et ce qu'un clic ouvre. Toute la carte est le lien, sauf « À venir » (`linkOn="foot"`) :
  chaque call s'y ouvre, le pied ouvre le Calendrier.
- **Peu de texte** (Sacha 02/12/2026, « trop de texte pour rien ») : une phrase d'une ou deux lignes, sans
  le nom de la carte répété. **Ce qui se liste se liste** (`CardLinks` : nom en semi-gras, une ligne grise
  dessous), jamais compté dans une phrase avant (« Encore 2 actions : … ») : « Aussi à vous », « À venir »,
  les deals à valider. Une carte qui ne fait que lister n'a pas de phrase, sa liste suit le titre.
- Sous la salutation, le sous-titre compte ce qui attend la personne (`HomeSummary`) ; la
  phrase « Suivez chaque sortie, du cadrage au bilan » le remplace pendant la lecture.
- Une question ouvre la **page de conversation** (d'après Midday) : en-tête avec retour
  et « + » en boutons carrés à contour, titre centré (la première question, tronquée) ;
  fil de 896 px qui défile seul, saisie teintée collée en bas avec la mention de PO.

### Page Travail

Refonte du 27/10/2026, d'après `docs/VISION-UX.md` § 2 (les cinq questions) :

- `PageHeader` (« Ajouter une tâche » en contour à droite, qui ouvre la modale d'une tâche de « Mes tâches » ; « Voir le calendrier » retiré le 09/11/2026, le Calendrier reste dans la barre), puis **« Maintenant »** : le cadre de
  `NowCard` (`NowFrame`), l'action la plus pressée — en tête les **étiquettes du projet et du
  module** à leur teinte (`ProjectTag`, `ModuleTag`, les mêmes que le tableau ; plus de « À vous » :
  tout le bloc est à vous), « En retard », « À valider », puis « Étape · avant le Sam. 05/12/2026 »
  (l'étape omise quand l'action la dit déjà), l'action en titre et son pourquoi collés (`TitleBlock`,
  comme le « Maintenant » des modules), une ligne « Validation : … · Ensuite : … » plus discrète
  (`caption`, valeurs en encre sans gras ; « · vous » quand l'étape suivante vous revient), le bouton plein
  « Ouvrir » (le geste, `actionHref`).
- **Une action se lit seule** (retour d'Akili du 01/11/2026) : son intitulé (`JourneyActor.todo`,
  `lib/i18n/fr/*-journey.ts`) dit le verbe **et son objet** (« Démarrer le cadrage », « Valider le
  dossier de distribution V2 », « Confirmer le dossier juridique »), jamais un geste qui ne se
  comprend que dans la page du module (« Choisir comment démarrer », « Valider la V2 ») : le même
  texte paraît dans Travail, l'Accueil et « Maintenant ». Deux modules n'ont jamais le même intitulé.
  Une démarche juridique nomme **son geste et sa personne ou son œuvre** (« Préparer le contrat de
  Sami Kader », « Proposer la répartition de « Néons » », `lib/legal/demarches/todo.ts`), jamais
  « Faire avancer la démarche » seul ; le contexte ne répète alors plus « Sami Kader · fiche et
  contrat » (`JourneyStep.subject`). Le geste d'une personne extérieure reste court, son nom le
  précède (« Sami Kader · remplir sa fiche »).
  Rien à faire : « Rien à faire pour vous », et la Vue d'ensemble de chaque projet dit qui on
  attend.
- Dessous, **Tout / À faire / À valider en contrôle segmenté** (nombre en gris ; plus des onglets depuis le
  09/11/2026 : deux barres d'onglets l'une sous l'autre sous « Actions des projets | Mes tâches » faisaient
  une double navigation), puis **un tableau** (`DataTable`, Sacha 28/10 :
  « comme Asana, Plane, GitLab ») : **Action** (l'endroit dans le module en dessous, « Mixage »,
  « Production › Pochette »), **Projet** (étiquette à la teinte du projet, `projectHue`, la même que
  dans les Calls et le Calendrier), **Module** (étiquette Cadrage, Marketing, Master, Juridique,
  Distribution à sa teinte fixe, `moduleHue`, dès 1024 px ; « — » pour une tâche libre ou un projet
  à accepter ; un livrable est au Marketing), **Échéance** (jj/mm, rouge en retard), **Validation** (qui valide, dès 1280 px), **État** (À
  faire, À valider, n propositions, statut de transmission). Les lignes sont rangées sous des
  titres de groupe par **échéance** (En retard en rouge, Cette semaine, Plus tard, Sans échéance,
  En attente d'un autre), avec leur nombre et un chevron qui replie le groupe. Sur téléphone :
  Action (projet, module et lieu en dessous) et État ; sous 1024 px, le module repasse sous
  l'action. L'action de « Maintenant » n'y est jamais répétée.
- **Mes tâches** (onglet à côté des actions, retour du 09/11/2026) : la **matrice d'Eisenhower par
  défaut**, la liste en second. **Chaque case est son propre cadre**
  (« une frame pour chaque partie ») : contour `--border-default`, rayon 12, fond carte, au moins 192 px
  de haut ; en tête, sur bande douce `--surface-soft`, son nom en `body-md` semi-gras, son nombre en
  tertiaire et son sens en `caption` ; puis ses tâches collées au cadre, filets entre elles (la liste n'a
  pas de contour à elle : rien d'encadré dans une carte). Les deux cases d'une rangée ont la même hauteur ;
  une tâche glissée dessus fonce le contour. **Une tâche mène à sa page** (retour du 09/11/2026) : son intitulé est un
  lien (flèche ↗ discrète) vers la page de son projet qu'elle concerne, dite dessous (« Minuit pile ›
  Budget ») ; sans page, la Vue d'ensemble du projet ; sans projet, pas de lien. Une ligne = case à cocher, intitulé
  `body-md` medium, échéance et réunion d'origine en `caption`. Les actions des réunions arrivent
  **sans validation** ; ajouter à la main est secondaire (bouton de l'en-tête, modale).

### Calendrier

- Page de la barre principale (27/10/2026), plus un item grisé. `PageHeader` seul ;
  Semaine / Mois et « Nouveau call » dans `CalendarToolbar` (Mois par défaut, Semaine), puis la
  grille : filets `--border-hairline`, jours hors du mois sur `--surface-soft`, aujourd'hui en
  rond d'encre. Une date = une pastille de la **teinte de son projet** (comme un call), 13 px,
  heure en chiffres tabulaires, « Sortie » en semi-gras ; point `--selection` = à vous,
  `--error` = en retard ; jour passé à 70 %. Téléphone : agenda par jour.
- **Une seule ligne d'outils** (Sacha, 27/11/2026) : Semaine / Mois et le bouton principal
  (« Nouveau call ») sont **sur la même ligne** que « Aujourd'hui » et la période, à droite
  (`CalendarToolbar action`) ; pas de second sélecteur à côté de Semaine / Mois (« Tout / À vous » retiré :
  deux fois le même composant), jamais une deuxième ligne ni un bouton dans l'en-tête. Dès `xl`,
  une colonne à droite : mini-mois (à côté d'une semaine seulement) puis « À venir » (rien affiché s'il n'y a rien). Voir
  `docs/bonnes-pratiques/retours-design.md`.
- **`EmptyState` sans texte** (Notes, 27/11/2026) : `body` est facultatif, un état vide de liste peut
  n'être que son icône et son titre (« Aucune note ») ; moins de texte à l'écran.

- **Travail et Validations d'un projet** (décision C0 du 18/10/2026, proto « Projet
  complet ») : la liste de **mes** actions tirées des parcours (`loadProjectJourneys`, une
  seule source), une ligne par action (« Module › Étape », pour quand) ; Validations = les
  mêmes, filtrées par le **type d'action** `validate` de l'acteur (`JourneyActor.kind`),
  jamais par le verbe du libellé. Ni tâches à part, ni tableau de bord.

### Onglets et filtres de liste

- **Onglets soulignés** (`TabBar`, `components/ui/tab-bar.tsx`, une seule barre) :
  libellé gris, encre pleine quand il est actif. **Un filet gris sous toute la barre**
  (`--border-hairline`, demande de Sacha le 05/10/2026 : sans lui la barre flottait) ;
  l'onglet actif est souligné par-dessus, d'un trait de 2 px qui **glisse** d'un onglet à l'autre
  (`transform` seul, `--duration-slide` 240 ms, `--ease-standard` ; posé d'un coup si le
  mouvement est réduit). Demande de Sacha, 27/09/2026. Sert aux sections d'une fiche
  (`SectionTabs`) et aux vues d'un tableau (`DataTableViews`).
- **Six onglets au plus sur une fiche, sur un seul niveau.** Au-delà, la barre déborde
  et les derniers onglets se cachent derrière une barre de défilement. On ne crée pas de
  second niveau (pastilles sous les onglets : on ne sait plus ce qui navigue et ce qui
  filtre) : on **fusionne** les sections voisines en blocs (`PageSection`) d'une même page,
  atteints par leur ancre. Fiche titre, 04/10/2026 : Vue d'ensemble (+ Variantes, Activité)
  · Audio (+ Sessions & pistes) · Crédits (+ Splits) · Droits · Projets & sorties (+
  Distribution) · Fichiers. Fiche artiste, 12/11/2026 (BIZ 10) : Budget et Deals fusionnés dans
  « Business » (Deals puis Budget), sans ajouter d'onglet. Dans une page fusionnée, une section vide est une `EmptyNote`,
  pas un `EmptyState`.
- **Tout filtre d'un tableau est en onglets** (`DataTableViews`, exporté avec
  `DataTable`, d'après une référence de Sacha le 27/09/2026) : un onglet par vue avec
  son nombre en gris entre parenthèses, calculé par le code, au-dessus du tableau **ou de
  son état vide** (les onglets restent quand une vue est vide). Vue dans l'URL (`href`,
  construit avec `viewHref`) ou filtre sur place (`onSelect`, Budget). Au bout de la
  barre, `action` : un bouton (« Ajouter une ligne ») ou un filtre secondaire en
  pastilles (Actifs / Archivés sur Artistes). Une seule vue : pas d'onglets. Casse
  normale, comme les onglets des fiches. En place : Artistes (relation), Masters et
  Projets (Actifs / Archivés, DG), Membres (statut), Budget (statut).
- **Contrôle segmenté** (`SegmentedControl`, `SegmentedLinks`, référence de Sacha « Spans | Traces »
  du 05/11/2026) : **tout choix unique parmi quelques-uns**, dans un formulaire (`ChipChoice` : type
  d'un contact, format, priorité) comme pour une vue de page dans l'URL (`ViewToggle`, historiques,
  versions). Un cadre à filet `border` sur `--control-bg`, rayon `--radius-xl`, 4 px de marge ;
  cadre de la hauteur d'un champ ou d'un bouton (`--density-control-h`, 40 px : segments de 30 px dans le cadre à filet et sa marge de 4 px, Sacha 15/11/2026, « la même hauteur partout » sur une ligne d'outils), 14 px medium, encre secondaire ; le choisi en encre pleine sur `--control-bg-soft`,
  rayon `--radius-md`, fond qui **glisse** d'un segment à l'autre (`clip-path`, `--duration-slide`,
  `--ease-standard`, posé d'un coup si le mouvement est réduit). Remplace les pastilles pour ces cas.
- **Pastilles** (`FilterChip`) : seulement des filtres ou des choix **qui se combinent**.
- **Recherche et filtres d'une liste** (Figma Projets 90:4972, Sacha 29/10/2026) : sous les
  onglets, **une seule ligne** (`ListToolbar`) : la recherche, **deux fois plus large qu'un filtre**
  (Sacha 29/10), puis, **jusqu'à 3 axes**, une liste déroulante à choix unique par axe, de même largeur
  (« Tous les … » quand rien n'est choisi), Actifs / Archivés derrière le bouton carré ; **plus de 3 axes**
  (Sacha 24/11/2026, d'après Accordee) : un seul bouton « Filtres » en contour, avec le nombre de cases
  cochées, qui ouvre le panneau de tous les axes en cases à cocher, plusieurs choix par axe (OU dans un
  axe, ET entre axes) ; « Effacer les filtres » au bout dès qu'un filtre est posé. Recherche et listes déroulantes **dessinées comme les champs** (Sacha
  29/10) : contour, fond, coins `rounded-lg`, texte 16 px ; jamais en pilule. En
  place : Projets, Travail, Artistes, Catalogue, Réseau, Contrats, Fichiers, Calls (liste).
- **Tableaux** (`DataTable`, Sacha 29/10/2026) : une carte comme les listes de l'accueil,
  contour, fond, en-tête sur bande douce, filet entre les lignes. Dans une carte de section,
  la règle « rien d'encadré dans une carte » prime : le tableau y perd cadre et filets.

### Sélection et formulaires en étapes

D'après la maquette « Nouveau projet » fournie par Sacha le 27/09/2026, appliquée
d'abord à la Stratégie (`app/(app)/app/projects/[projectId]/strategy`,
`components/strategy/option-class.ts`) :

- **Choix retenu en bleu** : une réponse cochée parmi des cartes (questions de la
  Stratégie), un levier retenu, prennent le fond `--select-bg` et le contour
  `--select-border` ; les autres restent blanches à contour `--border-default`. Texte
  toujours noir. Le bleu ne sert qu'à ça : ni lien, ni bouton, ni état (les états
  restent aux `--tone-*`).
- **Pastilles à cocher** (formats) : `FilterChip` « ink », noire une fois cochée.
- **Longue liste de choix : un menu, pas des pastilles** (demande de Sacha, 04/10/2026). Les
  pastilles conviennent à quelques choix visibles d'un coup (format, priorité). Au-delà
  (les 16 rôles d'un contact du Réseau), on utilise `OptionSelect multiple` : un menu
  déroulant où l'on coche sans le fermer, et les choix résumés dans le déclencheur.
  **Une case à cocher à gauche de chaque choix** (`SelectItem indicator="checkbox"`), dessinée
  comme `Checkbox` (§ 3 bis) une fois cochée : on voit tout de suite qu'on peut en choisir plusieurs. Le
  menu à choix unique garde la coche à droite.
- **Pas de cadre dans un cadre** : la page n'est pas enfermée dans une carte, les
  sections sont espacées (48 px) sans trait ; seuls les éléments (réponses, leviers,
  livrables, temps forts) et les blocs de la colonne de droite ont un contour.
  Dans une carte (« Maintenant »), un formulaire, un document à valider ou un mail se posent sans
  contour ; deux parties se séparent par un filet (Sacha, 01/12/2026).
- Titre de section en `display-sm` semi-gras, libellé de champ en `body-md` medium noir
  au-dessus du contrôle ; pas de phrase qui explique la section. Une source (call,
  citation) tient en une ligne `caption`.
  Écart voulu (proto « Parcours d'un deal » v5, Sacha 01/12/2026) : le formulaire de l'objectif de
  négociation, posé dans « Maintenant », met ses libellés en 14 px gris au-dessus du champ, comme les
  libellés de ligne de la fiche (`DealObjectiveForm`).
- Actions de la page (proposer, dicter) à droite du titre ; boutons d'une réponse en bas
  à droite, secondaires en contour d'abord (`ghost` seulement à côté d'un contour), le principal (noir) en dernier.

### Variante d'un même geste : un choix, pas un bouton (Sacha, 30/11/2026)

Une variante d'un même geste (une dépense ponctuelle ou qui revient chaque mois) est un **choix en tête de son
formulaire** et une **vue de sa liste**, jamais un bouton, un formulaire ni une page de plus. On part du geste de
l'utilisateur (« j'ajoute une dépense »), pas de l'objet en base (une charge récurrente est un modèle qui crée des
dépenses). Exemple : « Ajouter une dépense » commence par « Ponctuelle / Récurrente » ; Finance › Dépenses a la vue
« Récurrentes ». Retour complet : `docs/bonnes-pratiques/retours-design.md`.

### Personnes et pré-remplissage

Règles de Sacha (07/10/2026), pour **toute** l'application :

- **Désigner quelqu'un = `PersonPickerField`**, jamais un champ texte libre : un crédit, une
  part, un créateur ou un éditeur SACEM, un ingénieur, une partie… Les personnes déjà liées
  à l'objet (crédités du titre, artistes, répartition) en tête, puis le Réseau ; « Ajouter
  « X » au Réseau » en modale sans quitter le formulaire ; « Garder « X » comme simple nom »
  en dernier recours, **dernière ligne de la liste de résultats** dès qu'un nom est tapé, jamais
  un bouton sans contour sous le champ, qu'on prenait pour du texte mal aligné (Sacha, 07/11/2026). On enregistre l'id (`contact_id`), jamais un lien deviné par le nom. Les
  comptes de l'app (responsable, assigné, validateur) restent choisis dans la liste des
  membres : ce ne sont pas des contacts du Réseau.
  Appliqué le 07/10/2026 : créateurs et éditeurs SACEM, ayants droit d'un accord, lignes
  d'une répartition, parties d'un contrat, structure parente d'un contact, ingénieurs du
  Brief Mix/Master et d'une session, personnes externes d'un rôle d'équipe du Cadrage.
  Quand le lien est obligatoire (partie de contrat, ingénieur du Brief, structure parente),
  « Garder seulement le nom » est masqué (`allowNameOnly={false}`). Restent en texte, faute
  de colonne pour l'id : l'ingénieur d'une session (`master_sessions.engineer`, choisi dans
  le Réseau mais seul le nom est gardé) et le titulaire du ℗ (pré-rempli par le label de la
  répartition master). Les réponses libres lues par PO (Cadrage juridique, questions du
  Cadrage) restent du texte.
  **Pour un rôle, seuls ceux qui y correspondent sont listés avant de taper** (`suggest`,
  10/10/2026 : pas d'ingé son proposé pour la direction artistique) ; taper cherche dans tout
  le Réseau. Rôles d'équipe du Cadrage → rôles du Réseau (`NETWORK_ROLES_OF`,
  `assign-role-dialog.tsx`) : direction artistique et créative = directeur·rice artistique
  (rôle du Réseau ajouté le 10/10/2026), graphiste, photographe, vidéaste ; clip = vidéaste ; presse = média, prestataire ; influence = prestataire,
  partenaire, média ; playlisting = prestataire, média ; mix et mastering = ingé son.
  Dans une modale, la liste du sélecteur est dans le flux : la modale grandit au lieu de la
  couper.
- **Tout ce qu'on sait est pré-rempli** : identité, IPI, coordonnées, rôle, montants ou dates
  déjà connus ailleurs dans l'app arrivent remplis, avec leur source quand le formulaire en
  affiche une, et restent corrigeables. L'utilisateur ne retape jamais une information que
  PDS OS détient. Exceptions : ce qu'une règle interdit de déduire (parts Phono, DEP/DR,
  première exploitation…).

### Champs obligatoires

Décision de Sacha (08/10/2026) : **un champ obligatoire porte un « * » après son libellé,
un champ facultatif ne porte rien.** On n'écrit jamais « facultatif » (ni dans le libellé,
ni dans l'aide, ni en note) : c'était du texte en plus sur la moitié des champs, et
l'astérisque est la convention que tout le monde connaît. Pas de légende « * = obligatoire ».

- Le « * » vient du composant, jamais tapé dans le texte : `RequiredMark`
  (`components/ui/required-mark.tsx`), en gris secondaire (pas en rouge : le rouge `--error`
  est réservé aux manques, ci-dessous).
- `Field` / `TextareaField` l'affichent d'eux-mêmes avec `required`, ou `aria-required`
  quand la validation native du navigateur ne doit pas s'en mêler ; `Label`,
  `OptionSelect`, `ChipChoice`, `ChipMultiChoice`, `PeoplePicker`, `SinglePicker`,
  `ChoiceCards` et `PersonPickerField` prennent une prop `required`.
- Obligatoire = ce que le serveur refuse vide (schéma zod, action, SQL) ; on ne marque pas un
  champ que le serveur accepte vide.
- Lecteurs d'écran : le « * » est masqué, le contrôle porte `required` / `aria-required` ;
  pour un groupe (pastilles, choix, sélecteur de personne), « (obligatoire) » est dit en
  texte masqué.
- L'astérisque annonce avant ; le rouge explique après (« Manques à la validation »).
  L'aide sous un champ ne sert qu'à ce qui apprend quelque chose (format, conséquence).

### Manques à la validation

Quand on valide un formulaire ou un dossier incomplet, **chaque champ manquant passe en
rouge** (`aria-invalid`, contour `error`) avec, dessous, **pourquoi** il est attendu
(`FieldError`, une phrase qui dit quoi faire) ; un `FormMessage` au-dessus du bouton compte
les manques ; le premier champ en rouge prend le focus. Rien en rouge avant le premier essai.
Pas de pastille de provenance au-dessus des champs (« Rempli », « Saisi », « À saisir ») :
elles n'apprenaient rien (Sacha, 07/10/2026) ; seul « À vérifier » reste, sur un champ rouvert.
Ce rouge est un **vrai rouge**, le token `--error` (`text-error`, `border-error`), propre à la
saisie : `--destructive` reste à l'encre pour les actions définitives (décision de Sacha,
07/10/2026 : les manques en encre se lisaient comme du gris).
Un champ redevient normal dès qu'il est corrigé. Le bouton n'est jamais désactivé pour
cause de champs manquants.

### Juridique en lignes, le même design partout (Sacha, 17/12/2026)

**Remplace les cartes ci-dessous** pour « Questions sur les sons », la Confirmation, les Règles du projet et « Prêt pour
la sortie ». Un son = `SonGroup lines` : un bloc (rayon 12, filet, fond carte) dont chaque ligne a **à gauche ce dont
on parle** (la question, la personne avec ses initiales et son rôle, la règle, le contrôle), **à droite ce qu'on en
sait** (les personnes en pastilles, l'accord, l'état), en deux colonnes dès 2xl de conteneur (`minmax(12rem,18rem)`
puis le reste), empilées en dessous. Le libellé de gauche fait la hauteur d'une pastille (30 px) et y est centré. Ce
qui reste à remplir est une pastille en pointillé (`dashedChipClass` : « + Ajouter », « + Choisir l'accord ») ; une
ligne ouverte montre ses contrôles dessous, sur `--control-bg-soft`. Composants : `SonLines`, `SonLine` (une question),
`PersonLine` (une personne), `RuleLine`, `BlockCard` et `ControlLines` (« Prêt pour la
sortie »). **Pas encore aligné** : « Accords » d'un son (cartes à onglet `CardTabs`, 09/12) et la Répartition.
**La Confirmation est un formulaire** (Sacha, 01/01/2027) : colonne de 768 px (`max-w-3xl`), l'accord à choisir est un
menu de 20 rem à droite de la personne, jamais une pastille à ouvrir ; son motif sous la ligne, en pleine largeur ; une
personne présente sur deux sons n'est choisie qu'une fois.

### Répartition : une liste d'ayants droit (Sacha, 17/12/2026)

Proto « Proposé v3 ». Sous « Qui a créé « titre » ? » (« Ajouter une personne » en contour à droite du titre), **une
carte à fond** (`bg-card`, filet, rayon 12) par créateur, ou par créateurs d'un même éditeur : initiales neutres, nom,
puces « Paroles » / « Musique » (plusieurs), « Éditeur » (PDS Éditions, un éditeur du Réseau, « Sans éditeur »), la part
(40 px, chiffres tabulaires), « ⋯ » (coédition, « Retirer de la répartition » : jamais de croix). L'éditeur est **une
seule ligne**, en retrait sous les créateurs qu'il représente (filet pointillé), « C'est vous » pour PDS Éditions ;
« Sans éditeur » = pas de ligne. Pas de case « Instrumental » : personne aux Paroles = instrumental, déduit. Total
sous la liste sur **une ligne** (« Total » à gauche ; à droite l'état — « Complet », « Reste X % à répartir », « X % de
trop » — puis le chiffre, aligné sur les parts), barre dessous d'**une seule encre** (sélection), segments séparés d'un
fin espace, rouge (danger) pour la part en trop seulement ; rien d'autre (pas de « Créateurs · Éditeurs », Sacha 21/12).
La liste lue ou éditée est la section « Répartition », son bouton à droite du titre. **Pas de couleur par ayant droit** (« nous on a pas de couleur »).
Gestes à droite : « Annuler » (texte), « Enregistrer en brouillon » (contour), « Envoyer pour confirmation » (principal,
en dernier). Lue (envoyée), la même liste avec la pastille de réponse de chacun, sauf PDS Éditions.

### Dossier en cartes : une personne = une carte, une question oui / non = une ligne (Sacha, 04/12/2026)

Sacha, 04/12/2026, sur le proto « Briefs moins algorithmiques » : **« pour le juridique je veux des cards sauf pour les
questions sur le projet qui seront des lignes »**. Remplace la « liste à éditer » du 03/12 (une personne = une ligne
de texte) dans le Dossier d'un collectif (`components/legal/sons/`, Questions sur les sons et Confirmation), **et
d'un projet simple depuis le 04/12/2026** (mêmes composants ; les textes disent « titre » au lieu de « son » par
`legalCollective.nouns`, jamais par un second composant).

- **Un son = un groupe** (`SonGroup`) : pochette du Catalogue (`ReleaseCover`, 44 px, disque sur gris sans pochette),
  titre en `body-md` 550, « feat. … » en encre secondaire, puis ses cartes dans `SonCardGrid` (2 colonnes sur
  téléphone, 3 puis 4 selon la place : plus dense que `FactCards`, une carte de personne étant courte ; les Règles du
  projet prennent la même grille pour que les colonnes s'alignent).
- **Une personne = une carte** (`PersonCard`, cadre de `FactCard` : rayon 12, filet `--border-hairline`, fond carte,
  112 px de haut au moins) : initiales (`Avatar`), nom en 550, son rôle dessous (Confirmation), puis au pied ce qu'on
  en sait : ses rôles en encre secondaire (Questions) ou l'accord prévu en gras (Confirmation), une note dessous
  (citation de « Dicter ou coller », motif d'un « Pas d'accord »). **Au repos une carte se lit**, sans aucun bouton ;
  toute la carte est le bouton. **Ouverte**, elle prend toute la rangée (`col-span-full`, fond `--control-bg-soft`) et
  montre ses contrôles : puces (`FilterChip`), puis le secondaire en contour à gauche (« Retirer de ce son »,
  « Annuler ») et « Enregistrer » plein. Une seule carte ouverte ; Échap la ferme et rend le focus à la carte.
- **Ce qui manque = un emplacement en pointillé** à sa place (filet 1,5 px pointillé `--border-default`, sans fond,
  « + » et le geste en 550 secondaire, comme `FactSlot`) : « Ajouter une personne » en fin de son (`FactSlot`), « Rôle à
  choisir » sur la carte d'une personne sans rôle, « Choisir l'accord » sur une exception de la Confirmation. Lu sans
  droit d'écrire : « À choisir » en tertiaire, sans « + ».
- **Une question oui / non du projet = une ligne** (`YesNoLine`, bloc à filets) : la question à gauche, la réponse à
  droite ; sans réponse, « Oui | Non » en segments sur la ligne (`YesNoChoice inline`) ; répondue, elle se lit en texte
  (« Non ») et toute la ligne la rouvre ; un « Oui » garde ses précisions ouvertes sous la ligne ; lue seulement, ce
  qu'il nomme s'écrit sous la réponse en tertiaire (« Éditions Néon »).
- **Manques** : à l'envoi, la carte passe en pointillé rouge (`--error`) avec sa raison à la place du geste
  (« Choisissez au moins un rôle. », « Choisissez l'accord de Karl Mixe. »), la ligne garde son choix ouvert au contour
  rouge et dit « Répondez pour continuer. » ; un `FormMessage` compte les manques au-dessus du bouton ; le focus va au
  premier (`data-missing`). « Enregistrer » d'une carte incomplète ne montre que l'erreur de cette carte : le reste ne
  rougit qu'au premier envoi. Jamais de bouton désactivé.
- **L'artiste principal d'un projet simple** est une carte comme les autres à la Confirmation (« Choisir l'accord ») ;
  pas encore dans le Réseau, sa carte dit « À ajouter au Réseau » avec « Ajouter au Réseau » en contour (`xs`) dessous
  (`AgreementNetworkCard`) et rougit à l'envoi avec sa raison. Une question encore à répondre montre sous elle ce que
  le Cadrage en a dit, en tertiaire (« Cadrage : « … » »), sans le changer en réponse.
- **Les Règles du projet** sont des faits, pas des personnes : une `FactCard` chacune (l'artiste principal d'un
  collectif → « Pas d'accord, artiste du label » ; « Invité en featuring » → « Participation », son modèle en note, ou le choix du modèle
  sur la carte pour la direction, alors sur deux colonnes, montré dans un projet simple seulement s'il a un invité,
  sans modèle ; SACEM).
- **Chargement** : `SonsLoading` a la forme des groupes (pochette, deux lignes, trois cartes de 112 px) derrière un
  `Suspense` dans l'étape : la frise arrive tout de suite, puis les cartes.

### Rangée de cartes et détail en onglet (Sacha, 07/12/2026, Accords du Juridique)

Quand une carte d'une rangée s'ouvre sur un détail long (la personne dans « Accords ») : **la rangée ne bouge pas**,
la carte choisie devient l'**onglet** du détail qui s'ouvre **sous la rangée** (`CardTabs`, `docs/COMPOSANTS.md`).
- Même fond pour la carte et le détail (opaque), la carte perd sa bordure du bas ; **coins rentrants arrondis** au rayon
  des cartes, le filet suit la courbe sans trait en double ; première ou dernière carte : son bord prolonge celui du
  détail en ligne droite (une seule courbe) ; une colonne : un bloc, un filet entre carte et détail.
- **Pas de contour bleu** : le bleu reste au contrôle coché (§ 3 bis).
- **Un seul niveau de surface** (Sacha, 17/12/2026 : « le fond est très clair ») : ce qui est posé dans le détail l'est
  sur son fond, en contour (`--border-hairline`), jamais un fond plus clair ni un bandeau de tête plus clair empilé
  (`--card` = fond du détail, `--doc-card-bg` / `--doc-head-bg` transparents). Le filet sous l'en-tête d'une carte reste.
- Le détail **ne redit rien de la carte** (nom, rôle, état) : **une carte par objet, à plat** (17/12/2026, « Accords » :
  Fiche de renseignements, Contrat, Deal), chacune icône + nom + état en pastille, son geste et son « ⋯ » ; la carte
  qui porte le geste du lecteur passe en tête et porte le seul bouton principal ; un e-mail à envoyer est **dans** la
  carte de ce qu'il envoie, puis le lien le remplace une fois envoyé.
- **Animation « Fondu »** (choisie par Sacha parmi plusieurs) : en changeant de carte, l'ancien onglet s'éteint pendant
  que le nouveau s'allume (`--duration-grow`, sans déplacement), la hauteur du détail suit (`--duration-slide`), son
  contenu arrive en fondu court (`--duration-fast`, 4 px) ; ouvrir déplie, refermer (la carte, Échap) replie ;
  interruptible ; mouvement réduit = fondu court seul. Courbe `--ease-out`.

### Texte à l'écran : le strict minimum (Ibé 17-18/11, Sacha 21/11/2026)

Ibé (retour Notion « L'utilisateur n'a pas besoin de voir ça », 17/11) : « enlever le plus de choses
possible », surtout ce qui semble « destiné à des machines » et non à un chef de projet « qui doit avoir
l'esprit aéré » ; à la réunion du 18/11, l'historique « à traiter / bloqué » de la page projet « fait très
algorithmique ». Sacha (21/11) : on ajoute trop d'informations inutiles. Avant d'écrire une ligne, se
demander si l'utilisateur en a besoin **pour agir** ; sinon, elle ne s'écrit pas.

- **Pas de ligne qui explique d'où vient une donnée ni comment le code la calcule** (« D'après ses calls
  dans PDS OS, de 10 h à 18 h », « calculé à partir de… », état interne, historique de statuts) : c'est
  pour le développement, sa place est `docs/` ou le guide de PO, qui répond si on lui demande.
- **Pas de phrase sous un titre** de section, de modale ou de champ, sauf si elle change ce que la
  personne va faire ; pas d'aide sous un champ qui répète son libellé ou ses choix.
- **Pas de règle du code à l'écran** (« jamais un zéro », « additionnés seulement entre… ») : le code
  l'applique, l'écran montre le résultat.
- **Dans le doute, retirer** : un texte manquant se rajoute sur demande ; un texte en trop fatigue tout le monde.
- **Une information se dit une fois, d'un seul calcul** (Sacha, 03/12/2026, Cadrage et Cadrage juridique :
  « énormément d'information pour rien », `docs/bonnes-pratiques/une-information-une-fois.md`) : un compte
  qui paraît à plusieurs endroits (Parcours, « Avancement », « n sur N » de l'encadré) vient d'une seule
  fonction et dit le même nombre ; pas de second compteur (frise de thèmes, « n réponses sur N ») au-dessus
  du « n sur N » ; pas de phrase qui justifie une recommandation (sous `StartChoices`) ou explique un bouton
  (à côté de « Confirmer les n ») ; ce qu'une étape précédente a fait confirmer ne se redemande pas ; une
  valeur s'écrit comme une phrase, jamais en étiquettes séparées par des points ; ni « Créée par … le … » ni
  « Lancé par … » sous un document dont la pastille dit l'état.
- **Aucun historique à l'écran** (Ibé, 23/11/2026 : « ça ne sert à rien, on dirait que c'est pour des robots ») : ni section, ni page, ni bloc « Historique » / « Déjà fait » ; les journaux restent en base pour la frise, les notifications et PO. Restent à l'écran les listes qui sont des objets qu'on ouvre : versions de fichiers, conversations de PO, validations, fichiers à retélécharger.

### Conversation de brief (Brief de cadrage et Brief de sortie, Sacha 14/12/2026)

**Une colonne de 768 px pour tout écran en tuiles (Sacha, 17/12/2026)** : `max-w-3xl`, la largeur du Brief relu, dans
le Cadrage comme dans la Stratégie : la barre de segments a la même taille partout, et la Planche du rétroplanning est
rendue **à la largeur de la colonne** (barre, titre, Planche et « Précédente · Continuer » aux mêmes bords ; axe
J-35 → J+7, voies, « À dater » et légende tiennent sans retouche). Plus de débordement en largeur de page. **Stratégie :
« Démarrer » en premier écran**, comme une question : la barre (son segment en premier), « Comment voulez-vous
commencer ? », deux tuiles « Préparer un échange » / « Commencer directement » (« Recommandé » en sous-titre de celle
que le code conseille). Tant que ce n'est pas fait, c'est le seul écran ; un échange préparé y reste (le call, son
enregistrement, son traitement) jusqu'à son compte rendu, puis « Décidé au Cadrage ». Fait, son segment le rouvre (le
choix coché, ou l'échange et son compte rendu), « Continuer » revient au Brief. « Décidé au Cadrage » et, après un
échange, « Ce que PO a compris » ont aussi leur segment. Ceci remplace « seule la Planche passe à la largeur de la
page » ci-dessous.

**Brief de sortie (Sacha, 16/12/2026)** : d'abord un écran **« Décidé au Cadrage »** (une ligne courte par sujet, mêmes
lignes à filets, une seule réponse « Oui, c'est ça », tant qu'aucune question n'est répondue ou passée), puis les
questions, **le rétroplanning en dernière question** (la barre, le titre et « Précédente ·
Continuer » sans « Passer » dans la colonne des questions, comme partout ; seule la Planche passe à la largeur de
la page, sinon J+7 sort du cadre ; Sacha 16/12 : « la progress bar, je veux qu'elle ait la même taille tout le temps »), le Brief relu et « Envoyer à ». La page s'ouvre en haut. Ceci remplace « Décidé au Cadrage
au-dessus de la première question » ci-dessous.

**Deux présentations du même moteur, la présentation en tuiles est active (Sacha, 14/12/2026).** Après l'essai de la
conversation sur un Cadrage sans échange (« ça fait quelque chose de bizarre où tout est vide sauf en bas, et l'œil
cherche l'information » : une ligne de PO en haut, un grand vide, le panneau tout en bas), Sacha demande les **tuiles
dans la page** (proto `brief-questions.html`, **version 10**) en gardant la conversation. Le choix est une seule valeur :
`BRIEF_LOOK` dans `lib/brief-talk/look.ts` (`"tiles"` aujourd'hui ; `"thread"` = la conversation décrite plus bas),
lue par `BriefTalk` pour les deux briefs. Moteur, questions, écritures, Brief relu, « Dicter ou coller des notes »,
annonce d'une demande de modification et règles sont communs ; seule la présentation change.

**Tuiles dans la page** (`BriefTalkTiles`, `components/ui/talk/`) : le contenu part du haut de la page, sous l'en-tête
et la frise, dans une colonne lisible (`max-w-xl`, ~576 px) **alignée à gauche** comme le reste des étapes en frise
(le Brief relu en `max-w-3xl`). *(17/12/2026 : une seule colonne de 768 px, centrée, pour tous les écrans, voir plus
haut.)* Un écran à la fois :
- **Récapitulatif** s'il y a quelque chose de compris ou de connu : « Voici ce que j'ai compris » (« … que je sais
  déjà » sans échange, « … que je propose » d'après le Cadrage), la source et « Ensuite, n questions. », la liste à
  filets sujet → valeur (puces pour les listes ; au Brief de sortie d'abord « Décidé au Cadrage », puis « Compris
  pendant l'échange »), deux grandes tuiles « Oui, c'est ça » / « Corriger… » ; « Corriger… » = les sujets en tuiles,
  puis la question, puis le récapitulatif mis à jour. **Rien à récapituler** : la première question directement, en
  haut de la page (« Décidé au Cadrage » reste au-dessus de la première question du Brief de sortie).
- **Une question par écran** : la fine barre en segments, sans « Question 1 sur n » (fait = encre, en cours = sélection ; un segment fait rouvre sa question, son sujet en infobulle, Sacha 16/12/2026),
  la question en `text-display-md`, l'exemple, le manque en rouge, les réponses en **tuiles** (`AnswerTiles` : icône,
  libellé, « Vous l'avez dit » / « Votre réponse », coche sur la tuile choisie, deux colonnes quand les choix sont
  courts, une rangée chacune au-delà de six, tuiles à cocher pour un choix multiple, tuile crayon « Autre chose » qui
  ouvre le champ dessous). Rien à choisir (date jamais dite, montant, phrase) : **le champ seul**, en grand. Personne :
  les membres en tuiles (initiales). Mesure : ses trois temps dans le même écran, l'un après l'autre, avec le repère.
  Les réponses proposées sont **les mêmes lignes** que le panneau de la conversation (`panelModel`).
- **Place à l'écran** (passe du 14/12) : choix nombreux et courts en **grille dense** (tuiles d'une ligne : personnes
  sur trois colonnes, deux sur téléphone ; cases de « ce qu'il faut fabriquer » et listes de plus de quatre sur deux),
  pour que question, réponses et rangée tiennent à 1280 × 800 ; la place du message d'erreur est gardée (rien ne
  bouge quand il paraît) ; à chaque écran la page revient en haut, jamais de défilement au focus (seulement au
  clavier vers une tuile hors écran, au-dessus de la rangée). « Dicter ou coller des notes » a une place fixe : en haut,
  à droite de la colonne la plus large (celle du Brief relu).
- **Rangée du bas**, collante en bas de l'écran sur ordinateur, sans fond tant qu'elle est à sa place dans la page (un
  fond et un filet seulement quand elle passe au-dessus) ; **toujours ancrée en bas à 390 px**, pleine largeur, sa hauteur
  gardée dans la page (rien dessous) et la bulle de PO au-dessus : « ‹ Précédente »
  (l'étape d'avant d'une mesure, la question d'avant, le récapitulatif depuis la première ; sortir d'une modification),
  « Passer » en contour, « Continuer » plein. Une tuile se choisit, « Continuer » l'enregistre ; obligatoire sans
  réponse : « Continuer » dit le manque en rouge, jamais grisé. Question obligatoire reposée : « Passer » va à la
  suivante qui manque ; pour la dernière, pas de « Passer » (ni « Plus tard » : sans panneau à réduire, il n'aurait rien
  à faire), seulement « Continuer ».
- **Fin** : « Votre Brief est prêt. », le Brief relu (`BriefSheet`, chaque ligne rouvre sa question), puis « Envoyer à
  … » et « Modifier » (contour) → « Que voulez-vous modifier ? » en tuiles (sujet + réponse actuelle) → la question,
  réponse actuelle déjà choisie → retour à la fin.
- **Brief de sortie : questions → Brief relu → planning → envoyer** (Sacha, 14/12 : « je ne veux pas voir le
  rétroplanning » pendant les questions). Pendant le récapitulatif et les questions, la page ne montre que la question :
  ni Rétroplanning, ni bac « À dater », ni « Envoyer à … », ni « Exporter en PDF » (rien n'est perdu : la planche n'est
  pas rendue, ses données restent). Questions répondues (ou page rouverte après) : « Votre Brief est prêt. », le Brief
  relu et « Modifier », puis le planning en étape suivante, sa consigne en titre (« Placez chaque action sur le
  planning » tant qu'il reste des actions à dater, « Ajoutez les actions sur le planning » s'il n'y en a pas, rien
  quand tout est daté), puis « Envoyer à … » et « Exporter en PDF ». La progression ne compte que les questions. Même
  règle dans les deux présentations (prop `after` de `BriefTalk`).
- **Clavier** : chiffres = une tuile, flèches dans la grille, Entrée = Continuer (depuis une tuile, le champ ou
  l'écran), Échap = Précédente ou sortir d'une modification. Focus : la tuile choisie, sinon la première, sinon le
  champ ; à la fin, le titre. Changement d'écran : le haut de l'écran revient en vue (en douceur, jamais en mouvement
  réduit).

**Conversation** (`BriefTalkThread`, gardée intacte, rebranchable par `BRIEF_LOOK = "thread"`) :

Proto `docs/protos/brief-questions.html`, **version 13** « Conversation, finale » (test `tests/brief-questions.cjs`),
retenue après treize ergonomies (Ibé 09/12, D1 / D10 : « il n'y a pas d'accompagnement »). **Quand l'utiliser** : un
brief que son auteur écrit et envoie à valider, dont une partie est déjà comprise par PO (échange, notes, création) et
le reste se dit en quelques réponses courtes. Pas pour une fiche qu'on édite au long cours (fiche latérale), ni pour un
tableau. Code : `BriefTalk` (`components/ui/talk/`), moteur `lib/brief-talk/`, un adaptateur par brief.

- **Le fil seul**, une colonne (`max-w-3xl`) sous la tête de la page : PO en texte courant sans bulle (`PoText md`,
  `text-body-lg`), les réponses de la personne en bulles à droite (`UserBubble md`, `--surface-sunken`). Le fil, le
  panneau et la rangée de fin sont sur la même colonne.
- **Ouverture** : un récapitulatif court « sujet : valeur » de ce que PO a compris (« J'ai écouté l'échange du
  mar. 08/12/2026. Voici ce que j'ai compris : » quand le code lit le jour du call ; sinon « D'après l'échange… »,
  « D'après vos notes… », « Voici ce que je sais déjà : »), puis « Il me manque n réponses. ». Rien de compris :
  « Quelques questions pour écrire le Brief. » et la première question. Le Brief de sortie dit d'abord « Décidé au
  Cadrage : » (sortie, argent et reste, but, réussite, plus important).
- **Le panneau à la place d'une saisie** (`QuestionPanel`, le même que `ask_user`) : question en grand, exemple discret,
  « ‹ 1 sur n › », croix (réduit en « Reprendre les questions · reste n », même nombre que « Il me manque » : une
  information une fois), réponses en lignes numérotées séparées d'un filet, ligne active sur `--surface-soft` avec
  « → », ligne crayon dernière (« Passer » devient « Répondre » dès qu'on écrit), aide clavier dessous sur ordinateur.
  Clavier : ↑↓, chiffres, Entrée, Échap (passer).
- **Réponses proposées** : seulement une liste fermée, ce qui a été dit (« Vous l'avez dit »), ou un choix générique
  (ce qui prime). Jamais un chiffre inventé : un montant = le champ seul. Une personne se choisit dans une liste.
- **Questions posées** : décidées par le code, jamais par l'IA — les obligatoires que PO n'a pas comprises, puis en
  dernier une facultative (« Quelque chose doit-il être prêt avant une date ? »). Une question en plusieurs temps
  (la mesure : quoi, combien, en combien de temps ; l'échéance : quoi, puis la date) se fait **dans le panneau**
  (points + « ‹ Étape précédente »), une seule question et une seule bulle dans le fil.
- **Le fil ne se contredit jamais** : il est recalculé des réponses enregistrées. Une réponse modifiée remplace sa
  bulle à sa place, « modifié » dessous ; un seul Brief relu, en bas. Revenir sur la page reprend à la première
  question jamais posée, sans animation.
- **Enregistrement au geste** : chaque réponse s'écrit quand elle est donnée (pas de toast : le fil est la
  confirmation), « Passer » enregistre « passée », « Annuler » n'enregistre rien, « Oui, c'est ça » confirme ce que
  PO a compris.
- **Fin** : quand il ne manque plus d'obligatoire (sinon PO repose la première manquante : « Avant d'envoyer, il me
  manque encore… »), « Voici le Brief. », le Brief relu (`BriefSheet`, document hiérarchisé : pochette et nom, la
  sortie et l'argent en grand, le but, deux faits côte à côte, des colonnes en puces, l'équipe), le panneau disparaît
  et **deux boutons de l'app** : « Envoyer à X » (plein, focus) et « Modifier » (contour) → « Que voulez-vous
  modifier ? » (un sujet par ligne, la réponse actuelle dessous). Une bulle ou une ligne du Brief relu ouvre sa
  question. Le Brief de sortie n'a pas d'envoi en haut : il part avec ses actions par le bouton de bas de page, la fin
  ne montre que « Modifier » (et « Reste à poser les actions sur le planning. » s'il n'y en a pas).
- **Placement (passe à l'écran du 14/12)** : la colonne est **centrée** dans la zone de contenu, « Dicter ou coller des
  notes » dans la colonne, à droite. Le panneau reste **dans le flux sous le fil** (collant en bas) : il occupe sa
  propre hauteur, donc rien du fil n'est dessous une fois cadré ; la rangée de fin vient **après le Brief relu** (pas
  collée par-dessus sur ordinateur).
- **Défilement** (c'est la fenêtre qui défile, la coquille n'a pas de conteneur) : après chaque réponse ou changement
  d'état, une fois le panneau à sa hauteur, la dernière ligne du fil vient juste au-dessus du panneau ; à la fin, la
  page est cadrée sur « Voici le Brief. » et le Brief relu, le focus sur « Envoyer à … » s'il est visible avec eux,
  sinon sur le Brief (on lit avant d'envoyer) ; en douceur, jamais à l'ouverture de la page ni en mouvement réduit.
  Ouverte en cours de parcours, la page est cadrée sur la question en cours (`useTalkFrame`). Le Brief de sortie, qui
  précède sa Planche, s'ouvre en haut et ne suit le fil qu'une fois qu'il bouge, sauf au retour d'une demande de
  modification : cadré sur « Voici le Brief. », comme le Cadrage.
- **Hauteur du panneau** : au plus la hauteur visible moins ~200 px (72 % sur téléphone) ; **seule la liste des
  réponses défile**, la tête (question, compteur, croix) et le pied (« Valider (n) », ligne crayon, « Passer » /
  « Annuler ») restent visibles ; la ligne active est amenée dans la liste visible. Ligne active = aplat doux et
  « → », sans contour.
- **Question obligatoire reposée** : pas de compteur ; « Passer » va à la suivante qui manque ; pour la dernière qui
  manque, PO le dit (« Il me manque encore une réponse : il me la faut pour envoyer le Brief. ») et le bouton devient
  « Plus tard », qui réduit le panneau (rien n'est enregistré). Jamais un geste sans effet visible.
- **Le fil** : récapitulatif → « Oui, c'est ça » → questions dans l'ordre de la liste ; rien sous le récapitulatif tant
  qu'il n'est pas confirmé ; « Il me manque n réponses » suit ce qui reste et disparaît quand tout est répondu ; une
  ligne mise de côté par un ancien écran (avant le 14/12, ou sans le marqueur de « Passer ») ne fait pas de « Je
  passe ».
- **Brief relu** : une puce par élément, depuis la liste ; chaque ligne modifiable se touche entière, même aplat discret
  au survol, aucune pastille ; un seul libellé pour le vide facultatif (« Rien »).
- **Téléphone (390 px)** : panneau et boutons collés en bas, pleine largeur (filet en haut), lignes de 48 px, boutons
  de fin de 48 px, croix et flèches du compteur sur 44 px, pas d'aide clavier ; **la bulle de PO s'efface** tant que
  le panneau (ou « Reprendre les questions ») est réellement à l'écran, comme sur la page de PO : c'est là qu'on parle
  à PO ; au-dessus de la rangée de fin collée en bas, elle **monte** de sa hauteur (PO reste joignable) ; dès que ni
  l'un ni l'autre n'est à l'écran, elle revient (`usePoBubbleAside`, `data-po-bubble-aside`, `--po-bubble-lift`).
- **La direction** lit le même `BriefSheet` dans `BriefDocument`, ses gestes en bas.

### Brief rédigé : un formulaire écrit en phrases (Cadrage, 04/12/2026)

**Remplacé le 14/12/2026 par la conversation de brief (ci-dessus) ; avant, le 04/12/2026, par le Brief en Planche** (Sacha : « pour le cadrage je voudrais qu'il soit en planche
comme le marketing, là c'est rédigé alors que je ne le voulais pas ») : **une carte par fait** (`FactCard`, icône
Nucleo Sharp `size-4` sans fond en encre secondaire avant le libellé, source en ⓘ à droite, valeur en gras ; une
valeur longue — contraintes, objectif, ce qu'il faut produire — en graisse normale, sur deux colonnes au-delà de
~90 caractères, sur toute la rangée au-delà de ~240), une section par partie (titre 16 px en 550, « Dicter ou
coller » à droite du premier). Un manque obligatoire = **emplacement en pointillé** qui dit quoi y mettre (« + Écrire
l'objectif ») ; un facultatif vide n'est pas dessiné : « + Contraintes », « + Échéances », « + Mix et mastering » en
contour sous la section (rien pour qui lit). Un clic ouvre la ligne **dans la carte**, sur toute la rangée, contour
`--selection` (Entrée enregistre, Échap ou « Annuler » referme). L'équipe en **personnes** (initiales, nom, rôle
quand mix et mastering sont deux). Les **échéances sur la Planche** du Marketing (une voie « Sortie » au jour du
Brief, une icône par type d'échéance, glisser change le jour, panneau `PageAside` pour créer ou modifier, la carte
en création dessinée pendant la saisie, « À dater » seulement s'il contient une échéance sans jour à compter). Après
un envoi, chaque manque passe en rouge à sa place avec sa raison, le compte à côté du bouton, focus sur le premier.
La direction lit les mêmes cartes dans `BriefDocument` (sections `DocumentSection`), ses deux gestes en bas.
Présentation : `BriefCards` (`components/framing/brief/`), qui lit le modèle. Ce qui suit décrit la vue retirée,
pour mémoire :

Proto `cadrage-simple.html` v2. Sacha (04/12) : les Briefs en lignes « libellé | valeur » sont « trop
algorithmiques », Ibé n'aime pas les tableaux. Le Brief de cadrage se lit **en phrases**, une section par partie
(titre 16 px en 550, pas de phrase sous le titre), corps en `--type-body-lg` avec un interlignage de 1,875 pour
que le soulignement respire, 680 px de mesure au plus. Chaque valeur est **un mot souligné** (filet
`--border-default`, décalé de 5 px) : un clic ouvre, sous lui, sa fenêtre (`Popover`, une seule à la fois, Échap
ferme, le focus revient au mot) avec l'éditeur de la ligne et sa source en petit (ⓘ, `--text-tertiary`) ; pour qui
lit, le soulignement est pointillé et la fenêtre ne montre que la source. Un manque obligatoire se lit
« [à écrire] » / « [à choisir] » en `--selection`, souligné en tirets ; un facultatif vide en `--text-tertiary`
(« aucune ») ; après un envoi, un manque passe en `--error` avec sa raison dans la fenêtre, le compte à côté du
bouton, le focus sur le premier (jamais de bouton désactivé). « Dicter ou coller » est un bouton en contour à
droite du titre de la première section. La direction lit la même chose dans `BriefDocument`, chaque section un
`DocumentSection` (corps en phrases, prop `children`), et ses deux gestes **en bas** du document. La présentation
est un seul composant (`BriefProse`) qui lit le modèle : en changer ne touche rien d'autre.

**Plan du projet en cartes** (même proto) : une carte par workflow sur le fil, en lecture au repos (nom, sous-titre
au besoin, état réel une fois lancé, pilote avec son avatar) ; la carte entière est le bouton qui ouvre son pilote
(puces, « Enregistrer »), une à la fois, sur fond `--surface-soft`. Une seule carte Marketing ; une date seulement
pour le master final ; « Sortie » et sa date au bout du fil.

### Relecture avant validation (PDS MIC 3, 04, 28/11/2026)

Une étape qu'on relit avant de la valider (Confirmation juridique, Brief du Master, Les 6 dimensions)
met **ce qui reste à décider en tête** (`StepDecisions`, seulement s'il y en a, chaque ligne ouvre la
décision elle-même et lui donne le focus, jamais sa section seulement, 29/11/2026), puis les **choix communs posés une fois** (« Règles du projet », direction artistique
commune), puis **une ligne par titre** avec ses exceptions visibles et son détail en `SideSheet` ; une
exception ne change que son titre. Un projet d'un seul titre n'a que la tête « À décider ». Jamais de
longue liste brute de réponses ni de badges répétés.
**Écart voulu, Les 6 dimensions du Cadrage** (écran retiré le 04/12/2026, voir « Brief rédigé » ci-dessus ; retour d'Ibé du 30/11/2026 : l'encadré en tête prend trop de
place, n'engage pas, les questions de PO sont « directes, intuitives ») : la question de PO reste en tête, et
ce qui reste à trancher passe **sous l'encadré**, titré « Encore à trancher », une question par artiste
(« Quel contrat avec Karim Haddou (Ciel ouvert) ? », « Qui est Mona Lys pour le projet ? »). À la
Confirmation juridique, « Règles du projet » passe **sous les titres** (même réunion : « d'abord ce qui est
sous Titres »). La Confirmation et le Brief du Master gardent « À décider » en tête : à trancher par Sacha
s'il faut les aligner.

### Sections d'une étape

Dans une étape ouverte, chaque section a un titre à l'encre (`StepSection`, 18 px, semibold),
jamais un intertitre gris : il passe au-dessus des libellés de champs et des valeurs qu'il
introduit. 28 px séparent deux sections, 8 px séparent un titre de son contenu, et une
explication reste collée à la liste qu'elle commente (proto Juridique v3, Sacha, 24/10/2026).
La phrase qui présente une section passe par `description` : **2 px sous le titre, puis 12 px
avant le contenu** (Sacha, 09/11/2026 : « le titre et la description sont trop décollés »).
Le `TitleBlock` d'une carte suit la même règle depuis le 10/11/2026 (Figma de Sacha, étape
« Déclaration SACEM », « partout ») : **4 px entre le titre et sa phrase**. Le titre d'une étape
ouverte est le h1 de la page depuis le 10/11/2026 (`ModuleHeader`, 6 px avant son pourquoi, 24 px
avant le contenu de l'étape) ; la date d'échéance à droite du titre en `--text-muted`, plus
discrète que la phrase (en retard, elle reste en rouge). Dans une étape, la phrase écrite en simple paragraphe était à la même
distance du titre que du champ suivant, donc rien ne se regroupait ; le couple titre + phrase
doit toujours être plus serré que ce qui le sépare du contenu.

**Cadre dans des cadres** (Sacha, 10/11/2026, Figma du bulletin SACEM) : un cadre posé dans une
carte elle-même dans une carte (participant, éditeur, blocs de catégorie et « Parts Phono entre
catégories » de la Répartition, aperçu des DEP et DR, ligne « Aucun éditeur musical ») est
**rempli un cran plus clair que la carte, avec un fin contour blanc** (`--border-hairline`, `nestedCardClass`,
`components/ui/nested-card.ts`, fond `--surface-tint`) : en sombre, plus clair se lit au-dessus,
le contour fin le détache sans alourdir. Un cadre directement dans une carte garde son contour. Le fond
de l'app à la place (plus sombre, « un trou dans la carte ») a été essayé puis refusé le même jour.

### Boutons, pastilles, encarts, toast, dates (décisions C0 du 18/10/2026)

D'après le proto « Projet complet » (`docs/protos/projet.html`), qui fait foi :

- **Bouton** (`Button`) : 40 px, padding 18, **15 px semi-gras (600)**, pilule ; `sm` 32 px,
  padding 14, 14 px ; `ghost` en `--text-secondary`, encre au survol. À l'appui,
  `scale(.97)` (`--ease-out`), coupé quand le mouvement est réduit. Les autres
  variantes ne changent pas.
- **Bouton secondaire** (Sacha, 06/11/2026) : un geste secondaire est en **contour** (`outline`),
  jamais en texte seul, tant qu'aucun autre secondaire plus important n'est à côté ; `ghost` est réservé
  au troisième niveau (un geste de plus à côté d'un secondaire déjà en contour, « Annuler », un geste
  dans une ligne ou un menu). Appliqué d'abord à « Modifier mes rôles » (fiche publique) ; à reprendre
  écran par écran. **Jamais une rangée de boutons texte sans contour** (Sacha, 07/11/2026 : « on dirait
  des textes qui volent ») : un `ghost` ne sert qu'à hiérarchiser, donc seulement à côté d'un bouton en
  contour. Exemple : une proposition = « Modifier » en contour, « Écarter » en texte à côté.
  **Dans une modale** (Sacha, 16/12/2026) : « Annuler » est le secondaire **en contour** (`ConfirmDialog`,
  `DialogFormActions`), pas un texte nu ; il ne passe en `ghost` que s'il y a déjà un autre bouton en contour
  à côté (`secondary` de `DialogFormActions`).
- **Celui qui valide lit un document, ses boutons sont en bas** (Sacha, 04/12/2026 : « les boutons
  valider / demander des modifications devraient être en bas, et il faudrait lui mettre en composant
  document ») : la personne qui décide lit le Brief dans un `BriefDocument` (`DocumentSection`,
  état en pastille, « Exporter en PDF » dans la tête de la carte), puis, **sous** la lecture,
  « Valider … » (principal) et « Demander une modification » (contour, qui ouvre la modale du motif,
  `ReasonForm`). Jamais les boutons de décision au-dessus du contenu. Une fois validé, la direction et
  la cheffe de projet lisent le même document ; seul l'auteur qui écrit garde sa page d'édition
  (Brief de sortie du Marketing : `BriefReadDoc` / `BriefView`). Une date inconnue se dit en mots
  (« Date pas encore fixée »), jamais par un tiret seul.
- **Livrables engagés** (Sacha, 07/11/2026, « on se perd ») : chaque levier et le formulaire « Nouveau
  livrable » sont séparés par un **filet** (`--border-hairline`), jamais encadrés (« pas une card
  complète, juste un contour qui le sépare »). Un menu (`OptionSelect`) ne dépasse jamais sa
  colonne : libellé long coupé par « … ». Sa liste s'ouvre **sous le champ**, jamais posée par-dessus
  (Sacha, 26/11/2026 : la liste sur le champ se lisait « deux cadres décalés ») : `SelectContent`
  par défaut, dans toute l'app.
- **Largeur d'un champ** (Sacha, 07/11/2026) : dans un formulaire, **chaque champ prend toute la largeur
  de sa colonne** (texte, nombre, date, menu `OptionSelect fill`) ; seul un menu hors formulaire (une
  ligne, un filtre) garde la largeur de sa valeur. Appliqué d'abord à « Nouveau livrable » ; à reprendre
  écran par écran. Dans la liste d'un menu, une option longue passe à la ligne (jamais sous la coche).
- **Hauteur d'un champ** (Sacha, 11/11/2026) : dans un formulaire, **tous les champs ont la même hauteur,
  40 px** : texte, date, menu (`OptionSelect fill`, `SearchSelect fill`, `OptionSelect` des projets). Une
  seule source : `formFieldControlClassName` (`components/ui/select.tsx`). Un menu hors formulaire (ligne,
  filtre) garde 32 px, la hauteur des boutons `sm` à côté desquels il se tient.
- **Type d'un choix dans un menu** (Sacha, 11/11/2026) : quand une liste mêle deux sortes d'objets (projets
  et artistes dans « Pour » d'une dépense), la sorte est un **badge dans sa teinte** après le nom
  (`SearchSelect badge`, `budgetTargetHue`), jamais un suffixe « · projet » ; la recherche lit le nom seul.
- **Menu à longue liste** (retour du 09/11/2026) : au-delà d'une dizaine de choix, le menu est un
  `SearchSelect` : à l'ouverture, on est directement dans un champ de recherche, les choix filtrés dessous
  (« restau » ne laisse que Restauration). Premier cas : le Poste d'une ligne de budget, dont la modale met
  aussi Statut, Levier et Livrable sur toute la largeur.
- **Citation** (Sacha, 07/11/2026) : la phrase exacte d'un échange se détache du texte, filet de 2 px à
  gauche (`--border-default`) **et** fond un peu plus clair (`--surface-soft`), coins droits arrondis,
  texte 15 px secondaire (`ProposalSource`).
- **Survol d'un bouton** (repris du site Raw Studio, Sacha, 04/11/2026) : le bouton grossit
  à `scale(1.05)` (`--duration-grow`, 200 ms) et son libellé **roule** : il monte et sort par
  le haut pendant qu'une copie entre par le bas (`--duration-roll`, 500 ms, `--ease-out`).
  C'est `ButtonRoll` (`ui/button.tsx`) : `Button` l'applique seul, sauf aux boutons-icônes ;
  un lien stylé par `buttonVariants()` enveloppe son contenu dans `<ButtonRoll>`. La copie
  est `aria-hidden` ; tout est coupé quand le mouvement est réduit (seules les couleurs
  changent).
  **Étendu aux contrôles qui agissent comme des boutons** (Sacha, 10/11/2026), même roulement,
  mêmes durées : segments (`SegmentedControl`, `SegmentedLinks`), onglets (`TabBar`) et pilules de
  sous-modules (`SubModuleTabs`) roulent **sans grossir** (le fond ou le trait qui glisse resterait
  décalé), et jamais sur le segment ou l'onglet ouvert ; `FilterChip` et les pastilles
  `AttentionChips` cliquables roulent **et** grossissent (`buttonGrow`, `ui/button.tsx`). Pas sur
  la navigation latérale, les éléments de menu, les lignes et cartes cliquables ni les liens texte.
- **Pastille** (`StatusBadge`) : 24 px, padding 10, **13 px semi-gras** (`--type-micro`) ;
  `sm` garde 20 px pour les lignes denses.
- **Encart** (`ToneCallout`) : rayon 10, padding 12/14, 15 px, **icône du ton à gauche**
  (info, alerte, stop, coche ; un cadenas pour une étape verrouillée, prop `icon`).
- **Toast** (maison depuis le 03/11/2026, `components/ui/toast.ts`, plus de `sonner`) : **fond
  du thème** (`--toast-bg` = `--surface-raised` en clair, `#1f1f1f` en sombre, un cran au-dessus
  des cartes ; plus de fond inversé depuis le 09/11/2026, Sacha), rayon 12, 15 px, filet
  `--border-default` et ombre plus marquée qu'une carte (trois couches), en bas à droite, 380 px ; il reprend le verbe du bouton (« Confirmer » →
  « Proposition confirmée. »). Icône du ton à gauche (succès, erreur, alerte, info ; aucune
  pour un message neutre), seconde ligne en 14 px secondaire (`description`), un geste au
  plus (`action`, pilule, ferme le toast). **Pile** : le plus récent devant, les autres
  dépassent de 10 px au-dessus, trois au plus ; survol ou focus = la pile s'ouvre en colonne
  et toutes les minuteries s'arrêtent (aussi quand l'onglet est caché). Durées : 4 s
  (succès, neutre), 5 s (info), 6 s (alerte), 8 s (erreur, ou avec un geste). Le même message
  encore affiché revient devant au lieu d'être doublé. Fermer : croix au survol ou au
  clavier, Échap, balayage vers la droite. Entrée par le bas (320 ms,
  `--toast-ease`), sortie par le bas plus vite (220 ms) ; mouvement réduit = fondu seul.
  Une erreur est annoncée en `role="alert"`, le reste en `status`.
- **Dates** : une date de fait se dit en entier, « Sam. 05/12/2026 » (`formatDay`,
  `lib/utils/day.ts`, Europe/Paris) ; dans une source ou un historique, en court :
  « le 14/10 », et avec l'heure « 19/10, 11:16 » (`formatShortDay`, `formatShortInstant`).
  `Timestamp` reste pour les instants détaillés (« 11 oct. 2026 à 16:42 »).
- **Champ date** (Sacha 07/11/2026 : le calendrier natif du navigateur « pas très beau ») :
  `Input type="date"` dessine `DatePicker` (`components/ui/date-picker.tsx`), jamais le
  sélecteur du navigateur. Au repos le champ lit « Sam. 05/12/2026 » ; au focus il passe en
  « 05/12/2026 », tout sélectionné, se tape au clavier (barres posées toutes seules, « 5/12 »
  ou « 5/12/26 » compris en quittant le champ, illisible = on revient au dernier jour bon) et
  le calendrier s'ouvre dessous (`Calendar`, popover du système). Mois en titre, flèches à
  droite, lundi en premier, **six semaines toujours** (la hauteur ne saute pas d'un mois à
  l'autre), jours hors du mois en `--text-tertiary` ; jour choisi = sélection bleue
  (`--selection-border` + `--selection-bg`, § 3 bis, jamais un rond plein) ; aujourd'hui =
  chiffre semi-gras et point d'encre dessous (le rond d'encre reste au Calendrier, où rien
  n'est choisi) ; hors `min`/`max` = gris barré, inaccessible au clic. Pied : « Aujourd'hui »
  en contour (absent si hors limites), « Effacer » en fantôme quand le champ n'est pas
  obligatoire. Clavier : ↓ entre dans les jours, flèches, Début/Fin, Page préc./suiv. (Maj :
  un an), Entrée choisit, Échap ferme sans fermer la modale. Aucune animation propre : le
  popover garde `popupMotion`. Les champs heure (`type="time"`) restent natifs.
- **Durées et questions par point d'ordre du jour** (formulaire de call, Sacha 28/10/2026) : la
  durée est visible et modifiable sur chaque point ; les questions de PO ne sont pas dans le
  formulaire, elles se lisent sous chaque point dans la carte de l'échange prévu.
- **Page privée** : à terme **un lien par personne et par projet** (proto), construit en
  dernier ; d'abord, le même habillage pour les liens existants (`/m`, `/p`, `/f`…).

### Action principale d'une carte

Une seule action pleine (`variant="default"`) par carte, le reste en contour.

- **« Préparer un échange » est toujours l'action principale** de la carte qui le propose
  (Cadrage, Stratégie, Conception, Production, Master), avant « Commencer… » ou
  « Reprendre… », qui passent en contour (Sacha, 14/10/2026). Dans l'entrée du Cadrage,
  la voie « Recommandé » reste choisie par le code et placée en premier, mais c'est
  toujours le bouton de l'échange qui est plein. Les en-têtes de page (à côté de
  « Dicter ») ne sont pas des cartes : l'échange y reste en contour.
- **Brief existant** : « Voir le Brief » est plein, « Mettre à jour le Brief » en contour
  (Sacha, 14/10/2026) ; Brief de cadrage : « Envoyer en validation à X » est plein, un seul geste
  (28/10/2026).
- **Bouton selon le statut** (retour « Néons » 04, 21/10/2026) : une action déjà faite
  n'est jamais reproposée telle quelle. Rien n'a changé depuis → plus de bouton, une ligne
  qui dit que c'est fait et comment le changer ; modifié depuis → « Enregistrer les
  modifications » ; modification interdite → l'état terminé seul. Le serveur garde son
  refus (« Rien à enregistrer… ») en filet. Premier cas : `BriefRecord` du Brief Master.
- **Qui agit, quoi, qui prend le relais** (retour « Néons » 10, 21/10/2026) : toute étape
  ouverte d'un parcours (`StepPanel`) dit qui agit maintenant et quoi : le geste du lecteur
  en tête (son bouton le dit, sans ligne « À vous · … »), sinon « En attente de Nadia : … »
  en tête du contenu (`StepWaiting`, 10/11/2026) ; « Ensuite » nomme qui reprend l'étape suivante (« Mixage · Karim »), lu
  dans le parcours, jamais deviné.
- **Blocage** (retour « Néons » 05) : un blocage dit sa raison, mène à l'endroit où on le
  lève (« Résoudre le blocage », `BlockerCallout`, type `Blocker` de `lib/ui/journey.ts`)
  et, quand c'est utile, comment l'action reprend ensuite. Pas de lien quand il n'y a
  rien à lever (seulement à savoir) ou quand la résolution est juste en dessous.
  **Sur une étape verrouillée** (Sacha, 17/12/2026) : un **état vide** et rien d'autre (`EmptyState` de `StepPanel`,
  cadre en tirets, cadenas, « Se débloque après : … » en titre, le premier endroit où le lever en bouton principal,
  les autres en contour) ; le contenu de l'étape est **caché**, plus montré grisé (« avoir des informations disable te
  sert pas à grand-chose »), plus de bandeau bleu. Avant (29/11/2026, audit du Master) : « Se débloque quand … » dit
  seul ce qui est attendu, avec un bouton par endroit où le lever ; le contenu inerte ne
  redit rien (`HIDDEN_IN_LOCKED_STEP` : ni `BlockerCallout`, ni « arrive avec … ») et n'a
  aucun bouton vivant : jamais deux encadrés qui disent la même chose, jamais un bouton mort.
  Un geste caché dans une ligne cliquable se montre comme un bouton à sa droite
  (« Ajouter les pistes »).

### Décisions, propositions et faits (composants communs, 18/10/2026)

Rendu du proto « Projet complet » (`docs/projet-complet/commons.md` § 3, 6, 7, 10), un seul
composant par motif, dans `components/ui/` (`docs/COMPOSANTS.md`) :

- **Départ d'une étape = `StartChoices`** : cartes entières cliquables, au fond de la page
  (`--surface-page`) dans la carte de l'étape ; la carte « Recommandé » (choisie par le code) est
  placée **en premier, à gauche** (Sacha, 29/10/2026) et la raison, calculée par le code, est écrite **sous les cartes, sur toute la largeur**. Chaque carte dessine
  un bouton à son pied (Figma 304:20801, **partout** depuis le 06/11/2026 : Cadrage, Stratégie, Brief du
  Master, Conception) : plein sur la recommandée, contour sur l'autre, libellé = le titre sauf `action` ;
  c'est un dessin, la carte entière reste la seule cible. Pendant le départ, `pending` rend la carte
  choisie occupée et l'autre inerte, sur tous les écrans. **Le départ peut toujours changer** : une étape
  démarrée en direct garde ses cartes tant qu'elle est ouverte, sous « Continuer ou changer de départ »
  (« Reprendre … » avec « Commencé(e) le … », ou l'échange) — Cadrage (01/11) et Stratégie (06/11/2026). La règle « l'échange est toujours plein » ci-dessus
  vaut pour les cartes à bouton qui restent ; une entrée migrée vers `StartChoices` n'a plus de
  bouton. Un choix de formulaire qui ne déclenche rien = `ChoiceCards variant="list"`.
- **Dimensions d'une étape = `DimensionList`** (Cadrage, Stratégie, Sacha 06/11/2026) : un seul cadre,
  une dimension par ligne repliable (nom, pastilles, chevron), une seule ouverte au départ. **Jamais un
  pli dans un pli** : ce qu'une dimension ouverte contient s'affiche sous son titre, pas sous un
  chevron de plus (« des chevrons dans des chevrons, ça cache des informations »). Une même chose ne
  s'affiche qu'une fois dans une dimension : une seule phrase vide, un seul « Ajouter », et une ligne
  retenue d'une dimension en liste vit dans sa liste détaillée, pas aussi en ligne au-dessus. L'essai « une
  dimension à la fois, liste à gauche » du même jour a été refusé par Sacha.
- **Proposition = `ProposalRow`** : rien de coché d'avance ; « Confirmer » (contour),
  « Modifier », « Écarter » (fantômes) ; le texte modifié est **confirmé en l'enregistrant**
  (bouton « Enregistrer », plus « Confirmer ainsi ») ; « Modifié par … » en gris dans la source
  (proto), la citation gardée. La pastille « Proposition de PO » de l'ancienne `ProposalCard`
  disparaît : la ligne dit sa source.
- **Décision = `DecisionPanel`** : alignée à droite, le principal **en dernier**, précédé du contour puis du fantôme ;
  commentaire **obligatoire pour toute issue autre que « oui »** (réserves, modification,
  précision, refus), erreur rouge au premier essai, jamais de bouton désactivé.
- **Fait = `FactRow`**, **une ligne par fait** (Sacha, 27/11/2026, d'après Accordee) : l'icône du
  concept (`icon`, dictionnaire `lib/ui/column-icons.ts`, le même que les colonnes des tableaux)
  et le libellé dans une colonne de 11 rem à gauche, la valeur à côté ; **une source simple (un
  lieu : « Réseau », « Crédits du titre ») est un ⓘ à droite avec son infobulle** (`FactSourceHint`,
  « Source : … »), plus une ligne grise ; **ce qui a été dit reste écrit** sous la valeur (citation
  `{quote, from}`, proposition de PO, « Modifié par … » en couleur de sélection), règle 12 de la
  vision UX ; une personne non désignée = « À choisir » en rouge (`--error`), jamais une
  supposition. Un champ (`control`) ou un libellé seul gardent la mise en page empilée. Pas de
  titre au-dessus d'une liste de faits qui répète celui de la carte (« Déjà connu, pré-rempli »).
  Une icône aide à retrouver une ligne, jamais décorative, jamais à la place d'un mot du métier.

### Modale : une seule, « verre »

> **Nouveau style (16/11/2026, `docs/STYLE-FINANCE-PARTOUT.md` § 6.7, 6.8 et 13)** : formulaires et gestes
> s'ouvrent en **panneau à droite** (520 px, à 12 px des bords, arrondi 8, filet, sans ombre, voile sombre ;
> `size` `medium`/`wide` pour un formulaire long), le détail d'une ligne en **fiche latérale** (`SideSheet`).
> **Écart voulu : Mails** (Sacha, 23/11/2026, « inspire-toi de Gmail / Outlook, j'aime bien Outlook où on voit le mail
> à droite de la liste ») : dès `lg`, un mail s'ouvre dans un **volet de lecture** à droite de la liste, pas dans la fiche
> latérale : on enchaîne les mails sans ouvrir ni fermer, comme dans toute messagerie. Sous `lg`, la fiche latérale
> reprend (`MailInbox`, `docs/COMPOSANTS.md`).
> **Écart voulu : l'aperçu d'un fichier** (`FilePreview`, d'après Accordee, Sacha 24/11/2026) : un clic sur le nom
> d'un fichier l'ouvre dans une **grande modale centrée** (1 280 px au plus, `--dialog-width-viewer`, presque toute la
> hauteur), pas dans le panneau de droite : une page de PDF, une image ou un tableur se lisent mal dans 520 px, et la
> liste reste derrière le voile. En-tête sur une ligne (icône de type, nom, rattachement · taille · jour en gris,
> « Ouvrir dans un nouvel onglet » et « Télécharger », filet, fermer), corps sur `--surface-sunken`. Il ne porte
> aucun geste d'écriture : ceux-ci restent dans le « ⋯ » de la ligne.
> **Confirmations et motifs en modale centrée** (Sacha, 16/12/2026 : une grande modale pour une confirmation ou une petite
> information n'est pas claire) : `ConfirmDialog` et tout `ReasonForm` (un motif, deux boutons) s'ouvrent au centre
> (`DialogContent size="compact"`, 520 px, en bas sur téléphone), jamais en panneau à droite, **y compris dans Finance** ;
> `FormDialog size="compact"`, `DialogButton compact`, `RowActions dialog.size: "compact"`. Règle : **centré = ce qu'on confirme,
> ce qu'on motive (un champ), ce qu'on lit d'un coup d'œil** ; **panneau à droite = ce qu'on remplit (2 champs ou plus) ou consulte
> comme une fiche**. Même règle pour les formulaires à **un seul champ** (renommer une liste, ajouter à une liste, lien d'un call, réassigner un deal, jours d'avance, classe d'un fichier audio, format de contenu) et `LinksDialog` (16/12). Reste en panneau : les formulaires à deux champs ou plus et `ResponsibleForm` (liste de personnes longue).
> **Les termes d'un deal** (Sacha, 01/01/2027) se règlent dans un formulaire de la page (`deals/terms/`), plus dans une modale par terme ; seul « Ajouter un terme » et le crayon d'un terme ajouté ouvrent une modale, au centre.
> Le verre centré ne reste que pour ⌘K, la visionneuse, l'aperçu d'un fichier, la présentation et le menu du
> téléphone (`side="center"`). PO n'a plus de modale : il s'ouvre depuis sa bulle (« Bulle de PO », plus bas). Ce qui suit décrit le **style classique**, gardé derrière l'interrupteur de Réglages.

**Toute modale du site est la fenêtre « verre »** d'Espace Espace (décision de Sacha,
27/09/2026) : modifier un artiste, un master, un projet, confirmer, transmettre, créer
depuis un sélecteur… Il n'existe **pas** d'autre apparence de modale ; `DialogContent`
n'a plus de variante. Toute nouvelle modale passe par `Dialog` / `FormDialog` /
`ConfirmDialog` (`components/ui/`), jamais par un panneau blanc refait à la main.

- **Verre clair** depuis le 18/10/2026 (décision C0, proto « Projet complet » ; le verre
  sombre du 27/09/2026 est abandonné) : `DialogContent` (`components/ui/dialog.tsx`) pose un
  **voile** `--glass-scrim` (noir à 35 %) sur la page, un flou léger `--glass-blur`, et un
  panneau `--surface-glass` = `color-mix(in srgb, var(--surface-raised) 88%, transparent)`,
  flou `--glass-panel-blur` (20 px), filet `--border-default`, rayon 16 px, ombre
  `--elevation-modal` (`0 24px 60px rgb(0 0 0/.3)`). Largeur **520 px**, **900 px** en
  `wide` ; en bas pleine largeur sur mobile. En sombre, le même mélange part de la surface
  sombre (`--surface-raised` sombre) : rien d'autre à faire.
- La classe `.surface-glass` (`app/globals.css`) **ne réinverse plus** les tokens : le panneau
  est clair en clair et sombre en sombre, ce qui est posé dedans lit les tokens de la page.
  Elle ne garde que les rares ajustements d'un panneau translucide (une liste déroulante
  posée dessus, `--popover`, reste opaque). Un nouveau token n'a donc rien à y déclarer.
- **Un geste qui demande une saisie ouvre une modale** (`FormDialog` / `ConfirmDialog`,
  décision de Sacha du 24/10/2026) : révoquer un accès (motif), accorder une dérogation,
  changer un responsable, noter une signature reçue autrement, contester… Jamais un champ
  ou un formulaire qui s'ouvre dans une carte ou une ligne : il change la taille de la carte
  et la page saute. Un geste sans saisie (« Nouveau lien », « Relancer ») reste un bouton
  direct. Le bouton principal de la modale reprend le verbe (« Révoquer l'accès »).
- **Plus de panneau latéral** (Sacha, 07/11/2026 : « quand on ouvre quelque chose, je veux que
  ça ouvre une modale normale ») : formulaire proposé par PO, ligne de budget, dépense, préparation
  d'un échange, autorisation d'utilisation, historique de PO sur téléphone s'ouvrent dans
  `Dialog` / `FormDialog`, **menu de navigation du téléphone compris** (`shell/mobile-nav.tsx`,
  Sacha, 07/11 : « pas un tiroir, un drawer qui vient d'en bas »). `components/ui/sheet.tsx` est
  supprimé.
- **Sur téléphone** (sous `sm`), la modale est posée en bas, pleine largeur, et **monte du bord
  bas** (`translate-y` 100 % → 0, `--duration-base`, `--ease-out`) au lieu de grandir de .97 ;
  elle redescend en sortant. Mouvement réduit : fondu seul.
- **Un clic à côté ne perd jamais une saisie** (test UX du 24/11/2026 : deux testeurs sur quatre ont perdu leur
  « Prochaine action » d'un clic mal placé, l'une s'en est crue fautive) : tant qu'un formulaire de la modale n'a pas
  changé, un clic à côté la ferme ; dès qu'il a changé, le clic à côté ne fait rien. Échap et ✕ ferment toujours,
  ils sont voulus (`components/ui/dialog-guard.ts`, dans `Dialog`, donc partout).
- Hors périmètre : les menus et listes déroulantes en portail (`Select`, `DropdownMenu`,
  `Popover`, `Tooltip`).
- **Entrée** : opacité et `scale(.97 → 1)` (montée du bord bas sur téléphone) en `--duration-base` (180 ms) `--ease-out`, le flou
  de la page monte avec le panneau ; sortie en opacité, `--duration-fast`. Mouvement réduit :
  opacité seule. **Sauf une modale ouverte au clavier** (autrefois la fenêtre de PO, Espace Espace, devenue la bulle de PO le 01/12/2026) :
  `DialogContent instant`, aucune transition, elle est là dès la touche (Sacha, 03/11/2026).
- **Menus, popovers et info-bulles** (`DropdownMenu`, `Popover`, `Tooltip`, Sacha 03/11/2026,
  `components/ui/popup-motion.ts`) : ouverts des dizaines de fois par jour, donc presque rien.
  Menu et popover sortent de leur bouton (`transform-origin` = `--transform-origin` de Base UI) :
  opacité et `scale(.97 → 1)` en `--duration-fast` (120 ms) `--ease-out`, sortie en opacité,
  `--duration-instant` (80 ms). Info-bulle : fondu de 120 ms, aucun quand elle s'ouvre aussitôt
  depuis une voisine (`data-instant`). Mouvement réduit : opacité seule.
- **Repli animé** (Sacha, 29/11/2026, d'après les groupes de la barre d'Accordee ; remplace le choix
  du 03/11 d'un `Fold` sans animation) : tout ce qui se replie sous un titre glisse au lieu de sauter.
  Hauteur de 0 à son contenu en `--duration-base`, contenu en fondu (`--duration-fast` en fermant),
  chevron qui tourne au même rythme, `--ease-out`. Groupes de la barre de gauche et sections
  repliables : `FoldRegion` (contenu gardé monté mais `inert` une fois replié) ; tout `<details>`
  (`Fold`, `VersionCard`…) : `::details-content` dans `app/globals.css`, d'un coup là où le
  navigateur ne sait pas l'animer. Rogné pendant le trajet seulement (contours de focus intacts une
  fois ouvert). Mouvement réduit : rien ne bouge.
- **Barre de sélection** (`SelectionBar`, 29/11/2026, d'après Accordee) : monte du bas (12 px et
  opacité, `--duration-slide`) à la première case cochée et **redescend** quand la dernière est
  décochée (`--duration-fast`), en gardant son nombre et ses gestes jusqu'à disparaître.
- **Courbe** : `--ease-out` = `cubic-bezier(0, 0, 0.2, 1)`. Celle d'Accordee (`cubic-bezier(0.16, 1, 0.3, 1)`),
  posée le 29/11/2026, a été retirée le 30/11 : Sacha parlait des **endroits** qu'Accordee anime, pas de
  sa courbe, qui avait changé le mouvement des boutons. `--ease-standard` reste pour les survols et les
  couleurs.
- **Ordre des boutons** (Sacha, 17/12/2026, remplace la décision C0) : dans un groupe qui conclut un
  formulaire, une décision ou un éditeur en ligne, le **principal est à droite, en dernier**,
  « Annuler » (et les autres secondaires) juste avant lui, le groupe aligné à droite. Un geste
  destructif ou de sortie (« Retirer… », « Supprimer », « Abandonner ») reste à part, **à gauche** de
  la ligne (`mr-auto` / `ml-auto`). Empilés sur téléphone (`flex-col-reverse`, ordre du DOM
  secondaires puis principal), le principal reste en haut. **Exception** : un principal seul dans le
  fil d'une page (« Choisir le modèle du contrat », « Ajouter au Catalogue ») ne bouge pas, à gauche
  sur l'alignement du contenu. Un seul composant : `DialogFormActions` (aussi `ReasonForm` et
  `ConfirmDialog`) ; une modale ou un formulaire ne range jamais ses boutons à la main.

### La Planche : le rétroplanning sur un axe (Sacha, 04/12/2026)

Proto `docs/protos/briefs-moins-algo.html`, intention « Planche 3 », validée par Sacha le 04/12 (« tout est bon […]
tu peux coder ça pour le marketing »), puis étendue à la page Marketing le même jour (« tu ne mets pas le
rétroplanning en frise ? »). **Un seul composant** (`PlancheBoard`) : dans le Brief on écrit le plan, sur la page
Marketing on le suit.

- **Faits en haut, une carte par fait** (`FactCard` / `FactSlot` avec `icon`) : ce qui vient du Cadrage en lecture, ⓘ
  pour la source ; Positionnement et Public en pointillé quand ils sont vides, corrigés dans la carte. Un collectif n'a
  pas de carte « Sorties » : la date de chaque sortie est sur sa voie (une information, une fois).
- **L'axe** : J-n, une voie par sortie (son nom et sa date collés à gauche pendant que la frise défile), J marqué d'un
  trait `--selection` à 50 %, graduations selon l'échelle (quinzaine, semaine, jour ; jour de la semaine sous chaque
  jour en vue rapprochée d'un single), « À dater » dessous : un bac en pointillé là où l'on peut y déposer (le Brief),
  un cadre plein ailleurs, une ligne de noms pour qui lit. Sur la page Marketing, **« Aujourd'hui »** en tirets
  `--selection` dans chaque voie (le jour diffère d'une sortie à l'autre).
- **Cartes** : 48 px de haut (36 en vue large), filet `--border-default`, fond `--surface-page`, un petit repère au-dessus
  marque le jour ; empilées en rangées sans se recouvrir (une semaine chargée fait grandir la voie). Vue large : icône +
  J-n (+ un point `--selection` quand l'action attend la personne), le nom au survol et au focus ; normale : nom +
  « J-7 · 28/11 » ; rapprochée : nom + « J-7 · sam. 28/11 ». Page Marketing : la seconde ligne dit l'état (celui de la
  liste d'avant, `actionState`, « À vous · … » en `--selection`), les cartes sont plus larges (164 / 220 px). Terminée :
  atténuée, coche. En création : pointillé `--selection`. Proposition de PO : point d'attention (ton warning).
- **Planning / Liste** (Sacha, 04/12/2026 : « je ne veux plus des boutons pour réduire/agrandir, à la place je veux un
  bouton planning ou liste ») : un `SegmentedControl` à la place des barres d'échelle, à côté de « + Action ». Planning =
  la frise ; Liste = les actions par dates, une ligne par action **lue comme du texte au repos** (nom en 550, type · J-n ·
  jour en clair en encre tertiaire, état à droite ; lignes séparées d'un filet dans un cadre par sortie, « Aujourd'hui »
  à sa place, « À dater » en fin), avec les gestes de l'écran sauf le glisser (le jour se change dans le panneau).
  Le choix se garde dans l'adresse (`?vue=planning|liste`, comme « Mois / Liste » du Planning de Finance), écrit sans
  aller-retour serveur. Par défaut : Planning ; la page Marketing passe en Liste sous 640 px. La direction a le même choix,
  en lecture.
- **Zoom par l'axe des dates** (même retour : « zoomer dézoomer en cliquant sur ou entre les dates et glisser d'un côté ou
  de l'autre ») : on appuie sur l'axe et on glisse ; **vers la droite on étire le temps (agrandir), vers la gauche on le
  resserre**, en continu (×e tous les 160 px), **le jour appuyé reste sous le curseur**. Un clic seul ne fait rien ; un
  double-clic ramène à la vue d'ouverture. L'axe l'annonce : curseur `ew-resize`, fond `--surface-soft` au survol, 40 px de
  haut, nom accessible (`role="img"` + libellé du geste) ; au doigt, `touch-action: none` sur l'axe (la page ne défile pas).
  Les graduations (quinzaine, semaine, jour) et la forme des cartes suivent l'échelle par seuils (8 / 11 / 30 px par jour).
  « Ajuster » (contour) n'apparaît que hors de la vue d'ouverture ; pincement du pavé tactile, + / − / 0 et défilement de
  côté dans le cadre restent. Le glisser d'une carte part d'une carte, le zoom part de l'axe : ils ne se confondent pas.
- **Ce qu'un déplacement a fait** (« Déplacée à J-12 · mar. 24/11 · Annuler ») se dit **à côté du titre de la planche**
  (`notice`, `role="status"`, 8 s), plus dans un toast qui se posait sur les boutons du panneau ancré.
- **Glisser** (le Brief, souris et stylet) : la carte se soulève, un fantôme suit le pointeur et s'accroche au jour
  (« J-12 · mar. 24/11 », calculé par le code), un repère `--selection` montre le jour visé, une autre voie change le
  « Pour », le bac « À dater » s'éclaire ; au lâcher, l'écriture part tout de suite (optimiste) et le toast dit
  « Déplacée à J-12 · mar. 24/11 · Annuler » ; refusé, la carte revient et l'erreur s'affiche. **Jamais le seul moyen** :
  flèches = un jour, Maj + flèche = une semaine, et le panneau. Sur téléphone, pas de glisser.
- **Création en direct** (Sacha, 04/12/2026 : « quand on crée une nouvelle action on la voit apparaître à droite avec son
  nom qui change, la date, etc. ») : dès le type choisi dans « + Action », la carte apparaît en pointillé (dans « À dater »
  sans date) et suit le panneau ; « Enregistrer » l'écrit, fermer sans enregistrer l'efface. Une action existante suit
  aussi son panneau en direct ; Échap annule.
- **La direction** lit le même écran dans `BriefDocument` (état en pastille, PDF dans la tête), la Planche en lecture
  (zoom, rien ne bouge, cartes focusables), « Valider la stratégie » et « Demander une modification » en bas.

**Écarts voulus avec le proto** : le panneau fait 384 px (380 dans le proto) et c'est un cadre ancré (ci-dessous) ;
pas d'interrupteur « Icônes sur la frise » (barre du proto).

**Écart voulu, la page Marketing sur téléphone** (décision du 04/12/2026, après captures côte à côte : la frise à 390 px
montrait deux ou trois cartes aux états coupés, moins lisible que l'ancienne liste) : **sous 640 px, la page Marketing
montre les actions en liste verticale par dates** (`PlancheBoard listBelowSm` → `BoardList`, sans choix dans l'adresse ; « Planning » reste choisissable) : la même carte
(`BoardCard layout="row"`) et le même modèle, une par ligne sur toute la largeur — nom, état en entier, J-n et jour —,
groupées par sortie dans un collectif, un séparateur « Aujourd'hui » à sa place, « À dater » en fin ; ni axe ni zoom.
**Le Brief garde la planche sur téléphone** (on y écrit, avec le panneau du bas).

**Lisibilité (04/12/2026)** : la carte réduite de la vue large contient toujours son icône, son J-n entier et son point
(jamais de « J… ») ; sur la page Marketing l'état est l'information principale : la carte fait 200 px (240 en vue
rapprochée) et 60 px de haut, l'état sur deux lignes au plus, le nom coupé avant lui (entier au survol et au focus) ;
dans « À dater », même largeur. « Aujourd'hui » se lit dans la tête de la voie, sur fond de carte, où ne passent ni
graduation ni carte ; son trait en tirets descend la voie. Glisser une carte contre un bord du cadre fait défiler la
frise (plus vite près du bord, 12 px par image au plus), l'accroche au jour suit.

**Forme pour la sorte, couleur pour l'état** (décision de Sacha du 11/12/2026, d'après Ibé le 09/12 : « on ne sait pas
si c'est une date limite ou un début ») : une action du rétroplanning est une **échéance** (à rendre pour un jour), un
**lancement** (le jour où ça sort ou se lance) ou une **période** (du … au …). La sorte se lit **à la forme de la
carte**, jamais à une couleur, qui reste réservée à l'état (« À vous » en `--selection`, « En retard » en
`--tone-danger-fg`, terminée atténuée).

- **Échéance** : la carte **finit** sur son jour (son bord droit est sur le jour, coins droits carrés), un trait
  d'arrivée en `--text-secondary` monte le long de ce bord et dépasse au-dessus comme le repère d'une carte.
- **Lancement** : la carte **commence** sur son jour (bord gauche sur le jour, coins gauches carrés), un point plein
  `--text-secondary` cerclé de la surface sur ce bord, le repère au-dessus.
- **Période** : une **barre** du début à la fin (sa longueur est sa durée, 28 px au moins), fond `--surface-soft`, un
  repère au-dessus de chaque bout ; trop courte pour ses mots (< 96 px), l'icône de son type seule, le nom au survol.
  **Poignées** aux deux bouts (au survol, au focus, sélectionnée ; jamais au doigt) : on étire par un bout, on déplace
  d'un bloc par le corps. Jamais le seul moyen : Alt + flèche étire la fin, les flèches la déplacent, le panneau a
  « Début » et « Fin ».
- **Légende** : une ligne de trois signes en `--type-micro` sous la frise, alignée à droite, seulement quand les cartes
  ont une sorte (pas sur les échéances du Cadrage, qui restent centrées sur leur jour).
- **Mots** là où il n'y a pas de forme : la Liste et la liste mobile disent « échéance J-7 · sam. 28/11 », « lancement
  … », « du 10 au 20 déc. · J-14 → J-4 » ; le lecteur d'écran aussi ; la page d'une action dit « Pour le » ou
  « Période » ; le PDF a une colonne de la sorte.
- **Panneau** : « Sorte » en `SegmentedControl` (le petit signe avant chaque mot), puis « Date » — ou « Début » et
  « Fin » pour une période —, chacun en J-n (‹ ›) et en date (le champ date de l'app) ; changer le début garde la fin
  tant qu'elle suit ; une nouvelle période dure une semaine jusqu'à ce qu'on l'étire.
- **Écart voulu avec la proposition de départ** (« un petit drapeau ») : pas d'icône de drapeau, le trait d'arrivée et
  le point de départ suffisent à 36 px de haut et se lisent aussi en vue large ; un drapeau aurait pris la place de
  l'icône du type.

### Cadre ancré à droite : sans ombre ni voile (Sacha, 04/12/2026)

« La modale de création action, je ne voudrais pas qu'elle ait d'ombre portée, je voudrais juste une nouvelle frame à
droite qui s'ouvre. » **Un panneau qui accompagne un espace de travail qu'on continue d'utiliser est un cadre ancré**
(`PageAside`) : une colonne de plus de la page, qui la resserre ; ni ombre portée, ni voile, ni flou ; un filet à gauche
(`--border-hairline`) sur la surface de la page ; collé sous la barre du haut, son contenu défile dedans, ses gestes
restent en bas ; le focus y entre sans y être piégé (rôle `region`, pas `aria-modal`), Échap et la croix rendent le
focus à la carte. Sur téléphone il monte du bas, pleine largeur, un filet en haut, et couvre faute de place.
**L'ombre et le voile restent à ce qui interrompt** (une modale, une confirmation) et à la fiche qu'on consulte par-dessus
une liste (`SideSheet`).

### Fiche latérale d'un enregistrement (24/11/2026)

Le panneau d'un contact du Réseau (`ContactSheet`, d'après Accordee) est le **modèle validé par Sacha** pour la fiche
latérale de tout enregistrement qu'on lit (contact, artiste, titre, deal…) : en-tête en barre, identité et gestes de
communication, une carte de synthèse, blocs titrés sans carte absents quand ils sont vides, chargement en deux temps,
↑ ↓ dans l'ordre affiché. Anatomie et règles : `docs/STYLE-FINANCE-PARTOUT.md` § 6.7 bis. Écart voulu avec la fiche
d'une ligne d'argent de Finance (grand titre, montant en tête, § 6.7) : là, le montant est le premier fait.

### Créer ou modifier a la forme de la fiche (Sacha, 30/11/2026)

« Quand on ouvre une dépense elle est magnifique, mais quand on la crée ou la modifie c'est ultra complexe. »
Le formulaire d'un enregistrement reprend l'anatomie de sa fiche :
- en tête, ce qu'il est et son montant, en grand et sans boîte (`SpendFormHead`) ;
- puis un champ par fait, dans l'ordre de la fiche, **libellé au-dessus** (14 px gris secondaire,
  `fieldLabelClass`), chaque champ sur toute la largeur, 16 px entre deux champs (`FormRows`). **Remplace le
  libellé à gauche du 30/11** (Sacha, 01/12/2026, proto « Toutes les modales » : dans un panneau de 520 px, la
  colonne des libellés prenait un tiers de la largeur et serrait les choix ; une modale se remplit de haut en
  bas). La fiche, qu'on lit, garde ses faits libellé à gauche (`SheetFactBlocks`, sans trait entre deux lignes) ;
- pas de bloc titré en carte au milieu (« Facturation » a disparu) ;
- un oui / non ou un choix court se fait au `SegmentedControl` (Refacturable, Règlement, Fréquence) ;
  hors modale, un état qui a déjà une valeur et bascule d'un clic sur sa ligne est un `Switch` (« Dans le document »,
  « Validée », 01/01/2027) ;
- le justificatif est une ligne « Pas encore · Joindre le justificatif », comme dans la fiche, et accepte un
  fichier déposé ;
- **seules les lignes de la fiche sont ouvertes** ; les champs rares attendent derrière « + Échéance »,
  « + Note », « + Facture » et s'ouvrent d'un clic (`FormMore`), comme « + E-mail » sur un contact ; un champ
  déjà rempli est ouvert d'emblée (proto « Modales comme la fiche », version « Fiche + compléments », retenue) ;
- pas de phrase sous le titre de la modale ni d'aide qui explique à quoi sert un champ ; on garde ce qui aide à
  remplir juste (un format, une contrainte, « Soit 8 400 € TTC ») ou qui prévient d'une conséquence.

**Étendu à toute l'app le 30/11/2026** (« fais les modifications sur toutes les modales pas très claires ») :
- `FormDialog` pose le mode modale (`FormLayoutProvider` « rows », `components/ui/form-layout.tsx`) ; tout champ
  libellé le suit par `FieldFrame` → `FormRow`, **libellé au-dessus en gris** depuis le 01/12 (plus à gauche) : `Field`, `TextareaField`, `OptionSelect`, `ChipChoice`, `ChipMultiChoice`,
  `SinglePicker` (donc `PersonPickerField`), `FilePickField` (ligne « Pas encore · Joindre »). Sur une page, les
  libellés restent au-dessus. Écart voulu : `size="document"` (un contrat lu à côté de son formulaire) garde les
  libellés au-dessus, sa colonne est trop étroite pour deux.
- Dans une modale, `CheckboxField` est un oui / non en segments « Non | Oui » ; une case qui est un élément d'une
  liste à choisir (dépenses à rattacher, membres, titres) garde la case (`pick`).
- `FormSection` n'y a plus de carte ni de titre visible.
- Le nom de l'enregistrement en tête, en grand : `FormHeadTitle` (`components/ui/form-head.tsx`) ; avec un
  montant : `SpendFormHead`, `IncomeFormHead`, `RecordFormHead` (Production).
- Pied de toute modale : `DialogFormActions` (« Annuler » puis le principal, à droite ; « Ordre des boutons »).

### Lecture d'un graphique au survol (Sacha, 30/11/2026)

Le jour et la valeur lus au survol d'une courbe s'affichent **sur le point**, au-dessus (en dessous près du haut),
et **glissent** d'un point au suivant (`--duration-base`, `--ease-out`), avec la ligne et le point ; ils sautent
quand le point est loin (plus d'un tiers de la courbe) ou au premier survol, et jamais d'animation en mouvement
réduit (`ChartReading`).

### Une note est un document (Sacha, 27/11/2026, d'après Accordee)

**Écart voulu** avec « Formulaires » (§ 4 : « * », manques en rouge, bouton d'enregistrement) : une note écrite
(Notes) s'écrit comme un document, dans le panneau latéral de la note (`NewNoteSheet`, `NoteSheet`). En haut
« Rattacher à un projet, un deal ou un contrat » (bouton `secondary` avec le trombone de « Rattaché à », comme Fichiers ; une fois rattachée, le même bouton nomme la fiche, « × » à côté ; menu par sorte avec leur
nombre et « › », puis la liste avec recherche), le titre en grand sans bordure (« Sans titre » en attente, focus à
l'ouverture), auteur · « Modifiée le … », la pastille du lien (« × » pour le retirer), puis le texte sans bordure qui
grandit (« Commencez à écrire… »). **Pas de « * », pas de bouton de validation, pas de modèles ni d'IA** :
**enregistrement automatique** après chaque pause et à la fermeture, état discret dans la barre du panneau
(« Enregistrement… », « Enregistré », « Non enregistré » en rouge avec un toast). Fermée vide, la note n'existe pas.
Son auteur la modifie sur place ; les autres la lisent. Le « ⋯ » ne garde que Supprimer.

### Pochette d'un projet (10/11/2026)

Retour d'Akili du 05/11, proto « Vue d'ensemble » validé par Sacha. Un projet a une image : celle
importée pour lui (à la création, ou ensuite par son responsable), sinon la pochette de son premier
titre au Catalogue, sinon **rien de coloré** : le disque sur fond gris des titres du Catalogue
(`ProjectCover`, `ReleaseCover`), partout (Sacha, 10/11/2026 : ni visuel par défaut coloré dans les
listes ni sur la Vue d'ensemble). 80 px (64 px en mobile ; réduite le 10/11) en tête de la Vue d'ensemble, à gauche du
nom et de « Artiste · Type » ; 36 px devant le nom dans les listes de projets ; 64 px en aperçu de
formulaire. La changer : bouton rond en verre sur l'image (au survol à la souris, toujours
au toucher) ou « Informations ». Écart voulu : la Vue d'ensemble ne montre **aucune pastille
d'état** (étapes en fil, workflows en anneau `ProgressRing`) et sépare ses blocs par l'espace, pas
par des traits.

### Finance : cartes chiffre, d'après Midday (13/11/2026)

Sacha a écarté la première version du cockpit (« assez mal construit ») et choisi Midday comme
modèle. Écart voulu, propre à Finance : toute la section se lit en **cartes de même anatomie**
(`MetricCard`) au lieu de `StatTiles` + `PageSection` + `ListCard` mêlés.

- Une carte = petit titre gris, lien « Tout voir » ou choix de période à droite, **le chiffre en
  grand** (`text-display-md`, `text-display-lg` pour le solde), une ligne d'explication, la
  légende si une courbe suit, puis le détail (courbe, trois lignes séparées par des filets).
- Vue d'ensemble : le solde et sa courbe en tête, puis trois cartes côte à côte (À encaisser,
  À payer, Disponible sur les budgets), puis « À surveiller ». Trésorerie : la même carte du
  solde, plus les entrées, sorties, solde à l'horizon et point bas sous le chiffre. Factures &
  encaissements : quatre cartes chiffre au-dessus du tableau ; « En retard » filtre (lien étiré).
- Courbe **d'une seule encre** : réel en trait plein, prévu en tirets, réserve en pointillé
  ambre, grille en tirets légers. Plus de bleu pour le prévu.
- Une couleur sur un chiffre (rouge d'un retard, vert d'une entrée) va sur son propre élément :
  `cn` ne garde qu'une classe `text-*` et effacerait la taille.

### Finance, nouveau style d'après Midday (15/11/2026)

> Devenu le style de **toute l'app** le 16/11/2026 (`docs/STYLE-FINANCE-PARTOUT.md`) : ce n'est plus un écart.
> `.finance-scope` ne sert plus qu'au style classique, où Finance garde ce style. Boutons à 6 px depuis le
> 16/11 (commit `c2cfc7f7`), fiche latérale à 520 px.

Sacha a choisi de développer dans Finance le style du proto `docs/protos/finance-midday.html` (version v8),
plan et lots dans `docs/FINANCE-V2.md`. **Écart voulu, limité à Finance** :

- **Un thème de section** : `FinanceFrame` pose `.finance-scope`, dont le bloc dans `app/globals.css` redéfinit
  `--type-*` (texte courant 15 px, cellules et boutons 14 px, légendes 13 px, titres de page 28 px, salutation
  36 px), `--font-weight-*` (regular par défaut ; medium et semi-bold descendent d'un cran) et `--radius-*`
  (cartes 8 px, champs 6 px ; les boutons gardent la pilule du design system, Sacha 15/11/2026). Aucun composant n'est recopié : tout ce qui
  est posé dans Finance prend ces valeurs ; les modales et menus, en portail, gardent le style de l'app. Les
  règles « medium minimum » et « 16 px courant » (§ 2) ne valent donc pas dans Finance.
- **Navigation** : liste plate à icônes (plus de groupes titrés).
- **Vue d'ensemble en cartes-phrases** (`FinanceHome`, `SentenceCard`, retirée de Finance le 15/11/2026 : la Vue d'ensemble redevient `CockpitOverview`, ces cartes iront à l'accueil ; Trésorerie suit la page Rapports du proto, `docs/FINANCE-V2.md`) : salutation à gauche, horizon 30/60/90,
  une carte par chose à savoir, chiffres en gras dans la phrase, la carte entière mène à sa page ; « En bref » en
  fond teinté, sans lien.
- **Pages de section sans titre visible** (lot 2) : `FinanceFrame` garde le h1 pour les lecteurs d'écran ; l'action va sur
  la ligne des onglets (`DataTableViews action`) quand la page en a, sinon en haut à droite ; la page d'une enveloppe
  garde son nom en titre.
- **Tableaux et boutons** : ceux du design system (tableau à bandeau d'en-tête et filet vertical entre les colonnes, 14 px de part et d'autre, dans toute l'app depuis le 15/11/2026 ; bouton en pilule),
  aux tailles de Finance (Sacha, 15/11/2026 : « remets les tableaux et les boutons du DS », puis « une version plus petite,
  cohérente avec la page »). Les onglets d'une liste de Finance passent en filtre segmenté compact sur la ligne de
  l'action (`DataTableViews segmented`), sans trait sous les onglets qui frôlait le bouton.
- **Dépenses** (15/11/2026, comme le proto) : une seule liste, la dernière échéance d'abord ; recherche, filtres
  Enveloppe (dont « Hors budget ») et Statut (dont « À refacturer ») dans l'URL, « Toutes / Sans justificatif » en
  segmenté, « + » seul en bouton principal au bout ; colonnes Dépense, Enveloppe, Poste, Fournisseur (très grand
  écran), Échéance, Statut, Justificatif (trombone, « Manquant » pour une dépense facturée ou payée), TTC ; le total
  de la liste dessous (nombre, prévu, engagé, facturé, payé HT, total TTC), qui suit aussi la recherche. Plus de
  cartes chiffrées ni d'onglets ; les liens des autres pages passent par `spendsHref` (`lib/finance/spend-links.ts`).
- **Fiche latérale** (lot 3, `FinanceSheet`) : une ligne de dépense, d'opération bancaire ou de facture s'ouvre à droite
  (560 px, pleine largeur sur téléphone), la liste visible sous un voile léger ; ↑ ↓ passe à la ligne voisine, Échap
  ferme. Écart voulu à « une seule modale » (07/11), Finance seulement : la modale reste pour un geste (« Modifier »
  ouvre le formulaire par-dessus).
- **Chargement** : `FinanceLoading` dessine le cadre de la section (colonne, thème) sans titre.
- **Page d'un budget** (lot 4, `EnvelopeFigures`) : « Reste disponible » en grand avec une jauge (ambre à 82 %, rouge
  au-delà du budget), puis une bande de chiffres (budget initial, révisions, prévu, engagé, facturé, payé,
  refacturable, écart, part PDS) ; un filtre segmenté par statut pilote postes, camembert et lignes.
- **Bandeau du haut** (lot 5, `FinanceTopbar`, comme le proto, Sacha 15/11/2026) : toute la largeur de la page,
  56 px, filet fin dessous, collé en haut au défilement ; la recherche ⌘K sans contour sur toute la ligne (la fenêtre
  est la modale de l'app, posée en haut pour ne pas sauter quand la liste change), la cloche des alertes à droite
  (compteur encre, ton danger si une alerte est grave). L'action d'une page passe sous le bandeau, à droite. La
  colonne Finance compte ce qui attend (Rapprochement, Justificatifs, Factures en retard). Graphiques : axes et mois
  en `--text-secondary`.
- **« Je veux… »** (lot 7, d'après l'assistant de Midday, Sacha 15/11/2026) : boîte de PO `flat` (angles droits,
  icônes nues, envoi en carré noir) ; les propositions n'apparaissent qu'en tapant « je v… », en panneau du même gris
  posé au-dessus du champ, sans le déplacer.
- **Justificatifs** (lot 6, proto page Justificatifs ; alignée sur le proto le 15/11 : enveloppe en pastille, dépense
  proposée en encre, adresse en texte courant avec « Copier » en lien, « Voir les justificatifs rattachés » dans le
  vide, proposition de la fiche dans un cadre de sélection « Correspond à » avec ses raisons cochées et ses gestes ;
  « Déposer » garde le trombone, Nucleo Essential n'ayant pas d'icône d'envoi) : barre d'outils sans titre (recherche, vues segmentées avec
  comptes, « Déposer » en bouton principal (`IconPaperclip`, Sacha 15/11/2026 : c'est le geste de la page) ; la liste seule (la vue Grille, `ReceiptCard`, est mise de côté le 15/11/2026, gardée dans le code). Glisser des fichiers n'importe où sur la page pose un voile pointillé.
  Entrée de navigation « Justificatifs » (`IconPaperclip`) après Rapprochement.
- **Rapprochement** : plus de cartes chiffrées. Une ligne d'outils : recherche (`SearchableList`) à gauche ; à droite
  les vues en filtre segmenté avec comptes (À rapprocher, Rapprochées, Ignorées) puis « Importer un relevé » et
  « Ajouter une transaction ». Colonnes : Date, Tiers (référence dessous), Montant (`SignedAmount`), Rapprochement
  (proposition et raisons, ou ce qui est rapproché), Justificatif (trombone si la dépense reliée a le sien), Statut
  (badge + « Valider » quand il y a une proposition). Sous la liste : « N opérations » et la somme signée de ce qui est
  listé (suit la recherche). Écart : « Prêtes pour le comptable » du proto non repris (aucune règle métier derrière).
  Le compteur « Doublons possibles » des anciennes cartes devient le badge « Doublon possible » de la ligne.
- **Factures** : la barre était déjà au format du proto ; colonnes Facture (numéro d'abord, libellé dessous, sans
  numéro : libellé et nature), Client (payeur, projet/artiste dessous), Échéance (date et « il y a N j » / « dans N j »
  calculés par le code pour une entrée ouverte), Statut, Relance (en retard seulement : « Dernière le … » ou « Jamais »,
  puis « Prochaine : action · date · responsable »), Reste TTC (« X sur Y » dessous si partiel ; « Montant TTC » quand la
  liste n'a plus d'entrée ouverte). La vue « En retard » n'a plus ses colonnes propres : même tableau partout.
- **Budgets** (`budgetList()` / `budgetsTable()` du proto) : une seule ligne en tête, le filtre par type
  (segmenté), le compte et la règle (« le reste baisse à l'engagement, la trésorerie au paiement »),
  les actions à droite. Ni cartes chiffrées, ni camembert, ni graphique par mois sur la liste : ils sont
  dans Trésorerie et sur la page d'une enveloppe, qui garde tous les chiffres du ticket (`EnvelopeFigures`).
  Tableau : Enveloppe, Type, Budget, Engagé + facturé + payé, Reste disponible (rouge si dépassé),
  Consommé (pourcentage + jauge : encre, ambre dès `BUDGET_ALERT_SHARE` = 82 %, rouge à 100 % et plus).
  Chaque ligne ouvre l'enveloppe. Sous le tableau, une carte par modèle de centre de coût.
- **Financements** (`fundPage()`) : deux grandes cartes (The Orchard · avances, Pay Later), puis une carte
  par format d'émission (coût en pastille, émissions en lignes avec badge, bouton « Nouvelle émission »),
  puis les tirages Pay Later (tableau, pour retirer un tirage saisi par erreur) et une carte
  « Remboursements et réserve » en deux lignes de lien. Les émissions se déplacent ou s'annulent
  depuis « ⋯ » sur leur ligne.
- Ce qui n'est pas repris du proto : « J4Y · part financée » (la part PDS se règle sur la page de
  l'enveloppe), « Aides et subventions », avances Orchard « reçues » (le moteur ne les connaît pas :
  les titres comptés depuis la dernière avance les remplacent).
- **Planning** (Sacha 15/11/2026, « un vrai calendrier », comme Midday ; entrée de navigation `IconCalendarDays`
  entre Trésorerie et Rapprochement, icône déjà comptée dans la licence) : la barre des calendriers de l'app
  (`CalendarToolbar modes={false}` : « Aujourd'hui », mois précédent / suivant, le mois en titre), à droite les entrées et
  sorties du mois (`summary`) puis l'affichage Calendrier / Liste (`views`), en dernier comme Semaine / Mois du
  Calendrier, jamais collé au titre (Sacha 30/11/2026). Dessous, le mois en grille lundi → dimanche (semaines entières, les jours des mois voisins vides sur
  `--surface-soft`), à partir de `lg` ; en dessous, une liste des seuls jours qui ont des mouvements (aucun défilement
  horizontal). Un jour : son numéro (cercle encre aujourd'hui), ses marques (`StatusBadge sm`, tons
  `planningMarkTone` : « Sous la réserve » en avertissement le jour où le solde y passe, « Point bas » neutre, en danger
  s'il est sous la réserve), trois mouvements en pastilles (`PlanningPill` : fond `--surface-soft`, libellé tronqué en
  gris, `SignedAmount size="sm"`, point `StatusDot` du ton « en retard » pour un mouvement en retard compté aujourd'hui),
  puis « +N », et en bas à droite le solde de fin de journée en `text-micro` gris quand il bouge (ambre sous la réserve).
  Un clic sur un jour ou une pastille ouvre le jour dans la fiche latérale (`FinanceSheet`, ↑ ↓ = jour avec mouvements
  précédent / suivant ; la pastille cliquée y est sélectionnée).
- **Retours du 15/11/2026 (soir)** : un état s'écrit en point de couleur et texte, sans fond (le proto avant le design
  system ; texte à l'encre, orange ou rouge pour avertissement et danger ; règle `.finance-scope` lisant `data-tone` de
  `StatusBadge`, les teintes de catégorie gardent leur pastille) ; les petits chiffres (montants, dates, comptes, axes,
  tout `tabular-nums` hors grands chiffres de titre) en Geist Mono un cran plus petit ; un poste a sa teinte fixe et son
  carré (`postShade`, `PostLabel`) dans le tableau, la fiche et le camembert ; l'enveloppe s'écrit par son seul nom ;
  la fiche à droite sans ombre, sur le voile sombre de l'app (`--glass-scrim`) ; la fiche d'une opération bancaire suit
  le proto (cadre « Encaissement de / Paiement de », raisons cochées, « Valider le rapprochement », « Choisir autre
  chose ») ; une dépense sans justificatif a « Joindre le justificatif » dans sa fiche ; les actions d'une liste peuvent
  n'être qu'une icône avec une infobulle rapide (`DialogButton iconOnly`, Rapprochement).
- **Corrections du test UX (16/11/2026)** :
  - **Vocabulaire unique.** On écrit budget (plus « enveloppe »), « Autre » (ex-centre de coût), entrée (plus « recette »), opération (plus « transaction »). **Rattacher** est le seul verbe pour lier une opération ou un justificatif : « Rattacher à… », vues « À rattacher / Rattachées / Ignorées », « Défaire le rattachement ». Les colonnes de budget sont Budget, Montant, Dépensé, Reste et Utilisé. Le tableau des postes est Prévu, Dépensé, Payé, Écart, où « Dépensé » = engagé + facturé + payé partout. Un budget dépassé s'écrit « Dépassé de X € », jamais avec un reste négatif.
  - **Boutons.** Une page ou une fiche a une seule action principale en noir (40 px), et ses autres gestes dans un « ⋯ » (`RowActions size="icon-lg"`). Le bouton noir de la page d'un budget est « Ajouter une dépense », celui de Financements « Planifier une émission ». Celui d'une facture change avec son état : « Marquer envoyée », puis « Enregistrer un encaissement ». Dans une ligne, un bouton qui n'est pas l'action de la page est en contour.
  - **Formulaires sur place.** Ils s'ouvrent dans le panneau de droite (« Planifier une émission » depuis Budgets, « Nouveau budget » avec Nom et Montant). Les lignes du calendrier de Trésorerie et les mouvements du Planning ouvrent leur fiche sur place (`MoveRecord`).
  - **Placement et vides.** Un filtre se place juste au-dessus de ce qu'il filtre (le budget du camembert est dans sa carte, le statut au-dessus des postes). Une carte ou un chiffre vide n'est pas dessiné. Le lien de retour d'une page de budget est au-dessus du titre.
  - **Vue d'ensemble.** Trois cartes de même hauteur, dont le total et les lignes viennent des mêmes lignes. Le « disponible » est le même calcul que dans Trésorerie (`budgetsAvailable`). « À surveiller » reprend les alertes de la cloche, dont le groupe grave s'appelle « À traiter ». Le solde est une petite courbe qui mène à Trésorerie, seule page qui garde la grande. Sur les deux pages, l'horizon est à gauche et les actions à droite.
  - **Dépenses.** La colonne Justificatif montre le trombone, « Manquant » (facturée ou payée sans pièce) ou « Pas encore » (prévue ou engagée). La fiche donne le TTC puis le HT, et sépare « Date » et « Échéance ». Une dépense de projet ou d'artiste mène à son budget (« Modifier dans le projet »).
  - **Chiffres en Geist Mono.** `tabular-nums` seulement sur les montants et les dates, jamais sur un nom ou une référence. Une source commune (« Lu dans le PDF ») se dit une fois, dans le titre de la section.
  - **Menus.** Les menus en portail prennent le thème de la section (`useSectionThemeClass`).
  - **Recherche ⌘K.** Plus de recherche propre à Finance (Sacha, 30/11/2026 : « pourquoi un onglet recherche dans la 2e sidebar ? ») : le ⌘K de l'app trouve aussi, pour qui lit Finance, ses pages, budgets, dépenses, entrées, justificatifs et opérations, y compris par montant, en premier sur une page de Finance (`useFinanceHits`). Une seule recherche, un seul ⌘K partout.
- Touche du clavier nommée à l'écran : `Kbd` (`components/ui/kbd.tsx`, `raised` pour l'accueil).

### Arrondis

| Élément                                            | Classe        | Rayon   |
| -------------------------------------------------- | ------------- | ------- |
| Bouton-icône, champ, élément de navigation, ligne de carte | `rounded-lg`  | 6 px (8)    |
| Tableau, fiche et panneau de droite                | `rounded-xl`  | 8 px (10)   |
| Carte, saisie de PO                                | `rounded-2xl` | 8 px (12)   |
| Modale centrée                                     | `rounded-3xl` | 12 px (16)  |
| Barres latérales : aucun arrondi (collées au bord) | —             | 0       |
| Bouton à libellé                                   | `--button-radius` | 6 px (pilule) |
| Badge compteur, puce, interrupteur                 | pilule        | 999 px  |

Nouveau style : rien au-delà de 12 px, sauf la pilule (badges et puces, jamais un bouton). Entre
parenthèses : le style classique, rien au-delà de 16 px. Piège : le `Button` utilise `rounded-full` et
non `rounded-pill`, car Tailwind trie les arrondis par nom et `rounded-pill` passerait
après le `rounded-lg` des tailles icône.

### E-mails (09/11/2026)

Sacha : « tous les e-mails qu'on reçoit doivent être un minimum designés ». **Un seul cadre** pour
tous, `lib/email/layout.ts` : fond `--po-grey-50`, carte blanche bordée (`--po-grey-150`, arrondi
16 px), logo PO 40 px en tête de carte, pied gris centré. Les clients mail ne lisent ni variables CSS
ni feuilles externes : les valeurs des tokens y sont recopiées en ligne, dans des tableaux (Outlook),
avec un thème sombre pour Apple Mail (`prefers-color-scheme`). Google Sans Flex chargée depuis Google
Fonts (Apple Mail, iOS, Outlook Mac, Thunderbird ; Gmail et Outlook Windows retombent sur la police
système), medium minimum, 16 px courant, 14 px au plus petit. Une seule action, en
pilule noire comme le bouton principal de l'app, suivie du lien écrit en entier pour un client qui
bloquerait le bouton. Logo lu sur l'adresse de production (`EMAIL_LOGO_URL`) : un e-mail parti du
local arrive aussi dans une vraie boîte.

- **E-mails d'un membre** (dossier, page par personne, message) : une lettre, pas une notification.
  Pas de titre ; son message d'abord, le bouton (« Ouvrir votre dossier »), la validité, sa signature ;
  pied « Envoyé avec PDS OS au nom de … Répondez à cet e-mail pour lui écrire. ». Le texte brut reste
  envoyé à côté, inchangé (`lib/email/compose.ts`).
- **E-mails de Supabase Auth** (confirmation d'adresse, mot de passe oublié) : titre, « Bonjour
  <prénom>, » (métadonnées de l'inscription), une phrase, le bouton, ce qui suit, puis « Vous n'avez
  rien demandé ? ». Générés par `pnpm email:templates` dans `supabase/templates/` (textes :
  `lib/i18n/fr/emails.ts`), **à recoller dans Supabase prod et pré-prod** après chaque changement
  (Authentication › Emails › Templates). Prettier ne les touche pas : il couperait les balises Go.


### Brief du Master et dossier de distribution (05/12/2026)
Le Brief du Master suit la forme des Briefs validés : personnes en cartes, Oui / Non en ligne, faits en cartes,
facultatif derrière « + Ajouter », dates sur la Planche ; les contrôles de distribution sont des lignes d'état
(calcul et auteur dans l'ⓘ). Le suivi d'un tour (tarif, lien, échanges) est un panneau ancré (`RoundAside`).

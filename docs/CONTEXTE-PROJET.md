# PDS OS — Contexte projet

Fichier de mémoire longue. À lire une fois par session si la tâche touche au métier,
aux intégrations externes ou au rôle de l'IA. Pas besoin de le relire pour une tâche
purement technique.

Dernière mise à jour : 25 septembre 2026.

---

## 1. Le client et la situation

Le commanditaire est un créateur de contenu et producteur de musique qui dirige une
structure de label. Il veut ce qu'il appelle un « OS » pour son activité : une
plateforme où tous les process, échanges et projets sont cartographiés. Pas un Notion,
mais un outil qui collecte la donnée, l'analyse et renvoie des retours.

Il n'est pas développeur. Il est accompagné d'un YouTubeur développeur et d'un ancien
CTO, qui relisent les choix techniques. **Les décisions d'architecture seront
challengées** : les documenter vaut mieux que les subir.

Contraintes de calendrier et d'usage :

- V1 fonctionnelle visée pour début octobre 2026
- Séminaire de conception et développement les 26 et 27 septembre 2026
- Usage strictement interne, 3 à 5 utilisateurs
- Aucune communication publique avant fin 2027 / début 2028
- Un NDA est attendu, la confidentialité est un sujet sensible pour lui

Un prototype existe déjà, construit sans code, en web. Il est abouti sur les étapes
faciles et vide sur les étapes difficiles (voir § 4).

---

## 2. Le produit

L'application suit le cycle de vie complet d'une sortie musicale. L'assistant intégré
s'appelle **PO**. Le produit s'appelle **PDS OS**.

### Les sept étapes

| #   | Étape                    | Ce qu'elle produit                                                                                                                        |
| --- | ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Cadrage                  | Le **Brief** (versionné, validé) : objectif, temporalité, budget & contraintes, équipe, état de départ, cadre juridique ; puis le Plan du Projet |
| 2   | Stratégie de lancement   | La **Stratégie** : positionnement, publics, narratif, dispositif, livrables engagés, calendrier. Export éditorial : le **Plan de sortie** |
| 3   | Conception               | Le **Dossier de conception** : direction créative, cover, capsules, clip                                                                  |
| 4   | Production & préparation | Organisation et fabrication : lieux, équipe, planning, exécution                                                                          |
| 5   | Livraison & lancement    | Mise en ligne via le distributeur, smartlink, activation                                                                                  |
| 6   | Défense                  | **Périmètre à clarifier avec le client** — voir § 10                                                                                      |
| 7   | Bilan & clôture          | Streams, vues, performance, stats de sortie                                                                                               |

### Workflows spécialisés : Master et Juridique (précision du DG, 04/10/2026)

Les sept étapes restent **la colonne vertébrale** du projet. Rien ne les remplace.

- **Le Cadrage est global** : il cadre le projet de A à Z (objectif, budget, échéance,
  équipe, responsables, livrables) et **initialise toutes les dimensions**. Par exemple :
  qui mixe, qui masterise, date du master final, participants, besoins juridiques déjà
  identifiés, date de distribution souhaitée.
- **Master et Juridique sont des workflows spécialisés.** Ils sont rattachés au Workflow du
  projet et **alimentés par le Brief**. Ils détaillent l'exécution :
  - Master : réception du mix, retours, versions, validation, master final ;
  - Juridique : personnes, droits, contrats, splits, clearances, formalités, suivi.

  Ils ne sont **ni une étape du cycle, ni un outil transversal**.
- **En parallèle** : la Stratégie peut avancer pendant que Master et Juridique tournent. On
  n'attend pas qu'un workflow soit fini pour en commencer un autre.
- **Les dépendances relient le tout.** La Livraison n'avance que quand ses prérequis sont
  prêts : master final, métadonnées, éléments juridiques, assets.
- **Chaque workflow spécialisé a son propre parcours interne**, distinct des sept étapes.
  Celui du Juridique : État des lieux → Cadrage juridique → Confirmation → Plan d'action →
  Suivi.
- **Planning, Budget, Validations et Activité sont des outils transversaux** : on n'y range
  ni Master ni Juridique.
- **Disposition** : placer Master et Juridique sous Workflow est une proposition, pas une
  décision figée. Seule cette logique fonctionnelle compte.

### Cadrage intelligent : décisions du 06/10/2026

Ticket « Cadrage intelligent d'un projet » (30/09/2026), réalisé le 06/10/2026
(`docs/ARCHITECTURE.md` § 6 et § 6 ter). Quatre points que le ticket laissait ouverts ont
été tranchés :

- **Six dimensions**, comme le ticket : Objectif, Temporalité, Budget & contraintes, Équipe,
  État de départ, Cadre juridique. **Les besoins & activations restent dans 01 Objectif**
  (« Ce qu'il faut produire ») : le DG veut que le Cadrage couvre les livrables, et la
  Stratégie en part pour ses leviers.
- **Vraies dates confirmées** pour la Temporalité (date cible, échéances dont le master
  final), toujours choisies ou confirmées par une personne. PO cite la phrase dite ; le code
  ne lit qu'une date complète, année comprise ; sinon, une personne choisit la date.
- **Stratégie, Master et Juridique attendent le Plan du Projet** : ils ne démarrent plus
  seuls après le Cadrage, mais depuis « Lancer le plan ». Un workflow déjà commencé avant
  cette règle reste ouvert.
- **« Lancer le plan »** plutôt que « Lancer le Projet » : un projet est déjà « lancé » quand
  le chef de projet l'accepte.

**Points à trancher avant de coder le Juridique.** Ils viennent de la relecture des
tickets du 30/09 (Cadrage, Master, Juridique 01 à 08) :

- **Le Brief comme source.** Les tickets Master et Juridique 01 ne citent pas le Brief de
  cadrage parmi leurs sources. D'après la logique ci-dessus, ils doivent en partir
  (dimension « Cadre juridique », mixeur, échéances).
- **Ce que le Cadrage intelligent transmet au Master** (audit du 06/10/2026). La précision
  du DG ci-dessus dit que le Cadrage initialise « qui mixe, qui masterise, date du master
  final ». Le ticket Cadrage ne les nomme pas : il parle seulement d'« intervenants,
  validateurs » (04 Équipe) et de « date cible, échéances imposées » (02 Temporalité).
  Aujourd'hui, le Master ne lit rien du Cadrage : le Brief Mix/Master fait saisir ces
  valeurs. Deux choix sont retenus pour le Cadrage intelligent :
  - **04 Équipe porte les rôles Mix et Mastering** (personne du Réseau). Le Brief Mix/Master
    les reprend pré-remplis, puis l'ingénieur choisi est crédité sur les titres, ce qui le
    rend visible au Juridique (déjà en place depuis le Brief).
  - **02 Temporalité porte la date du master final** quand il y a une sortie musicale. Elle
    alimente le calendrier proposé par le Brief Mix/Master.
  Le « Cadrage Master » du ticket Master (§ 3) **reste** : il part de ces valeurs et les fait
  confirmer, au lieu de les redemander. Il ne remplace pas le Cadrage global.
- **Juridique 08 (Récap Sortie)** relève de l'étape **Livraison**, pas du Juridique. La
  brique « Distribution », que le Master interroge, n'a pas de ticket.
- **Ce qui bloque la sortie (ReadinessPolicy du ticket 08)**. Le ticket dit que
  « blocking_release est déterminé par ReadinessPolicy » et ne tranche que sa fixture : un
  accord non sécurisé (« Humanisme sans autorisation ») est bloquant, une facture absente
  ne l'est pas, la SACEM « peut être bloquante selon la politique configurée ». Rien n'est
  dit des fiches, des contrats, des répartitions, ni du Master ou de la Stratégie. *Choix
  par défaut en attendant (07/10/2026)* : la Vue d'ensemble ne marque « Bloque la sortie »
  que les accords non sécurisés ; tout le reste est montré comme du suivi.
- **Juridique 07 (moteur de dépendances)** sert à tout le projet. Les tickets 02 à 05 en
  dépendent alors que le 07 dépend d'eux : il faut une base minimale dès le premier
  workflow spécialisé.
- **Un seul vocabulaire de plan**, au lieu de trois :
  - Plan du projet : Focus / Ensuite / Pendant ce temps / À anticiper ;
  - Plan d'action juridique : À lancer maintenant / En cours / À venir ;
  - Suivi : À traiter maintenant / En attente externe / Incident / Progression silencieuse.
- **Un seul classement de confiance** : le Cadrage en a 3 (connu / à confirmer /
  manquant), Juridique 01 en a 7. « SIMULÉ » relève des données de test, pas de la
  production.
- **Étendre plutôt que dupliquer** ce qui existe déjà : Réseau (ticket 02), Contrats
  (ticket 03), Splits de la fiche master (ticket 04), Déclarations SACEM / SCPP (ticket 06).
- **Une personne à la fois artiste du catalogue et créditée** (Dioo, interprète et auteur
  dans le cas Piégée) : sa ligne d'interprète est connue par sa fiche artiste, mais sa ligne
  d'auteur proposerait « Ajouter au Réseau », ce qui recréerait un doublon. Les tickets ne
  disent pas comment relier les deux qualités d'une même personne.
- **Qui pilote le Juridique** : les tickets confient des branches à une RAF / juriste, un
  poste qui n'existe pas (§ 12). C'est une exception à « seul le responsable du projet
  écrit ». *Choix par défaut en attendant (04/10/2026)* : une permission `manage_legal`
  donnée au DG et aux chefs de projet (`docs/ARCHITECTURE.md` § 8 sexies).

Modules transversaux présents dans la navigation du prototype : Accueil, Projets,
Talents, Musique, Budgets, Calls, Idées, Équipe, Paramètres. Onglets au sein d'un
projet : Vue d'ensemble, Travail, Budget, Calls, Fichiers, Historique.

### Cadrage et Plan du projet : décisions du 19/10/2026 (lot 2 « Projet complet »)

Prises en codant le proto (`docs/projet-complet/framing.md`), à confirmer par Sacha :

- **Recommandation du départ** (règle du proto, remplace celle du 11/10) : « Préparer un échange » est
  recommandé quand manquant + à confirmer > connu ; sinon « Commencer le cadrage ». Les cartes gardent
  leur ordre ; la raison n'est dite que pour l'échange.
- **« Lancer le plan » démarre tous les workflows du plan**, quelle que soit leur colonne (Focus,
  Ensuite, Pendant ce temps, À anticiper = ordre de priorité, plus un verrou). Avant le plan, **tous**
  les workflows sont verrouillés (Master, Juridique, tout le Marketing, Distribution), sauf ce qui avait
  commencé avant.
- **Le plan propose huit workflows** (Stratégie, Conception, Production, Activations, Suivi & bilan,
  Master, Juridique, Distribution) ; les lignes-notes d'« À anticiper » (rôles à trouver, enveloppe,
  points ouverts) ne sont plus proposées : le proto n'en a pas.
- **Décision de la direction** : cases « Dimensions à revoir » + commentaire (proto) ; les demandes
  détaillées (PROJ-UX-06) restent possibles, repliées.
- **Le compte rendu de l'échange de cadrage** se lit dans l'étape par dimension : ce que PO en a proposé
  et ce que le Cadrage en a fait ; le résumé aux participants part quand tout est tranché.
- **La dictée** reste dans « Les 6 dimensions » (bouton sur la ligne de progression).
- Écart au mot du ticket : « Écrire moi-même » n'est plus un bouton pour une information manquante,
  le champ « Votre réponse * » est ouvert d'emblée (proto).

### Points à trancher : les autres rôles (test UX du 09/10/2026, section 5)

Décisions prises en construisant le lot (`docs/ARCHITECTURE.md` § 8 undecies), à confirmer :

- **Budget et directeur créatif.** Lignes de budget, leurs notes et tarifs du Brief Mix/Master
  sont réservés au responsable et à la direction. Restent lisibles par l'équipe créative :
  l'**enveloppe du Cadrage** (elle fait partie du Brief, partagé avec l'équipe), ce qui se dit du
  budget **dans les calls** (transcriptions), et les colonnes de tarif de `master_briefs` par
  l'API (masquées à l'écran). À trancher : l'enveloppe sort-elle du Brief pour l'équipe créative ?
- **Conservation des données d'une fiche** (`/f/…`) : la page dit « tant que les titres du projet
  sont exploités, puis le temps que la loi impose au label » (RGPD art. 13 demande une durée ou
  ses critères). Durée exacte à valider avec le label.
- **Dépôt de l'ingénieur** : 50 Mo au plus (limite du bucket), un WAV long la dépasse. Relever la
  limite (offre Supabase) ou accepter un lien externe ?
- **Participants d'un call de projet** (tranché par Sacha le 28/10/2026) : l'équipe du projet, la
  direction, et tout directeur créatif, qui **rejoint l'équipe créative du projet** en étant invité
  (un DC oublié à la création). Un chef de projet d'un autre projet ne s'invite que par le Réseau
  (e-mail), pour qu'un invité dans l'app voie toujours le projet.

### Points à trancher : retours BUG + UX consolidés (11/10/2026)

- **Quel document pour quel rôle** (PROJ-BUG-03). Le ticket donne les statuts (existant, à
  vérifier, à préparer, non nécessaire, non applicable) et les principes (un intervenant
  opérationnel n'est pas une partie contractuelle par défaut, un accord de production n'est pas
  un contrat sans preuve), mais aucune règle « tel rôle → tel document ». Aujourd'hui chaque
  partie est qualifiée par une personne ; le code ne propose un statut que sur preuve (un
  contrat de Contrats dont la personne est partie). Une règle par rôle (producteur, mixeur,
  masteriseur…) est à donner par le label, avec sa source.
  **28/11/2026 (PDS MIC 3, 02)** : pour un artiste ou un intervenant, la question est la
  **nature du contrat** (licence, coproduction, participation / featuring, licence de
  l'instrumentale, autre), décidée par une personne et tenue par le Juridique ; le document
  proposé en découle par le code. La règle « tel rôle → tel document » reste ouverte pour les
  parties qui ne sont pas des artistes (studio, prestataire de l'équipe).
- **« Continuer sans enregistrement »** (PROJ-BUG-01). Un call sans audio n'a pas d'état
  aujourd'hui (pas de « tenu sans enregistrement ») : à définir avant d'offrir ce choix.
- **Décisions prises sans le ticket pour les lots 6 à 11 et UX-01** (12/10/2026), à confirmer :
  une demande de correction **facultative** du Brief ne bloque rien (seules les obligatoires
  bloquent l'envoi et la validation) et la seule dérogation à une demande obligatoire est sa
  **levée** motivée par le valideur ; le Brief Mix/Master **reste modifiable après la
  transmission** (un nouvel envoi porte les changements) ; envoyer un dossier de mix **sans stems**
  demande une case « Envoyer sans stems » (pas de raison écrite) ; « même ingénieur » = **même
  contact du Réseau** ; un projet refusé ou en précision demandée est rangé dans **Actifs** ; seul
  un fichier à l'état « Mix » peut être déclaré mix final sans nouveau mixage ; les formats
  acceptés au dépôt de l'ingénieur sont WAV, AIFF, FLAC, MP3, M4A, AAC, OGG.

### Points à trancher : Juridique allégé (test UX du 09/10/2026, section 6)

- **Envoi d'e-mails depuis PDS OS** : aujourd'hui un `mailto:` pré-rempli ouvre la messagerie de
  l'utilisateur. Un vrai envoi demande un fournisseur (Resend, Postmark…), un domaine vérifié et
  une clé serveur : choix du fournisseur et du domaine d'envoi.
- **Échéances par démarche** (fiches + 7 j, emprunts − 45 j, contrats et répartitions − 30 j,
  SACEM − 15 j) : validées le 10/10/2026 sans ticket, à ajuster avec l'usage.
- **Parts Phono reprises de la répartition** : validé le 10/10/2026, affiché « à vérifier ». À
  confirmer avec un juriste pour les œuvres où le partage Phono diffère de la répartition de
  l'édition.

### Deals : l'objectif de négociation (réunion avec Ibé du 30/11/2026, lot 1, 01/12/2026)

Demandé par Ibé : avant le call de négociation, la cheffe de projet (ou Ibé) écrit une proposition
(« entre 30 et 50 % »), Ibé la valide, le business manager la voit pendant le call ; elle dépend du
contexte (titre fait au studio avec Ibé : ~70 % ; artiste qui arrive avec son son et son clip : ~50 %).
Forme retenue : proto `docs/protos/deals-parcours.html`, version v5 « splits », validée par Sacha le 01/12/2026.

- **Contenu** : la part du master pour PDS en fourchette (au moins / au plus, en %), d'autres parties
  éventuelles (une personne ou une structure du Réseau, jamais un nom libre, chacune sa fourchette),
  l'artiste du deal garde **le reste, calculé** (de 100 − Σmax à 100 − Σmin, jamais stocké) ; l'avance ou
  le cachet (« Pas d'avance » ou « Au plus » + montant HT) ; les crédits (pré-remplis « <artiste> en
  featuring » pour une participation d'un projet collectif) ; le pourquoi.
- **Contrôles** (code, puis la base) : chaque fourchette remplie, 0 ≤ min ≤ max ≤ 100 %, une partie une fois,
  Σmin ≤ 100 %, une avance « au plus » est un montant.
- **Qui écrit** : le responsable du projet du deal, ou la direction. Écrit par un non-directeur, il part
  « à valider » ; écrit par la direction, il est validé d'office. **Qui valide** : la direction (« Valider
  l'objectif » ou « Demander une modification », motif obligatoire, qui revient signé en tête du formulaire).
  Un objectif validé se modifie : la nouvelle version repart à valider (VISION-UX règle 14), **la précédente
  reste celle du business manager** en attendant. **Qui lit** : ceux qui lisent le deal ; le business manager
  seulement les versions validées.
- **Décisions prises sans Ibé (01/12/2026)** :
  - Seulement pour un deal **Musique** (la part du master) ; un deal Label ou Partenariat de marque n'en a pas.
  - Un deal sans responsable de projet (deal sur un artiste seul) : la direction l'écrit (et le valide d'office).
    Quand le projet a un responsable, « Maintenant » ne le demande qu'à lui ; la direction le lit et le valide.
  - « Maintenant » le demande, et il se modifie, tant que le chef de projet peut caler le call (« À contacter »,
    « Call prévu », « Négociation » : le deal d'une participation acceptée commence en négociation, avant tout
    call) ; plus après l'accord de principe.
  - **Le call n'est pas bloqué en base** tant que l'objectif n'est pas validé : l'ordre « objectif, puis
    call » est une règle de parcours (« Caler le call » n'apparaît dans « Maintenant » du chef de projet
    qu'une fois l'objectif validé), pas de sécurité ; la direction et le business manager calent toujours
    un call sans objectif.
    **Mise à jour 02/12/2026 (Sacha)** : quand le projet du deal Musique a un responsable, c'est lui qui cale le call ;
    le négociateur et la direction voient « En attente de <responsable> : caler le call avec <négociateur> » dans
    « Maintenant », sans second bouton (la base le permet toujours, l'écran ne le propose plus).
    **Annulé le 04/12/2026 (nouveau processus PDS MIC, Ibé 02/12)** : la responsable du projet ne cale plus le call ; le
    négociateur (business manager) et la direction le calent, la responsable voit « En attente de <négociateur> : prendre
    contact » (voir « PDS MIC : nouveau processus » plus bas).
  - Une version encore à valider remplacée par une nouvelle passe « Remplacée » (elle reste en base).

### Deals : le deal memo récapitulatif, les termes par partie, Mes deals (réunion avec Ibé du 30/11/2026, lot 2, 02/12/2026)

Forme retenue : proto `docs/protos/deals-parcours.html` v5 ; ticket `.tickets/2026-12-02-deals-parcours-ibe/TICKET.md` (« Décisions »).

- **Le circuit du deal memo écrit par PDS** : après le call, le négociateur vérifie les termes lus par PO puis envoie le deal
  memo (la photo des termes) à la direction ; elle le valide ou demande des modifications (motif) ; il part ensuite à la
  contrepartie ; **elle répond** : elle confirme l'accord (le deal passe en Contractualisation) ou demande une modification (le
  deal revient en Négociation avec sa demande, signée de son nom, et le memo suivant porte le numéro suivant). Rédaction et
  validation se font en Négociation, envoi et attente en Accord de principe.
- **Qui envoie** : le responsable du projet du deal, sinon le négociateur ; la direction peut toujours ; le négociateur est en
  copie et prévenu quand la direction valide (« vous pouvez lancer l'envoi »). Le responsable du projet n'écrit pas le deal :
  ce seul geste lui est donné. L'e-mail part de po@, au nom de l'expéditeur.
- **« Je l'ai envoyé autrement »** (WhatsApp, son e-mail, de vive voix, avec le jour) note l'envoi **sans rien valider** : la
  réponse de la contrepartie est toujours attendue (c'était le bug « envoyé autrement validé d'office », avec une boucle sur la
  demande de modification). Sans mail, « Noter sa réponse ».
- **Relance** : « Chaque jour à 10 h » cochée par défaut, par e-mail seulement, dans le même fil, tant qu'aucune réponse n'est
  notée ; **7 relances au plus** puis l'expéditeur est prévenu (garde-fou choisi par défaut, pas demandé par Ibé).
- **Réponse par e-mail** : elle arrive dans la boîte de po@ ; PO la range dans le deal et dit ce qu'il y lit (confirme /
  demande une modification, avec la phrase du mail) ; **un humain confirme** (« Confirmer : … » ou « Ce n'est pas ça »). L'IA ne
  décide jamais l'état (règle 6). Un deal memo **reçu** d'un label garde son circuit (montré à la direction, validé, renvoyé).
- **Termes par partie nommée** : une répartition (la part du master) nomme chaque partie (PDS Records, l'artiste du deal, une
  personne ou une structure du Réseau), au total **exactement 100 %**, **sans « reste » implicite**, plus de deux parties
  possibles ; la répartition auteur-compositeur garde en plus le rôle de chaque ligne. Les anciennes valeurs se relisent.
- **Termes ajoutés** : « Ajouter un terme » (un nom et ce qui est convenu), pour ce que la liste du type de deal n'a pas
  (« Compte YouTube ») ; il entre dans le deal memo et son PDF et se retire.
- **Ce que PO lit dans un call** n'est plus confirmé d'office : chaque terme reste « À vérifier » jusqu'au geste de la
  personne. Tout call dont l'échange est enregistré ouvre la Négociation, que le deal soit « À contacter » ou « Call prévu ».
- **« Mes deals »** : pour qui négocie sans piloter le label (business manager, poste business), la barre dit « Mes deals », la
  connexion y mène, la première vue est « À traiter » (les deals où le geste est le sien). Pas de section « Maintenant » sur la
  liste. **Photo** de l'artiste ou logo de la structure en tête de ligne et à côté du titre. **« Nouveau deal »** aussi depuis la
  Vue d'ensemble d'un projet, pré-rempli avec le projet (pour qui peut ouvrir un deal).
- Hors périmètre : cartes de l'accueil selon le rôle, encadré « où on en est » en tête du deal (Ibé s'est rangé à l'avis de Sacha).

### PDS MIC : nouveau processus (Ibé, 02/12/2026, livré le 04/12/2026)

Source : `docs/reunions/2026-12-02-process-pds-mic.md` ; ticket `.tickets/2026-12-04-pds-mic-process/TICKET.md`. Ibé : « le
business manager va recevoir la liste des artistes et c'est lui qui sera responsable de les contacter, de négocier. C'est
plus la chef de projet qui va caler les calls. » Décisions prises sans question (Sacha dormait, « tous les lots, en autonomie ») :

- **Calls** : le négociateur du deal (business manager) et la direction calent les calls ; la responsable du projet **ne cale
  plus** (elle voit « En attente de <négociateur> : prendre contact »). Cela **annule** la mise à jour du 02/12 ci-dessus
  (« la responsable du projet cale le call »). « Caler le call » d'une participation sans deal, depuis le récap des Titres :
  la direction seule (la responsable transmet). « Call prévu » se dit **« Contacté »** à l'écran (le négociateur s'organise
  seul ; l'étape en base reste `call_planned`).
- **Deal memo** : envoyé par le négociateur (transmission de l'accord, PDF « Transmission des accords »), sinon par la
  responsable du projet si le deal n'a pas de négociateur ; la direction peut toujours (« ⋯ › Envoyer »). L'étape « Préparer
  le contrat » revient à la responsable du projet (sinon au négociateur). L'objectif de négociation reste écrit par la
  responsable (« conditions envisagées »). Elle est prévenue quand l'accord est validé (« place au contrat »).
- **Tournage** : `projects.shoot_on`, référence du rétroplanning, modifiable par la responsable du projet et la direction
  (un créateur avant le lancement). Échéances **calculées par le code**, jamais stockées : transmission S-4 (28 j avant),
  accords S-3 (21 j), contrats signés S-1 (7 j) ; les dates des accords et des contrats se modifient (écart en jours,
  nul = défaut, « Revenir au calcul »), dans l'ordre transmission, accords, contrats, tournage.
- **Transmission** : depuis les Titres d'un collectif, la responsable coche des artistes (participations en jeu, pas déjà
  confiées) puis « Transmettre au business manager » : un négociateur (membre qui négocie), une date limite (pré-remplie
  avec S-3, à venir), une note facultative. Un deal par participation (le deal vivant repris s'il existe), confié au
  négociateur avec sa date limite (`deals.due_on`). **Une seule notification groupée** au négociateur. **Remplacé le
  11/12/2026** par les deals automatiques (section suivante) : le bouton disparaît, le formulaire devient « Modifier les deals ».
- **Issue d'un deal arrêté** : Refusé, Sans réponse, Retiré du projet ou Autre ; le motif libre n'est demandé que pour
  « Autre ». Un deal abandonné avant le 04/12 n'a pas d'issue et se lit « Autre ».
- **Liste des deals** : regroupée par projet dans toutes les vues (en-tête : nom du projet, compteurs calculés — accords, en
  négociation, à contacter, arrêtés —, date limite des accords), « Sans projet » en dernier (et filtre du même nom),
  colonne « Échéance » (la date la plus proche : relance, rappel ou date limite) ; chaque groupe se replie.
- **Rappels** (cron quotidien existant) : date limite d'un deal dans 2 jours ou dépassée, avant l'accord → négociateur et
  responsable du projet ; contrats non tous signés de S-1 au tournage → responsable du projet ; une fois par jour et par deal.
- **À trancher avec Ibé** : fiche artiste en trois parties et statuts business détaillés, « Mes deals » sur plusieurs projets,
  notification d'accord à la responsable et retour au business manager en renégociation (propositions du PDF, non reprises
  telles quelles).

### Brief en conversation avec PO : décisions du 14/12/2026

Source : réunion avec Ibé du 09/12/2026 (D1 « il n'y a pas d'accompagnement », D10 « garder les questions ») ; Sacha
(14/12) retient la version 13 du proto `docs/protos/brief-questions.html` et demande de la coder.

- Le Brief de cadrage et le haut du Brief de sortie s'écrivent **en conversation avec PO** : récapitulatif de ce qu'il a
  compris, ses questions une à une, le Brief relu, puis l'envoi. La grille de cartes à remplir quitte l'écran
  d'écriture.
- **Mix et mastering ne sont plus demandés dans le Brief de cadrage** (Sacha) : ils se renseignent dans le Master. La
  donnée reste en base et se lit dans l'équipe du Brief si elle existe ; rien n'est supprimé.
- **L'échéance est facultative et posée en dernier** (« Quelque chose doit-il être prêt avant une date ? », « Non, rien
  de ce genre » / « Oui… ») ; une par passage, d'autres par « Modifier ». Passer ne bloque pas l'envoi.
- Les questions posées sont décidées par le code (les obligatoires non comprises, puis l'échéance), jamais par l'IA ;
  les réponses proposées : une liste fermée, ce qui a été dit, ou un choix générique, jamais un chiffre inventé.
- « Oui, c'est ça » confirme ce que PO a compris (comme l'envoi le faisait) ; « Passer » est enregistré (la question
  mise de côté) ; décidé : aucune table nouvelle, l'historique des réponses suffit à dire « compris par PO »,
  « modifié » et « passée ».
- Décidé : au Brief de sortie, la conversation n'a pas son propre « Envoyer » (le Brief part avec ses actions par le
  bouton du bas de page) ; sa fin ne montre que « Modifier ».

### PDS MIC : deals automatiques, contrat fermé avant l'accord (décision du 11/12/2026, livré le 12/12/2026)

Source : réunion avec Ibé du 09/12/2026 (`docs/reunions/2026-12-09-ibe.md`, D8 et D9) : « le plus simple, ce serait de
l'automatiser », « dès qu'un artiste est ajouté, il rentre dans la machine » ; « le Juridique d'un titre dit « En
négociation » tant que le business manager n'a pas fini ». Décisions de Sacha (11/12) et, pour les cas qu'elles ne
tranchaient pas, prises sans question (marquées « décidé ») :

- **Un deal par artiste ajouté** à un projet collectif (une participation en jeu), dès son ajout : à la création du projet
  (sélection, liste du Réseau, invités placés sur leur son) ou plus tard sur un titre. « À contacter », confié au business
  manager, date limite = date des accords du projet (S-3 avant le tournage ; aucune sans date de tournage). L'artiste
  principal n'est pas une participation : il n'a pas de deal. **Décidé** : un artiste qui a déjà accepté (participation
  « confirmée » à l'ajout) commence « En négociation », règle d'Ibé du 12/11 déjà appliquée par « Nouveau deal ». Un
  artiste sur deux titres a deux deals (un par participation, comme avant).
- **Le business manager** = le membre approuvé et actif au poste `business_manager`. **Décidé** : s'il n'y en a aucun, ou
  plusieurs, le deal s'ouvre **sans négociateur** ; la responsable du projet ou la direction le confie (« Changer » dans
  « Informations » du deal, ou « Modifier les deals » depuis les Titres) ; le Juridique dit alors « En attente de
  <responsable> : confier le deal à un négociateur ». Le négociateur reçoit **une notification par geste** (« … vous
  transmet des artistes à contacter »), jamais une par artiste.
- **La transmission à la main disparaît** de l'écran. **Décidé** : le formulaire reste, renommé « Modifier les deals »
  (mêmes cases dans les Titres, même formulaire : qui négocie, date limite, note), pour les deals pas encore conclus ; le
  négociateur n'est prévenu que si un deal change de mains. Projets existants : chaque participation en jeu sans aucun
  deal et sans contrat reçoit le sien (rattrapage de la migration, sans notification ; un deal arrêté par le business
  manager n'est jamais rouvert).
- **Date limite** (**décidé**) : elle suit la date des accords du projet (tournage, écart) tant qu'on ne l'a pas changée ;
  une date choisie dans « Modifier les deals » reste.
- **Artiste retiré** du projet (participation retirée, ou titre abandonné) : son deal est arrêté, issue « Retiré du
  projet » ; **décidé** : un artiste qui refuse (participation « a refusé ») arrête son deal en « Refusé ». Un deal signé
  ne bouge pas. **Décidé** : un artiste remis sur le titre (ou un titre réactivé) reçoit un nouveau deal, l'arrêté reste à
  côté.
- **La négociation ne ferme que le contrat** de la personne sur ce titre : tant que l'accord du deal n'est pas validé, ce
  contrat ne se prépare pas (déjà refusé en base depuis le 21/11) **et ne s'envoie pas** pour signature (nouveau : un deal
  revenu en négociation après la préparation du contrat). **Décidé** : « l'accord » = l'accord de principe **validé par la
  direction** (règle en place depuis le 21/11, qui suit Ibé : « une fois l'accord validé, la cheffe de projet lance les
  contrats »), pas seulement proposé. La fiche de renseignements, le son, le Master et le marketing ne sont pas fermés.
- **Ce que dit le Juridique** (« Accord de X ») : « En attente de <négociateur> : à contacter » ou « : en négociation »
  (« accord proposé, à valider par la direction » une fois proposé). Deal arrêté alors que l'artiste est encore sur le
  titre (refusé, sans réponse) : « En attente de <responsable> : ouvrir un nouveau deal ou retirer l'artiste du titre
  (deal arrêté : refusé) » : le titre n'est jamais bloqué sans dire quoi faire.
- **Prévenir et relancer le négociateur** (12/12, Ibé 02/12 : « Alizée peut suivre et relancer même depuis
  l'application ») : il est prévenu quand son deal s'arrête parce que l'artiste est retiré (pas quand l'artiste refuse :
  c'est en général lui qui l'a appris). « Relancer <négociateur> » dans le « ⋯ » d'une ligne des Titres dont la
  négociation a passé sa date limite, avant l'accord validé. **Décidé** : responsable du projet ou direction, une relance
  par deal et par 24 h au plus (refusée en base), jamais sur un deal conclu ou arrêté, ni sans négociateur.

### Contrats : business manager et langue (réunion d'Ibé du 18/11/2026)

Décidé par Ibé : le business manager valide les modèles de contrat et les contrats envoyés
(« c'est le business manager qui va valider »), la DG « peut superviser » ; le modèle se lit en PDF
et se corrige dans son document source ; un contrat doit pouvoir être en anglais pour un artiste
anglais. Décisions prises sans Ibé, à confirmer :

- **Les deux sont prévenus** quand un contrat est soumis ou qu'un modèle est demandé : le business
  manager et la DG (elle supervise) ; chacun peut valider.
- **Un contrat déposé déjà signé entre en « Signé »** (Sacha, 26/11/2026) : dans « Déposer un contrat »
  ou « Importer un contrat » d'un deal, « Déjà signé » et sa date (lue dans « Fait à …, le … »). Il ne
  passe ni par la validation ni par l'envoi, faits pour un contrat encore à signer ; son fichier est
  rangé comme signé. Jamais pour un contrat généré depuis un modèle, qui garde son parcours (lien de la
  personne, contre-signature, vérification : JUR-11). À confirmer avec Ibé : sa validation par le
  business manager ne s'applique plus à un contrat déjà signé ailleurs.
- **Signer pour PDS** (contre-signature après le retour signé de la personne) **reste la direction** :
  Ibé a parlé de valider, pas de qui signe pour la société (représentant légal). À trancher si le
  business manager doit aussi signer.
- **Contrat d'autorisation** (Autorisations d'utilisation, « Négocier ») : sa validation reste la
  direction ; à dire s'il passe aussi au business manager.
- **Langue = celle du modèle** : un modèle est en français ou en anglais (déclaré à l'import), le
  contrat suit son modèle ; aucune traduction, ni par PO ni par le code, des clauses. Seul ce que le
  code écrit lui-même dans un contrat anglais l'est en anglais (« N/A », Individual / Company, rôles
  crédités Composer, Lyricist…, montant « €1,500.00 excl. VAT ») : libellés à faire relire par un
  juriste anglophone avant le premier contrat anglais.

### Points à trancher : Marketing / Activations (tickets du 11/10/2026)

Construit sur le socle MVP des trois tickets (`docs/ARCHITECTURE.md` § 8 duodecies). Non prévu
par les tickets ou laissé « à confirmer », donc décidé provisoirement ou reporté :

- **Validateur PDS** : DG ou directeur créatif du projet ; la séparation des rôles (interdire
  l'auto-validation) n'est pas activée. À confirmer avec le DG.
- **Accord express** : valeur probatoire, mentions, durée de conservation et base légale à valider
  par le Juridique avant toute donnée réelle (exigence du ticket). L'adresse IP n'est pas gardée.
- **Paiement administratif** : rôle « Finance / administration » absent de l'app ; les montants et
  justificatifs sont lus par le responsable du projet et la direction (`can_read_project_budget`).
  Depuis le 12/11/2026, la page **Finance** (`read_finance` : direction, business managers, business,
  décision de Sacha) montre les totaux de toute l'équipe, sans ouvrir l'accès aux lignes elles-mêmes.
  Depuis le 13/11/2026 (ticket « Cockpit Finance » d'Ibé), « la Finance » = business managers et poste
  business (Sacha). **Depuis le 01/12/2026, plus le business manager** (Ibé, réunion du 30/11 : « il gère
  que les deals », migration `20261201100201`) : « la Finance » = poste business. Avec la direction, elle saisit le solde du compte, la réserve minimale et l'argent
  entrant (`manage_finance`). Point à trancher : montants des entrées et relevés en TTC, dépenses en HT
  jusqu'au lot Dépenses.
  Lots 2 à 7 du même ticket (13/11/2026, décisions de Claude, à confirmer avec Ibé) : une entrée porte au
  plus une facture (une seconde facture = une seconde entrée) et PDS OS garde le PDF sans rédiger de facture ;
  un avoir ne couvre que ce qui n'est pas encaissé (le remboursement d'un client qui a déjà payé n'est pas
  modélisé) ; les dépenses restent HT, leur TVA donne le TTC que la trésorerie retire ; la Finance écrit ses
  centres de coût et le hors budget, une dépense de projet reste écrite par son responsable ; les titres comptés
  pour l'avance The Orchard sont saisis par la Finance (quels titres du Catalogue comptent : point à trancher) ;
  le rapprochement est fait à la main sur l'export CSV de Qonto (synchronisation automatique : P2 du ticket).
- **Agence** : Google Sheets lu par son export CSV public (le tableau doit être partagé « lecteur
  avec le lien ») ; pas de synchronisation planifiée ni d'OCR des PDF (après MVP).
- **Réseau** : fusion de doublons, historique daté des rattachements d'un journaliste à ses médias,
  demandes RGPD (effacement, restriction) : non construits.
- **Bilan Marketing** : le ticket « Bilan, validation et clôture » n'est pas codé ; Suivi & bilan
  lit déjà les trois axes et les réserves de chaque activation.

### Points à trancher : Distribution (lot 10, 19/10/2026)

- **Écart master final → sortie** : le proto montre 14 jours ; aucun ticket ni code ne le fixe.
  Seule règle tenue : une échéance du Cadrage (master final) ne suit pas la date visée. Sans
  date de master final, l'en-tête n'en montre pas.
- **Précommande** : proposée seulement si la Stratégie a un temps fort « pré-save » /
  « précommande » ; pas de règle « 3 semaines avant » inventée.
- **Master déjà au Catalogue sans workflow Master** : gardé « Disponible » (non bloquant) comme
  avant ; le proto bloque tant que le Master ne l'a pas validé.
- **« Prêt pour la sortie » du Juridique** : montré comme prérequis de l'étape Dépôt (✓/○ avec sa
  source), sans verrouiller le dépôt ; seul un emprunt non sécurisé bloque la soumission.
- **UPC** : « Attribué par The Orchard au dépôt », pas encore de champ pour l'enregistrer.
- **Smartlink** : retiré de l'écran Distribution (route publique gardée) ; Distribution ou
  Marketing, à trancher avec la décision Odesli / maison.
- **Ordre Reçu → Accepté → Livré** à la saisie : aide de l'écran seulement, la base ne déduit rien.
### Master : décisions du lot 8 (19/10/2026, proto « Projet complet »)

- « Voix définitives » : **déclaré par le responsable** à la confirmation de la source (aucune donnée du
  Cadrage ne le porte). « Production définitive » n'est pas affichée faute de source réelle (point à
  trancher : une dimension du Brief de cadrage ?).
- Source détectée = la version la plus récente (maquette ou mise à plat), comme le proto et le ticket.
- Dérogation sans pistes : **raison écrite obligatoire** (proto ; remplace la case seule du 12/10).
- « Demander une modification » : motif **toujours** obligatoire (règle 6, proto).
- Retours transmis sans décider : texte écrit par le code avec l'auteur de chaque ligne, sans PO.
- Validatrice par défaut : la direction créative désignée au Cadrage › Équipe, sinon celle du projet,
  sinon le responsable. Même ingénieur pour le mastering par défaut quand un seul est connu.
- Rouvrir une décision : le mix tant qu'aucune version masterisée n'est revenue sur le titre (le dossier du
  mastering part seul avec le mix validé, 05/11/2026) ; le master tant que la Distribution n'a pas livré.
- Personnes du Master (ingénieurs, valideur) : le responsable dans le Brief, le DG pour corriger une erreur,
  tant qu'aucune version du tour n'est validée (Ibé, 04/11/2026).
- Le lien privé du Master est gardé chiffré et relisible par le responsable (règle 19).
- **Direction artistique** : demandée par la base aux directeurs créatifs du projet dès que le Brief démarre
  « directement » sans elle, qu'ils valident les versions ou non (ticket § 6, proto `master-v2` ; avant le
  06/11 elle ne partait que si le valideur était un DC, et le valideur est le chef de projet par défaut
  depuis le 02/11). Aussi pour un DC ajouté ensuite ; jamais au responsable, jamais deux fois à la même
  personne, plus une fois un mix revenu ou le projet archivé. La ligne du Brief dit « Demandée à … » puis
  « Réponse de … à ajouter ».
- **Formats de livraison** : propriété de la Distribution (ticket § 14), réglés par la direction dans
  Réglages › Distribution (une ligne par organisation : un seul distributeur en V1). Le Brief, le dossier
  de l'ingénieur et le PDF les reprennent quand le Brief n'en dit pas d'autres, source « Distribution ›
  exigences de The Orchard ». Décision du 06/11 : Distribution n'avait aucune exigence audio à lire.
- **Tarif habituel d'un ingénieur** (ticket § 4, proto) : ce que PDS a engagé la dernière fois avec lui pour ce
  rôle, appris par la base à « Accepter le tarif » (`network_engineer_rates`), jamais saisi ni deviné. Choisir
  l'ingénieur dans le Brief le pré-remplit (sauf tarif tapé à la main), source « Réseau · tarif habituel de … ».
  Lisible seulement par ceux qui voient un budget (chefs de projet, direction), pas sur la fiche du contact.

### Finances unifiées : décisions du 20/10/2026 (branche `pc/f1-finance`)

Prises sans ticket plus précis, cohérentes avec le proto « Projet complet » (`invBlock`, `payList`,
`invControl`) et `master-v2.html` ; à confirmer par Ibé :

- **Une seule facture par chose payée** : l'ingénieur (ses rôles du Master) et chaque contrat signé avec
  rémunération ont chacun leur facture, dans une seule table ; mêmes règles partout (écart motivé,
  échéance à 30 jours, RIB vérifié par téléphone s'il change, payée par la direction seule avec
  date et preuve, jamais de virement par l'app).
- **Le RIB est demandé et gardé** pour toute facture (il était refusé côté Juridique ; confirmé par Sacha le 20/10/2026) : lu par la direction seule,
  demandé avec la première facture ; le proto du Juridique le montre (« Virement sur », « Mon RIB a changé »).
- **Le responsable du projet lit la facture d'un contrat** comme le budget (proto : la cheffe de
  projet voit la facture et ajoute une facture reçue autrement), jamais le RIB ; le Juridique qui ne
  lit pas le budget voit seulement où elle en est.
- **« Ajouter une facture reçue autrement »** : le responsable ou la direction, avec « Reçue le ».
- **« À payer »** : sur le Budget du projet (direction seule, payable sur place) ; tous projets : les
  actions « Payer la facture de X » du Travail. Pas de page à part.
- **Budget** : un contrat signé avec rémunération crée sa ligne « Engagé » (libellé du contrat) ; une
  facture reçue donne son montant à ses lignes (« Facturé », le convenu gardé), puis « Payé » ; ces
  lignes ne se modifient plus à la main (montant, état, suppression).
- **« Prêt pour la sortie »** : une facture reçue et non payée est « À suivre », jamais bloquante ;
  une facture encore attendue n'y figure pas.
- **Tout montant est HT** et le dit (« 1 100 € HT »), un seul formateur.

### Master, le reste : décisions du 20/10/2026 (branche `pc/r1-master`)

Prises sans tickets plus précis, cohérentes avec le proto `master-v2.html` ; à confirmer par Ibé :

- **La direction = la permission `validate`** (directeur général) : elle lit les RIB et les preuves de
  virement, confirme un RIB, marque une facture payée, arbitre un retard escaladé. Le responsable du
  projet lit la facture et son PDF (comme le budget), jamais un RIB.
- **Premier RIB** donné par l'ingénieur sur son propre lien avec sa première facture : gardé tel quel
  (proto « gardé dans votre fiche ») ; un RIB **changé**, ou **saisi par un membre** d'après un e-mail,
  n'est jamais utilisé avant la vérification par téléphone de la direction.
- **Facture demandée** quand chaque titre du tour a son Master final, aux seuls ingénieurs qui ont reçu un
  lien (l'ingénieur maison ne facture pas) ; PDS OS n'envoie pas l'e-mail de demande : la carte est sur
  son lien, l'étape le dit.
- **« Facturer à »** : identité de facturation de l'organisation saisie dans les réglages
  (administration) ; vide, la carte ne l'affiche pas.
- **L'artiste qui écoute** = les contacts du Réseau liés à l'artiste du projet ou d'un de ses titres ;
  pas de lien `/v/` à part : sa page par personne `/c/`. Le fichier d'une version en écoute peut être signé
  par cette page tant que la version n'est pas décidée (chemin non devinable, donné par la page seule).
- **Rouvrir le master** : refusé une fois la sortie livrée par la Distribution (`delivered_on`).
- **Un livrable déposé** est un fichier du titre (catégorie « autre », ou « pistes » pour les stems),
  jamais une version audio.

### Master : qui fait les retours sur le mix (retour d'Ibé, 02/11/2026)

- « Pouvoir désigner, lors de la création d'un projet, la personne qui fait les retours sur le mix » :
  champ « Qui valide les versions du master » du formulaire « Nouveau projet », pour une sortie musicale
  seulement (le seul type qui a un Master), choisi parmi le chef de projet et les directeurs créatifs
  choisis au-dessus, **le chef de projet par défaut**. Même règle que le validateur du Brief.
- Le Brief Mix/Master le reprend à sa création et reste l'endroit où il change ensuite. Décision prise
  sans le ticket : si la personne n'est plus dans l'équipe du projet à ce moment-là (transmission
  refusée puis faite à un autre, directeur créatif retiré), le Brief part du responsable du projet.

### Vocabulaire fixé

Trois objets, trois noms. Ne jamais en introduire d'autres dans l'interface.

- **Brief** — livrable du Cadrage
- **Stratégie** — livrable de la Stratégie de lancement ; le **Plan de sortie** en est
  la traduction éditoriale exportable
- **Dossier** — livrable de la Conception

**Termes bannis**, présents dans le prototype et source de confusion : _pancarte_,
_consolidation_, _récapitulatif_ utilisé comme nom d'objet, _mise en marché_,
_document de stratégie_ en doublon de _Stratégie_.

**Une chose, un nom** (test UX du 09/10/2026, section 7) :

- **Avancement** : Cadrage → plan du projet (sur la Vue d'ensemble) → workflows Master,
  Juridique, Marketing, Distribution. Les 7 étapes restent en base mais ne s'affichent plus :
  « Où en est le projet » dit « Cadrage », « Plan du projet », « Marketing · Conception »,
  « Distribution » (`lib/projects/progress.ts`). « Défense » n'est jamais dite (non décidée).
- **Titre** pour un morceau ; **master** seulement pour l'état audio (Master, Master final) et
  le workflow Master. **Sortie**, jamais « release ».
- **Date de sortie visée** (projet musical) ou **Échéance du projet** (autre) : un seul nom,
  partout (`projectDateLabel`) ; plus d'« Échéance principale ».
- **Créer le projet** (il est transmis au chef de projet choisi) ; **Répondre et
  transmettre** après une question, **Transmettre à quelqu'un d'autre** après un refus.
- **Contrats à prévoir** (plus « cartographie ») ; **plan d'action** pour le Juridique,
  **plan du projet** pour la Vue d'ensemble.
- **Créer l'échange** pour un échange préparé (plus « Lancer »).
- **Rôles** : mêmes libellés dans les crédits, les fiches, les répartitions et le Réseau
  (Auteur·rice (paroles), Compositeur·rice, Réalisateur·rice…) ; « Producteur
  (phonographique) » pour le propriétaire de l'enregistrement. Avocat·e et Studio ajoutés.
- Barre latérale du projet : **Workflows**, **Pilotage** (Travail, Équipe, Planning, Budget,
  Validations, Activité), **Ressources** (Calls, Livrables, Fichiers).

**Reporté** (Sacha, 10/10/2026) : l'accord des postes au genre de chaque membre (« Directrice
créative » pour Nora) ; aujourd'hui les postes restent au masculin.

---

## 3. Ce que le prototype fait bien, et qu'il faut conserver

Quatre idées à ne pas perdre dans la refonte.

**La traçabilité de chaque information.** Chaque champ porte sa source : qui l'a posée,
dans quel call, à quelle date, avec un lien pour ouvrir cette source. Un écran dédié
liste l'origine de chaque ligne du Brief. C'est ce qui différencie l'outil d'un Notion.
Conséquence sur le modèle de données : **toute valeur métier porte une provenance**.

**La distinction identifié / engagé.** « Identifier un besoin n'engage rien : aucune
mission, dépense ou activation n'est créée ici. » À conserver mot pour mot. Deux états
distincts en base.

**La distinction tâche / point ouvert.** Une décision non prise n'est pas une tâche :
pas de responsable, pas d'échéance. Deux entités séparées.

**La vue externe.** Les documents partagés par lien montrent une fiche propre, jamais
l'interface. Transcription, notes et préparation n'y figurent jamais. Le refus
d'enregistrement d'un call est un état à part entière, avec ses conséquences expliquées
à l'utilisateur.

---

## 4. Ce qui ne va pas dans le prototype, et les décisions prises

### Diagnostic

- **Le tunnel est démesuré.** Remplir un seul champ demande jusqu'à six écrans
  (question → « m'aider » ou « écrire » → choix de direction → question complémentaire
  → proposition → validation). Multiplié par les blocs et les étapes, on dépasse
  quatre-vingts écrans pour une seule sortie.
- **Le même tunnel se répète à l'identique** pour objectif, positionnement, narratif et
  direction créative, sans aucun raccourci pour un utilisateur expérimenté.
- **Trois systèmes de navigation coexistent** : sidebar à 9 entrées, 6 onglets projet,
  barre à 7 étapes. Quatre dimensions de position simultanées.
- **L'état est raconté en paragraphes** au lieu d'être montré.
- **PO parle trop** : le texte compense un défaut de structure.
- **Le prototype est vide là où c'est dur.** Production, Livraison, Défense et Bilan ne
  sont pas prototypées. Ce sont exactement les quatre étapes qui demandent des
  intégrations externes.

### Décisions produit qui en découlent

1. **L'IA pré-remplit, elle n'interroge pas.** À la fin d'un call, le cadrage est déjà
   rempli, chaque champ marqué « proposé · à confirmer ». L'utilisateur relit une page
   et corrige. Le tunnel guidé devient un recours, pas le chemin par défaut.
2. **Une page par étape, édition en ligne.** Le récapitulatif devient l'écran principal,
   pas la récompense de fin de parcours.
3. **Desktop-first, responsive, installable en PWA.** Le travail de composition se fait
   au bureau ; le mobile sert à consulter, valider, être notifié et capter de l'audio.
   **Revu le 30/11/2026 (Ibé) : application Mac** en plus du web, pour le 1er janvier 2027,
   d'abord pour enregistrer et transcrire les calls sur la machine, sans partage d'écran.
   Pas d'iOS pour l'instant (Sacha, 01/12/2026) ; Windows plus tard (`docs/reunions/2026-11-30-ibe.md` § 3).
4. **Pas de compte pour les intervenants externes.** Un prestataire dépose un fichier
   et lit un retour via un **lien à jeton**, sans jamais créer de compte.

---

## 5. Contraintes des API externes — l'état vérifié du terrain

Section critique. Ces verdicts ont été vérifiés en septembre 2026 et conditionnent le
périmètre.

### Fermé

**Spotify.** Depuis février 2026, le mode développeur est neutralisé : quinze endpoints
supprimés, accès élargi conditionné à une entreprise enregistrée et 250 000
utilisateurs actifs mensuels, cinq utilisateurs de test maximum. **Il n'existe aucune
API Spotify for Artists.** Le seul export est manuel, en CSV depuis le dashboard.

**Distributeurs grand public.** DistroKid n'a pas d'API publique, TuneCore n'expose
qu'une API partenaire, CD Baby n'en a pas. Seules les infrastructures côté label
(LabelGrid, Revelator) sont ouvertes, à partir de 249 $/mois.
→ **L'étape Livraison suit un statut, elle ne pilote pas le distributeur.**

**Facturation.** Depuis le 1er septembre 2026, la facture électronique passe
obligatoirement par une plateforme agréée par l'État. Coder un module de facturation
maison n'a aucun sens. Hors périmètre.

### Contraint

**TikTok.** L'API Direct Post force toute publication en visibilité privée tant que le
client n'a pas passé un audit de conformité. Avant audit : cinq utilisateurs maximum
sur 24 heures, comptes privés obligatoires. Aucune planification native, l'API publie
immédiatement ou crée un brouillon. Revue manuelle de plusieurs jours à plusieurs
semaines.

**Instagram.** Publication impossible sur un compte personnel, sans contournement.
Comptes Business obligatoires pour les Reels, les comptes Creator ne sont pas
supportés. Pas d'équivalent à `scheduled_publish_time`. JPEG uniquement. Reels
éligibles seulement entre 5 et 90 secondes en 9:16. Plafond quotidien : les sources
divergent entre 25 et 100 posts par 24 h, à vérifier avant toute promesse.

→ **Décision V1 : pas de publication automatique.** Calendrier éditorial avec états,
assignation, rappels et export du média prêt à poster.

### Ouvert et exploitable

**YouTube Analytics.** Gratuit, officiel, OAuth standard. Scopes
`yt-analytics.readonly` pour les métriques d'activité et
`yt-analytics-monetary.readonly` pour les revenus estimés.
→ **C'est la source de bilan à brancher en premier.**

**Deezer.** Dernier grand catalogue avec une API publique **sans authentification**.
Plus de 90 millions de titres, expose **ISRC** et **UPC** comme clés de jointure
inter-plateformes. Limite : 50 requêtes par 5 secondes.

**Odesli / Songlink.** Résolution d'un lien vers toutes les plateformes. Aucune
authentification nécessaire, 10 requêtes par minute sans clé. Odesli ne distribue plus
de clés API ; l'accès durable passe par un formulaire de mise en liste blanche.

**iTunes Lookup.** Complète Deezer pour Apple Music.

### Payant, mais moins cher qu'on ne croit

Les agrégateurs de stats musicales incluent désormais un accès MCP et une clé API dans
l'abonnement au dashboard.

| Service                 | Prix         | Ce qui est inclus                       |
| ----------------------- | ------------ | --------------------------------------- |
| Songstats Artist        | 9,99 €/mois  | 1 profil, MCP inclus, Member API Key    |
| Songstats Professional  | 83,33 €/mois | tous artistes et labels, MCP inclus     |
| Soundcharts PRO         | 129 $/mois   | illimité, MCP inclus, 330 requêtes/jour |
| Soundcharts API Starter | 50 $/mois    | 10 000 requêtes                         |

→ Le bilan multi-plateformes ne coûte plus 250 à 350 $/mois comme prévu initialement.

---

## 6. Les contournements retenus

### Détection automatique de mise en ligne (le point fort de la V1)

L'ISRC est saisi au Cadrage. Un job quotidien :

1. interroge l'API publique Deezer par ISRC, sans authentification ;
2. complète par le lookup iTunes pour Apple Music ;
3. passe le premier lien trouvé à Odesli, qui renvoie tous les liens plateformes.

L'app détecte seule que la sortie est en ligne, sur combien de plateformes, et génère
le smartlink de campagne. Coût : zéro. Le prototype prévoit déjà cette fonctionnalité
sans savoir comment la réaliser, sous le libellé « Lien d'écoute multi-plateforme
personnalisé ».

### Les six niveaux de faisabilité

Grille à appliquer à toute fonctionnalité. Une fonctionnalité n'est jamais impossible :
elle est impossible **au niveau 1**. On descend jusqu'au premier niveau qui tient, et on
assume la dégradation dans l'interface.

1. API officielle du service
2. API tierce agrégatrice
3. MCP ou clé membre d'un SaaS déjà payé
4. Import de fichier (CSV, PDF, XLSX) parsé par IA
5. Saisie manuelle assistée : formulaire pré-rempli, rappel, provenance affichée
6. Automatisation de liaison (jobs planifiés, webhooks, email entrant)

### Le scraping est exclu

Scraper en étant authentifié revient à violer les CGU acceptées, et contourner une
protection technique peut relever de l'accès frauduleux à un système. Les données utiles
(Spotify for Artists) sont derrière un login. L'export CSV officiel existe : on parse le
CSV.

---

## 7. Le rôle de l'IA — la frontière à tenir

### Ce qui ressemble à de l'IA mais n'en est pas

À implémenter en code déterministe, parce que ça doit être fiable à 100 %.

| Comportement                                             | Implémentation réelle                    |
| -------------------------------------------------------- | ---------------------------------------- |
| « La stratégie a évolué → actualiser le plan de sortie » | Graphe de dépendances + diff de versions |
| Rétroplanning, temps forts autour de la date de sortie   | Règles métier et arithmétique de dates   |
| Héritage entre étapes, verrouillage des champs amont     | Contraintes en base + machine à états    |
| Compteurs « 3 éléments posés », « 2 points ouverts »     | Requêtes SQL                             |
| Versionnement, historique, provenance                    | Tables et clés étrangères                |

**Règle :** l'IA produit du langage et des hypothèses ; le code produit des faits et des
états.

### Les six usages légitimes

1. **Extraction structurée** : call transcrit → compte rendu (décidé / à trancher /
   prochaines actions, chacun au format « quoi — qui · pourquoi »). Sorties structurées
   par JSON Schema. L'usage le plus rentable.
2. **Classification dans une taxonomie fermée** : ranger un besoin dans l'une des
   familles Création & contenus / Promotion & diffusion / Expériences & activations /
   Autre. Enum contraint, pas de génération libre.
3. **Pré-cochage depuis le call** : proposer les besoins et leviers entendus, à
   confirmer. Le geste qui fait gagner le plus de temps.
4. **Proposition rédigée** : objectif, positionnement, narratif, directions créatives.
   **Nécessite du few-shot** avec deux ou trois briefs validés réels du client, sinon la
   production sera générique et rejetée. Pas de RAG vectoriel.
5. **Préparation de call** : ordre du jour construit à partir de l'état du projet et des
   points ouverts.
6. **Assistant conversationnel transversal** : function calling sur des fonctions typées
   au-dessus de Postgres. Pas de RAG.

### Ce que l'IA ne fait pas en V1

- Pas de génération d'image. Le moodboard et le visuel principal viennent d'uploads et
  d'une bibliothèque de références. Une DA générée sur un artiste réel sera générique et
  ouvre une question de droits.
- Pas de transcription en streaming temps réel. Batch après le call. L'écran de call en
  direct conserve chrono, présents et ordre du jour.
- Pas d'évaluation automatique de la conformité créative d'un livrable.

### Coût

Trois calls d'une heure transcrits plus une vingtaine d'appels structurés :
**moins de 3 € par sortie**. Le prompt système lourd (template de fiche, règles métier)
bénéficie de la mise en cache, remise de 90 % sur l'entrée chez les trois grands
fournisseurs.

---

## 8. Sécurité, confidentialité, conformité

Trois points identifiés comme insuffisamment traités lors du premier appel, et donc à
soigner explicitement.

**Le RLS est la sécurité.** L'assistant conversationnel s'exécute avec le jeton de la
personne connectée. Jamais de `service_role` sur un chemin déclenché par un
utilisateur. Sinon une question innocente fait ressortir le budget d'un projet
inaccessible.

**Les transcriptions sont du contenu non fiable.** N'importe quel participant à un call
peut prononcer une phrase qui ressemble à une instruction. Le texte transcrit est une
donnée, jamais une consigne. Il ne doit jamais être concaténé dans un prompt système.
Même traitement pour tout fichier importé.

**Consentement à l'enregistrement.** Décidé le 26/09/2026 : il est **donné par contrat**
(note de contrat signée par les participants). Rien ne le demande à l'écran ; tout call est
« accordé » dès sa création. La colonne et la règle « pas d'audio sans accord » restent en
base.

**Paliers gratuits et entraînement.** Sur les paliers gratuits des fournisseurs de
modèles, les requêtes peuvent servir à améliorer les modèles. **Aucune donnée réelle du
client ne transite par un palier gratuit.** Pendant le séminaire, on utilise un faux
call enregistré pour l'occasion, sur un artiste inventé.

**AI Act.** Depuis août 2026, les obligations de transparence s'appliquent : l'utilisateur
doit être informé qu'il interagit avec un système d'IA, et les contenus générés doivent
être identifiables. Pour un outil interne, une mention dans l'interface suffit. Les
champs proposés par PO sont déjà marqués « proposé · à confirmer », ce qui remplit cette
obligation naturellement.

---

## 9. Périmètre

### Dans la V1

- Modèle de données complet sur les sept étapes
- Authentification, rôles, RLS
- Étape Cadrage de bout en bout, avec la chaîne audio → transcription → Brief structuré
- Étape Stratégie en CRUD avec machine à états
- Détection de mise en ligne par ISRC et génération du smartlink
- Une intégration de stats réelle branchée en démonstration (YouTube Analytics)
- Documents partageables par lien à jeton, sans compte

### Hors V1, assumé et documenté

- Publication automatique sur les réseaux sociaux
- Facturation et comptabilité
- Comptes pour les intervenants externes
- Bot qui rejoint automatiquement les visioconférences
- Transcription en temps réel
- Génération d'images
- ~~Application native et présence sur les stores~~ : décidée le 30/11/2026 (Ibé), voir § 4
- Le module « Airbnb des studios », qui est un second produit

---

## 10. Questions ouvertes à trancher avec le client

Par ordre d'importance. Les trois premières bloquent le modèle de données.

1. **Que recouvre l'étape « Défense » ?** Deux lectures plausibles : défense du projet en
   interne (documents et validation) ou suivi presse, radio et playlists après sortie
   (agrégateur de stats). Rien ne permet de trancher depuis le prototype.
2. ~~**Qui valide quoi ?**~~ Tranché le 26/09/2026 : voir § 12. Le DG valide tout ce
   qui est soumis à validation, Stratégie de lancement comprise.
3. **Sept étapes ou cinq ?** « Production & préparation » et « Livraison & lancement » se
   recouvrent largement. Sept jalons multiplient mécaniquement les écrans.
   Habillage seul, 27/09/2026 : la sidebar contextuelle d'un projet (onglet « Workflow »)
   affiche déjà les 7 libellés en fil d'Ariane (`lib/ui/workflow-steps.ts`), mais aucune
   des 7 n'existe en base — 3 seulement ont une page (Cadrage, Stratégie, Sortie). Les
   vraies étapes restent `ProjectStage`, visibles sur la Vue d'ensemble du projet. Ne pas
   lire cet habillage comme une réponse à la question : elle reste ouverte.
4. **Budget mensuel accepté pour les données** : 0 € (YouTube + CSV), 83 €/mois
   (Songstats) ou 129 $/mois (Soundcharts PRO).
5. **Une seule chose qui doit absolument fonctionner le lundi matin.** S'il ne peut pas
   répondre, le périmètre n'est pas mûr.
5. **Marketing par action (03/12/2026), choix du proto codés tels quels, à valider avec Ibé** :
   (a) « Pour » sur l'action pour le marketing par titre (une sortie dans un collectif ; pas de question de
   dimension au Cadrage) ; (b) une action démarre après la Stratégie validée (le ticket disait « une
   organisation, pas une séquence ») ; (c) le Plan de sortie devient un export PDF du Brief et du
   rétroplanning, plus un générateur en 8 écrans (les versions déjà générées restent lisibles en PDF ; le
   Dossier de presse garde son générateur) ; (d) les dates de production n'apparaissent pas dans le
   rétroplanning ; (e) le Brief réduit à Sortie, Positionnement, Public et Actions (narratif lu s'il existe,
   KPIs et priorité repris du Cadrage ; temps forts, échéances amont, répartition par levier et suivi des
   8 dimensions retirés de l'écran, gardés en base).
6. **Décidé seul pour le Marketing par action (03/12/2026), à confirmer** : la Fiche est faite quand elle
   est **transférée** (« Transférer en Production » reste un geste de la cheffe de projet) ; la production
   d'un tournage tient en cinq points (Devis, Préparation, Tournage, Montage, Livraison) ; « Programmer la
   publication » crée l'activation et la lance (responsable : la cheffe de projet, échéance : la date de
   l'action si elle est entre aujourd'hui et sortie + 28 j) ; deux leviers qui disent la même chose (les mots
   de l'un commencent par ceux de l'autre : « Clip » / « Clip en plan-séquence… ») sont une seule action ;
   un besoin du Cadrage encore listé devient une action à l'envoi du Brief ; la Direction créative garde son
   Accueil (responsable créatif, échange créatif possible) ; « Pour un titre » d'un single à plusieurs titres
   (proto : « Campagne d'influence · Lignes de fuite ») n'est pas codé, seul « Pour une sortie » l'est.

7. **Nouveau Cadrage (04/12/2026, proto `cadrage-simple.html`), décidé seul ou repris du proto, à confirmer** :
   (a) les contradictions (échéance de sortie ≠ date de sortie, dépenses au-delà de l'enveloppe, contrat
   « Existant » plus signé) ne s'affichent plus et ne bloquent plus l'envoi du Brief (PROJ-BUG-04 d'Ibé
   challengé : elles reposaient des questions) ; (b) le cadre juridique (« Quels contrats faut-il prévoir ? »,
   PDS MIC 3, 02 ; « une question par artiste », Ibé 30/11) quitte le Cadrage pour le Juridique, qui décide déjà
   la nature de chaque contrat ; (c) « Demander une modification » est un texte, plus une liste de demandes par
   dimension ou par question, obligatoires ou non (PROJ-UX-06 d'Ibé challengé) ; une demande rouvre tout le Brief ;
   (d) retirés de l'écran, gardés en base : état de départ, prérequis, décideurs, ressources manquantes,
   engagements, rôles autres que la direction créative et le mix / mastering, enveloppe « estimée » ; (e) seul le
   Master porte une date sur le plan, et seulement si une échéance « master final » existe (le proto la déduisait
   à J-14 de la sortie) ; (f) le titre de la page est celui de l'étape (règle commune des modules), le proto
   disait « Cadrage » ; (g) la présentation du Brief : **tranché le 04/12/2026 par Sacha, en Planche** comme le
   Brief de sortie (cartes de faits, emplacements, échéances sur l'axe). **Décidé seul le 04/12, à confirmer** :
   (h) les échéances du Cadrage sont sur **une seule voie**, la date de sortie du Brief (le Cadrage n'en a qu'une) ;
   les sorties d'un collectif sont des échéances « Sortie de … » posées dessus ; une échéance relative (« J-21 de
   chaque sortie ») se place à son J-n et se glisse en J-n ; une date absolue se place en J-n de la sortie et reste
   une date quand on la glisse ; sans date de sortie, ou sans date du tout, elle est dans « À dater » avec ses mots,
   et rien ne se dépose dans « À dater » (une échéance garde un jour : on la retire dans son panneau) ;
   (i) « Annuler l'échange » n'existe que tant que rien n'est enregistré (rien de ce qui a été dit n'est jamais
   supprimé) ; une fois enregistré et en échec, la sortie est « Continuer sans le compte rendu », l'échange restant
   dans Notes ; annuler l'échange du Brief du Master le ramène au choix de départ seulement si c'était son seul
   échange ; la Production garde son mode (« Qui produit ? » le change) et retrouve le formulaire du call ;
   (j) aucun résumé aux participants n'est proposé quand le compte rendu n'a rien donné de gardé ; « Passer » ne
   garde aucune trace (le résumé reste proposé sur « Démarrer » si on y revient).
8. **La Planche du Marketing (04/12/2026, proto `briefs-moins-algo.html` « Planche 3 »), points à trancher** — le
   code ne les tranche pas, il garde les règles d'avant :
   (a) **déplacer une date après la validation de la Stratégie redemande-t-il la direction ?** Aujourd'hui les dates
   ne s'écrivent que dans le Brief, fermé une fois validé (RLS `strategy_is_editable`) : la planche de la page Marketing
   est en lecture, et une action « à dater » après validation n'a nulle part où recevoir sa date ;
   (b) **une action peut-elle tomber après sa sortie** (J+n) ? Le code l'accepte (raccourci J+7, bornes ±365 de la base) ;
   (c) **changer la sortie (« Pour ») d'une action déjà commencée** : le code le laisse faire tant que le Brief est
   ouvert ; seul son **type** ne change plus une fois commencée (fiche, devis ou activation), décision de la mission ;
   (d) le **type « Autre »** est une action sans contenu (un levier) ; un contenu « autre » se range en contenus
   réseaux ou en pochette / visuel.
   **Décidé seul, à confirmer** : (e) le type choisi est gardé dans `action_type` (migration `20261205100101`) sur la
   ligne de l'action ; sans type choisi, il est lu de ses mots comme avant ; (f) changer le type d'un contenu en type
   sans contenu (avant tout commencement) transforme la ligne en levier et y déplace son estimation ; l'inverse garde
   le levier (un levier « Clip » sans livrable existait déjà) ; (g) « Supprimer » une action retire aussi son estimation
   prévue (avant, elle restait comptée dans le reste sous « autres dépenses ») ; « Annuler » la remet (un levier
   reprend son état, un contenu est réécrit) ; une proposition de PO ne se glisse pas (elle se garde ou se retire dans
   son panneau, une par une) ; un besoin du Cadrage glissé sur la frise est gardé comme action à cette date ;
   (h) un collectif n'a pas de carte « Sorties » en tête : la date de chaque sortie est sur sa voie ;
   (i) la page Marketing ne marque pas d'action « en retard » : la liste d'avant n'en calculait pas, rien n'a été
   inventé.
9. **Le Dossier du Juridique d'un collectif en cartes (04/12/2026, proto `briefs-moins-algo.html` « Cartes »), point
   à trancher avec Ibé** : le proto termine la Confirmation par **« Envoyer à Claire Morel »**, puis la direction lit le
   dossier et **« Valider le dossier »** / « Demander une modification ». **Non codé** : dans l'app, la cheffe de projet
   confirme le dossier elle-même (« Confirmer le dossier » génère le plan d'action, Ibé 30/11 : « il ne faut jamais
   bloquer le dossier ») et la direction ne valide que le **modèle de participation**, sur la carte de la règle.
   Faut-il une validation du dossier par la direction avant que les sons s'ouvrent ? Si oui : une étape de plus, son
   état en SQL (migration) et un « À vous » pour la direction. **Décidé seul, à confirmer** : (a) « Enregistrer »
   d'une carte incomplète ne montre en rouge que cette carte, le reste attend le premier envoi ; (b) au premier envoi,
   la première carte en rouge prend le focus sans s'ouvrir (au repos on lit) ; (c) une question du projet répondue se
   lit en texte et se rouvre d'un clic ; un « Oui » garde ses précisions ouvertes dessous ; (d) le motif d'un « Pas
   d'accord » déjà décidé se lit sous l'accord sur sa carte (le proto le montre) ; (e) « Un accord existe-t-il déjà
   pour ce projet ? » garde son « Avec qui » en champ texte, comme avant (une partie à un accord n'est pas forcément
   au Réseau ; à passer en `PersonPickerField` si Ibé le veut).

10. **Un seul Juridique pour le projet simple et le collectif (Sacha, 04/12/2026 : « juridique il y a encore des
   questions type IA ? » → « ok lance »), demandes d'Ibé que ce chantier change, à confirmer avec lui** :
   (a) **État des lieux** (ticket Juridique 01, ticket « Architecture globale » § 7 : « État des lieux > Cadrage
   juridique > Confirmation > Plan d'action > Suivi ») : ce n'est plus une étape. Ce qu'il lisait (crédits, Réseau,
   répartitions, déclarations, contrats, points du Cadrage) est pré-rempli dans les Questions ou repris par les
   démarches et « Prêt pour la sortie » ; ses gestes d'écriture sur place (ISRC, ISWC, ℗, splits, déclarations,
   « Ajouter un intervenant » non crédité, « Nouveau contrat ») se font depuis la fiche du titre au Catalogue et les
   démarches ; PO lit toujours ses données (`legal_status`). Pourquoi : une étape qui ne demandait rien qu'à lire
   (Sacha 03/12 : « pas d'État des lieux en étape »). (b) **Cadrage juridique** (ticket 01 : « calculer la
   meilleure prochaine question », une question à la fois par PO) : remplacé par le formulaire en cartes ; la règle
   « ne jamais redemander une information déjà fiable » est gardée (mêmes questions, même code `intakeQuestions`) ;
   l'IA ne sert que dans « Dicter ou coller ». (c) **Plan d'action** (ticket 07, PDS MIC 3 06 et 10 : « un plan
   proposé puis lancé », responsable et échéance de chaque démarche avant lancement, retrait d'une démarche, vues
   « Par actions / Par artistes / Par titres », lots) : la Confirmation lance le plan avec toutes les démarches, le
   responsable du projet et les échéances calculées (comme le collectif depuis le 03/12, Ibé 30/11 : « il ne faut
   jamais bloquer le dossier ») ; on change responsable et échéance dans chaque démarche ; les vues du plan lancé et
   ses lots sont remplacés par les points de la frise. (d) **Contrats à prévoir** et décision de la direction sur un
   modèle demandé : la décision d'accord se prend sur la carte de la personne à la Confirmation ; la direction décide
   un modèle demandé sur la page Confirmation (ancienne adresse du Plan redirigée). (e) **Règles du projet d'un
   projet simple** : appliquées par défaut comme dans un collectif (invité en featuring = Participation ; SACEM
   déclarée par PDS, ou par l'éditeur si les titres en ont un) au lieu d'être choisies une à une ; un beatmaker sans
   règle se choisit sur sa carte. **Décidé seul, à confirmer** : (f) **l'artiste principal d'un projet simple a un
   vrai contrat** (consigne de Sacha) : sa carte se choisit à la Confirmation, il entre au dossier juridique comme
   interprète et reçoit une démarche de contrat ; absent du Réseau, il faut l'y ajouter d'abord (bouton sur sa carte),
   sinon le dossier ne se confirme pas. Les natures d'accord n'ont pas de « contrat d'artiste » : on choisit « Licence du
   master » ou « Autre accord » ; faut-il une nature « Contrat d'artiste » ? (g) un dossier **confirmé avant le
   04/12** garde ses démarches ; son artiste principal n'a pas de démarche d'accord s'il n'était pas crédité (« Lumière
   froide ») : faut-il la proposer (« Ajouter au plan ») sur ces projets ? (h) un projet simple à plusieurs titres
   garde **un seul Dossier** (pas de liste de titres comme le collectif) ; un titre ne peut porter qu'**un emprunt et
   un éditeur** dans le formulaire (un second, déjà répondu, est gardé tel quel) ; (i) ce que le Cadrage a dit d'une
   question encore ouverte s'affiche sous elle (« Cadrage : « … » »), sans devenir une réponse, aussi dans un collectif.
11. **Le Juridique après le Dossier, codé d'après l'audit du 04/12/2026 (décisions de Sacha du 05/12,
   `.tickets/2026-12-04-audit-parcours/CODER.md`), à confirmer avec Ibé** : (a) **« Accord » et « Fiches » ne font
   plus qu'un point, « Accords », une carte par personne** (Ibé avait deux points, frise du 03/12) : une personne ne
   dit plus son état à deux endroits, ses deux démarches (fiche JUR-06, contrat JUR-11) restent distinctes dans la
   carte. (b) **La règle SACEM du projet s'applique aux titres des dossiers confirmés** : un dossier confirmé avant le
   04/12 sans règle enregistrée reçoit celle que sa Confirmation affichait (par l'éditeur si le Dossier en nommait un,
   sinon PDS) ; un titre dont PDS avait commencé le bulletin reste déclaré par PDS (exception) ; l'étape SACEM ne
   redemande plus « Décider pour ce titre », « Changer pour ce titre » fait l'exception sur place. (c) **La répartition
   et la SACEM d'un titre n'attendent que les fiches des créateurs de ce titre** (avant : toutes les fiches du projet,
   dans un collectif celles des autres sons). (d) « Changer l'accord » est un bouton de la carte tant que le contrat
   n'est pas généré (même formulaire, mêmes refus que la décision).
12. **Le proto du Juridique validé par Sacha le 07/12/2026, codé (à confirmer avec Ibé)** : (a) **« Prêt pour la
   sortie » sans les trois tuiles** (JUR-07 les demandait) : leurs nombres sont les titres des sections (« Ce qui bloque
   la sortie · 4 », « À suivre · 6 », « Fait · 5 ») ; la source de chaque contrôle passe dans l'ⓘ ; la politique
   « SACEM bloquante » dans le « ⋯ » du verdict (direction). (b) **« Participations et contrats » : un seul état par
   invité** au lieu de trois pastilles (participation, contrat, deal) : celui du deal tant qu'il n'est pas signé, puis
   celui du contrat. (c) **La page privée d'une personne commence par « Ce que PDS attend de vous »**, tous workflows
   confondus, au lieu d'un intertitre par workflow. (d) **« Échanges » d'une œuvre reprise retiré de l'écran** (Ibé
   23/11 : aucun historique), gardés en base. (e) Le contrat se replie une fois validé (« Voir le PDF » et le chevron le
   rouvrent). **Questions pour Ibé** : la contre-signature en un dépôt (le PDF signé des deux parties vaut signature pour
   PDS) lui convient-elle ? Un modèle refusé : la cheffe de projet renvoie une nouvelle version du même modèle, ou en
   choisit un autre (« Changer l'accord ») — les deux restent possibles, laquelle mettre en avant ? « Participations et
   contrats » doit-il rester une fenêtre de la page Titres ou devenir un panneau ancré à côté du Juridique ?
- **Calls, sessions studio, Plan du projet (05/12/2026, à confirmer à Ibé ; audit
  `.tickets/2026-12-04-audit-parcours/calls-sessions-plan/`)** : (a) le jour du call, **un seul bouton « Rejoindre et
  enregistrer »** (Ibé, réunion du 30/11, B11, demandait un message au clic sur « Rejoindre ») : un toast se lit mal au
  moment où l'on rejoint, un geste unique ne s'oublie pas ; « Arrêter » envoie (« Arrêter et envoyer »), comme l'app Mac.
  (b) **« Pas une tâche »** sur un point à suivre (Ibé 14/10 : chaque action devient une tâche choisie par la personne) :
  une phrase dite en passant bloquait la clôture ; **clôturer est toujours possible**, ce qui reste est dit au-dessus.
  **Tout est revenu à la version actuelle** : le Plan du projet et les Sessions studio le 07/12 (Sacha : « je préfère la
  version actuelle »), les calls et les Notes le 08/12 (« on garde la version actuelle, elle est beaucoup plus simple à
  lire »). Les points (a) et (b) ne sont donc plus dans l'app ; l'actuel sera amélioré à part, d'abord dans un proto.

### Parcours Marketing : ce qui change par rapport aux demandes d'Ibé (05/12/2026, à lui confirmer)

Audit `.tickets/2026-12-04-marketing-parcours/audit.md` § 3, décisions de Sacha du 05/12.

- **Responsable de chaque fiche** — Ibé (ticket « Workflow Conception ») : la cheffe de projet désigne le responsable de
  chaque fiche, « une suggestion n'est jamais une affectation ». **Fait** : elle le désigne une fois, en désignant la
  responsable créative (« Écrit aussi les fiches des contenus · Oui / Non »), et le change fiche par fiche. **Pourquoi** :
  c'est presque toujours la directrice créative ; c'est toujours un clic explicite de la cheffe de projet.
- **La Fiche attend la Conception** — avant, il fallait démarrer la Direction créative pour pouvoir désigner qui écrit
  une fiche. **Fait** : la Fiche se désigne dès le Brief de sortie validé (va dans le sens de « une organisation, pas une
  séquence »).
- **Dates de tournage et de postproduction dans la Fiche** — demandées par le ticket Conception. **Fait** : retirées de la
  Fiche, fixées en Production avec la société. **Pourquoi** : demandées deux fois, elles se contredisaient.
- **« Refuser » une fiche** — **retiré de l'écran** : « Demander une modification » avec son motif suffit ; une action se
  supprime dans le Brief.
- **Transfert en Production** — **fait automatiquement à la validation** (« chaque fiche validée part en Production
  seule », ticket Conception), au lieu d'un bouton de la cheffe de projet.
- **« Comment organiser la préproduction ? »** (PO, call, import) — **retiré du Devis** : c'était la cinquième question
  « échange ou direct » ; la préparation devient une ligne du Tournage et le devis d'une société ne l'attend plus.
- **Frise d'un clip** — 8 points ramenés à 6 (Préparation dans Tournage, Livraison dans Montage), chaque étape restant
  une ligne avec son geste.
- **Dates après validation de la Stratégie** — avant, une date ne changeait qu'en révisant le Brief (validé par la
  direction). **Fait** : la cheffe de projet date et déplace une action sur la planche de la page Marketing ; ajouter,
  supprimer ou changer un budget passe toujours par une révision du Brief.

### Ce que le client doit fournir

- Accès OAuth à sa chaîne YouTube, ou un compte de test
- Exports CSV Spotify for Artists sur au moins deux sorties passées
- **Deux ou trois vrais dossiers de sortie complets** — indispensable pour le few-shot
  des propositions de PO
- Le nom de son distributeur et le type d'accès dont il dispose
- Ses références visuelles et codes de marque

---

### Master et Distribution : demandes d'Ibé changées par la refonte du 05/12/2026 (à lui confirmer)

- **Brief du Master, choix de départ** (« commencer directement ou préparer un échange », ticket Master § 3) : le Brief
  s'ouvre directement sur ses cartes pré-remplies ; « Préparer un échange » reste à un clic, à côté du geste. Pourquoi :
  demander « comment remplir ? » avant de montrer ce qui est déjà rempli fait décider à l'aveugle.
- **Direction artistique demandée à la direction créative** (ticket § 6) : elle écrit **elle-même** Direction, Références
  et Contraintes dans les cartes du Brief ; plus de lecture par PO ni d'« Ajouter au Brief » par la cheffe de projet, qui
  garde la main puisque rien ne part avant qu'elle enregistre le Brief et envoie le dossier.
- **Dates proposées « À vérifier »** (ticket § 7) : plus de pastille ; enregistrer le Brief vaut vérification. Les dates
  sont sur la Planche, glissées ou changées dans le panneau.
- **Frise de la Distribution** (sept étapes) : quatre points, Dossier · Dépôt · En ligne · Clôture ; les sept étapes
  restent dans l'app. Pourquoi : la Préparation n'a aucun geste et les Paramètres une seule confirmation.
- **Plateformes** : tant qu'aucun lien n'est trouvé, la responsable est attendue (« coller les liens »), plus « la
  détection automatique ».

### Retours de Sacha du 07/12/2026 sur le proto du parcours Marketing (à confirmer à Ibé)

- **Devis d'un clip** : Ibé (14/10) voulait que le chargé de production vérifie la cohérence avec le budget et les délais
  puis soumette au DG ; l'app lui faisait cocher deux points. **Fait** : plus de case ; le devis se lit comme un document
  avec l'écart au budget prévu, un dépassement est signalé sans bloquer, « Envoyer à <DG> » ou « Demander une révision ».
- **Publication** : l'app ne publie ni ne programme rien ; « C'est programmé » déclare. Les plateformes se choisissent dans la
  Fiche (obligatoire, sauf pochette) au lieu d'être déduites du format.
- **Retombée presse** = une parution (article, interview, passage radio, chronique), plus une personne. La règle d'Ibé
  MKT-ACT-001 (pas de clôture sans retombée) est gardée.
- **Playlists** : on dépose un pitch par plateforme (Spotify for Artists 7 jours avant la sortie, Deezer par le distributeur
  7 jours avant, Apple Music par le distributeur, Amazon Music for Artists) ; les curateurs indépendants ne sont contactés
  qu'à partir de la sortie ; personne ne valide un pitch. **Décision de Sacha** : un pitch de plateforme n'est possible
  qu'une fois le titre livré : tant que le Dépôt de la Distribution n'est pas déclaré, la carte dit « Se débloque quand le
  titre est déposé » avec le lien vers la Distribution. **Décision prise en codant** : une campagne de playlists sans
  échéance la reçoit au lancement (le jour de la sortie, sinon aujourd'hui), sinon le lancement était une impasse.
- **Questions pour Ibé** : qui dépose les pitchs éditoriaux chez PDS (l'équipe sur Spotify for Artists, The Orchard pour le
  reste ?) ; les limites de Spotify (un seul titre en pitch à la fois ; ni compilation ni titre où l'artiste n'est
  qu'invité) : comment traiter un collectif PDS Mic ?
- **Résultats** : dans le Bilan, un bloc « Résultats » (une ligne par objectif, jauge neutre, verte et « Atteint » seulement
  atteint ; budget engagé en dernière ligne) remplace le tableau Objectif / Cible / Déclaré / Vérifié / Écart.

## 11. Entités métier pressenties

Brouillon, à valider avant d'écrire les migrations. Ne pas implémenter tel quel sans
confirmation.

```
organization
user · role
artist (talent)
project                    une sortie · type single, EP, album
  stage                    instance d'étape, avec son état
release                    isrc, upc, date, statut, liens plateformes
brief / strategy / design_doc   livrables versionnés
field_value                valeur métier + provenance (source_type, source_id, author, at)
need                       besoin · famille · état identifié|engagé
lever                      levier de dispositif · retenu|non retenu|à arbitrer
deliverable                livrable engagé · versions · validations
milestone                  temps fort du calendrier
call                       préparation, participants, ordre du jour, consentement
transcript · summary       transcription et compte rendu structuré
task                       a un responsable et une échéance
open_point                 décision non prise · pas de responsable, pas d'échéance
validation                 demande, validateur, état, horodatage, version
share_link                 jeton, portée, expiration
file                       stockage, provenance, visibilité
stat_snapshot              relevé daté par plateforme
```

Deux invariants structurants :

- **toute valeur métier porte sa provenance** ;
- **une tâche et un point ouvert sont deux entités distinctes.**

---

## 12. Postes, permissions et autorité (V1)

Fiche fournie par le client le 26/09/2026, complétée par ses réponses du même jour.

**Règle de fond : Poste ≠ Permission ≠ Autorité**, même si la V1 simplifie volontairement
le rôle du DG. Dans le code, un poste ne donne jamais un droit directement : une seule
table de correspondance traduit le poste en permissions (`role_permissions` en base).

### Les postes

| Poste | Nature | Rôle |
| --- | --- | --- |
| **Directeur général** (DG) | Gestionnaire, admin V1 | Cumule Label Manager et responsable stratégie financière. Voit et administre l'ensemble. **Valide tout ce qui est soumis à validation**, dont le scénario (= la **Stratégie de lancement**). |
| **Chef de projet** (CP) | Responsable opérationnel | Reçoit un projet, l'**accepte, le refuse ou demande une précision**. Pilote les projets qu'il a acceptés. **Ne voit que les projets qui lui sont attribués.** |
| **Directeur créatif** (DC) | Membre interne affecté | Travaille sur les projets et livrables créatifs qui lui sont affectés. Dépose et propose des versions. Sans administration ni validation globale. |
| **Business manager** (BM) | Négociateur | Ajouté le 11/11/2026 (module Business, BIZ 1). Négocie les dossiers (deals) qui lui sont affectés : artistes et titres d'un PDS MIC d'abord. **N'écrit jamais dans un projet** ; ses deals ont leurs propres droits. Exemple : Glen. |
| **Business** | Développement commercial | Ajouté le 11/11/2026. Partenariats et opportunités commerciales (son CRM vient plus tard, BIZ 11) ; négocie aussi ses dossiers affectés. Exemple : Thibault. |

Permission propre aux deux postes Business : `negotiate`. Comptes de test locaux (Docker, seed) :
`glen@pds.test` et `thibault@pds.test`, mot de passe `pds-local-business` ; pas encore de vrais
comptes en production.

Budget des artistes (BUD 1, Ibé 11/11/2026) : `read_artist_budgets` (DG, chefs de projet, business
managers ; pas le poste Business ni la direction créative) lit l'enveloppe et les dépenses d'un artiste
et saisit ses dépenses directes. Les lignes du budget d'un projet gardent leur règle : son responsable
et la direction.
`manage_artist_budgets` (DG seul, BUD 2) ouvre et modifie l'enveloppe d'un artiste.

### Matrice des accès

| Accès V1 | DG | Chef de projet | Dir. créatif |
| --- | --- | --- | --- |
| Administration et vue globale | Oui | Non | Non |
| Réception et pilotage des projets | Vue / attribue | Oui | Selon affectation |
| Travail créatif et dépôt de versions | Vue | Selon besoin | Oui |
| Validation globale du scénario | Oui | Non | Non |

### Circuit d'attribution

1. Le DG attribue le projet à un chef de projet **dès la création** (avec, facultatif, les
   directeurs créatifs). Tranché le 26/09/2026.
2. Le chef de projet accepte, refuse, ou demande une précision.
3. Refus ou demande de précision : le projet **revient chez le DG avec un message** (le
   motif, ou l'information qui manque).

Décidé le 26/09/2026 : une fois le projet lancé, le premier geste est un **call**
(planifié ou enregistré) : **pas de cadrage sans compte rendu de call**.

### Types et formats de projet (retour n°2, 27/09/2026)

La création suit **Type → Format → objet(s) lié(s) → informations initiales → chef de
projet → Transmettre**. Elle reste légère : ce n'est pas un Cadrage avant le Cadrage.

- **Trois familles** : Musical, Contenu, Événement. **Un partenariat n'est pas un projet**
  (ni type, ni sous-type, ni contexte) : il aura sa propre catégorie plus tard. Les
  anciens projets « partenariat » sont devenus des contenus.
- **Musical** : un format (Single, EP, Album, Mixtape, Compilation, Autre) puis les masters
  du Catalogue. **Un single rattache exactement un master** ; les autres formats au moins
  un (compilation : plusieurs artistes possibles, lus sur les masters). Le projet ne fait
  que **référencer** ses masters : crédits, splits, fichiers restent sur le master, qui
  peut n'avoir que titre + artiste principal.
- **Contenu** : soit l'édition d'un **format PDS existant** (« PDS Mic »), soit un
  **contenu ponctuel**. **Format ≠ Projet** : le format est durable et enregistré en base
  (`content_formats`, créé depuis le formulaire, jamais codé) ; chaque édition est un
  nouveau projet. Artiste facultatif. Ce qu'un format pourra pré-remplir (structure,
  route, livrables, postes) reste à définir.
- **Événement** : présent dans le modèle, **fermé en V1** (carte « Bientôt », refusé par
  `create_project`) ; les événements créés avant restent consultables et modifiables.
- **Chef de projet** : on choisit la personne, jamais le poste. L'acceptation lance le
  projet (étapes, responsable), le Cadrage devient disponible **sans démarrer tout seul**.
  Direction créative facultative, qui ne donne aucun droit de validation.
- **Échéance** : pour un projet musical, « Date de sortie visée » ; dès que la date prévue
  de l'onglet Sortie existe, **elle fait foi** (décompte de la Stratégie, Planning, où
  l'échéance ne s'affiche plus en double).
- **Budget prévisionnel** : première estimation ; le suivi prévu / engagé / payé vit sur
  la page Budget. Prévu ≠ autorisé ≠ engagé ≠ dépensé.
- **Priorité** : facultative, **utilisée** — les projets en priorité haute passent en tête
  de l'accueil, de Travail et de la liste Projets, avec une pastille « Priorité haute ».
- **Contexte initial** (ex-« Notes de cadrage ») : ce qu'on sait au moment de transmettre,
  matière d'entrée que PO pourra reprendre au Cadrage ; ce n'est pas le Brief.

### Encore ouvert

- ~~Qui affecte le directeur créatif à un projet ; un projet peut-il avoir plusieurs DC ?~~
  Tranché le 26/09/2026 : le DG (tous les projets) et le chef de projet responsable (ses
  projets) ; plusieurs DC par projet. Un DC ne voit que les projets de son équipe créative.
- Un compte s'inscrit **sans poste** ; c'est le DG qui le fixe en l'approuvant.

## Créer un projet collectif (Sacha, 02/01/2027)

- Types toujours affichés : **Musical** seul ouvert ; **Contenu et Événement « Bientôt »** (ils viendront plus tard ; un projet
  déjà de ce type reste modifiable). La case « Projet collectif » est sous le type. Cochée : « Format » = PDS Mic, Album, Mixtape,
  Compilation. À l'écran tous sont musicaux ; en base, un PDS Mic reste un contenu sur ce format. Single et EP ne sont plus
  proposés ; un projet ou un brouillon qui les a les garde.
- PDS Mic : artistes invités puis « Sons déjà prêts », facultatifs. Les autres formats : au moins un titre.
- Un PDS Mic a ses titres du Catalogue, qui valide le master, une date de sortie, et une « Date du tournage »
  facultative dont les deals tirent leur échéance dès la création.
- Un titre rattaché après la création est crédité comme à la création (PDS en principal, invités en featuring, hors
  invités retirés ou ayant refusé), sauf un master aussi lié à un projet non collectif.

## Cadrage, Master, Sessions, SACEM : audit PDS Mic (02/01/2027)

- Brief en conversation : « Passer » n'existe que sur une question facultative ; une obligatoire porte « * ».
- Le Master existe dans un projet collectif dès qu'il a un titre, avec ou sans audio.
- Master : la dérogation écrite sans pistes séparées et « Pourquoi ce mix est le bon » ne sont plus obligatoires
  (migration `20270102120101`). L'envoi sans pistes se confirme.
- Plan : ajouter un titre ou un invité à un collectif n'est pas un écart au Brief ; une étape sans pilote est au
  responsable du projet.
- SACEM : une seule confirmation avant « Générer la version à signer » ; le label (artiste du nom de l'organisation)
  n'est jamais proposé comme participant.


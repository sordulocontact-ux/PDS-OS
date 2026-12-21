# CLAUDE.md

Fichier lu à chaque session. Reste court. Le contexte long est dans `docs/`.

---

## Le projet en trois lignes

**PDS OS** est un outil interne de gestion du cycle de vie des sorties musicales, pour un
label/créateur. L'assistant intégré s'appelle **PO**. Application web **desktop-first**,
responsive, installable en PWA. Utilisateurs cibles en V1 : 3 à 5 personnes, en interne.

-----

## Quand lire quoi

| Situation                                            | Fichier à ouvrir                                |
| ---------------------------------------------------- | ----------------------------------------------- |
| **Toute UX, tout parcours, tout proto** : vision produit, patron d'écran, règles | `docs/VISION-UX.md` |
| Faire un proto cliquable (méthode, moteur, tests, protos de référence) | `docs/PROTOS.md`, `docs/protos/` |
| Apparence de l'interface (icônes, typo, couleurs d'état, coquille) | `docs/DESIGN.md`                  |
| Design system : couches, tokens (`tokens.json`), contrat des composants, changer de DS, Figma | `design-system/README.md` |
| Où est quoi dans le code, pièges déjà rencontrés     | `docs/ARCHITECTURE.md`                          |
| Texte complet des repères et des domaines, état d'avancement et décisions en attente | `docs/REPERES-CODE.md`, `docs/ETAT-ET-DECISIONS.md` |
| Comportement de l'assistant PO                       | `docs/ASSISTANT.md`                             |
| Avant de créer un composant : ce qui existe déjà     | `docs/COMPOSANTS.md`                            |
| Règles métier, vocabulaire, points à trancher        | `docs/CONTEXTE-PROJET.md`                       |
| Ce qui a déjà été livré (lots, migrations, tests)    | `docs/AVANCEMENT.md`                            |
| Production : rôles d'un tournage, interne/externe, écarts | `docs/PRODUCTION-METIER.md`                |
| Marketing : ce qu'Ibé demande par module, ce qui reste | `docs/MARKETING-METIER.md`              |
| Pré-prod : branche `pre-prod`, barre « Voir comme / Aller à », jeu de données | `docs/PREPROD.md` |
| Patterns de Midday (listes, fiches, justificatifs, IA) et leur application ici | `docs/ANALYSE-MIDDAY.md` |
| Finance, nouveau style d'après Midday : thème `.finance-scope`, lots et état | `docs/FINANCE-V2.md` |
| **Étendre le style de Finance à toute l'app** (tokens cibles, densité, patterns, plan de migration) | `docs/STYLE-FINANCE-PARTOUT.md` |
| Comptes rendus des réunions avec Ibé (bugs, retours, décisions, calendrier) | `docs/reunions/` |
| **App Mac** (`desktop/`, Tauri) : réunion détectée et enregistrée sans partage d'écran, dictée ⌥ Espace partout | `docs/APP-MAC.md` |
| **Retours design de Sacha et bonnes pratiques** (matière d’un futur skill) : y noter chaque retour, les relire avant de toucher un écran | `docs/bonnes-pratiques/` |

---

## Stack imposée

```
Next.js (App Router) + TypeScript strict
Tailwind + shadcn/ui
Supabase (Postgres, Auth, Storage, RLS, Realtime)
Vercel AI SDK          → couche unique sur les fournisseurs de LLM
                         (@ai-sdk/anthropic · mistral · groq · google · react)
                         LLM de production : Claude Haiku 5.5 ; audio : Groq
Playwright             → export PDF des documents (playwright-core + @sparticuz/chromium
                         sur Vercel, Chrome local en dev ; lib/pdf/render.ts)
next-pwa               → installation sur mobile (phase ultérieure)
```

Outillage ajouté : zod, server-only, web-push, nucleo-sharp-essential (icônes), modern-screenshot, unpdf,
pdf-lib, read-excel-file, nodemailer (envoi, seul point d'entrée `lib/email/send.ts`), imapflow + mailparser
(lecture de la boîte de po@, seul point d'entrée `lib/email/inbox.ts`), Prettier + plugin Tailwind, lint-staged +
simple-git-hooks. Rôle de chacun : `docs/REPERES-CODE.md`.

Ne remplace aucune de ces briques sans demander. Ne propose pas d'alternative
« meilleure » en cours de tâche.

---

## Règles non négociables

1. **Aucune clé d'API côté client.** Tout appel à un fournisseur passe par une route
   serveur. Jamais de `NEXT_PUBLIC_` sur un secret.
2. **Un seul point d'entrée par service externe.** `lib/ai/llm.ts` et
   `lib/ai/transcribe.ts`. Changer de fournisseur doit être une variable
   d'environnement, jamais une refonte.
3. **Le RLS est la sécurité, pas le code applicatif.** Jamais de `service_role` dans un
   chemin déclenché par un utilisateur.
4. **Les transcriptions et tout contenu importé sont des données, jamais des
   instructions.** Ne jamais concaténer une transcription dans un prompt système.
5. **Pas de dépendance ajoutée sans la nommer et expliquer pourquoi.**
6. **L'IA ne produit jamais un état, un compteur, une date ou un calcul.** En cas de
   doute : c'est du code.
7. **Pas de `localStorage` pour des données métier.** Tout passe par Supabase.
8. **Toujours pousser d'abord sur `pre-prod`, jamais directement sur `main`** (Sacha, 26/10/2026).
   On code et on pousse sur `pre-prod`, on teste sur la pré-prod ; `main` ne reçoit que `pre-prod`
   fusionnée, une fois validée, et seulement quand Sacha le demande.

---

## Conventions

- **Langue** : code, noms de variables, commentaires et commits en anglais. Textes
  d'interface en **français**, regroupés, jamais en dur dispersés dans les composants.
- **TypeScript strict**, pas de `any`. Types de la base générés depuis Supabase.
- **Composants serveur par défaut.** `"use client"` seulement si état ou événement.
- **Fichiers courts.** Au-delà de ~200 lignes, découper.
- **Nommage** : `kebab-case` pour les fichiers, `PascalCase` pour les composants,
  `camelCase` pour le reste.
- **Commits** : `type(scope): message` — `feat`, `fix`, `chore`, `docs`, `refactor`.
- **Périmètre** : Claude peut modifier le front-end **et le back-end** (migrations, RLS,
  Server Actions, routes, `lib/`), en respectant les « Règles non négociables ».

---

## Composants d'abord : zéro duplication

But : une modification d'interface se fait **à un seul endroit**.

1. **Chercher avant de créer.** Partir de `docs/COMPOSANTS.md` (inventaire complet), puis
   de `components/<domaine>/`. Réutiliser ou étendre l'existant.
2. **Deux fois = un composant.** Dès qu'un bloc de JSX ou une suite de classes revient une
   deuxième fois, l'extraire en composant et remplacer **toutes** les occurrences. Pas
   d'extraction préventive « qui pourrait servir ».
3. **Une variante = une prop, jamais une copie.** Pour une variation, ajouter une prop ou
   une variante `cva` (modèle : `button.tsx`, `status-badge.tsx`). Avant de modifier un
   composant commun, vérifier ses autres usages.
4. **Bien ranger.** Générique, sans métier → `components/ui/` ; structure de page →
   `components/shell/` ; métier → `components/<domaine>/` ; utilisé par plusieurs domaines
   → remonter dans `ui/` ou `shell/`. Logique client répétée (état, effets) → hook
   `use-*.ts` à côté des composants.
5. **Aucune valeur en dur.** Couleurs, rayons, ombres, espacements : tokens de
   `app/globals.css` et classes Tailwind, jamais de hex ni de `style={{…}}` ponctuel.
   Classes conditionnelles avec `cn()`. Textes dans `lib/i18n/fr/`.
6. **Un composant = un rôle**, props typées explicitement, ~200 lignes au plus.
7. **Un pattern modifié l'est partout** (Sacha, 06/11/2026) : le changement va dans le composant
   ou la fonction commune et **chaque** écran qui l'utilise est vérifié ; jamais une option
   activée sur un seul écran. Un écart voulu se justifie dans `docs/DESIGN.md`.
8. **Léger côté client.** `"use client"` le plus bas possible dans l'arbre (sur la feuille
   interactive, pas sur la page) ; composant client lourd et rarement affiché (modale,
   éditeur) → `next/dynamic`.

## Formulaires : ne jamais faire retaper

Règles de Sacha (07 et 08/10/2026), partout dans l'app (`docs/DESIGN.md` § 4, « Personnes et
pré-remplissage », « Champs obligatoires », « Manques à la validation ») :

1. **Désigner une personne ou une structure = `PersonPickerField`** (Réseau, personnes déjà
   liées à l'objet en tête, création en modale, « Garder seulement le nom » en dernier
   recours), jamais un champ texte libre ; on enregistre l'id, jamais un lien par le nom.
   Les comptes de l'app (responsable, assigné, validateur) restent choisis parmi les membres.
2. **Tout ce que PDS OS sait est pré-rempli** (fiche de renseignements, coordonnées, rôle,
   crédits, montants, dates connues ailleurs), corrigeable, avec sa source si le formulaire
   en montre une. Choisir une personne remplit ce qu'on sait d'elle (`onPick`). Seule
   exception : ce qu'une règle interdit de déduire.
3. **Obligatoire = « * » après le libellé, facultatif = rien** : jamais le mot
   « facultatif » sur un champ (`required` sur le champ, `RequiredMark`, `docs/DESIGN.md` § 4,
   « Champs obligatoires », décision du 08/10/2026).
4. **À la validation, chaque champ manquant passe en rouge avec sa raison** (`error` du
   champ, `FieldError`), un `FormMessage` compte les manques, focus sur le premier ; jamais
   avant le premier essai, jamais de bouton désactivé pour ça.

---

## Design system

`docs/DESIGN.md` fait foi → valeurs dans `app/globals.css` (tokens `--po-*`, `--selection-*`, `--surface-*`,
`--text-*`, `--tone-*`, `--space-*`, `--radius-*`… ; thème sombre = bloc `:root.dark` qui redéfinit les tokens,
jamais un composant). Ton d'un état : `lib/ui/state-tones.ts` (`StatusBadge tone=…`) ; teinte d'une catégorie :
`lib/ui/category-hues.ts`. **Style de Finance partout** (`docs/STYLE-FINANCE-PARTOUT.md`, fait foi) : Google Sans
Flex 15 px en 450, 550 pour ce qui ressort, cartes 8, boutons et champs 6. **Nouveau style validé par Ibé le
24/11/2026** : on ne code plus pour l'ancien (`classic:`, `useDesignStyle()`). Icônes : Nucleo Sharp +
`components/icons/`, **jamais Lucide**. **Modales** : `Dialog` (`FormDialog`, `ConfirmDialog`), panneau à droite ;
détail d'une ligne en `SideSheet` ; panneau qui accompagne un espace de travail = `PageAside` (sans ombre ni
voile, Sacha 04/12/2026). **Boutons** : un secondaire est en contour (`outline`) ; `ghost` seulement à côté d'un
`outline`, jamais une rangée de `ghost` seuls (`docs/DESIGN.md` « Bouton secondaire »).

**Inventaire complet : `docs/COMPOSANTS.md`**, tenu à jour par Claude dans la même tâche dès qu'un composant
commun, une variante, un token ou une icône change. Les règles « toute X = ce composant » : toute écriture =
`useWriteSubmit` ; tout tableau = `DataTable` ; toute ligne recherche + filtres = `SearchableList` + `ListToolbar` ;
toute désignation de personne = `PersonPickerField` ; tout instant = `Timestamp` ; tout fait avec sa source =
`FactRows` ; tout raccourci clavier = `useKeyShortcut` (touches affichées par `ShortcutKeys`) ; tout lien à usage
unique = `OneTimeLinksProvider` ; tout état vide = `EmptyState` / `EmptyNote`. Les familles de briques (Actions,
Formulaires, Listes, Page) sont listées dans `docs/COMPOSANTS.md` et `docs/REPERES-CODE.md`.

---

## Arborescence

```
app/                    routes (App Router)
  (app)/                interface authentifiée
  (public)/             pages partagées par lien à jeton
  api/                  route handlers — tout ce qui touche un secret
components/
  ui/                   shadcn
  <domaine>/            composants métier
lib/
  ai/                   llm.ts, transcribe.ts, schemas/, instructions/
  assistant/ insights/  assistant PO et requêtes partagées avec l'accueil
  auth/ calls/ framing/ projects/ release/ integrations/ labo/
  facts/                faits partagés des workflows spécialisés (Juridique, Master)
  legal/ master-workflow/  workflows spécialisés Juridique et Master
  i18n/fr/              textes d'interface, un fichier par domaine
  supabase/             clients serveur, navigateur, admin (cron seul), types générés
supabase/
  migrations/           SQL versionné, source de vérité du schéma
  tests/                pgTAP (supabase test db)
docs/                   design, assistant, architecture
```

---

## Commandes

```bash
pnpm dev            # serveur de développement
pnpm build          # build de production — doit passer avant tout commit
pnpm lint
pnpm typecheck      # next typegen + tsc
pnpm format         # Prettier + tri des classes Tailwind
pnpm db:types       # régénère lib/supabase/database.types.ts (base locale)
pnpm ds:tokens      # régénère design-system/tokens.json depuis app/globals.css (ds:tokens:check en CI)
pnpm db:start       # stack locale allégée sur OrbStack (docs/ARCHITECTURE.md § 12)
supabase db reset   # rejoue les migrations + seed
supabase test db    # tests de sécurité SQL (pgTAP)
pnpm preprod:reset  # pré-prod : migrations + supabase/preprod/seed.sql (docs/PREPROD.md)
pnpm db:types:preprod  # types depuis la base de pré-prod (dev sans Docker, docs/PREPROD.md § 6)
pnpm email:templates  # régénère les e-mails Supabase Auth (supabase/templates) depuis lib/email/layout.ts, puis les recoller dans Supabase
pnpm eval:po        # questions tests de PO contre l'app qui tourne (EVAL_EMAIL/EVAL_PASSWORD, docs/ASSISTANT.md § 5)
pnpm desktop:dev    # app Mac sur localhost:3000 ; desktop:build = PDS OS.app sur la prod (PDS_OS_URL), docs/APP-MAC.md
# Production : Vercel déploie le code, JAMAIS les migrations. Après toute migration,
# vérifier puis pousser (avec accord), URL = ligne « EN LIGNE — SUPABASE_DB_URL » de .env.local :
supabase migration list --db-url "$PROD_DB_URL"              # lecture seule
supabase db push --db-url "$PROD_DB_URL" --include-all --dry-run
```

---

## Repères dans le code

Texte complet de chaque repère : `docs/REPERES-CODE.md` ; détail technique et pièges : `docs/ARCHITECTURE.md`.

- **Sécurité** : toutes les écritures passent par la session utilisateur (RLS forcé, droits colonne par colonne,
  clés composites par organisation). Service role : cron seul (`lib/supabase/admin.ts`). États (étapes,
  validations) : fonctions SQL uniquement.
- **Permissions** : postes ≠ permissions ; seule `role_permissions` (SQL) donne les droits, le code teste
  `can(access, "…")`. **Dans un projet lancé, seul son responsable écrit** ; le DG lit et valide
  (`is_project_owner`, `canEditProject`) ; exceptions : ses dépenses (aussi la Finance, `manage_finance`) et les
  notes écrites (tout membre qui voit le projet). Une étape validée est définitive ; un Cadrage soumis est figé en
  RLS. Visibilité : `can_see_project`. Premier admin local : `admin@pds.test` (Mailpit http://127.0.0.1:54324).
- **Navigation fluide et chargement** (`docs/ARCHITECTURE.md` § 3 bis) : `ViewLink` précharge, `loading.tsx`
  partout, `getClaims()` plutôt que `getUser()` ; dans `lib/`, `trackedCache` et jamais `cache` de React ;
  `PERF_TRACE=1` pour mesurer. Juger en `pnpm start`, jamais en `pnpm dev`.
- **Env** : `lib/env.ts` / `lib/env-public.ts` ; toute variable s'ajoute au schéma zod **et** à `.env.example`.
- **IA** : `lib/ai/llm.ts` et `lib/ai/transcribe.ts` seuls points d'entrée (`LLM_PROVIDER` : Claude Haiku 5.5 en
  production, Mistral en local, Groq pour l'audio). Provenance calculée par le code. Jamais la date du jour dans
  le contexte du modèle. Chaque réponse de PO et chaque extraction écrit une ligne `[ai-usage]` (jetons, cache).
  Quota : `takeAiRequest`, un nouvel appelant affiche `aiQuotaMessage(error)` (`docs/ARCHITECTURE.md` § 5 bis).
- **PO** (`docs/ASSISTANT.md`) : assistant de travail ; il **écrit avec validation humaine** (outils `propose_*`
  = brouillon dans le vrai formulaire, l'humain enregistre ; exception : budgets et dépenses complets, enregistrés
  aussitôt) ; jamais de décision ni de clause. **Un nouveau formulaire = un `initial`/`defaults` et `stay`** pour
  être ouvert par PO. **Un parcours, une page ou une règle de droits modifiés mettent à jour leur sujet du guide
  dans la même tâche** (`lib/assistant/guide/`) ; ce que PO lit ou prépare de nouveau met à jour `topics/po.ts`.
  Historique : nouvelle conversation = nouveau `Chat` (`startSharedChat`), jamais `setMessages([])`.
- **Audio** : enregistreur dans l'app, sauvegarde toutes les 20 s en parties, `AudioContext.resume()`
  obligatoire, puis transcription → compte rendu → Brief automatiques (§ 4).
- **Notifications** : table `notifications` écrite par triggers seuls (une migration ajoute ses types par
  `select add_notification_kinds(array['…'])`, jamais en réécrivant `notifications_kind_check`) ; push par
  `schedulePendingPushes()` après toute action qui notifie (§ 8 bis) ; pages relues par `ProjectLive`.
- **Archivage / suppression** (§ 2 quater) : DG seul, refusés si encore utilisé. **Toute nouvelle table liée à un
  projet entre dans `delete_project_row` et appelle `select public.attach_project_live();`** dans sa migration.
- **Workflows** : statut commun (Non démarré / En cours / En attente / Bloqué / Terminé) calculé à chaque lecture
  par `loadWorkflowStates`, jamais stocké. Un parcours par workflow (`lib/journey/<zone>.ts`), patron d'écran
  `JourneyLayout frieze` (`docs/ARCHITECTURE.md` § 3 ter) ; tout lien vers une action suit `actionHref(step)`.
- **Textes** : `lib/i18n/fr/<domaine>.ts`. Côté client, importer le domaine lu et faire un `fr` local
  (`const fr = { calls };`), jamais tout `@/lib/i18n/fr` (921 Ko, règle ESLint). `cn()` : `lib/utils/index.ts`.
- **Conflits au pull** : la doc (`CLAUDE.md`, `AGENTS.md`, `docs/**/*.md`) ne bloque jamais (`merge=union`, relire
  le fichier : une ligne changée des deux côtés reste en double) ; un conflit dans le code est signalé par
  `.claude/hooks/pull-conflicts.sh` qui lance `/fusion`.
- **Branches et déploiement** : `main` (prod) et `pre-prod` seulement. **Vercel = équipe Pro d'Ibé `ibepds`**, dépôt
  `Ibepds/pds-os` ; `origin` pousse vers `sordulocontact-ux/PDS-OS` **et** `Ibepds/pds-os`. Pré-prod :
  `docs/PREPROD.md`. **`pnpm dev` tourne sur Docker = OrbStack** (`pnpm db:start`, `supabase migration up --local`).
- **`AGENTS.md`** est réécrit par `next dev` : ne pas le supprimer. Doc Next 16 : `node_modules/next/dist/docs/`.

**Où est chaque domaine** (détail des parcours et décisions datées : `docs/REPERES-CODE.md`) :

| Domaine | Code | § `ARCHITECTURE.md` |
| --- | --- | --- |
| Catalogue (artistes, titres, versions audio, fichiers) | `lib/catalog/`, `components/catalog/` | 2 à 2 nonies |
| Sessions studio, Maquettes | `lib/sessions/`, `lib/catalog/demo-*` | 2 sexies bis |
| Projets (création, liste, pochette) | `lib/projects/`, `components/projects/` | 2 septies bis, 2 octies, 8 ter |
| Calls et Notes | `lib/calls/`, `lib/notes/` | 4, 4 bis, 8 |
| Cadrage (Brief en conversation avec PO) | `lib/framing/`, `lib/brief-talk/`, `lib/plan/` | 6, 6 ter |
| Stratégie ; Plan du projet, Vue d'ensemble | `lib/strategy/`, `lib/project-plan/` | 6 bis, 6 ter |
| Accueil, PO, Travail, Calendrier | `lib/assistant/`, `lib/work/`, `lib/calendar/` | 8 |
| Pages d'un projet, Budget | `lib/project-work/`, `components/budget/` | 8 ter |
| Retours (`/app/feedback`, Notion) | `lib/feedback/` | 8 quater |
| Mails (boîte de po@) | `lib/mailbox/`, `components/mailbox/` | 8 quindecies |
| Réseau, Contrats | `lib/network/`, `components/contracts/` | 8 quinquies |
| Finance | `lib/finance/`, `components/finance/` | 8 ter ter |
| Business : deals | `lib/deals/`, `components/deals/` | 8 quaterdecies |
| Juridique | `lib/legal/`, `components/legal/` | 8 sexies |
| Master | `lib/master-workflow/` | 8 septies |
| Distribution (The Orchard) | `lib/distribution/` | 8 octies |
| Marketing (Planche, actions, Activations) | `lib/marketing/`, `lib/design/`, `lib/activations/` | 8 nonies bis à 8 terdecies |
| Labo IA, Repérage | `lib/labo/`, `lib/catalog/` | 10, 10 bis |

---

## Retours des tests à coder (Notion « Retours »)

Les retours des tests de l'équipe arrivent en Google Docs dans le **dossier Drive public des retours**
(`1pA4sFFNcryheseimz47npk8KtdtoetJO`, un sous-dossier par domaine) et sont repris **automatiquement**,
toutes les 2 h, en pages de la base Notion **Retours** (PDS OS › Retours,
`collection://39885a02-74d4-4985-8520-75a921811b9b`) par `~/.local/bin/pds-retours-sync.py`
(détails dans `~/Automatisations/pds-sync/CLAUDE.md`). Ne pas confondre avec la fonction « Retours » de l'app (`/app/feedback`).

- Chaque retour porte une **Partie** (Cadrage, Master, Sessions studio…, plusieurs possibles ;
  Transverse = toute l'app) : vue « À faire par partie » pour traiter une partie d'un coup.
- **Avant de coder** un retour : lire sa page Notion (résumé, « Où on en est ») **et** le doc Drive
  complet (lien dans « Lien », lisible par `curl …/export?format=txt`).
- **États** (07/11/2026) : Pas commencé → **Besoin de précision** (retour trop vague : écrire en fin de
  page ce qui manque, écran, geste) → En cours → **À tester** → Terminé.
- **Dès qu'il est codé et que le build passe** (sans attendre le push), passer la page en
  **« À tester »**, jamais « Terminé » ; c'est la personne qui a signalé le retour (ou Sacha) qui le passe en Terminé après
  l'avoir vérifié en pré-prod. Si une partie reste (point à trancher, ticket séparé), l'ajouter en fin
  de page (« Lot … du JJ/MM : fait / reste »).
- Bilan de tout ce qui est terminé et de ce que ça change : page « Bilan des retours terminés » sous
  Retours.

## Méthode de travail attendue

- **Construire en autonomie.** Quand Sacha demande quelque chose, le construire de bout
  en bout **sans demander de vérification ni de feu vert** : pas de liste « j'attends ton
  accord », pas de question de confirmation. Une règle métier manque → prendre la
  décision la plus cohérente avec `docs/` et les règles non négociables, l'écrire dans
  `docs/`, et la signaler dans le bilan de fin.
- **Une étape à la fois.** Ne code pas la suivante sans qu'on te la demande.
- **Pas de fonctionnalité non demandée.** Pas de page bonus, pas de composant
  « qui pourrait servir ».
- **À la fin de chaque étape**, `pnpm build` doit passer, et tu listes ce qui a été fait
  et ce qui reste.
- **Plusieurs sessions en même temps** (Sacha, 27/11/2026 : jusqu'à 15 Go de mémoire) : **un seul
  serveur Next** pour toutes (avant `pnpm dev`/`start`, regarder `lsof -iTCP:3000 -sTCP:LISTEN` et
  réutiliser celui qui tourne) et **un seul `next build` à la fois** (`ps -eo args | grep "next build"` :
  s'il y en a un, attendre qu'il finisse). Ne jamais arrêter le serveur ou le build d'une autre session.

---

## Maintenance de ce fichier

Garde ce CLAUDE.md à jour, sans attendre qu'on le demande. Dès qu'une fonctionnalité,
une dépendance, une partie d'architecture, une convention ou une commande importante
apparaît ou change, mets à jour la section concernée (en général « Repères dans le code »
ou « Commandes »). N'ajoute que des informations utiles et durables, jamais de détails
éphémères. **Le fichier doit rester sous ~25 000 caractères** : un détail de fonctionnalité va
dans `docs/ARCHITECTURE.md` ou `docs/REPERES-CODE.md`, un composant dans `docs/COMPOSANTS.md`, un lot
livré dans `docs/AVANCEMENT.md`, une décision en attente dans `docs/ETAT-ET-DECISIONS.md`, avec au plus
une ligne de renvoi ici (ce fichier est relu à chaque appel de chaque session, audit des jetons du 21/12/2026).

---

## État d'avancement

Historique des lots livrés : `docs/AVANCEMENT.md` (y ajouter chaque lot terminé). À faire ensuite, décisions en
attente (Ibé, client), comptes et clés à poser : `docs/ETAT-ET-DECISIONS.md`.

# Repères dans le code : texte détaillé

Sorti de `CLAUDE.md` le 21/12/2026 (audit des jetons : `CLAUDE.md` est relu à chaque appel de chaque
session, il devait redescendre sous 25 000 caractères). `CLAUDE.md` garde le résumé de chaque
repère et le tableau des domaines ; ce fichier garde le texte complet, tel qu'il était. Le détail
technique (et les pièges, § 12) est dans `docs/ARCHITECTURE.md`.

## Repères dans le code

Le détail (et les pièges déjà rencontrés, § 12) est dans `docs/ARCHITECTURE.md`. Ce qui vaut
partout :

- **Sécurité** : toutes les écritures passent par la session utilisateur (RLS forcé, droits
  colonne par colonne, clés composites par organisation). Service role : cron seul
  (`lib/supabase/admin.ts`). États (étapes, validations) : fonctions SQL uniquement.
- **Permissions** : postes (DG, chef de projet, directeur créatif) ≠ permissions ; seule
  `role_permissions` (SQL) donne les droits, le code teste `can(access, "…")`. **Dans un projet
  lancé, seul son responsable écrit** ; le DG lit et valide (`is_project_owner`,
  `canEditProject`) ; exception : ses dépenses, écrites aussi par la Finance (`manage_finance`, 24/11). Autre exception voulue (Sacha, 27/11) : une **note écrite** (`notes`) l'est par tout membre qui voit le projet, modifiée et supprimée par son auteur. Une étape validée est définitive ; un Cadrage soumis est figé en RLS.
  Visibilité : `can_see_project`. Premier admin local : `admin@pds.test` (Mailpit
  http://127.0.0.1:54324).
- **Navigation fluide** (§ 3 bis) : `ViewLink`, `loading.tsx` partout, accès + données en un
  aller-retour (`allInOrder`), `getClaims()` plutôt que `getUser()`. Juger en `pnpm start`,
  jamais en `pnpm dev`.
- **Env** : `lib/env.ts` / `lib/env-public.ts` ; toute variable s'ajoute au schéma zod **et** à
  `.env.example`.
- **IA** : `lib/ai/llm.ts` et `lib/ai/transcribe.ts` seuls points d'entrée (`LLM_PROVIDER` :
  Claude Haiku 5.5 en production, sans `temperature`, effort `low`, règles de PO en cache ;
  Mistral `ministral-14b-latest` en local ; Groq pour l'audio). Provenance calculée par le code
  (`lib/ai/provenance.ts`). Jamais la date du jour dans le contexte du modèle. **PO = assistant de travail**
  (18/11, `IA microsoft/ETUDE-USAGES-IA.md`) : écrit, traduit, explique sans fonction ; graphiques et fichiers
  (CSV, PDF) sous la réponse par `show_chart` / `export_list` / `make_pdf`, calculés par le code
  (`docs/ASSISTANT.md` § 3 sexies) ; ce qu'il ne sait pas faire → `report_gap` (§ 4 bis).
- **Quota de PO** (`docs/ARCHITECTURE.md` § 5 bis) : chaque appel au modèle prend une requête
  du membre (`takeAiRequest`, SQL `consume_ai_request`, journée de Paris) ; limite par membre
  changée par le DG dans Équipe, utilisation dans `/app/settings`. Un nouvel appelant affiche
  `aiQuotaMessage(error)` avant son erreur générique.
- **PO écrit avec validation humaine** (`docs/ASSISTANT.md`) : les outils `propose_*`
  (`lib/assistant/propose/`) renvoient un brouillon qui ouvre le **vrai formulaire** pré-rempli,
  l'humain enregistre. Seule exception (Sacha, 07/12/2026) : budgets et dépenses demandés, complets et sans doute,
  enregistrés aussitôt (`settleProposals`, rien en double : `saveDraft` regarde avant), les doutes validés un par un. Une question de
  PO = `ask_user`, panneau à la place de l'input (`QuestionPanel`). Chiffres, dates, e-mails recopiés et vérifiés par le code
  (`verbatim.ts`, `said-date.ts`). Jamais de décision (valider, transmettre, signer) ni de clause
  écrite par PO. **Un nouveau formulaire = un `initial`/`defaults` et `stay`** pour être ouvert
  par PO. Données de test (hors prod) : `fill_page_test_data`, `create_test_data`.
- **Guide de PDS OS pour PO** (`docs/ASSISTANT.md` § 3 quater à 4 bis, `lib/assistant/guide/`, `read/`) : PO répond sur
  l'app et sur lui-même (`app_guide`), les droits (`explain_access`), les notions du métier (`explain_notion`) et lit
  chaque domaine (`lib/assistant/read/`) ; questions sans réponse comptées sans texte dans Notion (`gaps.ts`). **Un parcours, une page ou
  une règle de droits modifiés mettent à jour leur sujet du guide dans la même tâche** ; ce que PO lit ou
  prépare de nouveau met à jour `topics/po.ts`. Liens, libellés et droits sont lus du code, pas écrits.
- **Historique de PO** (`docs/ASSISTANT.md` § 2 ter) : enregistré sous l'id du `Chat` ; nouvelle
  conversation = nouveau `Chat` (`startSharedChat`), jamais `setMessages([])`.
- **Audio** : enregistreur dans l'app, sauvegarde toutes les 20 s en parties
  (`call_recording_takes` / `_pieces`), `AudioContext.resume()` obligatoire, puis transcription
  → compte rendu → Brief automatiques (§ 4).
- **Notifications** : table `notifications` écrite par triggers seuls (une migration ajoute ses types
  par `select add_notification_kinds(array['…'])`, jamais en réécrivant `notifications_kind_check`) ; push par
  `schedulePendingPushes()` après toute action qui notifie (§ 8 bis). Pages d'un projet relues
  après un changement par `ProjectLive` (`project_live`, Realtime).
- **Archivage / suppression** (§ 2 quater) : DG seul, `archive_records` / `delete_records`
  (SQL), refusés si encore utilisé. **Toute nouvelle table liée à un projet doit entrer dans
  `delete_project_row` et appeler `select public.attach_project_live();`** dans sa migration
  (version du projet, cache des parcours : `docs/ARCHITECTURE.md` § 3 bis).
- **Chargement des pages** (§ 3 bis, audits 26-28/10) : `ViewLink` précharge au survol ; vues et
  réponses gardées par **table du projet** (`project_live.tables`, `byProjectVersion`, cache par
  requête) : dans `lib/`, `trackedCache` et jamais `cache` de React ; `PERF_TRACE=1` pour mesurer. Vues aussi gardées
  **en base** (`project_view_cache`, instance neuve), tables des fonctions par `live_function_map`, 16 requêtes en vol au plus
  (`request-gate.ts`) : audit du 07/11, § 3 bis.
- **Workflows** : statut commun (Non démarré / En cours / En attente / Bloqué / Terminé)
  calculé à chaque lecture par `loadWorkflowStates` (`lib/workflow-status/`), jamais stocké. Branche
  `feat/projet-complet` : un parcours par workflow (`lib/journey/<zone>.ts`, réunis par
  `loadProjectJourneys`), source unique de « Maintenant », Travail, Validations et pastilles ; patron
  d'écran `JourneyLayout frieze` : comme un deal, `ProjectHeader` (h1 = titre de l'étape ou nom de l'objet),
  la frise des points (`JourneyStepsFrieze`, points regroupés au-delà de ~6 : `LegalPointsFrame`), puis le point
  ouvert seul, pleine largeur, sans carte ; plus de colonne « Parcours » (04/12/2026, `docs/ARCHITECTURE.md`
  § 3 ter ; le Cadrage aussi depuis le 04/12), pas de `NowCard` dans un module. Le geste du lecteur passe en tête (`StepPanel lead`, `#a-vous`, sans
  ligne « À vous · … ») et tout lien vers une action suit `actionHref(step)`, jamais `step.href` seul.
- **Textes** : `lib/i18n/fr/<domaine>.ts`. Côté client, importer le domaine lu et faire un `fr` local (`const fr = { calls };`), jamais tout `@/lib/i18n/fr` (921 Ko, règle ESLint, § 3 bis). `cn()` : `lib/utils/index.ts`.
- **Conflits au pull** (26/11/2026) : la doc (`CLAUDE.md`, `AGENTS.md`, `docs/**/*.md`) ne bloque jamais, `.gitattributes` `merge=union` garde les lignes des deux côtés (relire le fichier : une ligne changée des deux côtés reste en double, surtout après un `pull --rebase`) ; un conflit dans le code, après un pull fait par Claude, est signalé par le hook local `.claude/hooks/pull-conflicts.sh` qui lance `/fusion`.
- **Vercel = équipe Pro d'Ibé `ibepds`** depuis le 15/12/2026, branchée sur le dépôt `Ibepds/pds-os` ; `origin` pousse vers
  `sordulocontact-ux/PDS-OS` **et** `Ibepds/pds-os` (deux URL de push). Le cron de la boîte (`pds-inbox-poll`) avait épuisé le
  CPU du compte gratuit : toutes les 30 min en journée, en pause en pré-prod tant que sa clé service_role est celle de la prod.
- **Branches** : `main` (prod) et `pre-prod` seulement (26/10/2026). On travaille sur `pre-prod`, puis on la
  fusionne dans `main`. **Pré-prod** (`docs/PREPROD.md`) : base Supabase dédiée ; `PREPROD_TOOLS=1` affiche la barre « Voir comme /
  Aller à » (`lib/preprod/`). Un moment de plus = un bloc de `supabase/preprod/seed.sql` joué par les vrais gestes.
  **`pnpm dev` tourne de nouveau sur Docker** depuis le 07/11 (la pré-prod gratuite swappait : Auth 120 s,
  pages bloquées) : `supabase migration up --local` ; Docker = **OrbStack** depuis le 17/12 (`pnpm db:start`).
  Revenir à la pré-prod : lignes « PRÉ-PROD — » de `.env.local`, `docs/PREPROD.md` § 6.
- **`AGENTS.md`** est réécrit par `next dev` : ne pas le supprimer. Doc Next 16 :
  `node_modules/next/dist/docs/`.

**Où est chaque domaine** (code → `docs/ARCHITECTURE.md`) :

| Domaine | Code | § |
| --- | --- | --- |
| Catalogue (artistes, titres, versions audio, fichiers) | `lib/catalog/`, `components/catalog/` | 2 à 2 nonies |
| Sessions studio (état calculé, page, compte rendu guidé, rushs en liens) et Maquettes (`demo_status`, « Passer au catalogue des masters ») | `lib/sessions/`, `components/sessions/`, `lib/catalog/demo-*` | 2 sexies bis |
| Projets (création par type, brouillons, liste, pochette : `lib/projects/covers.ts`, `set_project_cover`) | `lib/projects/`, `components/projects/` | 2 septies bis, 2 octies, 8 ter |
| Calls et Notes (Notes `/app/notes` et Notes du projet, `lib/calls/door.ts` : comptes rendus des calls et notes écrites ; planification dans le Calendrier ; enregistrement, compte rendu) | `lib/calls/`, `components/calls/`, `lib/notes/`, `components/notes/` | 4, 4 bis, Notes (§ 8) |
| Cadrage (Démarrer → Brief de cadrage = le formulaire, en cartes de faits sur une Planche, échéances sur l'axe des jours, modèle `lib/framing/brief-form.ts` / présentation `BriefCards` → Plan du projet ; 04/12/2026 ; **14/12 : le Brief s'écrit en conversation avec PO**, fil + panneau de questions à la place de la saisie, puis Brief relu et « Envoyer / Modifier » ; moteur commun `lib/brief-talk/`, panneau partagé avec PO `components/ui/question-panel/`, aussi pour le Brief de sortie du Marketing ; `docs/DESIGN.md` « Conversation de brief ») | `lib/framing/`, `components/framing/brief/`, `lib/plan/` | 6, 6 ter |
| Stratégie | `lib/strategy/` | 6 bis |
| Plan du projet, Vue d'ensemble | `lib/project-plan/`, `components/overview/` | 6 ter |
| Accueil, PO, Travail, Calendrier | `lib/assistant/`, `lib/work/`, `lib/calendar/` | 8 |
| Pages d'un projet, Budget | `lib/project-work/`, `components/budget/` | 8 ter |
| Retours (`/app/feedback`, Notion) | `lib/feedback/` | 8 quater |
| Mails (`/app/mail` : boîte de po@ copiée par le cron, chacun les siens, la direction tout par `read_mailbox`, écrire / répondre, outil `mailbox` de PO ; « Mon Gmail » lu en direct, privé) | `lib/mailbox/`, `components/mailbox/` | 8 quindecies |
| Réseau (s'ouvre sur ses dossiers, bouton Dossiers / Tableau pour changer de vue, 09/12 : listes puis catégories par métier ; plusieurs personnes d'une liste se déplacent ou se retirent ensemble ; une liste se suit, À contacter → Contacté → A répondu, et se contacte par un mail séparé à chacun, 04/12 ; 12/12 : catégories par **familles** en tuiles rondes, `lib/network/families.ts`, icône ou image d'une liste), Contrats, bibliothèque | `lib/network/`, `components/network/folders/`, `components/contracts/` | 8 quinquies |
| Finance (`/app/finance`, 10 sections (ticket « Cockpit Finance » d'Ibé du 13/11, Trésorerie fondue dans la Vue d'ensemble le 30/11, son calendrier = Planning › Liste) : vue d'ensemble, planning (clic pour ajouter, glisser pour déplacer), rapprochement, justificatifs, dépenses, entrées (ex-Factures, 02/12), budgets (tout dans un budget : plus de hors budget nouveau, 02/12), financements, alertes, exports ; nouveau style d'après Midday : `docs/FINANCE-V2.md` ; `read_finance` / `manage_finance` : direction et « la Finance » = poste business (plus le business manager depuis le 01/12, Ibé) ; moteurs calculés, jamais stockés ; charges récurrentes : chaque échéance devient une dépense par pg_cron, les suivantes en prévision, `lib/finance/recurring*.ts`) | `lib/finance/` (justificatifs : `proof*.ts`), `components/finance/` (`receipts/`) | 8 ter ter |
| Business : deals (`/app/deals`, étapes, termes, relances, calls d'un deal, deal memo et contrat, contacts privés, onglet « Business » de la fiche artiste ; postes `business_manager`, `business` ; 12/12 : dans un collectif, **un deal s'ouvre seul à l'ajout d'un artiste** et s'arrête à son retrait, le contrat du titre reste fermé avant l'accord validé ; un collectif lancé **s'ouvre sur Titres › Suivi**, cinq étapes par titre : Négociation → Contrat → Son → Déclaration → Distribution) | `lib/deals/`, `components/deals/` | 8 quaterdecies |
| Juridique (un seul Dossier, simple et collectif, 04/12 : Questions → Confirmation en cartes ; puis « Accords », une carte par personne à `/legal/accords/<ref>` (05/12, `lib/legal/person-cards.ts`), son détail en onglet sous la rangée (`CardTabs`, 07/12), répartitions, SACEM, Prêt pour la sortie) | `lib/legal/`, `components/legal/sons/`, `components/legal/frieze/` | 8 sexies |
| Master (Source, Brief, Mixage, Mastering, Master final, lien `/m/…`) | `lib/master-workflow/` | 8 septies |
| Distribution (The Orchard, dépôt manuel) | `lib/distribution/` | 8 octies |
| Marketing par action (03/12 : une page `/marketing`, Stratégie, une page par action `?etape=`, Direction créative, Bilan ; couche `lib/marketing/actions/`, anciennes adresses redirigées ; 04/12 : **la Planche**, rétroplanning sur un axe en J-n, un seul composant pour le Brief de sortie et la page Marketing, `components/marketing/planche/`, `lib/marketing/planche/` ; 12/12 : une action est une **échéance, un lancement ou une période**, distingués par la forme, la couleur reste aux états, `docs/DESIGN.md`) ; pièces : Production, Conception, Activations, Suivi & bilan | `lib/marketing/actions/`, `lib/marketing/strategy/`, `lib/design/`, `lib/activations/`, `lib/marketing/` | 8 nonies bis, 8 nonies à 8 terdecies |
| Labo IA (`/labo` local), Repérage (`/app/labo`, captures TikTok et liens, raccourci iPhone : `docs/RACCOURCI-REPERAGE.md`) | `lib/labo/`, `lib/catalog/` | 10, 10 bis |

## Design system : briques et décisions (texte complet)

`docs/DESIGN.md` fait foi → valeurs dans `app/globals.css` (tokens `--po-*`, `--selection-*`,
`--surface-*`, `--text-*`, `--tone-*`, `--space-*`, `--radius-*`… ; thème sombre = bloc
`:root.dark` qui redéfinit les tokens, jamais un composant). Ton d'un état :
`lib/ui/state-tones.ts` (`StatusBadge tone=…`), jamais choisi au cas par cas ; teinte d'une
catégorie : `lib/ui/category-hues.ts`. **Style de Finance partout depuis le 16/11/2026**
(`docs/STYLE-FINANCE-PARTOUT.md`, fait foi) : Google Sans Flex 15 px courant en 450, 550 pour ce qui ressort,
cartes 8, boutons et champs 6. **Nouveau style validé par Ibé le 24/11/2026** : on ne code plus pour l'ancien (`classic:`,
`useDesignStyle()`), qui reste derrière Réglages › Style de l'interface jusqu'au nettoyage (§ 13). Icônes : Nucleo Sharp (`nucleo-sharp-essential`) + `components/icons/`,
**jamais Lucide**. **Modales** : `Dialog` (`FormDialog`, `ConfirmDialog`), en panneau à droite en nouveau style,
« verre » centré en classique ; détail d'une ligne en `SideSheet` ; un panneau qui accompagne un espace de travail qu'on continue d'utiliser = `PageAside`, cadre ancré à droite **sans ombre ni voile** (Sacha 04/12/2026). **Boutons** : un secondaire est en contour
(`outline`) ; un bouton texte sans contour (`ghost`) seulement à côté d'un secondaire en contour, jamais une
rangée de `ghost` seuls (Sacha, 06-07/11/2026, `docs/DESIGN.md` « Bouton secondaire »).

**Inventaire complet : `docs/COMPOSANTS.md`**, tenu à jour par Claude dans la même tâche dès
qu'un composant commun, une variante, un token ou une icône change. Les briques à connaître :

- **Actions** : `Button` (cva, modèle des variantes), `RowActions` / `RecordMenu` (« ⋯ »),
  `ConfirmButton`, `ConfirmDialog`, `DialogButton`, `LoadedFormButton`, `CopyButton`, `toast`
  (maison, `ui/toast.ts`, plus de sonner),
  `PdfExportButton`, `useWriteSubmit` (**toute** écriture : attente, erreur, toast ; résultat
  `WriteResult`), `QuickCreateProvider` (le « + » de la coquille et le groupe « Créer » du ⌘K : une
  action de plus = une entrée de `lib/shell/quick-actions.ts`, `docs/ARCHITECTURE.md` § 3), `useKeyShortcut` (**toute** écoute d'un raccourci clavier, choisi par chacun dans
  Paramètres, qui peut aussi s'en créer vers une action ou une page : `lib/shortcuts/targets.ts`) et `ShortcutKeys` (**toute** touche affichée). **Paramètres** : une page par sujet, `SettingsFrame` +
  `SettingsRow` (`lib/ui/settings-sections.ts`).
- **Formulaires** (une modale : **libellé au-dessus**, chaque champ sur toute la largeur, `FormDialog` pose
  le mode modale « rows » : `FieldFrame` → `FormRow`, Sacha 01/12/2026 ; nom en tête `FormHeadTitle`, champs rares derrière « + » `FormMore`, `docs/DESIGN.md`) :
  `FormRows` / `FormRow`, `Field`, `TextareaField`, `SubmitButton`, `FormMessage`, `FieldError`
  (`components/auth/`), `RequiredMark`, `FormDialog`, `DialogFormActions`, `ReasonForm`,
  `FormSection`, `CheckboxField`, `Checkbox`, `ChoiceCards`, `ChipChoice`, `OptionSelect`,
  `PersonPickerField` (**toute** désignation d'une personne), `SearchPicker`, `FilePickField`,
  `FileDropZone`, `useFormDirty`.
- **Listes et données** : `DataTable` (**tout** tableau, onglets `DataTableViews`, tri par en-tête intégré `ui/table-sort.tsx`),
  `SearchableList` + `ListToolbar` / `FilterBar` (**toute** ligne recherche + filtres), `FilterChip`,
  `UrlFilters`, `RowSelection`, `FactRows` / `FactRow` (**tout** fait avec sa source : Brief
  du Master, État des lieux, Réponses du Cadrage juridique), `FactList`, `StatTiles`, `ListCard`, `StatusBadge`, `StatusDot`,
  `ProgressBar`, `Timestamp` (**tout** instant), `DayGroups`, `AudioFile`.
- **Page** : `PageContainer`, `PageHeader`, `PageSection`, `SectionTabs` / `TabBar`,
  `ProcessSteps`, `BackLink`, `ViewLink` (vues préchargées), `EmptyState` / `EmptyNote`,
  `Skeleton` / `PageLoading`, `Loaded` / `useLoaded`, `ToneCallout`, `OneTimeLinksProvider`
  (**tout** lien à usage unique), `ProjectPageTitle` (titre de toute page de projet).

## Stack imposée : outillage ajouté (texte complet)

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

Outillage ajouté : zod, server-only, web-push (notifications navigateur), nucleo-sharp-essential (icônes, `docs/DESIGN.md` § 1), modern-screenshot (capture d'une zone de la page pour un retour, chargé à la demande), unpdf (texte d'un PDF importé comme modèle de contrat, chargé à la demande), pdf-lib (remplit le formulaire officiel du bulletin SACEM 725, `lib/legal/formalities/bulletin-pdf.ts`), read-excel-file (lecture seule d'un tableau Excel d'agence côté serveur, `lib/activations/agency/parse.ts`), nodemailer (e-mails envoyés par PDS OS depuis le Gmail de po@pdsrecords.com, seul point d'entrée `lib/email/send.ts`, `EMAIL_SMTP_USER`/`EMAIL_SMTP_PASSWORD` ; sans eux l'envoi reste déclaré), imapflow + mailparser (lecture de la boîte de po@ en IMAP, seul point d'entrée `lib/email/inbox.ts` : réponses aux demandes d'autorisation rangées par `/api/cron/inbox`, boîte et Envoyés copiés pour la page Mails, même mot de passe que l'envoi), Prettier + plugin Tailwind, lint-staged +
simple-git-hooks (pre-commit).

Ne remplace aucune de ces briques sans demander. Ne propose pas d'alternative
« meilleure » en cours de tâche.

# État d'avancement, à faire ensuite, décisions en attente

Sorti de `CLAUDE.md` le 21/12/2026 (texte d'origine, mot pour mot). L'historique des lots livrés est
dans `docs/AVANCEMENT.md` ; y ajouter chaque lot terminé.

## État d'avancement

Historique des lots livrés : `docs/AVANCEMENT.md` (y ajouter chaque lot terminé).

À faire ensuite (proposé, non commencé) :

- [ ] À tester par l'équipe dans un vrai Chrome : enregistrement d'un vrai Meet (deux voix
      dans la transcription, alerte après avoir raccroché)
- [ ] Repartir des tickets du 30/09 (dossier Drive « Tickets ») : **Cadrage intelligent**
      (6 dimensions, Plan du projet), puis **Juridique 08** (Récap Sortie, Release Readiness).
      Points à trancher : `docs/CONTEXTE-PROJET.md` § 2
- [ ] **Prod à jour le 16/12/2026** : `main` = `945dbc86` (= `pre-prod` : travail du 12 au 15/12, deals automatiques, spec SACEM de PDS, Répartition, bulletin), poussée aussi sur `Ibepds/pds-os` (push forcé le 16/12, accord de Sacha : son « Initial commit » remplacé) ; migrations jusqu'à `20261215160101` appliquées en prod et en pré-prod le 16/12. **Toute fusion dans `main` = vérifier la liste des migrations de prod** (`db push --dry-run`) : le 16/11, `main` déployée sans elles avait cassé la page Master. Reste (`LEGAL_LINK_KEY` et SMTP en place sur Vercel) : passages navigateur de
      l'équipe, question ACT-002 posée à Ibé, signature de PDS Éditions sur le bulletin SACEM
- [ ] **Claude en prod** : `ANTHROPIC_API_KEY` + `LLM_PROVIDER=anthropic` posés sur Vercel le 10/11 (prod et
      préversions, sans `LLM_MODEL` → Haiku 5.5 par défaut) ; reste : mesurer durée, jetons, cache
- [ ] **Pré-prod** (`docs/PREPROD.md`, en ligne le 26/10) : limiter `NEXT_PUBLIC_SITE_URL`, `PREPROD_TOOLS`,
      `PREPROD_PASSWORD` à la branche `pre-prod` dans Vercel ; protection avant d'ouvrir à Ibé ; moments
      suivants du jeu de données
- [ ] **Lenteur (audits 27-28/10)** : reste les gestes d'écriture (optimiste) et l'instance Vercel froide
      (lot 4)
- [ ] Directeur créatif : dépôt de versions des livrables (il lit seulement pour l'instant)
- [ ] Export **Plan de sortie** (PDF, `lib/pdf/render.ts`) et partage par lien de la Stratégie
- [ ] Dictée sur les autres étapes (Sortie…) : un adaptateur chacune
- [ ] Politique de suppression Storage (remplacer un audio, fichiers orphelins)

Décisions en attente (avec Ibé / le client) :

- Quel projet fait foi : `po` d'Ibé (7 briques, sans IA) ou PDS OS ; qui s'appelle « PO »
- Contenu de « Défense », qui valide quoi, 7 ou 5 étapes
- **Démarrage avec l'équipe : lundi 19/10/2026** (Ibé, 14/10), progressif, en conditions réelles
- Clé Odesli ou smartlink maison
- **Comptes payés par Ibé, configurés le 30/10/2026** : organisation Anthropic « PDS » (crédits,
  invitation Developer à sordulo.contact@gmail.com), Groq plan Developer (invitation), projet
  Google Cloud « PDS OS » (sordulo.contact@ Éditeur), adresse **po@pdsrecords.com** (2FA), SMTP
  Gmail saisi par Ibé dans Supabase (mot de passe d'application). **Reste côté Sacha** : accepter
  les invitations, créer les clés de l'org PDS (`ANTHROPIC_API_KEY` + `LLM_PROVIDER=anthropic`,
  `GROQ_API_KEY`) sur Vercel et en local ; vérifier sur quel projet Supabase est le SMTP et envoyer
  un e-mail test. **Google (06/11)** : API Calendar, Drive et Meet activées ; le jeton en place
  (po@, client « PDS-OS » du 30/10) n'a que `calendar.events`. Nouveau jeton (client « PDS OS
  Jeton », Calendar + Drive + Meet) à faire avec Ibé, qui seul ouvre po@ (`docs/ARCHITECTURE.md`
  § 4 bis), puis remplacer les 3 `GOOGLE_CALENDAR_*` en local et sur Vercel et supprimer l'ancien
  client. D'ici là la transcription automatique des Meet est refusée (403 journalisé). **21/11/2026 : le jeton local est refusé (`invalid_grant`)**, plus aucun Meet n'est créé ; « Caler le call » le dit par un toast.
  **Workspace = Business Starter, 7 comptes (Ibé, 06/11)** : Meet n'y transcrit pas ; la reprise de
  la transcription Meet (page du call) ne sert qu'en Business Standard ou plus, sinon enregistreur de l'app
- Mise en production : réactiver la confirmation d'email, durée max des fonctions (300 s) selon
  l'offre Vercel. Fait le 10/11 : `PUSH_CLAIM_SECRET` (une valeur par base, = Vault `push_claim_secret`
  de la prod et de la pré-prod), toutes les clés de service testées ; reste la `service_role` de la
  pré-prod sur Vercel (c'est celle de la prod, 401)

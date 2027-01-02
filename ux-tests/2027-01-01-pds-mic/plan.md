# Test utilisateur PDS Mic — consignes communes

App : PDS OS (gestion de sorties musicales d'un label), http://localhost:3001, base locale, e-mails coupés exprès.
Tu joues quatre personnes, une à la fois, comme de vrais utilisateurs pressés : tu ne lis PAS le code, tu cherches à l'écran.

- dg = Claire (joue Ibé, directeur général) : crée le projet, valide. bm = Malik (business manager) : négocie les deals.
- cheffe = Lina (cheffe de projet) : accepte le projet, Cadrage, Juridique, Master, Marketing, Distribution.
- da = Nadia (directrice artistique) : direction créative / briefs du Marketing.

Un PDS Mic = UNE vidéo YouTube avec plusieurs artistes invités, un single par artiste, tous sortis le même jour. PDS est l'artiste
secondaire. Déroulé voulu par Ibé (02/12) : DG choisit les artistes → la cheffe crée/centralise, transmet au BM avec échéance →
le BM contacte et négocie → accord → la cheffe prépare les contrats → sons → master → marketing GLOBAL (pas dix fois la même
stratégie, réunion du 21/12) → distribution.

## Pilote

node /private/tmp/claude-502/-Users-smoricet-Documents-GitHub-SORDULO-PDS-OS/c4daa567-f7c5-4d99-9e71-87cfd0849f59/scratchpad/ui.mjs <role> <<'JS'
await go('/app'); await click('Texte du bouton'); await fill('Libellé','valeur'); await see(); await shot('nom');
JS
Le navigateur reste ouvert entre deux appels (page, fenêtre et saisie conservées). Aides : page (Playwright), go(url), click(nom ou
RegExp ou locator, {role,exact,nth}), fill(libellé|locator, valeur), press('Enter'), see({max,n}) = texte + contrôles de la fenêtre
ouverte sinon de la page, shot(nom), wait(ms), scope() = fenêtre ouverte, login() (si tu retombes sur /login). Fichier son :
/private/tmp/claude-502/-Users-smoricet-Documents-GitHub-SORDULO-PDS-OS/c4daa567-f7c5-4d99-9e71-87cfd0849f59/scratchpad/son-test.wav (page.locator('input[type=file]').setInputFiles(...)).
Le pilote compte les clics et affiche les erreurs HTTP / console. Regroupe 3 à 6 gestes par appel, et fais tourner en parallèle (&, wait)
les gestes de rôles différents qui ne dépendent pas l'un de l'autre. Chaque commande doit finir en une minute environ.

## Règles

- Crée TES données, nommées avec le préfixe demandé. Ne modifie, n'archive et ne supprime RIEN d'existant (tu peux choisir des artistes
  existants du Catalogue comme invités). E-mails inventés en @example.test. Ne crée pas de compte. Ne touche pas au code ni au serveur.
  N'utilise jamais l'enregistrement audio ni le bouton Retours/feedback. N'écris pas en base ; lecture SQL permise pour vérifier un
  enregistrement : docker exec supabase_db_PDS_OS psql -U postgres -At -c "select …"
- PO (l'assistant IA) ne répond pas en local (pas d'abonnement) : essaie UNE fois, note si l'écran laisse une autre voie, continue.
- Une machine chargée rend les pages lentes : ne signale une lenteur que si elle est propre à un écran.
- Si une étape bloque après 3 essais honnêtes : note-le (c'est un résultat) et passe au module suivant.
- Avant de conclure « bouton cassé », vérifie que ce n'est pas le pilote : réessaie avec un locator précis et regarde une capture.
- Budget : 110 appels d'outils maximum, 8 captures lues au plus. Écris ton rapport au fil de l'eau.

## Ce que tu relèves, à chaque écran

1. FONCTIONNEL : bouton sans effet, erreur, donnée perdue, état faux, étape qui ne se débloque pas.
2. PARCOURS : clics réels et clics minimum possibles, renvoi vers une autre page pour un geste qui devrait se faire sur place (exemple type :
   un contrat à créer depuis la page Contrats au lieu du Juridique), information déjà connue à ressaisir, « et maintenant ? » pas clair.
3. DESIGN : textes inutiles (citer la phrase exacte), trop de boutons, bouton qui pourrait être une icône avec infobulle, écran qui ne ressemble
   pas aux autres, jargon, répétition d'une même information.

## Rapport

Fichier demandé, en français simple. Un tableau par module : | Gravité (bloquant / gênant / mineur) | Rôle | Écran (URL) | Ce que j'ai fait |
Ce qui s'est passé | Proposition |. Puis : clics par étape, ce qui marche bien, ce que tu n'as PAS pu tester et pourquoi. Distingue
« vérifié » et « supposé ». Liste à la fin tout ce que tu as créé (type, nom, id). Réponse finale : 15 lignes au plus, les 8 constats majeurs.

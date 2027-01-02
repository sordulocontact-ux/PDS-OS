# Consignes communes des corrections (02/01/2027)

Dépôt Next.js + Supabase, TypeScript strict. Suis `CLAUDE.md`, `docs/DESIGN.md` et `docs/bonnes-pratiques/`. Liste d'origine : `rapport.md`
(§ 2 parcours P1-P18, § 3 design D1-D13) et les `sessions/*.md` pour le geste exact.

1. **Avant chaque point, vérifie qu'Ibé ne l'a pas voulu ainsi** : `docs/reunions/*.md`, `docs/CONTEXTE-PROJET.md`, `docs/MARKETING-METIER.md`,
   `docs/bonnes-pratiques/`, `.tickets/` (grep ciblé, pas de lecture entière). Son dernier retour fait foi. S'il contredit le point : ne change
   rien et dis-le avec la source (fichier, ligne).
2. Améliorer l'existant par petites touches : composants existants, aucune phrase d'explication ajoutée, moins de texte qu'avant, aucune page
   en plus. Un motif commun se corrige dans le composant commun, et tous ses écrans suivent.
3. D'autres agents et d'autres sessions travaillent dans cet arbre. `git status` avant d'éditer ; un fichier déjà modifié se relit juste avant
   et tu n'y changes que tes lignes, sans le reformater en entier. Reste sur ton périmètre.
4. Pas de commit, pas de push, pas de `next build`, pas de serveur, jamais `supabase db reset`. Base locale seulement
   (`docker exec -i supabase_db_PDS_OS psql -U postgres`) ; une migration = `create or replace` depuis la définition ACTUELLE (`pg_get_functiondef`),
   mêmes droits, test pgTAP, appliquée seule puis inscrite dans `supabase_migrations.schema_migrations`. Ne modifie pas les données existantes.
5. Vérifie : `npx tsc --noEmit` (signale les erreurs qui ne sont pas à toi), eslint et prettier sur tes fichiers, pgTAP concernés. Mets à jour
   `docs/COMPOSANTS.md` et le guide de PO (`lib/assistant/guide/`) si un parcours ou un composant change. N'écris pas dans `docs/AVANCEMENT.md`.
6. Réponse finale en 20 lignes au plus : par point, fait / laissé (source), fichiers, vérifié ou non, règle tranchée.

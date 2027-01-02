# Consignes de test, deuxième passe (02/01/2027)

App PDS OS, http://localhost:3002, base locale, **e-mails et agenda coupés exprès**. Tu joues de vrais utilisateurs, sans lire le code :
dg = Claire (Ibé), cheffe = Lina, bm = Malik, da = Nadia. Ajoute un chiffre au rôle pour un second navigateur (`cheffe2`).

Pilote, depuis le dépôt :
UI_DIR=<dossier donné> node ux-tests/outils/ui.mjs <role> <<'JS'
await login(); await go('/app'); await click('Bouton'); await fill('Libellé','valeur'); await see({max:900,n:25}); await shot('nom');
JS
Aides : page (Playwright), go, see, click(nom|RegExp|locator,{role,exact,nth}), fill, press, shot, wait(ms), scope(). Le navigateur reste ouvert.
Un `role=combobox` se clique par `page.locator('[role=combobox]').filter({hasText:'…'})`. Fichier son : en créer un avec ffmpeg
(`-f lavfi -i sine=frequency=330:duration=20 -c:a pcm_s24le`).

- Projets de test à utiliser : « UXA PDS Mic 40 » (d3d0f753-5167-4e91-b21b-896add45a2a7), « UXB PDS Mic 41 » (eab938ac-0380-4bf9-8ff4-106ea4150c2f),
  « UXC PDS Mic 42 » (452fca0d-0c30-4096-ab99-db6b7b66207a, pas encore accepté). Ne touche à aucune autre donnée. Tes ajouts : préfixe « UXD ».
- SQL en lecture seule (`docker exec supabase_db_PDS_OS psql -U postgres -At -c "select …"`). Jamais d'écriture en base, ni de code modifié.
- PO ne répond pas en local : ne pas le tester. Avant de dire « cassé », réessaie avec un locator précis et regarde une capture (6 au plus).
- Chaque commande finit en une minute. Écris ton rapport au fil de l'eau : tableau | Point | Résultat (marche / cassé / gênant) | Ce que j'ai fait |
  Ce qui s'est passé | URL |, puis ce que tu n'as pas pu jouer. Distingue vérifié et supposé. Réponse finale en 12 lignes.

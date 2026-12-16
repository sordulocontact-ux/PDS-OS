// PROTO=<fichier> node docs/protos/tests/cadrage-accompagne.cjs (depuis la racine du dépôt) — Cadrage accompagné (12/12/2026,
// réunion Ibé du 09/12, D1 D2 D3) : le Brief de cadrage de PDS Mic 6 en quatre versions (Actuel, v1 Questions, v2 Suivant,
// v3 Une à une, puis trois autres ergonomies : v4 Conversation, v5 Pas à pas, v6 Une page) : compteur, marque PO, puces, manques en rouge à l'envoi, remplissage carte par carte ou enchaîné, panneau
// une à une, dictée qui remplit trois cartes ; puis le Brief en document (Actuel, Page, Dans la page) : demande de
// modification avec motif, renvoi avec ce qui a changé, validation ; le haut du Brief de sortie du Marketing (Actuel,
// Conversation, Une page) ; 390 px, clair et sombre.
const path = require("path"), os = require("os"), fs = require("fs");
const file = process.env.PROTO || path.resolve(__dirname, "..", "cadrage-accompagne.html");
const out = path.join(os.tmpdir(), "pds-protos", "cadrage-accompagne"); fs.mkdirSync(out, { recursive: true });
const { chromium } = require(process.cwd() + "/node_modules/playwright-core");
const VF = ["a0", "v1", "v2", "v3"], VD = ["d0", "d1", "d2"], VM = ["m0", "m1", "m2"], NEW = ["v4", "v5", "v6"];
const fails = [], log = [];
const check = (ok, msg) => { if (!ok) fails.push(msg); };

(async () => {
  const b = await chromium.launch({ channel: "chrome", headless: true });
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, colorScheme: "dark" });
  const p = await ctx.newPage(); p.setDefaultTimeout(4000);
  const errs = []; p.on("pageerror", e => errs.push(e.message)); p.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
  const tap = async l => { await l.evaluate(el => { if (!el.closest(".pbar")) el.scrollIntoView({ block: "center" }); }); await l.click(); };
  const act = async a => tap(p.locator(`[data-act="${a}"]:visible`).first());
  const ev = f => p.evaluate(f);
  const cnt = sel => p.locator(sel).count();
  const txt = async sel => (await p.locator(sel).first().innerText()).replace(/\s+/g, " ");
  const goto = async m => { await act("menu:goto"); await act("goto:" + m); };
  const as = async r => { await act("menu:as"); await act("as:" + r); };
  const miss = () => ev(() => missing().length);
  const shot = async n => { await ev(() => { const st = document.createElement("style"); st.id = "hb"; st.textContent = ".pbar{display:none!important}.halo{animation:none!important}"; document.head.appendChild(st); }); await p.screenshot({ path: `${out}/${n}.png`, fullPage: true }); await ev(() => document.getElementById("hb").remove()); };
  const fillMeasure = async () => { await p.fill("#e-m0-target", "1000000"); await p.fill("#e-m0-metric", "écoutes cumulées"); await p.fill("#e-m0-period", "les 3 premiers mois"); };

  await p.goto("file://" + file);
  await ev(() => { try { localStorage.clear(); } catch (e) {} });

  // ——— Le Brief à remplir, chaque version ———
  for (const v of VF) {
    const L = VF.indexOf(v);
    await goto("draft"); await act("ver:" + v);
    check(await miss() === 3, `${v}: ${await miss()} manques au départ au lieu de 3`);
    if (L >= 1) {
      check((await txt(".rest")).includes("Reste 3 à compléter"), `${v}: compteur absent`);
      check(await cnt(".view .po") === 4, `${v}: ${await cnt(".view .po")} marques PO au lieu de 4`);
      check(await cnt("#brief-needs .bul li") === 5, `${v}: « Ce qu'il faut produire » pas en puces (D2)`);
      check(await cnt("#brief-budget_envelope .q") === 1 && await cnt("#brief-budget_envelope .ex") === 1, `${v}: la carte vide n'a pas sa question et son exemple`);
      check(await cnt(".fc.ro") === 3, `${v}: les cartes en lecture seule ne se distinguent pas`);
      check(await cnt(".fc.haspen .pen") >= 4, `${v}: pas de crayon au repos sur les cartes modifiables`);
    } else {
      check(await cnt(".rest") === 0 && await cnt(".view .po") === 0 && await cnt(".bul") === 0, `${v}: l'actuel a des ajouts`);
    }
    if (L >= 2) check(await cnt('[data-next="1"]') === 1, `${v}: la prochaine carte n'est pas mise en avant`);
    if (L === 3) check(await cnt('[data-act="walk-open"]') === 1, `${v}: pas de « Répondre une à une »`);
    await shot(`form-${v}-1-depart`);

    // Envoi trop tôt : trois manques en rouge, le focus sur le premier.
    await act("send");
    check(await cnt(".slot.bad") === 3, `${v}: ${await cnt(".slot.bad")} manques en rouge au lieu de 3`);
    check((await txt(".fmsg")).includes("3 informations manquent"), `${v}: pas de compte des manques`);
    check(await ev(() => document.activeElement && document.activeElement.id) === "brief-budget_envelope", `${v}: le focus n'est pas sur le premier manque`);
    await shot(`form-${v}-2-manques`);

    // Une erreur dans une carte : l'objectif vidé, une mesure incomplète.
    await act("open:objective"); await p.fill("#e-v", ""); await act("save");
    check(await cnt("#e-err") === 1, `${v}: objectif vide accepté`); await act("close");
    await act("open:success_criteria"); await p.fill("#e-m0-target", "500000"); await act("save");
    check(await cnt('[aria-invalid="true"]') === 2, `${v}: mesure incomplète acceptée`);
    if (L >= 1) check(await ev(() => document.querySelector("#e-m0-metric").placeholder) === "Ex. streams", `${v}: pas d'exemple sur Mesure`);
    await act("close");

    if (L <= 1) {
      await act("open:budget_envelope"); await p.fill("#e-v", "30000"); await act("save");
      await act("open:success_criteria"); await fillMeasure(); await act("save");
      await act("open:main_priority"); await p.fill("#e-v", "Un clip par son, le jour de sa sortie"); await act("save");
    } else if (L === 2) {
      await act("open:budget_envelope"); await p.fill("#e-v", "30000");
      check((await txt('[data-editor] [data-act="save"]')).includes("Suivant"), `${v}: pas de « Suivant »`);
      await act("save");
      check(await cnt('[data-editor="success_criteria"]') === 1, `${v}: « Suivant » n'ouvre pas la carte vide suivante`);
      await fillMeasure(); await act("save");
      check(await cnt('[data-editor="main_priority"]') === 1, `${v}: la troisième carte ne s'ouvre pas`);
      check((await txt('[data-editor] [data-act="save"]')).includes("Enregistrer"), `${v}: la dernière carte dit encore « Suivant »`);
      await p.fill("#e-v", "Un clip par son, le jour de sa sortie"); await act("save");
      check(await ev(() => document.activeElement && document.activeElement.id) === "send", `${v}: le focus ne va pas à l'envoi`);
    } else {
      await act("walk-open");
      check(await cnt(".aside") === 1, `${v}: le panneau ne s'ouvre pas`);
      const steps = await ev(() => S.walk.length); check(steps === 7, `${v}: ${steps} questions au lieu de 7 (3 à remplir, 4 de PO)`);
      check((await txt('[data-act="walk-next"]')) === "C'est juste", `${v}: une proposition de PO ne se confirme pas d'un geste`);
      await act("walk-next");
      await p.fill("#e-v", "30000");
      check((await txt("#pv-budget_envelope")).includes("30 000"), `${v}: la carte ne suit pas la saisie`);
      await act("walk-next"); await act("walk-next"); // contraintes : c'est juste
      await p.fill("#e-v", "Faire connaître les trois voix invitées de PDS en France et en Belgique");
      check((await txt('[data-act="walk-next"]')) === "Suivant", `${v}: une proposition corrigée dit encore « C'est juste »`);
      await act("walk-next");
      await fillMeasure(); await act("walk-next");
      await p.fill("#e-v", "Un clip par son, le jour de sa sortie"); await act("walk-next");
      check((await txt('[data-act="walk-next"]')) === "C'est juste", `${v}: la dernière proposition n'est pas à confirmer`);
      await shot(`form-${v}-3-panneau`);
      await act("walk-next");
      check(await cnt(".aside") === 0, `${v}: le panneau reste ouvert à la fin`);
      check(await cnt(".view .po") === 0, `${v}: des marques PO restent après la vérification`);
      check(await ev(() => S.src.objective.text) === "Modifié par Lina Haddad", `${v}: l'objectif corrigé ne dit pas « Modifié par »`);
    }
    check(await miss() === 0, `${v}: ${await miss()} manques après remplissage`);
    if (L >= 1) check(await cnt(".rest") === 0, `${v}: le compteur reste à zéro`);
    await shot(`form-${v}-4-rempli`);
    await act("send");
    check((await txt(".result")).includes("Brief envoyé en validation"), `${v}: envoi`);
    log.push(`${v}: rempli et envoyé`);
  }

  // ——— Dicter : PO remplit plusieurs cartes d'un coup ———
  for (const v of VF) {
    const L = VF.indexOf(v);
    await goto("draft"); await act("ver:" + v);
    await act("notes-open"); await act("notes-fill");
    check((await cnt("#dict .err")) === 1, `${v}: notes vides acceptées`);
    await act("mic"); await p.waitForFunction(() => !S.listening, null, { timeout: 8000 });
    check((await p.inputValue("#notes")).includes("30 000 euros"), `${v}: la dictée n'écrit rien`);
    await act("notes-fill"); await p.waitForFunction(() => S.notes === null, null, { timeout: 3000 });
    check(await miss() === 0, `${v}: la dictée laisse ${await miss()} manques`);
    check((await txt(".toast")).includes("3 lignes remplies"), `${v}: pas de « 3 lignes remplies »`);
    if (L >= 1) check(await cnt(".view .po") === 7, `${v}: ${await cnt(".view .po")} marques PO après la dictée au lieu de 7`);
    await shot(`form-${v}-5-dictee`);
  }

  // ——— v4 · Conversation : récapitulatif de PO, une question à la fois, « Je ne sais pas encore », envoi refusé puis réussi ———
  await goto("draft"); await act("ver:v4");
  check((await txt(".th-head")).includes("Reste 3 questions"), "v4: pas de « Reste 3 questions »");
  check(await cnt(".recap button.rl") === 4, `v4: ${await cnt(".recap button.rl")} lignes au récapitulatif au lieu de 4`);
  check(await cnt(".bcol .po") === 4, "v4: le Brief à côté ne marque pas ce que PO a rempli");
  check(await cnt(".view .fc:not(.open)") === 0, "v4: encore des cartes");
  await shot("form-v4-1-recap");
  await act("ropen:objective"); await p.fill("#e-v", "Faire connaître les trois voix invitées de PDS en France"); await act("save");
  check(await ev(() => S.src.objective.text) === "Modifié par Lina Haddad", "v4: la correction au récapitulatif ne dit pas « Modifié par »");
  await act("cv-ok");
  check(await cnt(".bcol .po") === 0, "v4: « Oui, c'est ça » ne confirme pas le récapitulatif");
  check((await txt(".msg.now .qtitle")).includes("enveloppe"), "v4: la première question n'est pas le budget");
  await act("cv-answer"); check(await cnt("#e-err") === 1, "v4: réponse vide acceptée");
  await p.fill("#e-v", "30000"); await act("cv-answer");
  check((await txt(".msg.now .qtitle")).includes("réussi"), "v4: pas de question suivante");
  check(await ev(() => document.activeElement && document.activeElement.id) === "e-m0-target", "v4: le focus ne va pas à la réponse suivante");
  await act("cv-skip");
  check((await txt(".msg.now .qtitle")).includes("primer"), "v4: « Je ne sais pas encore » ne passe pas");
  await p.fill("#e-v", "Un clip par son, le jour de sa sortie"); await p.press("#e-v", "Enter");
  check(await cnt('.msg.now #send') === 1, "v4: pas d'« Envoyer » à la fin");
  await act("send");
  check((await txt(".thread")).includes("Il manque encore critère de réussite"), "v4: l'envoi incomplet n'est pas dit par PO");
  check((await txt(".msg.now .qtitle")).includes("réussi"), "v4: PO ne repose pas la question manquante");
  await fillMeasure(); await act("cv-answer");
  await act("open:main_priority"); await p.fill("#e-v", "Tenir la date, quitte à réduire le dispositif"); await act("save");
  check((await txt("#brief-main_priority")).includes("Tenir la date"), "v4: une ligne du Brief ne se corrige pas d'un clic");
  await shot("form-v4-2-fini");
  await act("send"); check((await txt(".result")).includes("Brief envoyé en validation"), "v4: envoi");
  await goto("draft"); await act("ver:v4"); await act("cv-ok"); await act("cv-mic");
  await p.waitForFunction(() => !S.conv.listening, null, { timeout: 8000 });
  check(await miss() === 0, `v4: la dictée laisse ${await miss()} questions`);
  check((await txt(".thread")).includes("J'ai noté 3 réponses"), "v4: PO ne dit pas ce qu'il a noté");
  check(await cnt(".msg.now #send") === 1, "v4: PO ne saute pas les questions répondues");
  await shot("form-v4-3-dictee");
  log.push("v4: récapitulatif, questions, envoi, dictée");

  // ——— v5 · Pas à pas : trois écrans, « Continuer » refuse un manque, relire en document, envoyer ———
  await goto("draft"); await act("ver:v5");
  check(await cnt(".wbar li") === 4, "v5: pas quatre étapes");
  check(await cnt("#q-target_date .po") === 1, "v5: la date de PO n'est pas marquée");
  check(await cnt(".view .fc") === 0, "v5: encore des cartes");
  await shot("form-v5-1-projet");
  await act("wnext");
  check(await cnt("#q-budget_envelope.bad") === 1, "v5: « Continuer » laisse passer le budget vide");
  check(await ev(() => document.activeElement && document.activeElement.id) === "f-budget_envelope", "v5: focus pas sur le budget");
  await p.fill("#f-budget_envelope", "30000");
  check(await cnt("#q-budget_envelope.bad") === 0, "v5: le rouge reste après correction");
  await act("wnext");
  check(await cnt("#q-objective") === 1, "v5: pas d'écran L'objectif");
  await act("wnext"); check(await cnt(".qf.bad") === 2, `v5: ${await cnt(".qf.bad")} manques sur L'objectif au lieu de 2`);
  await p.fill("#f-m0-target", "1000000"); await p.fill("#f-m0-metric", "écoutes cumulées"); await p.fill("#f-m0-period", "les 3 premiers mois");
  await p.fill("#f-main_priority", "Un clip par son, le jour de sa sortie");
  await act("wnext"); await act("fmember:nadia"); await act("wnext");
  check(await cnt(".viewer .paper") === 1, "v5: le dernier écran n'est pas le Brief en document");
  await shot("form-v5-2-relire");
  await act("send"); check((await txt(".result")).includes("Brief envoyé en validation"), "v5: envoi");
  await goto("draft"); await act("ver:v5"); await act("notes-open"); await act("mic");
  await p.waitForFunction(() => !S.listening, null, { timeout: 8000 }); await act("notes-fill");
  await p.waitForFunction(() => S.notes === null, null, { timeout: 3000 });
  check(await miss() === 0, "v5: la dictée ne remplit pas les autres écrans");
  check(await ev(() => document.getElementById("f-budget_envelope").value.replace(/\s/g, " ")) === "30 000", "v5: le budget dicté n'est pas dans le champ");
  log.push("v5: trois écrans, relire, envoyer, dictée");

  // ——— v6 · Une page : questions en clair, sommaire collant, manques en rouge, dictée ———
  await goto("draft"); await act("ver:v6");
  check(await cnt(".op-toc .toc-it") === 3, "v6: pas de sommaire");
  check((await txt(".op-toc")).includes("1 à compléter") && (await txt(".op-toc")).includes("2 à compléter"), "v6: le sommaire ne dit pas ce qui reste");
  check(await cnt(".view .fc") === 0 && await cnt(".qf") >= 9, "v6: pas un formulaire en une colonne");
  check(await cnt(".qf .po") === 4, `v6: ${await cnt(".qf .po")} réponses de PO marquées au lieu de 4`);
  await shot("form-v6-1-depart");
  await act("send");
  check(await cnt(".qf.bad") === 3, `v6: ${await cnt(".qf.bad")} manques en rouge au lieu de 3`);
  check(await ev(() => document.activeElement && document.activeElement.id) === "f-budget_envelope", "v6: focus pas sur le budget");
  await shot("form-v6-2-manques");
  await p.fill("#f-budget_envelope", "30000");
  check(await cnt(".qf.bad") === 2, "v6: le budget reste rouge");
  check(!(await txt(".op-toc")).includes("1 à compléter"), "v6: le sommaire ne suit pas");
  await p.fill("#f-m0-target", "1000000"); await p.fill("#f-m0-metric", "écoutes cumulées"); await p.fill("#f-m0-period", "les 3 premiers mois");
  await p.fill("#f-main_priority", "Un clip par son, le jour de sa sortie");
  await p.fill("#f-objective", "Faire connaître les trois voix invitées de PDS en France");
  check(await cnt("#p-objective") === 0, "v6: la marque PO reste sur une réponse corrigée");
  check(await miss() === 0, "v6: des manques restent");
  await shot("form-v6-3-rempli");
  await act("send"); check((await txt(".result")).includes("Brief envoyé en validation"), "v6: envoi");
  await goto("draft"); await act("ver:v6"); await act("notes-open"); await act("mic");
  await p.waitForFunction(() => !S.listening, null, { timeout: 8000 }); await act("notes-fill");
  await p.waitForFunction(() => S.notes === null, null, { timeout: 3000 });
  check(await miss() === 0, "v6: la dictée ne remplit pas tout");
  check(await cnt(".qf .po") === 7, `v6: ${await cnt(".qf .po")} réponses de PO après dictée au lieu de 7`);
  await shot("form-v6-4-dictee");
  log.push("v6: une page, sommaire, envoi, dictée");

  // ——— Marketing : le haut du Brief de sortie, Actuel, Conversation, Une page ———
  for (const m of VM) {
    await goto("mk"); await act("ver:" + m);
    check(await miss() === 1, `${m}: ${await miss()} manques au lieu de 1 (Public)`);
    check(await cnt(".board .lane") === 4, `${m}: le rétroplanning n'a pas ses quatre sorties`);
    await shot(`mk-${m}-1-depart`);
    if (m === "m0") {
      await act("mk-send"); check(await cnt(".slot.bad") === 1, "m0: le public manquant n'est pas rouge");
      await act("open:audiences"); await p.fill("#e-v", "Les 18-25 ans, rap et pop urbaine"); await act("save");
    } else if (m === "m1") {
      check(await cnt(".recap button.rl") === 1, "m1: le positionnement de PO n'est pas à confirmer");
      await act("cv-ok");
      check((await txt(".msg.now .qtitle")).includes("s'adresse"), "m1: pas de question sur le public");
      await p.fill("#e-v", "Les 18-25 ans, rap et pop urbaine"); await act("cv-answer");
      check(await cnt(".msg.now #send") === 1, "m1: pas d'envoi à la fin");
    } else {
      check(await cnt(".op-toc .toc-it") === 3, "m2: le sommaire n'a pas ses trois parties");
      await act("mk-send"); check(await cnt(".qf.bad") === 1, "m2: le public manquant n'est pas rouge");
      await p.fill("#f-audiences", "Les 18-25 ans, rap et pop urbaine");
    }
    await shot(`mk-${m}-2-rempli`);
    await act("mk-send"); check((await txt(".result")).includes("Brief envoyé"), `${m}: envoi`);
    log.push(`${m}: rempli et envoyé`);
  }
  await goto("mk"); await act("ver:m1"); await act("cv-ok"); await act("cv-mic");
  await p.waitForFunction(() => !S.conv.listening, null, { timeout: 8000 });
  check(await miss() === 0, "m1: la dictée ne remplit pas le public");

  // ——— Le Brief en document, chaque gabarit ———
  for (const d of VD) {
    await goto("sent"); await act("ver:" + d);
    if (d !== "d0") check(await cnt(".view .paper") >= 1, `${d}: pas de page`);
    if (d === "d2") check(await cnt(".mini .paper") === 1, `${d}: pas d'aperçu du PDF`);
    check(await cnt(".view textarea, .view input") === 0, `${d}: Claire voit des champs`);
    check(await cnt('[data-act="validate"]') === 1, `${d}: pas de « Valider le Brief »`);
    if (d !== "d0") check((await txt(".paper .p-ul")).length > 0 && await cnt(".paper .p-ul li") >= 5, `${d}: la page n'a pas ses puces`);
    await shot(`doc-${d}-1-claire`);
    await act("alt"); await act("altgo");
    check(await cnt("#why[aria-invalid=\"true\"]") === 1, `${d}: motif vide accepté`);
    await p.fill("#why", "Le budget doit inclure les trois clips : passe-le à 32 000 € HT."); await act("altgo");
    check((await txt(".result")).includes("Modification demandée"), `${d}: demande de modification`);
    await as("cp"); await act("ver:a0");
    check(await cnt(".note") === 1, `${d}: Lina ne voit pas la demande`);
    check((await txt("#send")).includes("Renvoyer"), `${d}: pas de « Renvoyer »`);
    await act("open:budget_envelope"); await p.fill("#e-v", "32000"); await act("save"); await act("send");
    await as("dg");
    check((await txt(".chg")).includes("Budget 30 000 € HT → 32 000 € HT"), `${d}: ce qui a changé n'est pas dit`);
    check((await txt(".view")).includes("version 2"), `${d}: pas de version 2`);
    await shot(`doc-${d}-2-version2`);
    await act("validate");
    check((await txt(".result")).includes("Brief validé"), `${d}: validation`);
    check(await cnt(".badge.ok") === 1, `${d}: l'état ne dit pas « Brief validé »`);
    log.push(`${d}: modification, renvoi, validation`);
  }

  // ——— Clair ———
  await ev(() => document.documentElement.setAttribute("data-theme", "light"));
  await goto("draft"); await act("ver:v2"); await shot("clair-form-v2");
  await goto("sent"); await act("ver:d1"); await shot("clair-doc-d1");
  for (const v of NEW) { await goto("draft"); await act("ver:" + v); await shot(`clair-form-${v}`); }
  await goto("mk"); await act("ver:m2"); await shot("clair-mk-m2");
  await ev(() => document.documentElement.removeAttribute("data-theme"));

  // ——— Téléphone, 390 px ———
  await p.setViewportSize({ width: 390, height: 844 });
  for (const v of VF) {
    await goto("draft"); await act("ver:" + v);
    const w = await ev(() => document.documentElement.scrollWidth); check(w <= 390, `mobile ${v}: scrollWidth ${w}`);
    await act("open:success_criteria");
    const w2 = await ev(() => document.documentElement.scrollWidth); check(w2 <= 390, `mobile ${v} carte ouverte: scrollWidth ${w2}`);
    await act("close");
    await shot(`mobile-form-${v}`);
    if (v === "v3") { await act("walk-open"); check(await cnt(".aside") === 1, "mobile v3: pas de panneau"); const w3 = await ev(() => document.documentElement.scrollWidth); check(w3 <= 390, `mobile v3 panneau: ${w3}`); await shot("mobile-form-v3-panneau"); await act("walk-close"); }
    log.push(`mobile ${v}: ${w}`);
  }
  for (const v of NEW) {
    await goto("draft"); await act("ver:" + v);
    const w = await ev(() => document.documentElement.scrollWidth); check(w <= 390, `mobile ${v}: scrollWidth ${w}`);
    if (v === "v4") { await act("cv-ok"); await act("open:success_criteria"); const w2 = await ev(() => document.documentElement.scrollWidth); check(w2 <= 390, `mobile v4 ligne ouverte: ${w2}`); await act("close"); }
    if (v === "v5") { await act("wgo:3"); const w2 = await ev(() => document.documentElement.scrollWidth); check(w2 <= 390, `mobile v5 relire: ${w2}`); await act("wgo:1"); }
    await shot(`mobile-form-${v}`); log.push(`mobile ${v}: ${w}`);
  }
  for (const m of VM) {
    await goto("mk"); await act("ver:" + m);
    const w = await ev(() => document.documentElement.scrollWidth); check(w <= 390, `mobile ${m}: scrollWidth ${w}`);
    await shot(`mobile-mk-${m}`); log.push(`mobile ${m}: ${w}`);
  }
  for (const d of VD) {
    await goto("sent"); await act("ver:" + d);
    const w = await ev(() => document.documentElement.scrollWidth); check(w <= 390, `mobile ${d}: scrollWidth ${w}`);
    await shot(`mobile-doc-${d}`); log.push(`mobile ${d}: ${w}`);
  }

  console.log(log.join("\n"));
  console.log("captures:", out);
  console.log("fails:", fails);
  console.log("errors:", errs);
  await b.close();
  process.exit(fails.length || errs.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });

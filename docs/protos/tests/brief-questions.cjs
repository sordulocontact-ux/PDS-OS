// PROTO=<fichier> node docs/protos/tests/brief-questions.cjs (depuis la racine du dépôt) — Questions des briefs (14/12/2026,
// retour de Sacha sur « cadrage-accompagne » et Ibé D1 D10) : huit façons de répondre (1 Panneau de PO, 2 Plein écran,
// 3 Messages, 4 Parlez, 5 Tuiles, 6 Liste à cocher, 7 Oui ou non, 8 Phrase à compléter) × deux briefs (Cadrage, Marketing).
// Chacune jouée jusqu'à l'envoi : ce que PO a compris confirmé d'un geste, une question passée, l'envoi refusé tant qu'il
// manque une réponse (retour sur la question, en rouge), puis envoyé. Bureau en sombre, 390 px en clair, aucune erreur.
const path = require("path"), os = require("os"), fs = require("fs");
const file = process.env.PROTO || path.resolve(__dirname, "..", "brief-questions.html");
const out = path.join(os.tmpdir(), "pds-protos", "brief-questions"); fs.mkdirSync(out, { recursive: true });
const { chromium } = require(process.cwd() + "/node_modules/playwright-core");
const VERS = ["v1", "v2", "v3", "v4", "v5", "v6", "v7", "v8", "v9", "v10", "v11", "v12", "v13"], BRIEFS = ["cad", "mk"];
const FIRST = { v1: ".qp .qt", v2: ".fs-qt", v3: ".bub .qt", v4: ".mic-big", v5: ".fs-qt", v6: ".cl-r.open .qt", v7: ".pt.cur", v8: ".pop .qt", v9: ".cp .cp-q", v10: ".qq-t", v11: ".qq-t", v12: ".cp .cp-q", v13: ".cp .cp-q" };
const fails = [], log = [];
const check = (ok, msg) => { if (!ok) fails.push(msg); };

async function run(ctx, tag){
  const p = await ctx.newPage(); p.setDefaultTimeout(4000);
  const errs = []; p.on("pageerror", e => errs.push(e.message)); p.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
  const ev = f => p.evaluate(f);
  const act = async a => { const l = p.locator(`[data-act="${a}"]:visible`).first(); await l.evaluate(el => { if (!el.closest(".pbar")) el.scrollIntoView({ block: "center" }); }); await l.click(); };
  const shot = async n => { await ev(() => { window.scrollTo(0, 0); const st = document.createElement("style"); st.id = "hb"; st.textContent = ".pbar{display:none!important}*{animation:none!important;transition:none!important}"; document.head.appendChild(st); }); await p.screenshot({ path: `${out}/${tag}-${n}.png`, fullPage: true }); await ev(() => document.getElementById("hb").remove()); };
  // La 9 se regarde comme une conversation : l'écran tel qu'on le voit, le fil défilé jusqu'au panneau.
  const shot9 = async n => { await ev(() => { window.scrollTo(0, document.body.scrollHeight); const st = document.createElement("style"); st.id = "hb"; st.textContent = ".pbar{display:none!important}*{animation:none!important;transition:none!important}"; document.head.appendChild(st); }); await p.screenshot({ path: `${out}/${tag}-${n}.png` }); await ev(() => document.getElementById("hb").remove()); };
  const S_idx = s => s.idx;
  const state = () => ev(() => { const q = S.cur ? Q(S.cur) : null; return { idx: S.qlist.indexOf(S.cur), cur: S.cur, done: S.done, sent: S.sent, type: q && q.type, req: q && q.req, po: q ? isPO(q) : false, fix: !!(S.D && S.D.fix), has: q ? valOf(q) !== undefined : false, phase: S.v4.phase, err: S.err, miss: missing().map(m => m.id) }; });
  const width = () => ev(() => document.documentElement.scrollWidth);
  await p.goto("file://" + file);
  await ev(() => { try { localStorage.clear(); } catch (e) {} });

  let firstEnter = false;
  async function answer(v, s){
    if (v === "v7" && s.has && !s.fix) return act("yes");
    if (v === "v7" && !s.req && !s.fix) return act("yes");
    if (s.po && !s.fix){ if (v === "v11" && !firstEnter){ firstEnter = true; return p.keyboard.press("Enter"); } return act(["v2","v5","v10","v11"].includes(v) ? "ok" : "yes"); }
    switch (s.type){
      case "money":
        if (v === "v5" || (v === "v10" && tag === "mobile")){ for (const k of ["3", "0", "000"]) await act("key:" + k); check((await p.innerText("#pad-d")).includes("30 000"), `${tag} ${v}: le pavé n'écrit pas 30 000`); }
        else await p.fill("#w-n", "30000");
        return act("ok");
      case "measure":
        if (v === "v5" || (v === "v10" && tag === "mobile")){ for (const k of ["1", "000", "000"]) await act("key:" + k); }
        else await p.fill("#w-n", "1000000");
        await act("what:0"); await act("per:1"); return act("ok");
      case "choice": await act("pick:0"); if (["v2","v5","v10","v11"].includes(v)) await act("ok"); return;
      case "person": await act("pick:karim"); if (["v2","v5","v10","v11"].includes(v)) await act("ok"); return;
      case "text": await p.fill("#w-text", "Les 18-25 ans qui écoutent du rap, sur TikTok d'abord"); return act("ok");
      case "list": case "deadlines": if (v === "v5" || v === "v10"){ await act("sel:none"); return act("ok"); } return act("none");
      case "date": await p.fill("#w-date", "2027-02-26"); return act("ok");
    }
  }

  for (const brief of BRIEFS){
    const target = brief === "cad" ? "money" : "who";
    for (const v of VERS){
      const T = `${tag} ${brief} ${v}`;
      try {
      await act("menu"); await act("brief:" + brief); await act("menu"); await act("ver:" + v);
      check(await p.locator(FIRST[v]).first().isVisible(), `${T}: la question n'est pas visible à l'ouverture (${FIRST[v]})`);
      check(await width() <= (tag === "mobile" ? 390 : 1280), `${T}: défilement horizontal au départ (${await width()})`);
      await (v === "v9" || v === "v12" || v === "v13" ? shot9 : shot)(`${brief}-${v}-1-depart`);

      if (v === "v13"){
        const kb = k => p.keyboard.press(k), title = () => p.innerText(".cp .cp-q"), fil = () => p.innerText(".fil"), mob = tag === "mobile";
        const focusTxt = () => ev(() => document.activeElement ? document.activeElement.innerText || document.activeElement.id : "");
        const qn = () => p.locator(".fil .po9.qask").count(), docs = () => p.locator(".fil .doc9").count();
        const vis = async (sel, where) => { const r = await p.evaluate(s => { const e = document.querySelector(s).getBoundingClientRect(); const l = document.querySelector(".fil").lastElementChild.getBoundingClientRect(); return { top: e.top, bottom: e.bottom, w: e.width, h: innerHeight, lb: l.bottom }; }, sel);
          check(r.top >= 52 && r.bottom <= r.h + 1, `${T}: ${sel} dépasse de l'écran (${where})`); return r; };
        const visq = async where => { const r = await p.evaluate(() => { const e = document.querySelector(".cp").getBoundingClientRect(); const l = document.querySelector(".fil").lastElementChild.getBoundingClientRect(); return { top: e.top, bottom: e.bottom, h: innerHeight, lb: l.bottom }; });
          check(r.top >= 52 && r.bottom <= r.h + 1 && r.lb > 60 && r.lb <= r.top + 24, `${T}: la dernière ligne du fil et le panneau ne se voient pas ensemble (${where})`); };
        check((await p.innerText(".cv9 h1")) === (brief === "cad" ? "Brief de cadrage" : "Brief de sortie"), `${T}: pas de titre de page`);
        check((await title()).includes("C'est bien ça"), `${T}: pas « C'est bien ça ? » au départ`);
        check((await fil()).includes(brief === "cad" ? "Il me manque quatre réponses" : "Il me manque une réponse"), `${T}: le compte de PO est faux`);
        await visq("récapitulatif");
        if (brief === "cad"){
          await kb("2"); await kb("3");
          check((await title()).includes("obtenir") && (await focusTxt()).includes("Faire connaître"), `${T}: la question corrigée n'a pas la réponse actuelle en tête`);
          await p.fill("#c9-in", "Faire découvrir les trois invités de PDS"); await p.press("#c9-in", "Enter");
          check((await p.innerText("#rc9-goal")).toLowerCase().includes("faire découvrir") && (await p.innerText("#rc9-goal")).includes("modifié"), `${T}: la ligne du récapitulatif n'est pas mise à jour à sa place`);
          check(await p.locator(".fil .bub9").count() === 0, `${T}: une correction du récapitulatif ajoute des bulles`);
          check((await title()).includes("Le reste est juste"), `${T}: pas de retour au récapitulatif`);
          await shot9(`${brief}-${v}-2-recap-modifie`);
          await kb("Enter");
          check((await title()).includes("argent") && (await p.innerText(".cp-n")).includes("1 sur 4"), `${T}: pas l'argent en 1 sur 4`);
          await kb("Escape"); check((await fil()).includes("Je passe"), `${T}: Échap ne passe pas`);
          check((await title()).includes("réussi") && (await p.innerText(".cp-n")).includes("2 sur 4") && await p.locator(".cp .c13s").count() === 1, `${T}: la mesure n'a pas son repère d'étape`);
          await kb("1"); check((await title()).includes("Combien d'écoutes") && (await p.innerText(".cp-n")).includes("2 sur 4"), `${T}: l'étape 2 change le compteur`);
          await p.fill("#c9-in", "1000000"); await p.press("#c9-in", "Enter");
          check((await title()).includes("combien de temps"), `${T}: pas l'étape de la durée`);
          await act("c13sub"); check((await p.inputValue("#c9-in")).replace(/\s/g, "") === "1000000", `${T}: « Étape précédente » perd le chiffre`);
          await shot9(`${brief}-${v}-3-mesure-etape`);
          await p.press("#c9-in", "Enter"); await kb("2");
          check(await p.locator(".fil .po9.qask", { hasText: "réussi" }).count() === 1 && (await p.innerText("#b9-win")).includes("1 000 000 écoutes en 3 mois"), `${T}: la mesure n'est pas une seule question et une seule bulle`);
          await kb("1"); await kb("1");
          check((await fil()).includes("il me manque encore une réponse") && (await title()).includes("argent") && await p.locator(".c13-end").count() === 0, `${T}: l'argent passé n'est pas reposé avant les boutons`);
          await visq("argent reposé"); await shot9(`${brief}-${v}-4-repose`);
          await p.fill("#c9-in", "30000"); await p.press("#c9-in", "Enter");
          check(await p.locator(".cp").count() === 0 && await p.locator(".c13-end #send").count() === 1, `${T}: la fin n'est pas une rangée de boutons`);
          check(await ev(() => document.activeElement && document.activeElement.id === "send"), `${T}: le focus n'est pas sur « Envoyer »`);
          check(await docs() === 1 && (await fil()).includes("Voici le Brief."), `${T}: pas un seul Brief relu`);
          check((await p.innerText("#b9-money")).includes("30 000") && await qn() === 4, `${T}: la bulle de l'argent n'est pas remplacée à sa place`);
          const e = await vis(".c13-end", "fin"); if (mob) check(e.w >= 350, `${T}: la rangée de boutons n'est pas pleine largeur`);
          await shot9(`${brief}-${v}-5-fin`);
          await act("c13mod"); check((await title()).includes("Que voulez-vous modifier"), `${T}: « Modifier » n'ouvre pas la liste`);
          await shot9(`${brief}-${v}-6-modifier`);
          await act("c9row:6"); check((await focusTxt()).includes("Tenir la date"), `${T}: la réponse actuelle n'est pas en tête`);
          await kb("2");
          check((await p.innerText("#b9-first")).includes("Tenir le budget") && await p.locator("#b9-first + .ed9").count() === 1, `${T}: la bulle modifiée n'est pas remplacée avec « modifié »`);
          check(await qn() === 4 && await docs() === 1 && await p.locator(".c13-end").count() === 1, `${T}: le fil se double après « Modifier »`);
          await act("goq:win"); check((await title()).includes("réussi") && (await focusTxt()).includes("écoutes"), `${T}: une ligne du Brief n'ouvre pas la mesure pré-remplie`);
          await kb("Enter"); await p.press("#c9-in", "Enter"); await kb("Enter");
          check(await ev(() => !S.A.win.edited && S.A.win.v.n === 1000000) && await p.locator(".c13-end").count() === 1, `${T}: Entrée trois fois change la mesure`);
          await act("c13mod"); await act("c9pk"); check(await p.locator(".c13-end").count() === 1 && await ev(() => S.A.first.v === "Tenir le budget"), `${T}: « Annuler » ne ramène pas à la fin`);
          await act("c9fix:money"); check((await focusTxt()).includes("30 000"), `${T}: la bulle ne rouvre pas la réponse actuelle`);
          await p.fill("#c9-in", "32000"); await p.press("#c9-in", "Enter");
          check((await p.innerText("#b9-money")).includes("32 000") && await qn() === 4 && await docs() === 1, `${T}: bulle touchée : fil doublé ou pas à jour`);
          await act("c13mod"); await act("c9row:5"); await p.locator(".cp .cp-row", { hasText: "Ajouter une autre mesure" }).click();
          check((await title()).includes("Quelle autre mesure"), `${T}: pas « Ajouter une autre mesure »`);
          await kb("2"); await p.fill("#c9-in", "200000"); await p.press("#c9-in", "Enter"); await kb("1");
          check(await ev(() => Array.isArray(S.A.win.v) && S.A.win.v.length === 2) && await qn() === 4, `${T}: la deuxième mesure n'est pas ajoutée`);
          await shot9(`${brief}-${v}-7-fin-modifiee`);
          await kb("Enter");
        } else {
          await kb("1"); check((await title()).includes("qui s'adresse") && (await p.innerText(".cp-n")).includes("1 sur 1"), `${T}: pas la question du public`);
          await visq("public"); await shot9(`${brief}-${v}-2-question`);
          await kb("Escape"); check((await fil()).includes("Je passe") && (await fil()).includes("il me manque encore une réponse"), `${T}: le public passé n'est pas reposé`);
          await p.fill("#c9-in", "Les 18-25 ans qui écoutent du rap"); await p.press("#c9-in", "Enter");
          check(await p.locator(".c13-end").count() === 1 && await docs() === 1, `${T}: pas de fin en boutons`);
          await act("c9fix:who"); await p.fill("#c9-in", "Les 18-25 ans, TikTok d'abord"); await p.press("#c9-in", "Enter");
          check(await qn() === 1 && await p.locator("#b9-who + .ed9").count() === 1 && await docs() === 1, `${T}: bulle doublée ou sans « modifié »`);
          await shot9(`${brief}-${v}-5-fin`);
          await act("c13send");
        }
        check(await p.locator("#send").count() === 0, `${T}: un bouton d'envoi reste après l'envoi`);
      } else if (v === "v12"){
        const kb = k => p.keyboard.press(k), title = () => p.innerText(".cp .cp-q"), fil = () => p.innerText(".fil"), mob = tag === "mobile";
        const focusN = () => ev(() => document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.n : null);
        // La dernière parole de PO dans le fil et le panneau entier se voient ensemble.
        const both = async where => { const r = await ev(() => { const cp = document.querySelector(".cp").getBoundingClientRect(); const last = document.querySelector(".fil").lastElementChild.getBoundingClientRect(); return { top: cp.top, bottom: cp.bottom, h: innerHeight, lb: last.bottom }; });
          check(r.top >= 52 && r.bottom <= r.h + 1, `${T}: le panneau dépasse de l'écran (${where} : ${Math.round(r.top)}–${Math.round(r.bottom)})`);
          check(r.lb > 60 && r.lb <= r.top + 24, `${T}: la dernière ligne du fil n'est pas visible au-dessus du panneau (${where})`); };
        const ans = () => [...(brief === "cad" ? [] : [])];
        check((await title()).includes("C'est bien ça"), `${T}: le panneau ne commence pas par « C'est bien ça ? »`);
        check(await p.locator(".cp .tile").count() === 2, `${T}: le récapitulatif n'a pas deux tuiles`);
        check(await focusN() === "1", `${T}: la première tuile n'a pas le focus`);
        check(mob ? !(await p.locator(".cp-help").isVisible()) : await p.locator(".cp-help").isVisible(), `${T}: aide clavier ${mob ? "visible à 390 px" : "absente"}`);
        await both("récapitulatif");
        await kb("ArrowRight"); check(await focusN() === "2", `${T}: → ne passe pas à la tuile suivante`); await kb("ArrowLeft"); check(await focusN() === "1", `${T}: ← ne revient pas`);
        await kb("2"); check((await title()).includes("pas juste"), `${T}: « Corriger… » ne demande pas ce qui n'est pas juste`);
        await kb(brief === "cad" ? "3" : "1");
        check((await title()).includes(brief === "cad" ? "obtenir" : "met en avant"), `${T}: la question à corriger ne s'ouvre pas`);
        check(await p.locator('.cp .tile[aria-pressed="true"] small').first().innerText() === "Vous l'avez dit", `${T}: la tuile « Vous l'avez dit » n'est pas choisie`);
        await act("c12t:1"); const fixed = brief === "cad" ? "Faire découvrir les trois invités de PDS" : "Trois invités, une seule nuit";
        await p.fill("#w-text", fixed); await p.press("#w-text", "Enter");
        check((await title()).includes("Le reste est juste"), `${T}: pas de retour au récapitulatif`);
        await kb("Enter");
        if (brief === "cad"){
          check((await title()).includes("argent") && (await p.innerText(".cp-n")).includes("1 sur 4"), `${T}: pas « Combien d'argent ? » 1 sur 4`);
          check((await fil()).includes("Il me manque quatre réponses"), `${T}: PO ne dit pas « quatre réponses »`);
          await both("argent"); await shot9(`${brief}-${v}-2-question`);
          await kb("Escape"); check((await fil()).includes("Je passe"), `${T}: Échap ne passe pas`);
          check((await title()).includes("réussi"), `${T}: pas de question suivante`);
          await both("réussite");
          await kb("1"); check((await title()).includes("Combien d'écoutes"), `${T}: la réussite ne demande pas le chiffre`);
          if (mob){ for (const k of ["1", "000", "000"]) await act("key:" + k); await act("c12p"); } else { await p.fill("#w-n", "1000000"); await p.press("#w-n", "Enter"); }
          check((await title()).includes("combien de temps"), `${T}: la réussite ne demande pas la durée`);
          await kb("2"); check(await ev(() => S.A.win && S.A.win.v.n === 1000000 && S.A.win.v.per === "3 mois"), `${T}: la réussite n'est pas enregistrée`);
          await act("c12t:0");
          check((await title()).includes("prêt avant une date") && (await p.innerText(".cp-n")).includes("4 sur 4"), `${T}: « prêt à temps » n'est pas la dernière question`);
          await act("c12t:1"); await p.fill("#w-r0n", "Le son final"); await p.fill("#w-r0d", "2027-02-05"); await act("c12p");
          check(await ev(() => S.A.ready && S.A.ready.v[0].name === "Le son final"), `${T}: « Oui… » n'enregistre pas ce qui doit être prêt`);
          check((await fil()).includes("il me manque encore une réponse") && (await title()).includes("argent"), `${T}: la question passée n'est pas reposée`);
          if (mob){ await act("c12p"); check(await p.locator(".keys").isVisible() && !(await p.locator("#w-n").isVisible()), `${T}: pas le pavé à 390 px`); }
          else { check(await p.locator("#w-n").isVisible() && !(await p.locator(".keys").isVisible()), `${T}: pas un simple champ sur ordinateur`); await p.press("#w-n", "Enter"); }
          check(await p.locator(".cp #cp-err").count() === 1, `${T}: montant vide accepté`);
          await shot9(`${brief}-${v}-3-repose`);
          if (mob){ for (const k of ["3", "0", "000"]) await act("key:" + k); await act("c12p"); } else { await p.fill("#w-n", "30000"); await p.press("#w-n", "Enter"); }
          check((await title()).includes("On l'envoie") && await p.locator(".fil .doc9 .doc").count() === 1, `${T}: pas de fin avec le Brief relu`);
          check(!(await p.innerText(".cp")).includes("Ajouter") && await p.locator("#d-sound").count() === 0, `${T}: encore un « Ajouter » ou une ligne vide pour le son`);
          await kb("2"); await act("c12t:7"); check((await title()).includes("fabriquer"), `${T}: pas la question de ce qu'il faut fabriquer`);
          await both("neuf tuiles");
          await act("c12t:2"); check(await p.locator('.cp .tile[data-n="3"][aria-pressed="true"]').count() === 1, `${T}: la tuile ne se coche pas`);
          check((await p.innerText("#c12-p")).includes("Valider (5)"), `${T}: pas « Valider (5) »`);
          await shot9(`${brief}-${v}-4-coches`);
          await act("c12p"); check(await ev(() => S.A.make.v.includes("Une pochette")), `${T}: « Valider » n'enregistre pas`);
          await act("c9fix:money"); check((await title()).includes("argent"), `${T}: toucher la bulle ne rouvre pas la question`); await kb("Escape");
          await act("c9close"); check(await p.locator(".cp-resume").isVisible(), `${T}: la croix ne réduit pas le panneau`); await act("c9open");
          await shot9(`${brief}-${v}-5-pret`);
          await kb("Enter");
        } else {
          check((await title()).includes("qui s'adresse"), `${T}: pas la question du public`);
          await both("public"); await shot9(`${brief}-${v}-2-question`);
          await kb("Escape"); check((await fil()).includes("il me manque encore une réponse"), `${T}: PO ne repose pas la question passée`);
          await p.fill("#w-text", "Les 18-25 ans qui écoutent du rap"); await p.press("#w-text", "Enter");
          check((await title()).includes("On l'envoie"), `${T}: pas de fin`);
          check(await ev(() => S.A.angle.v === "Trois invités, une seule nuit"), `${T}: correction perdue`);
          await shot9(`${brief}-${v}-5-pret`);
          await kb("Enter");
        }
      } else if (v === "v9"){
        const kb = k => p.keyboard.press(k), title = () => p.innerText(".cp .cp-q"), fil = () => p.innerText(".fil");
        const focusN = () => ev(() => document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.n : null);
        check((await title()).includes("C'est bien ça"), `${T}: le panneau ne commence pas par « C'est bien ça ? »`);
        check((await fil()).includes("Voici ce que j'ai compris"), `${T}: pas de récapitulatif de PO dans le fil`);
        check(await p.locator(".cp .cp-row[data-n]").count() === 2, `${T}: le récapitulatif n'a pas deux réponses`);
        check(await focusN() === "1", `${T}: la première réponse n'a pas le focus`);
        if (tag === "mobile"){
          check(await ev(() => Math.min(...[...document.querySelectorAll(".cp .cp-row")].map(r => r.offsetHeight))) >= 48, `${T}: lignes de moins de 48 px`);
          check(!(await p.locator(".cp-help").isVisible()), `${T}: l'aide clavier reste à 390 px`);
        } else check(await p.locator(".cp-help").isVisible(), `${T}: pas d'aide clavier`);
        await kb("ArrowDown"); check(await focusN() === "2", `${T}: ↓ ne descend pas`); await kb("ArrowUp"); check(await focusN() === "1", `${T}: ↑ ne remonte pas`);
        if (brief === "cad"){
          await kb("Enter");
          check((await title()).includes("argent"), `${T}: « Oui, c'est ça » n'amène pas la question de l'argent`);
          check((await p.innerText(".cp-n")).includes("1 sur 4"), `${T}: pas de « 1 sur 4 »`);
          check((await fil()).includes("Il me manque quatre réponses"), `${T}: PO ne dit pas « quatre réponses »`);
          check((await fil()).includes("Oui, c'est ça"), `${T}: la réponse n'est pas dans le fil`);
          await shot9(`${brief}-${v}-2-question`);
          await kb("Escape");
          check((await fil()).includes("Je passe"), `${T}: Échap ne passe pas`);
          check((await title()).includes("réussi"), `${T}: pas de question suivante`);
          await kb("1"); check((await title()).includes("Combien d'écoutes"), `${T}: la mesure ne demande pas le chiffre`);
          await p.fill("#c9-in", "1000000"); await p.press("#c9-in", "Enter");
          check((await title()).includes("combien de temps"), `${T}: la mesure ne demande pas la durée`);
          await kb("2");
          check(await ev(() => S.A.win && S.A.win.v.n === 1000000 && S.A.win.v.per === "3 mois"), `${T}: la mesure n'est pas enregistrée`);
          await act("c9row:0");
          check((await title()).includes("prêt avant une date"), `${T}: « prêt à temps » n'est pas posée en dernier`);
          await kb("Escape");
          check((await fil()).includes("il me manque encore une réponse"), `${T}: PO ne repose pas la question passée`);
          check((await title()).includes("argent"), `${T}: la question passée n'est pas reposée`);
          await shot9(`${brief}-${v}-3-repose`);
          await p.press("#c9-in", "Enter");
          check(await p.locator(".cp-err").count() === 1, `${T}: réponse vide acceptée`);
          await p.fill("#c9-in", "30000"); await p.press("#c9-in", "Enter");
          check((await title()).includes("On l'envoie"), `${T}: pas de fin`);
          check(await p.locator(".fil .doc9 .doc").count() === 1, `${T}: le Brief relu n'est pas dans le fil`);
          await act("c9fix:money"); check((await title()).includes("argent"), `${T}: toucher la bulle ne rouvre pas la question`);
          await p.fill("#c9-in", "32000"); check((await p.innerText("#c9-pk")) === "Répondre", `${T}: « Passer » ne devient pas « Répondre »`); await act("c9pk");
          check(await ev(() => S.A.money.v === 32000), `${T}: la correction n'est pas enregistrée`);
          await kb("2"); check((await title()).includes("Que voulez-vous corriger"), `${T}: « Corriger quelque chose » n'ouvre pas la liste`);
          await act("c9row:7"); check((await title()).includes("fabriquer"), `${T}: pas la question de ce qu'il faut fabriquer`);
          await act("c9row:2"); check(await p.locator('.cp [data-n="3"][aria-checked="true"]').count() === 1, `${T}: la ligne ne se coche pas`);
          await shot9(`${brief}-${v}-4-coches`);
          await act("c9row:9"); check(await ev(() => S.A.make.v.includes("Une pochette")), `${T}: « Valider » n'enregistre pas`);
          await act("c9close"); check(await p.locator(".cp-resume").isVisible(), `${T}: la croix ne réduit pas le panneau`);
          await shot9(`${brief}-${v}-5-reduit`);
          await act("c9open"); check((await title()).includes("On l'envoie"), `${T}: le panneau ne revient pas`);
          check(!(await p.innerText(".cp")).includes("Ajouter") && await p.locator("#d-sound").count() === 0, `${T}: encore un « Ajouter » ou une ligne vide pour le son`);
          await shot9(`${brief}-${v}-5-pret`);
          await kb("1");
        } else {
          await kb("2"); check((await title()).includes("pas juste"), `${T}: « Corriger… » ne demande pas quoi`);
          await kb("1"); check((await title()).includes("met en avant"), `${T}: pas la question à corriger`);
          await p.fill("#c9-in", "Trois invités, une seule nuit"); await p.press("#c9-in", "Enter");
          check((await title()).includes("Le reste est juste"), `${T}: pas de retour au récapitulatif`);
          await kb("1"); check((await title()).includes("qui s'adresse"), `${T}: pas la question du public`);
          await shot9(`${brief}-${v}-2-question`);
          await kb("Escape"); check((await fil()).includes("il me manque encore une réponse"), `${T}: PO ne repose pas la question passée`);
          await p.fill("#c9-in", "Les 18-25 ans qui écoutent du rap"); await p.press("#c9-in", "Enter");
          check((await title()).includes("On l'envoie"), `${T}: pas de fin`);
          check(await ev(() => S.A.angle.v === "Trois invités, une seule nuit"), `${T}: correction perdue`);
          await shot9(`${brief}-${v}-5-pret`);
          await kb("1");
        }
      } else if (v === "v4"){
        await act("mic");
        await p.waitForFunction(() => S.v4.phase === "done", null, { timeout: 9000 });
        const s = await state();
        check(s.miss.length === (brief === "cad" ? 1 : 0), `${T}: après la dictée, ${s.miss.length} manques`);
        await shot(`${brief}-${v}-2-dicte`);
        if (brief === "cad"){
          check(s.cur === "first", `${T}: PO ne redemande pas « Le plus important »`);
          await act("send"); const s2 = await state();
          check(!!s2.err && !s2.sent, `${T}: envoi incomplet accepté`);
          check(await p.locator(".err-b").count() === 1, `${T}: le manque n'est pas dit en rouge`);
          await act("pick:0");
        }
        await shot(`${brief}-${v}-3-fin`);
        await act("send");
      } else if (v === "v6"){
        await act("send"); const s0 = await state();
        check(!!s0.err && s0.cur === target, `${T}: l'envoi trop tôt n'ouvre pas la première réponse manquante (${s0.cur})`);
        check(await p.locator(".err-b").count() === 1, `${T}: pas de message rouge`);
        await shot(`${brief}-${v}-2-manque`);
        for (let i = 0; i < 20; i++){ const s = await state(); if (s.sent) break; if (!s.cur){ await act("send"); continue; } await answer(v, s); }
      } else {
        if (v === "v10" || v === "v11"){
          const title = () => p.innerText(".qq-t"), recap = () => p.innerText("#qq-recap");
          check((await title()).includes("Voici ce que j'ai compris"), `${T}: le premier écran n'est pas le récapitulatif`);
          check(await p.locator("#qq-recap .rc").last().locator(":scope > li").count() === (brief === "cad" ? 4 : 1), `${T}: le récapitulatif ne liste pas ce que PO a compris`);
          if (brief === "mk") check((await recap()).includes("Décidé au Cadrage"), `${T}: ce qui vient du Cadrage n'est pas dans le récapitulatif`);
          check((await recap()).includes(brief === "cad" ? "Ensuite, quatre questions" : "Ensuite, une question"), `${T}: le récapitulatif ne dit pas la suite`);
          if (v === "v10") await act("rc-fix"); else { await p.keyboard.press("b"); await p.keyboard.press("Enter"); }
          check((await title()).includes("pas juste"), `${T}: « Corriger… » ne demande pas ce qui n'est pas juste`);
          await shot(`${brief}-${v}-1b-corriger`);
          const fixId = brief === "cad" ? "goal" : "angle", fixIdx = brief === "cad" ? 2 : 0, fixed = brief === "cad" ? "Faire découvrir les trois invités de PDS" : "Trois invités, une seule nuit";
          if (v === "v10") await act("goq:" + fixId); else { await p.keyboard.press(String.fromCharCode(97 + fixIdx)); await p.keyboard.press("Enter"); }
          check((await title()).includes(brief === "cad" ? "Que voulez-vous obtenir" : "met en avant"), `${T}: la question à corriger ne s'ouvre pas`);
          if (v === "v10") await act("fix");
          await p.fill("#w-text", fixed);
          if (v === "v10") await act("ok"); else await p.press("#w-text", "Enter");
          check((await title()).includes("Voici ce que j'ai compris") && (await recap()).includes(fixed), `${T}: retour au récapitulatif sans la correction`);
          if (v === "v10") await act("rc-yes"); else await p.keyboard.press("Enter");
          check((await p.innerText(".qp2")).includes(`Question 1 sur ${brief === "cad" ? 4 : 1}`), `${T}: la progression ne compte pas les seules questions sans réponse`);
          await act("prev"); check((await title()).includes("Voici ce que j'ai compris"), `${T}: « Précédente » ne ramène pas au récapitulatif`);
          if (v === "v10") await act("rc-yes"); else await p.keyboard.press("Enter");
          check(await p.evaluate(id => S.A[id].st === "ok", fixId), `${T}: la correction n'est pas gardée`);
        }
        let errChecked = false, steps = 0, midShot = false, addDone = false;
        for (let i = 0; i < 40; i++){
          const s = await state(); if (s.sent) break;
          if (s.done || !s.cur){
            if (!errChecked){
              await shot(`${brief}-${v}-3-relire-incomplet`);
              check(await width() <= (tag === "mobile" ? 390 : 1280), `${T}: défilement horizontal à la relecture (${await width()})`);
              await act("send"); const s2 = await state();
              check(!!s2.err && s2.cur === target && !s2.sent, `${T}: l'envoi incomplet n'est pas refusé sur « ${target} » (${s2.cur}, ${s2.err})`);
              check(await p.locator(".err-b:visible").count() >= 1, `${T}: le manque n'est pas dit en rouge`);
              await shot(`${brief}-${v}-4-manque`);
              errChecked = true; continue;
            }
            if ((v === "v10" || v === "v11") && brief === "cad" && !addDone){
              check(!(await p.innerText(".qq")).includes("Ajouter") && await p.locator("#d-sound").count() === 0, `${T}: encore un « Ajouter » ou une ligne vide pour le son`);
              check(await p.evaluate(() => S.A.ready && S.A.ready.st === "none"), `${T}: « prêt à temps » n'a pas été posée`);
              await act("goq:goal"); check((await p.innerText(".qq-t")).includes("Que voulez-vous obtenir"), `${T}: une ligne du Brief ne rouvre pas sa question`); await act("prev");
              addDone = true; continue;
            }
            await shot(`${brief}-${v}-5-pret`);
            await act("send"); continue;
          }
          if ((v === "v10" || v === "v11") && !s.done && s.cur){
            check(await p.locator('[data-act="away"]').count() === 0, `${T}: une croix de fermeture`);
            check(await p.locator(".rail:visible, .top").count() >= 1, `${T}: pas dans la coquille de l'app`);
            const vis = await ev(() => { window.scrollTo(0, 0); const b = document.getElementById("w-ok"); if (!b) return true; const r = b.getBoundingClientRect(); return r.bottom <= innerHeight && r.top >= 0; });
            check(vis, `${T}: « ${v === "v10" ? "Continuer" : "Suivant"} » hors de l'écran sur « ${s.cur} »`);
            if (S_idx(s) > 0) check(await p.locator('[data-act="prev"]:visible').count() === 1, `${T}: pas de « Précédente » sur « ${s.cur} »`);
            check(await p.locator(".ansc").count() === 0, `${T}: la colonne « Vos réponses » est revenue`);
            if (v === "v10" && s.type === "money") check(await p.locator(tag === "mobile" ? ".keys" : "#w-n").first().isVisible() && !(await p.locator(tag === "mobile" ? "#w-n" : ".keys").first().isVisible()), `${T}: champ ou pavé au mauvais endroit`);
          }
          if (s.cur === target && !errChecked){ await act("later"); continue; }
          await answer(v, s); steps++;
          if (!midShot && steps === 2){ await shot(`${brief}-${v}-2-en-cours`); midShot = true; }
        }
        check(errChecked, `${T}: l'envoi incomplet n'a pas été essayé`);
      }
      const sEnd = await state();
      check(sEnd.sent, `${T}: brief pas envoyé`);
      check((await p.innerText(".result")).includes("envoyé"), `${T}: pas de « … envoyé »`);
      check(await width() <= (tag === "mobile" ? 390 : 1280), `${T}: défilement horizontal après l'envoi (${await width()})`);
      await shot(`${brief}-${v}-6-envoye`);
      log.push(`${T}: envoyé`);
      } catch (e) { fails.push(`${T}: ${e.message.split("\n")[0]} (état ${JSON.stringify(await state())})`); await shot(`${brief}-${v}-ERREUR`); }
    }
  }

  // La direction : rien à faire avant l'envoi, puis valider (ou un motif obligatoire pour demander une modification).
  await act("menu"); await act("brief:cad"); await act("menu"); await act("as:dg");
  check((await p.innerText(".waiting")).includes("En attente de Lina Haddad"), `${tag}: la direction ne voit pas l'attente`);
  await act("menu"); await act("goto:sent");
  await act("alt"); await act("altgo"); check(await p.locator("#why[aria-invalid=true]").count() === 1, `${tag}: demande de modification sans motif acceptée`);
  await act("altno"); await act("validate");
  check((await p.innerText(".result")).includes("Brief validé"), `${tag}: validation`);
  await shot("dg-valide");

  // Échap et clavier : le panneau se replie et revient ; Entrée valide un montant.
  await act("menu"); await act("as:cp"); await act("menu"); await act("goto:draft"); await act("menu"); await act("ver:v1");
  await act("yes"); await p.fill("#w-n", "30000"); await p.press("#w-n", "Enter");
  check(await ev(() => S.A.money && S.A.money.v === 30000), `${tag}: Entrée n'enregistre pas le montant`);
  await p.keyboard.press("Escape"); check(await p.locator(".qp-pill").count() === 1, `${tag}: Échap ne replie pas le panneau`);
  await act("unfold"); check(await p.locator(".qp").count() === 1, `${tag}: le panneau ne revient pas`);

  // La 10 et la 11 dans l'autre thème
  // La 13 : revenir plus tard sur la page, puis l'autre thème.
  await act("menu"); await act("brief:cad"); await act("menu"); await act("ver:v13"); await act("menu"); await act("goto:later");
  check((await p.innerText(".fil")).includes("Oui, c'est ça") && (await p.innerText("#b9-money")).includes("30 000") && (await p.innerText(".cp .cp-q")).includes("réussi") && (await p.innerText(".cp-n")).includes("2 sur 4"), `${tag}: v13 ne reprend pas le parcours là où il en était`);
  await shot9("cad-v13-8-reprise");
  await p.evaluate(t => document.documentElement.setAttribute("data-theme", t), tag === "mobile" ? "dark" : "light"); await shot9("cad-v13-9-autre-theme-question");
  await p.keyboard.press("1"); await p.fill("#c9-in", "1000000"); await p.press("#c9-in", "Enter"); await p.keyboard.press("2"); await p.keyboard.press("1"); await p.keyboard.press("1");
  await shot9("cad-v13-9-autre-theme-fin"); await ev(() => document.documentElement.removeAttribute("data-theme"));
  await act("menu"); await act("ver:v12"); await p.evaluate(t => document.documentElement.setAttribute("data-theme", t), tag === "mobile" ? "dark" : "light"); await shot9("cad-v12-7-autre-theme"); await p.keyboard.press("Enter"); await shot9("cad-v12-8-autre-theme-question"); await ev(() => document.documentElement.removeAttribute("data-theme"));
  for (const v of ["v10", "v11"]){ await act("menu"); await act("ver:" + v); await p.evaluate(t => document.documentElement.setAttribute("data-theme", t), tag === "mobile" ? "dark" : "light"); await shot(`cad-${v}-7-autre-theme`); await ev(() => document.documentElement.removeAttribute("data-theme")); }
  // La 9 dans l'autre thème (bureau en clair, téléphone en sombre).
  await act("menu"); await act("ver:v9");
  await p.evaluate(t => document.documentElement.setAttribute("data-theme", t), tag === "mobile" ? "dark" : "light");
  await shot9("cad-v9-7-autre-theme"); await p.keyboard.press("Enter"); await shot9("cad-v9-8-autre-theme-question");
  await ev(() => document.documentElement.removeAttribute("data-theme"));

  check(errs.length === 0, `${tag}: erreurs ${JSON.stringify(errs)}`);
  log.push(`${tag} errors: ${JSON.stringify(errs)}`);
  await p.close();
}

(async () => {
  const b = await chromium.launch({ channel: "chrome", headless: true });
  const desk = await b.newContext({ viewport: { width: 1280, height: 800 }, colorScheme: "dark" });
  await run(desk, "bureau");
  const mob = await b.newContext({ viewport: { width: 390, height: 844 }, colorScheme: "light" });
  await run(mob, "mobile");
  await b.close();
  console.log(log.join("\n"));
  console.log(fails.length ? "ÉCHECS :\n- " + fails.join("\n- ") : "OK — captures dans " + out);
  process.exit(fails.length ? 1 : 0);
})();

// PROTO=<fichier> node briefs-moins-algo.cjs (depuis la racine du dépôt) — Briefs moins algorithmiques : six intentions
// (Lignes, Rédigé, Document, Cartes, Pas à pas, Planche) sur le Brief de sortie du Marketing (Néons, PDS Mic 5) et sur les
// Questions sur les sons puis la Confirmation du Juridique de PDS Mic 5 : manques en rouge, envoi, demande de modification,
// validation, mobile à 390 px, clair et sombre.
const path = require("path"), os = require("os"), fs = require("fs");
const file = process.env.PROTO || path.resolve(__dirname, "..", "briefs-moins-algo.html");
const out = path.join(os.tmpdir(), "pds-protos", "briefs"); fs.mkdirSync(out, { recursive: true });
const { chromium } = require(process.cwd() + "/node_modules/playwright-core");
const INTS = ["lignes", "redige", "doc", "cartes", "pas", "planche", "planche2", "planche3"];
const log = [], fails = [];
let lastAct = "";
const check = (ok, msg) => { if (!ok) fails.push(msg); };

(async () => {
  const b = await chromium.launch({ channel: "chrome", headless: true });
  const ctx = await b.newContext({ viewport: { width: 1440, height: 1000 }, colorScheme: "dark" });
  const p = await ctx.newPage(); p.setDefaultTimeout(4000);
  const errs = []; p.on("pageerror", e => errs.push(e.message)); p.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
  // Le bouton est amené au milieu de l'écran avant le clic : la barre du proto, fixe en bas, ne le cache pas.
  const tap = async l => { await l.evaluate(el => { if (!el.closest(".pbar")) el.scrollIntoView({ block:"center" }); }); await l.click(); };
  const act = async a => { lastAct = (lastAct.split(" > ").slice(-4).join(" > ") + " > " + a + " (" + (S0.int || "") + ")"); await tap(p.locator(`[data-act="${a}"]`).first()); if (/^zoom/.test(a)) await p.waitForTimeout(320); };
  const S0 = {};
  const actP = async a => tap(p.locator(`[data-act^="${a}"]`).first());
  const has = async a => (await p.locator(`[data-act="${a}"]`).count()) > 0;
  const txt = async sel => (await p.locator(sel).first().innerText()).replace(/\s+/g, " ");
  const flash = async () => (await p.locator(".result").count()) ? txt(".result") : "pas de bandeau";
  const bad = async () => p.locator(".view .err, .view .bad, .view .fmsg").count();
  const ev = f => p.evaluate(f);
  const as = async r => { await act("menu:as"); await act("as:" + r); };
  const goto = async m => { await act("menu:goto"); await act("goto:" + m); };
  const shot = async n => { await ev(() => { const st = document.createElement("style"); st.id = "hb"; st.textContent = ".pbar{display:none!important}.halo{animation:none!important}"; document.head.appendChild(st); scrollTo(0, 0); }); await p.screenshot({ path: `${out}/${n}.png`, fullPage: true }); await ev(() => document.getElementById("hb").remove()); };
  const fillField = async (key, value) => { await act("open:m:" + key); await p.fill("#e-v", value); await act("save"); };

  await p.goto("file://" + file);

  // ——— Marketing, Néons, chaque intention : manques en rouge, remplir, ajouter une action, envoyer, demande de modification, validation ———
  for (const i of INTS.filter(x => !["planche2", "planche3"].includes(x))) {
    S0.int = "m " + i; await goto("mWrite"); await act("int:" + i);
    const pos = "Une nuit en ville, douce et un peu triste, sous les néons", pub = "Les 18-30 ans qui écoutent de la pop urbaine";
    if (i === "pas") {
      await act("pnext"); check(await bad() > 0, `${i}: positionnement vide accepté`);
      await p.fill("#w-pos", pos); await act("pnext"); await p.fill("#w-pub", pub); await act("pnext");
      await act("open:m:act:new"); await act("save"); check(await bad() > 0, `${i}: action sans nom acceptée`);
      await p.fill("#e-name", "Session live"); await act("pick:j:-14"); await p.fill("#e-budget", "800"); await act("save");
      await act("pnext"); await shot(`m-${i}-1-relecture`);
    } else {
      await actP("send:m"); const n = await bad(); check(n >= 2, `${i}: manques non signalés (${n})`);
      log.push(`M ${i} manques: ${(await p.locator(".fmsg").count()) ? await txt(".fmsg") : "?"}`);
      await shot(`m-${i}-1-manques`);
      await fillField("pos", pos); await fillField("pub", pub);
      await actP("open:m:act:new"); await act("save"); check(await bad() > 0, `${i}: action sans nom acceptée`);
      await p.fill("#e-name", "Session live"); await act("pick:j:-14"); await p.fill("#e-budget", "800"); await act("save");
      await act("open:m:env"); await p.fill("#e-v", "26000"); await act("save");
    }
    const nA = await ev(() => S.m.A.length); check(nA === 5, `${i}: ${nA} actions au lieu de 5`);
    check(await ev(() => S.m.src.env) === "Modifié par Lina Haddad" || i === "pas", `${i}: source de l'enveloppe non mise à jour`);
    await actP("send:m"); const f1 = await flash(); check(f1.includes("Brief envoyé"), `${i}: envoi (${f1})`);
    await as("dg"); check(await has("validate"), `${i}: Claire n'a pas « Valider la stratégie »`);
    check(await p.locator(".view textarea, .view input").count() === 0, `${i}: Claire voit des champs`);
    await shot(`m-${i}-2-claire`);
    await act("alt"); await act("altgo"); check(await bad() > 0, `${i}: motif vide accepté`);
    await p.fill("#why", "Ajouter le pitch radio à J-21."); await act("altgo");
    await as("cp"); check((await p.locator(".note").count()) > 0, `${i}: Lina ne voit pas la demande`);
    if (i === "pas") { while (await has("pnext")) await act("pnext"); }
    check((await txt('[data-act="send:m"]')).includes("Renvoyer"), `${i}: pas de « Renvoyer »`);
    await act("send:m"); await as("dg"); await act("validate");
    const f2 = await flash(); check(f2.includes("Stratégie validée"), `${i}: validation (${f2})`);
    log.push(`M ${i}: ${f1} | ${f2}`);
  }

  // ——— Marketing, PDS Mic 5 (les sorties, une voie par sortie sur la planche) ———
  for (const i of ["lignes", "cartes", "planche", "redige"]) {
    await goto("mSent"); await act("proj:mic"); await act("int:" + i);
    const lanes = i === "planche" ? await p.locator(".lane").count() : null;
    if (i === "planche") check(lanes === 4, `mic planche: ${lanes} voies au lieu de 4`);
    await shot(`m-mic-${i}`); log.push(`M mic ${i}: ${i === "planche" ? lanes + " voies" : "ok"}`);
  }
  await act("proj:neons");

  // ——— Juridique, PDS Mic 5, chaque intention ———
  for (const i of INTS) {
    S0.int = "j " + i; await goto("jQ"); await act("int:" + i);
    await shot(`j-${i}-1-questions`);
    if (i === "pas") {
      await actP("open:add:lf"); await act("save"); check(await bad() > 0, `${i}: personne vide acceptée`);
      await act("pick:w:leo"); await act("tog:r:musician"); await act("save");
      await act("pnext"); await act("pnext"); check(await bad() > 0, `${i}: rôle manquant accepté`);
      await act("open:p:dt:sami"); await act("tog:r:arranger"); await act("save"); await act("pnext"); await act("pnext");
      await act("ansgo:reprise:0"); await act("ansgo:publisher:1"); await act("ansgo:agree:0");
      await act("send:q");
    } else {
      await act("send:q"); const n = await bad(); check(n >= 4, `${i}: manques des questions non signalés (${n})`);
      log.push(`J ${i} manques: ${await txt(".fmsg")}`); await shot(`j-${i}-2-manques`);
      await act("open:add:lf"); await act("save"); check((await p.locator(".ed .err").count()) >= 2, `${i}: personne vide acceptée`);
      await act("pick:w:leo"); await act("tog:r:musician"); await act("save");
      await act("open:p:dt:sami"); await act("tog:r:arranger"); await act("save");
      for (const [k, v] of [["reprise", 0], ["publisher", 1], ["agree", 0]]) { if (!(await has(`ans:${k}:${v}`))) await act("open:q:" + k); await act(`ans:${k}:${v}`); }
      await act("send:q");
    }
    check(await ev(() => S.j.st) === "c", `${i}: pas passé à la Confirmation`);
    const sl = await ev(() => slots().map(x => x.key)); check(sl.length === 4, `${i}: ${sl.length} accords à choisir au lieu de 4`);
    if (i === "pas") {
      await act("pnext"); check(await bad() > 0, `${i}: accord vide accepté`);
      await act("natgo:lf:karl:other"); await act("natgo:lf:leo:other"); await act("natgo:dt:sami:instrumental"); await act("natgo:cc:lea:none"); await act("pnext");
      check(await bad() > 0, `${i}: « Pas d'accord » sans motif accepté`);
      await p.fill("#w-why", "Mastering payé à la prestation."); await act("pnext");
    } else {
      await act("send:c"); check(await bad() >= 4, `${i}: accords manquants non signalés`); await shot(`j-${i}-3-confirmation-manques`);
      for (const k of sl) { await act("open:c:" + k); await act(k === "cc:lea" ? "pick:n:none" : "pick:n:other"); await act("save"); }
      check(await ev(() => !S.j.C["cc:lea"]), `${i}: « Pas d'accord » sans motif accepté`);
      await p.fill("#e-why", "Mastering payé à la prestation."); await act("save");
    }
    check((await ev(() => rules()[2][1])) === "Déclarée par l'éditeur", `${i}: SACEM non recalculée`);
    await act("send:c"); const f1 = await flash(); check(f1.includes("Dossier envoyé"), `${i}: envoi du dossier (${f1})`);
    await as("dg"); check(await has("validate"), `${i}: Claire n'a pas « Valider le dossier »`);
    await shot(`j-${i}-4-claire`);
    await act("alt"); await p.fill("#why", "Karl Mixe a une licence, pas un autre accord."); await act("altgo");
    await as("cp"); check((await p.locator(".note").count()) > 0, `${i}: Lina ne voit pas la demande`);
    await act("send:c"); await as("dg"); await act("validate");
    const f2 = await flash(); check(f2.includes("Dossier confirmé"), `${i}: validation (${f2})`);
    log.push(`J ${i}: ${f1} | ${f2}`);
  }

  // ——— Retour aux questions depuis la Confirmation (frise) ———
  await goto("jC"); await act("int:cartes"); await act("jstep:q");
  check((await txt(".crumbs")).includes("Questions"), "frise : pas de retour aux questions");
  await act("send:q"); check((await txt(".crumbs")).includes("Confirmation"), "frise : « Enregistrer » ne ramène pas à la Confirmation");

  // ——— Planche 2 : glisser sur la frise, vers et depuis « À dater », clavier, panneau à droite, ajout par type, suppression ———
  S0.int = "planche2";
  const A = id => ev(`S.m.A.find(a => a.id === "${id}") || null`);
  const snackTxt = async () => (await p.locator(".snack").count()) ? txt(".snack span") : "pas de message";
  const center = async sel => { await p.locator(sel).first().evaluate(el => el.scrollIntoView({ block:"center" })); const b0 = await p.locator(sel).first().boundingBox(); return { x:b0.x + b0.width / 2, y:b0.y + b0.height / 2, w:b0.width }; };
  const dayX = (rel, j) => ev(`(() => { const tr = document.querySelector('.lane2[data-rel="${rel}"] .track').getBoundingClientRect(); return { x:tr.left + bx(${j}), y:tr.top + 30 }; })()`);
  const drag = async (aid, to, mid) => {
    const c = await center("#blk-" + aid); await p.mouse.move(c.x, c.y); await p.mouse.down(); await p.mouse.move(c.x + 12, c.y + 4, { steps:3 });
    const t = await to(c); await p.mouse.move(t.x, t.y, { steps:10 });
    const label = mid ? await txt(".blk2.ghost .s") : null; await p.mouse.up(); return label;
  };
  await goto("mWrite"); await act("int:planche2");
  check(await p.locator(".blk2 .ic svg").count() >= 4, "planche 2 : pas d'icône de type sur les cartes");
  // Un jour à un autre : Clip de J à J-3, la date suit pendant le geste.
  const lab = await drag("a3", async c => { const d = await dayX("neons", -3); return { x:d.x + c.w / 2 - 20, y:d.y }; }, true);
  check(lab && lab.startsWith("J-3 · mer. 02/12"), `planche 2 : libellé pendant le geste (${lab})`);
  check((await A("a3")).j === -3, `planche 2 : Clip à ${(await A("a3")).j} au lieu de J-3`);
  const s1 = await snackTxt(); check(s1.includes("Déplacée à J-3"), `planche 2 : message (${s1})`);
  await act("undo"); check((await A("a3")).j === 0, "planche 2 : « Annuler » ne remet pas le Clip à J");
  // Vers « À dater », puis depuis « À dater » vers la frise.
  await drag("a1", async () => center("#tray2")); check((await A("a1")).j === null, "planche 2 : glisser vers « À dater » sans effet");
  check((await snackTxt()).includes("À dater"), "planche 2 : pas de message après « À dater »");
  await drag("a4", async c => { const d = await dayX("neons", -10); return { x:d.x + c.w / 2 - 20, y:d.y }; });
  check((await A("a4")).j === -10, `planche 2 : depuis « À dater » à ${(await A("a4")).j} au lieu de J-10`);
  log.push(`P2 glisser : ${lab} | ${s1}`); await shot("p2-1-apres-glisser");
  // Clavier : flèche = un jour, Maj + flèche = une semaine ; le focus reste sur la carte.
  await p.locator("#blk-a2").focus(); await p.keyboard.press("ArrowLeft"); check((await A("a2")).j === -8, "planche 2 : flèche gauche");
  await p.keyboard.press("Shift+ArrowLeft"); check((await A("a2")).j === -15, "planche 2 : Maj + flèche");
  check(await ev("document.activeElement.id") === "blk-a2", "planche 2 : le focus quitte la carte après la flèche");
  // Panneau : ouvert au clic, la carte reste marquée, le J-n change la carte en direct, Échap ferme et rend le focus.
  await act("sheet:a2"); check(await p.locator(".sheet").count() === 1, "planche 2 : panneau non ouvert");
  check(await p.locator("#blk-a2.on").count() === 1, "planche 2 : la carte ouverte n'est pas marquée");
  const left0 = await p.locator("#blk-a2").evaluate(el => el.style.left);
  await act("shstep:-1"); await act("shset:j:-14"); check((await A("a2")).j === -14, "planche 2 : J-n du panneau");
  check(await p.locator("#blk-a2").evaluate(el => el.style.left) !== left0, "planche 2 : la carte ne bouge pas avec le panneau");
  await shot("p2-2-panneau");
  await p.keyboard.press("Escape"); check(await p.locator(".sheet").count() === 0, "planche 2 : Échap ne ferme pas");
  check(await ev("document.activeElement.id") === "blk-a2", "planche 2 : le focus ne revient pas à la carte");
  // Ajout par type : vignettes, nom pré-rempli, manque en rouge.
  const n0 = await ev("S.m.A.length");
  await act("shnew"); check(await p.locator(".types.big .ty").count() === 8, "planche 2 : vignettes des types"); await shot("p2-3-types");
  await act("shtype:presse"); check(await p.inputValue("#sh-name") === "Relations presse", "planche 2 : nom non pré-rempli par le type");
  await p.fill("#sh-name", ""); await act("shsave"); check(await p.locator(".sheet .err").count() === 1, "planche 2 : nom vide accepté");
  await p.fill("#sh-name", "Interview radio"); await act("shset:j:-21"); await act("shsave");
  const added = await ev("S.m.A[S.m.A.length - 1]");
  check(await ev("S.m.A.length") === n0 + 1 && added.type === "presse" && added.j === -21, "planche 2 : ajout par type");
  // Suppression, puis « Annuler ».
  await act("sheet:a2"); await act("shdel"); check(!(await A("a2")), "planche 2 : suppression");
  await act("undo"); check(!!(await A("a2")), "planche 2 : « Annuler » ne rend pas l'action");
  // Collectif : glisser vers la voie d'une autre sortie change le « Pour » ; semaine chargée sans recouvrement.
  await goto("mBusy"); await act("int:planche2");
  const ov = await ev(`(() => { const r = [...document.querySelectorAll('.lane2[data-rel="dt"] .blk2')].map(e => e.getBoundingClientRect()); let n = 0; for (let i = 0; i < r.length; i++) for (let k = i + 1; k < r.length; k++) if (r[i].left < r[k].right && r[k].left < r[i].right && r[i].top < r[k].bottom && r[k].top < r[i].bottom) n++; return { n, cards:r.length, h:Math.round(document.querySelector('.lane2[data-rel="dt"] .track').getBoundingClientRect().height) }; })()`);
  check(ov.n === 0, `semaine chargée : ${ov.n} cartes se recouvrent`); log.push(`P2 semaine chargée : ${ov.cards} cartes sur « Dernier tram », voie de ${ov.h} px, recouvrements ${ov.n}`);
  await shot("p2-4-semaine-chargee");
  await drag("lfk", async c => { const d = await dayX("dt", -2); return { x:d.x + c.w / 2 - 20, y:d.y }; });
  const lfk = await A("lfk"); check(lfk.rel === "dt" && lfk.j === -2, `planche 2 : autre voie (${lfk.rel} ${lfk.j})`);
  const s2 = await snackTxt(); check(s2.includes("Dernier tram"), `planche 2 : message autre voie (${s2})`); log.push(`P2 autre voie : ${s2}`);
  // Claire lit : rien ne se déplace.
  await goto("mSent"); await act("int:planche2");
  check(await p.locator("button.blk2").count() === 0 && await p.locator("div.blk2").count() > 0 && await p.locator("#tray2").count() === 0, "planche 2 : Claire peut déplacer");

  // ——— Planche 3 : icônes des faits, icônes de la frise sans fond, zoom (contrôle, pincement, clavier), glisser à chaque échelle ———
  S0.int = "planche3";
  const bstate = () => ev(`(() => { const b = document.getElementById("board2"); return { px:BG.DAYPX, mode:BG.mode, fit:BG.fit, an:BG.an, sw:b.scrollWidth, cw:b.clientWidth, sl:b.scrollLeft, page:document.documentElement.scrollWidth, sx:scrollX }; })()`);
  const pinch = (x, y, dy) => ev(`(() => { const el = document.elementFromPoint(${x}, ${y}); const e = new WheelEvent("wheel", { deltaY:${dy}, ctrlKey:true, clientX:${x}, clientY:${y}, bubbles:true, cancelable:true }); el.dispatchEvent(e); return e.defaultPrevented; })()`);
  const dayAt = x => ev(`(() => { const b = document.getElementById("board2"), r = b.getBoundingClientRect(); return (${x} - r.left - 1 + b.scrollLeft - 16) / BG.DAYPX + BG.min; })()`);
  const drag3 = async (aid, relId, j) => {
    const c = await center("#blk-" + aid); await p.mouse.move(c.x, c.y); await p.mouse.down(); await p.mouse.move(c.x + 6, c.y + 6, { steps:3 });
    const an = await ev("BG.an"), d = await dayX(relId, j); await p.mouse.move(d.x + c.w / 2 - an, d.y, { steps:10 }); await p.mouse.up();
  };
  // Mouvement réduit : la transition d'échelle est coupée, ce qui rend aussi les mesures stables.
  await p.emulateMedia({ reducedMotion:"reduce" });
  await goto("mWrite"); await act("proj:neons"); await act("int:planche3");
  check(await p.locator(".fc .k.ki svg").count() >= 5, "planche 3 : icônes des cartes de faits");
  check(await p.locator(".blk2.p3 .ic").first().evaluate(el => getComputedStyle(el).backgroundColor) === "rgba(0, 0, 0, 0)", "planche 3 : l'icône de la frise garde un fond");
  await act("zoom:large"); let z = await bstate();
  check(z.mode === "compact" && z.sw <= z.cw + 1 && !(await has("zoomfit")), `planche 3 : vue large (${z.mode}, ${z.sw}/${z.cw})`);
  const c3 = await p.locator("#blk-a3").evaluate(el => ({ txt:el.innerText, tip:el.dataset.tip }));
  check(!c3.txt.includes("Clip") && c3.tip === "Clip" && c3.txt.includes("J"), `planche 3 : carte réduite (${JSON.stringify(c3)})`);
  await shot("p3-1-vue-large");
  await act("zoom:close"); z = await bstate();
  check(z.mode === "close" && z.sw > z.cw && z.page <= 1440 && await has("zoomfit"), `planche 3 : vue rapprochée (${z.mode}, ${z.sw}/${z.cw}, page ${z.page})`);
  await ev(`document.getElementById("board2").scrollLeft = 40`); z = await bstate();
  check(z.sx === 0 && z.page <= 1440, "planche 3 : la page défile de côté avec la frise"); await shot("p3-2-vue-rapprochee");
  await act("zoomfit"); z = await bstate(); check(Math.abs(z.px - z.fit) < .6 && !(await has("zoomfit")), "planche 3 : « Ajuster »");
  // Pincement : le jour sous le curseur ne bouge pas ; hors de la planche, rien.
  await act("zoom:normal"); await p.locator("#board2").evaluate(el => el.scrollIntoView({ block:"center" }));
  const br = await p.locator("#board2").boundingBox(), px = br.x + br.width * .4, py = br.y + 40;
  const d0 = await dayAt(px), z0 = await bstate(), prev1 = await pinch(px, py, -120), d1 = await dayAt(px), z1 = await bstate();
  check(prev1 && z1.px > z0.px * 1.5 && Math.abs(d1 - d0) < .5, `planche 3 : pincement (${z0.px.toFixed(1)} → ${z1.px.toFixed(1)}, jour ${d0.toFixed(2)} → ${d1.toFixed(2)})`);
  const prev2 = await pinch(px, py, 160), d2 = await dayAt(px), z2 = await bstate();
  check(prev2 && z2.px < z1.px && Math.abs(d2 - d0) < .5, `planche 3 : pincement arrière (jour ${d2.toFixed(2)})`);
  log.push(`P3 pincement : ${z0.px.toFixed(1)} → ${z1.px.toFixed(1)} → ${z2.px.toFixed(1)} px/jour, jour sous le curseur ${d0.toFixed(2)} → ${d1.toFixed(2)} → ${d2.toFixed(2)}`);
  await p.locator("h1").evaluate(el => el.scrollIntoView({ block:"center" }));
  const hb = await p.locator("h1").boundingBox(), prev3 = await pinch(hb.x + 10, hb.y + 10, -120), z3 = await bstate();
  check(!prev3 && Math.abs(z3.px - z2.px) < .01, "planche 3 : pincement hors de la planche intercepté");
  // Clavier sur la frise : - puis 0.
  await p.locator("#board2").focus(); await p.keyboard.press("-"); const zk = await bstate(); check(zk.px < z2.px, "planche 3 : « - » au clavier");
  await p.keyboard.press("0"); const z0k = await bstate(); check(Math.abs(z0k.px - z0k.fit) < .6, "planche 3 : « 0 » au clavier");
  // Glisser et accroche au jour à chaque échelle.
  for (const lv of ["large", "normal", "close"]) {
    await act("zoom:" + lv); const j0 = (await A("a2")).j, target = j0 - 2; await drag3("a2", "neons", target);
    const j1 = (await A("a2")).j; check(j1 === target, `planche 3 : glisser en ${lv} (${j0} → ${j1}, attendu ${target})`);
  }
  await act("sheet:a2"); check(await p.locator(".sheet").count() === 1, "planche 3 : panneau en vue rapprochée"); await p.keyboard.press("Escape");
  // Interrupteur des icônes de la frise.
  await act("ic3:off"); check(await p.locator(".blk2.p3 .ic").count() === 0, "planche 3 : icônes encore là avec « sans »");
  await act("zoom:large"); check(await p.locator("#blk-a3 .t").count() === 1, "planche 3 : la carte réduite sans icône n'a pas de nom");
  await shot("p3-3-vue-large-sans-icones"); await act("zoom:normal"); await shot("p3-4-vue-normale-sans-icones"); await act("ic3:on");
  // Claire zoome mais ne déplace rien.
  await goto("mSent"); await act("int:planche3"); await act("zoom:close");
  check(await p.locator("button.blk2").count() === 0 && (await bstate()).mode === "close", "planche 3 : Claire ne zoome pas ou peut déplacer");
  // Semaine chargée aux trois échelles.
  await goto("mBusy"); await act("int:planche3");
  for (const lv of ["large", "normal", "close"]) {
    await act("zoom:" + lv);
    const r = await ev(`(() => { const els = [...document.querySelectorAll('.lane2[data-rel="dt"] .blk2')], rs = els.map(e => e.getBoundingClientRect()); let n = 0; for (let i = 0; i < rs.length; i++) for (let k = i + 1; k < rs.length; k++) if (rs[i].left < rs[k].right && rs[k].left < rs[i].right && rs[i].top < rs[k].bottom && rs[k].top < rs[i].bottom) n++; return { rows:new Set(els.map(e => e.style.top)).size, n, h:Math.round(document.querySelector('.lane2[data-rel="dt"] .track').getBoundingClientRect().height) }; })()`);
    check(r.n === 0, `semaine chargée ${lv} : ${r.n} recouvrements`); log.push(`P3 semaine chargée, vue ${lv} : ${r.rows} rangées, voie de ${r.h} px`);
    await shot(`p3-5-semaine-chargee-${lv}`);
  }

  // ——— Téléphone (390 px) et thèmes ———
  await p.setViewportSize({ width: 390, height: 844 });
  const widths = [];
  for (const m of ["mWrite", "mSent", "mBusy", "jQ", "jC", "jSent"]) for (const i of INTS) {
    await goto(m); await act("int:" + i); const sw = await ev(() => document.documentElement.scrollWidth); widths.push(sw);
    if (sw > 390) fails.push(`mobile ${m} ${i}: scrollWidth ${sw}`);
    if (["mWrite", "jC"].includes(m) || i === "planche2") await shot(`mobile-${m}-${i}`);
  }
  log.push("mobile scrollWidth max: " + Math.max(...widths));
  await goto("mWrite"); await act("proj:neons"); await act("int:planche2"); await act("sheet:a3");
  const shb = await p.locator(".sheet").boundingBox(); check(shb && Math.round(shb.y + shb.height) >= 843 && shb.width >= 389, "téléphone : le panneau ne monte pas du bas");
  check(await ev("document.documentElement.scrollWidth") <= 390, "téléphone : la page défile de côté avec le panneau"); await shot("mobile-p2-panneau"); await p.keyboard.press("Escape");
  await goto("mWrite"); await act("proj:neons"); await act("int:planche3");
  for (const lv of ["large", "normal", "close"]) { await act("zoom:" + lv); const sw = await ev("document.documentElement.scrollWidth"); if (sw > 390) fails.push(`téléphone planche 3 ${lv} : ${sw}`); await shot(`mobile-p3-${lv}`); }
  await act("drawer"); check(await p.locator(".pnav.open").count() === 1, "mobile : tiroir non ouvert"); await p.keyboard.press("Escape");
  check(await p.locator(".pnav.open").count() === 0, "mobile : Échap ne ferme pas le tiroir");
  await goto("mWrite"); await act("int:planche"); await act("theme"); await shot("mobile-planche-clair");
  await p.setViewportSize({ width: 1440, height: 1000 });
  await goto("mWrite"); await act("proj:neons"); await act("int:planche3"); for (const lv of ["large", "normal", "close"]) { await act("zoom:" + lv); await shot(`clair-p3-${lv}`); }
  await act("ic3:off"); await shot("clair-p3-sans-icones"); await act("ic3:on");
  await goto("mBusy"); await act("int:planche2"); await shot("clair-p2-semaine-chargee"); await act("sheet:dtr"); await shot("clair-p2-panneau"); await p.keyboard.press("Escape");
  for (const i of ["cartes", "planche", "redige"]) { await goto("jQ"); await act("int:" + i); await shot(`clair-jQ-${i}`); await goto("mWrite"); await shot(`clair-mWrite-${i}`); }
  await act("theme");

  console.log(log.join("\n"));
  console.log("fails:", fails);
  console.log("errors:", errs);
  console.log("captures:", out);
  await b.close();
  if (fails.length || errs.length) process.exit(1);
})().catch(e => { console.error("Échec au geste « " + lastAct + " » : " + e.message.split("\n")[0]); process.exit(1); });

// PROTO=<fichier> node juridique-simple.cjs (depuis la racine du dépôt) — Juridique d'un collectif, Aujourd'hui et Proposition (frise).
const path = require("path"), os = require("os"), fs = require("fs");
const file = process.env.PROTO || path.resolve(__dirname, "..", "juridique-par-son.html");
const out = path.join(os.tmpdir(), "pds-protos"); fs.mkdirSync(out, { recursive: true });
const { chromium } = require(process.cwd() + "/node_modules/playwright-core");
(async () => {
  const b = await chromium.launch({ channel: "chrome", headless: true });
  const p = await b.newPage({ viewport: { width: 1440, height: 1000 } }); p.setDefaultTimeout(4000);
  const errs = []; p.on("pageerror", e => errs.push(e.message)); p.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
  const log = [];
  const act = async a => p.locator(`[data-act="${a}"]`).first().click();
  const txt = async sel => (await p.locator(sel).first().innerText()).replace(/\s+/g, " ").trim();
  const h1 = async () => (await p.locator("h1").first().innerText());
  const crumbs = async () => (await p.locator(".crumbs").innerText()).replace(/\s+/g, " ");
  // La frise : chaque point « nom [date] » avec son état (fait / en cours / à venir), [vue] pour l'étape montrée, [à vous] si elle attend la personne.
  const frz = async () => p.evaluate(() => [...document.querySelectorAll(".frz li")].map(li => {
    const st = li.classList.contains("done") ? "fait" : li.classList.contains("cur") ? "en cours" : "à venir";
    return `${li.querySelector(".nm").firstChild.textContent}${li.querySelector(".dd") ? " " + li.querySelector(".dd").textContent : ""} (${st}${li.classList.contains("open") ? ", vue" : ""}${li.classList.contains("me") ? ", à vous" : ""})`;
  }).join(" → "));
  // Boutons visibles dans la vue de l'étape, hors boutons « Proto : ».
  const restBtns = async () => p.evaluate(() => [...document.querySelectorAll(".view button")].filter(b => b.offsetParent && !b.classList.contains("proto") && !b.classList.contains("line") && !b.classList.contains("lhd")).map(b => b.innerText.trim()));
  const shot = async n => p.screenshot({ path: `${out}/js-${n}.png`, fullPage: true });
  for (const v of ["today", "prop"]) {
    await p.goto("file://" + file + "#" + ({ today:"aujourdhui", prop:"proposition" })[v]);
    await act("menu:goto"); await act("goto:create");
    if (v === "today") { await act("pick:project"); await act("pickset:aya:project"); await act("pick:project"); await act("pickset:malo:project"); }
    else { await act("pick:s1"); await act("pickset:aya:s1"); await act("pick:s2"); await act("pickset:malo:s2"); }
    await act("create");
    log.push(`${v} toast: ` + (await p.locator(".toast").innerText()));
    await act("menu:as"); await act("as:cp"); await act("nav:legal");
    if (v === "today") {
      log.push(`today liste: ` + (await p.locator("tbody tr").count()) + " lignes");
      await act("scope:project"); log.push("today entrée Projet: " + await h1());
      await act("do:inv"); await act("do:frame"); await act("do:conf"); await act("do:plan"); log.push("today après plan: " + await h1());
      log.push("today parcours à gauche: " + (await p.locator(".spine").count()));
      continue;
    }
    // Proposition
    log.push("prop liste: " + await txt(".ocards"));
    await act("scope:s1"); log.push("prop clic son avant confirmation -> " + await crumbs() + " | frise: " + await frz());
    log.push("prop boîte Parcours: " + (await p.locator(".spine").count()));
    await shot("prop-projet-questions");
    await act("do:frame"); log.push("prop questions vides, erreurs: " + (await p.locator(".err").count()));
    await act("addmenu:s1"); await act("addppl:s1:karl");
    await act("rowclose:s1:karl"); log.push("prop karl sans rôle, erreurs: " + (await p.locator(".err").count()));
    await act("toggle-role:s1:karl:Mixage"); await act("rowclose:s1:karl");
    await act("yn:rep:Non"); await act("yn:ed:Non");
    await act("do:frame"); log.push("prop après questions -> " + await crumbs() + " | frise: " + await frz());
    log.push("prop erreur avant essai: " + (await p.locator(".err").count()));
    await act("nav:legal"); await act("scope:s2"); log.push("prop clic son 2 avant confirmation -> " + await crumbs());
    await act("do:conf"); log.push("prop conf sans choix, erreur: " + await txt(".err") + " · focus " + await p.evaluate(() => document.activeElement.id));
    await shot("prop-confirmation-erreur");
    await act("slot"); await act("kc:Autre accord");
    await act("do:conf"); log.push("prop après conf -> " + await crumbs() + " | " + await txt(".result"));
    await shot("prop-liste-confirmee");
    await act("scope:s1"); log.push("prop son 1: " + await h1() + " | " + await crumbs() + " | frise: " + await frz());
    log.push("prop son 1, points: " + (await p.locator(".frz li").count()) + " | vue: " + await txt(".view") + " | boutons au repos: " + JSON.stringify(await restBtns()));
    await shot("prop-son-fiches");
    await act("menu:scope"); log.push("prop chevron: " + await txt(".crumbs .menu")); await act("menu:scope");
    await act("step:s1:acc"); log.push("prop accord: " + await txt(".view") + " | boutons au repos: " + JSON.stringify(await restBtns()));
    await act("pacc:s1:aya"); log.push("prop après accord -> " + await crumbs() + " | frise: " + await frz());
    await act("frow:s1:aya"); log.push("prop ligne Aya ouverte: " + await txt(".line.open"));
    await act("fsend:s1:aya"); log.push("prop lien envoyé: " + await txt(".line.open"));
    await shot("prop-son-fiche-ouverte");
    await act("farrive:s1:aya"); log.push("prop fiche Aya: " + await txt(".view"));
    await act("frow:s1:karl"); await act("fsend:s1:karl"); await act("frow:s1:karl");
    log.push("prop fiches au repos: " + await txt(".view") + " | frise: " + await frz());
    await act("step:s1:split"); log.push("prop répartition (à venir): " + await txt(".view"));
    await act("step:s1:fiches"); await act("frow:s1:karl"); await act("farrive:s1:karl");
    log.push("prop après fiches -> " + await crumbs() + " | " + await txt(".view") + " | frise: " + await frz());
    await act("do:s1:split"); log.push("prop après répartition -> " + await crumbs() + " | frise: " + await frz());
    await shot("prop-son-sacem");
    await act("menu:scope"); await act("scope:project"); log.push("prop Projet: " + await h1() + " | frise: " + await frz() + " | vue: " + await txt(".view"));
    await shot("prop-projet");
    await act("nav:legal"); log.push("prop liste après: " + await txt(".ocards"));
  }
  // Mobile et sombre : un son en cours et le Projet
  await act("menu:goto"); await act("goto:dossier"); await act("scope:s1");
  log.push("moment dossier, son 1: " + await frz() + " | " + await txt(".view"));
  await shot("prop-son-clair");
  await p.emulateMedia({ colorScheme: "dark" }); await shot("prop-son-sombre"); await p.emulateMedia({ colorScheme: "light" });
  await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(400);
  log.push("mobile son scrollWidth: " + await p.evaluate(() => document.documentElement.scrollWidth));
  await shot("prop-son-mobile");
  await act("drawer"); await act("nav:legal");
  log.push("mobile liste scrollWidth: " + await p.evaluate(() => document.documentElement.scrollWidth));
  await act("scope:project"); await act("step:conf");
  log.push("mobile conf scrollWidth: " + await p.evaluate(() => document.documentElement.scrollWidth));
  await p.waitForTimeout(400); await shot("prop-projet-mobile");
  console.log(log.join("\n")); console.log("errors:", errs);
  console.log("scrollWidth:", await p.evaluate(() => document.documentElement.scrollWidth));
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });

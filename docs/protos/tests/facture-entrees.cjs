// Proto « Facture d'abord » (02/12/2026): Finance › Entrées and Dépenses, four
// variants (#aujourdhui, #facture, #tout, #gauche), and the sheet of a line. Drop → reading → prefilled form →
// save; « Saisir sans facture »; « ⋯ › Saisir la facture » with the gap to the
// planned amount; the spend's proof first (variant 3); refused file; errors at
// the first try only; variant switch keeps the form; mobile 390 and dark.
//   PROTO=/abs/path/proto.html node docs/protos/tests/facture-entrees.cjs
const { chromium } = require("playwright-core");
const path = require("path");
const fs = require("fs");
const os = require("os");
const FILE = process.env.PROTO
  ? path.resolve(process.env.PROTO)
  : path.join(__dirname, "..", "facture-entrees.html");
const URL = "file://" + FILE;
const SHOTS = path.join(os.tmpdir(), "pds-protos");
fs.mkdirSync(SHOTS, { recursive: true });
const PDF = { name: "facture-scan.pdf", mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.4\n%demo\n") };
const DEEZER = { name: "F-2026-118_Deezer.pdf", mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.4\n") };
const TXT = { name: "notes.txt", mimeType: "text/plain", buffer: Buffer.from("hello") };

const results = [];
const check = (name, ok, extra = "") => { results.push(`${ok ? "ok  " : "FAIL"} ${name}${extra ? " · " + extra : ""}`); if (!ok) process.exitCode = 1; };

async function run(b, { width, height, scheme }) {
  const tag = `${width}-${scheme}`;
  const ctx = await b.newContext({ viewport: { width, height }, colorScheme: scheme });
  const p = await ctx.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => m.type() === "error" && !/fonts\.(googleapis|gstatic)/.test(m.text()) && errors.push(m.text()));
  const shot = (n) => p.screenshot({ path: path.join(SHOTS, `facture-${tag}-${n}.png`) });
  const sw = () => p.evaluate(() => document.documentElement.scrollWidth);
  const text = (sel) => p.locator(sel).first().innerText();
  const waitForm = () => p.waitForSelector("#f-label", { timeout: 5000 });

  // ---- Variant 2: « Ajouter une entrée » starts with the invoice.
  await p.goto(URL + "#facture");
  await p.waitForTimeout(300);
  check(`${tag} pill pressed`, (await p.getAttribute('.pbar [data-k="facture"]', "aria-pressed")) === "true");
  await shot("1-entrees");
  if (width <= 400) check(`${tag} list scrollWidth`, (await sw()) === width, String(await sw()));
  await p.click("#add-income");
  check(`${tag} drop first`, await p.isVisible("#dropzone"));
  await p.setInputFiles("#drop-input", TXT);
  check(`${tag} non-PDF refused`, (await text("#drop-err")) === "Ce fichier n'est pas un PDF, un PNG ni un JPEG.");
  await p.setInputFiles("#drop-input", PDF);
  check(`${tag} reading state`, /Lecture de la facture/.test(await text("#panel-card")));
  await shot("2-lecture");
  await waitForm();
  check(`${tag} label read`, (await p.inputValue("#f-label")) === "Cachet opération Adidas Originals");
  check(`${tag} amount read`, (await p.inputValue("#f-amount")) === "12 000");
  check(`${tag} number read`, (await p.inputValue("#f-number")) === "F-2026-119");
  check(`${tag} due read`, (await p.inputValue("#f-dueOn")) === "2027-01-15");
  check(`${tag} no read marker`, !/Lu dans/.test(await text(".panel")) && (await p.locator(".src, .paper .rd").count()) === 0);
  check(`${tag} HT deduced`, /Soit 10\s000\s€ HT/.test((await text("#hint-amount")).replace(/ /g, " ")));
  check(`${tag} sent not invented`, (await p.inputValue("#f-sentOn")) === "");
  check(`${tag} match proposed`, await p.isVisible(".matchbox"));
  check(`${tag} no error before try`, (await p.locator("#panel-card .err:not(:empty)").count()) === 0);
  await shot("3-pre-rempli");
  if (width <= 400) check(`${tag} panel scrollWidth`, (await sw()) === width, String(await sw()));
  // The client read is not in the Réseau: saving refuses free text.
  await p.fill("#f-label", "");
  await p.click("#save");
  check(`${tag} label error at first try`, (await text("#err-label")) === "Donnez un libellé.");
  check(`${tag} client must be chosen`, /Réseau/.test(await text("#err-client")));
  check(`${tag} count message`, /2 champs à corriger/.test(await text(".formmsg")));
  await shot("4-erreurs");
  await p.fill("#f-label", "Cachet Adidas Originals — décembre");
  await p.click('[data-act="addnet"]');
  check(`${tag} contact added`, (await text(".chip .nm")) === "adidas France");
  await p.click("#save");
  check(`${tag} toast created`, await p.waitForSelector(".toast >> text=Entrée enregistrée", { timeout: 3000 }).then(() => true, () => false));
  const body = await text("tbody");
  check(`${tag} row added invoiced`, (/F-2026-119/.test(body) || width < 1280) && /Cachet Adidas Originals — décembre/.test(body) && (/Pas envoyée/.test(body) || width < 768));
  await shot("5-ligne-ajoutee");

  // ---- « Saisir sans facture » = today's form.
  await p.click("#add-income");
  await p.click('[data-act="manual"]');
  check(`${tag} manual form empty`, (await p.inputValue("#f-label")) === "" && (await p.locator("#panel-card .src").count()) === 0);
  check(`${tag} manual keeps + Facture`, await p.isVisible('[data-act="more"][data-k="invoice"]'));
  await p.keyboard.press("Escape");

  // ---- ⋯ › Saisir la facture on « Cachet PDS Mic #6 »: drop, gap shown.
  const row = p.locator("tr", { hasText: "Cachet PDS Mic #6" });
  await row.hover().catch(() => {});
  await row.locator(".dots").click();
  await p.click('#menu [data-k="invoice"]');
  check(`${tag} invoice starts with drop`, await p.isVisible("#dropzone"));
  check(`${tag} demo button in bar`, /F-2026-118_Deezer\.pdf/.test(await text(".pbar")));
  await p.setInputFiles("#drop-input", DEEZER);
  await waitForm();
  const amountHint = (await text("#hint-amount")).replace(/ /g, " ");
  check(`${tag} gap with planned`, (await p.inputValue("#f-amount")) === "7 500" && /Prévu 8 000 €/.test(amountHint), amountHint);
  check(`${tag} date gap`, /Prévue le Mar\. 15\/12\/2026/.test(await text("#hint-expectedOn")));
  check(`${tag} label kept`, (await p.inputValue("#f-label")) === "Cachet PDS Mic #6");
  await shot("6-ecart");
  await p.click("#save");
  await p.waitForSelector(".toast >> text=Entrée modifiée", { timeout: 3000 });
  const mic = await text("#row-i6");
  check(`${tag} row invoiced`, /F-2026-118/.test(mic) || width < 1280, mic.replace(/\s+/g, " "));
  check(`${tag} row state`, /Pas envoyée/.test(mic) || width < 768);
  check(`${tag} card Sans facture`, /12\s000\s€/.test((await text(".cards .card")).replace(/ /g, " ")));

  // ---- Variant 1 (today): form direct; switching to 2 keeps what was typed.
  await p.click('.pbar [data-k="aujourdhui"]');
  check(`${tag} hash follows`, (await p.evaluate(() => location.hash)) === "#aujourdhui");
  await p.click("#add-income");
  check(`${tag} v1 form direct`, (await p.locator("#dropzone").count()) === 0 && (await p.isVisible("#f-label")));
  await p.fill("#f-label", "Avance éditoriale — Mirage");
  await p.click('[data-act="more"][data-k="invoice"]');
  await p.fill("#f-number", "F-2026-120");
  await p.click('.pbar [data-k="facture"]');
  check(`${tag} switch keeps typed`, (await p.inputValue("#f-label")) === "Avance éditoriale — Mirage" && (await p.inputValue("#f-number")) === "F-2026-120");
  check(`${tag} halo on change`, await p.evaluate(() => document.getElementById("panel-card").classList.contains("halo")));
  await p.click("#save");
  check(`${tag} invoice date required`, /date d'émission/.test(await text("#err-invoicedOn")));
  await p.keyboard.press("Escape");
  await p.click('.pbar [data-k="facture"]');

  // ---- Dépenses: variant 2 = form direct, variant 3 = proof first.
  await p.click(width < 768 ? '.mtabs [data-k="spends"]' : '.side [data-k="spends"]');
  await p.click("#add-spend");
  check(`${tag} v2 spend form direct`, (await p.locator("#dropzone").count()) === 0);
  await p.keyboard.press("Escape");
  await p.click('.pbar [data-k="tout"]');
  check(`${tag} halo on + spend`, await p.evaluate(() => document.getElementById("add-spend").classList.contains("halo")));
  await p.click("#add-spend");
  check(`${tag} v3 spend drop`, /Déposez le justificatif/.test(await text("#dropzone")) && /Saisir sans justificatif/.test(await text("#panel-card")));
  await p.click('.pbar [data-act="demo"]');
  await waitForm();
  check(`${tag} spend read`, (await p.inputValue("#f-label")) === "Hébergement VPS — novembre 2026" && (await p.inputValue("#f-amount")) === "29,99" && (await p.inputValue("#f-target")) === "cc:structure" && (await p.inputValue("#f-date")) === "2026-11-30");
  check(`${tag} spend TTC`, /35,99/.test(await text("#hint-amount")));
  check(`${tag} supplier matched`, (await text(".chip .nm")) === "OVHcloud");
  check(`${tag} no reason under the budget`, !/Proposé/.test(await text(".panel")));
  await shot("7-depense");
  if (width <= 400) check(`${tag} spend panel scrollWidth`, (await sw()) === width, String(await sw()));
  await p.click("#save");
  await p.waitForSelector(".toast >> text=Dépense enregistrée.", { timeout: 3000 });
  check(`${tag} spend row added`, /Hébergement VPS — novembre 2026/.test(await text("tbody")));
  await shot("8-depense-ajoutee");
  if (width <= 400) check(`${tag} spends scrollWidth`, (await sw()) === width, String(await sw()));

  // ---- Reload keeps the last variant (localStorage) and the hash wins.
  await p.goto(URL);
  await p.waitForTimeout(200);
  check(`${tag} variant remembered`, (await p.getAttribute('.pbar [data-k="tout"]', "aria-pressed")) === "true");

  check(`${tag} errors: []`, errors.length === 0, JSON.stringify(errors));
  await ctx.close();
}

// Variant 4 « Facture à gauche » (#gauche) and the sheets of a line (every variant).
async function runLeft(b, { width, height, scheme }) {
  const tag = `${width}-${scheme}-gauche`;
  const mobile = width < 768;
  const ctx = await b.newContext({ viewport: { width, height }, colorScheme: scheme });
  const p = await ctx.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => m.type() === "error" && !/fonts\.(googleapis|gstatic)/.test(m.text()) && errors.push(m.text()));
  const shot = (n) => p.screenshot({ path: path.join(SHOTS, `facture-${tag}-${n}.png`) });
  const sw = () => p.evaluate(() => document.documentElement.scrollWidth);
  const text = (sel) => p.locator(sel).first().innerText();
  const box = (sel) => p.locator(sel).first().boundingBox();
  const waitForm = () => p.waitForSelector("#f-label", { timeout: 5000 });

  // ---- Sheets in « Facture d'abord »: the invoice is a link, no thumbnail.
  await p.goto(URL + "#facture");
  await p.waitForTimeout(200);
  await p.click('.rowlink:has-text("Refacturation clip Néons")');
  check(`${tag} sheet opens`, (await text("#sheet-title")) === "Refacturation clip Néons");
  check(`${tag} v2 sheet: link, no thumb`, (await p.locator("#sheet-doc.linkbtn").count()) === 1 && (await p.locator(".thumb").count()) === 0);
  await p.keyboard.press("Escape");

  // ---- Variant 4.
  await p.click('.pbar [data-k="gauche"]');
  check(`${tag} pill gauche pressed`, (await p.getAttribute('.pbar [data-k="gauche"]', "aria-pressed")) === "true");
  check(`${tag} recommended moved`, (await p.locator('.pbar [data-k="gauche"] .rec').count()) === 1 && (await p.locator('.pbar [data-k="facture"] .rec').count()) === 0);
  check(`${tag} hash gauche`, (await p.evaluate(() => location.hash)) === "#gauche");

  // The invoice opens straight from its number in the table.
  if (!mobile) {
    await p.click('button[aria-label="Ouvrir la facture F-2026-112"]');
    check(`${tag} invoice opens from the table`, /F-2026-112/.test(await text(".viewer")) && /Total TTC/.test(await text(".viewer")));
    await p.keyboard.press("Escape");
    check(`${tag} invoice closes`, (await p.locator(".viewer").count()) === 0);
  }
  // Sheet of an invoiced income: gestures under the amount, lines without hairlines, column icons, thumbnail.
  await p.click('.rowlink:has-text("Refacturation clip Néons")');
  const order = await p.evaluate(() => {
    const card = document.getElementById("sheet-card");
    const kids = [...card.children];
    const at = (sel) => kids.findIndex((k) => k.matches(sel));
    const lines = [...card.querySelectorAll(".sline")];
    const borders = lines.some((l) => { const c = getComputedStyle(l); return parseFloat(c.borderTopWidth) || parseFloat(c.borderBottomWidth); });
    return { fig: at(".sheet-fig"), acts: at(".sheet-actions"), block: at(".sblock"), lines: lines.length, borders, icons: lines.every((l) => l.querySelector(".sl svg")) };
  });
  check(`${tag} gestures right under the amount`, order.fig >= 0 && order.acts === order.fig + 1 && order.block === order.acts + 1, JSON.stringify(order));
  check(`${tag} no hairline between lines`, order.lines >= 8 && !order.borders);
  check(`${tag} every line has its icon`, order.icons);
  check(`${tag} thumbnail in sheet`, await p.isVisible(".thumb#sheet-doc"));
  if (mobile) check(`${tag} sheet scrollWidth`, (await sw()) === width, String(await sw()));
  await p.waitForTimeout(400);
  await shot("1-fiche");
  await p.click("#sheet-doc");
  check(`${tag} viewer opens large`, /F-2026-112/.test(await text(".viewer")) && /Total TTC/.test(await text(".viewer")));
  await shot("2-apercu");
  await p.keyboard.press("Escape");
  check(`${tag} viewer closes first`, (await p.locator(".viewer").count()) === 0 && (await p.isVisible("#sheet-title")));
  await p.keyboard.press("ArrowDown");
  check(`${tag} arrow moves sheet`, (await text("#sheet-title")) !== "Refacturation clip Néons");
  await p.keyboard.press("Escape");

  // « Ajouter une entrée »: narrow until the invoice is dropped, then the invoice on the left.
  await p.click("#add-income");
  const narrow = await box(".panel");
  check(`${tag} narrow before drop`, mobile || narrow.width <= 530, String(narrow.width));
  await p.setInputFiles("#drop-input", PDF);
  check(`${tag} wide while reading`, mobile || (await box(".panel")).width > 900);
  await waitForm();
  const paper = await text(".panel .paper");
  check(`${tag} invoice rendered`, /F-2026-119/.test(paper) && /adidas France/.test(paper) && /12\s000/.test(paper.replace(/\u202f/g, " ")) && /15\/01\/2027/.test(paper));
  if (!mobile) {
    const d = await box("#docscroll"), f = await box("#formcol");
    check(`${tag} invoice left, form right`, d && f && d.x < f.x && d.width > f.width);
  } else {
    check(`${tag} invoice folded on phone`, !(await p.isVisible("#docscroll")));
    await p.click('[data-act="doc-toggle"]');
    check(`${tag} « Voir la facture » unfolds`, await p.isVisible("#docscroll") && (await p.getAttribute('[data-act="doc-toggle"]', "aria-expanded")) === "true");
    check(`${tag} split scrollWidth`, (await sw()) === width, String(await sw()));
  }
  check(`${tag} no read marker`, !/Lu dans/.test(await text(".panel")) && (await p.locator(".paper .rd").count()) === 0);
  await shot("3-facture-a-gauche");
  await p.click('[data-act="addnet"]');
  await p.click("#save");
  check(`${tag} saved`, await p.waitForSelector(".toast >> text=Entrée enregistrée", { timeout: 3000 }).then(() => true, () => false));

  // ⋯ › Saisir la facture on Mic #6: drop, the invoice left, the gap right.
  const row = p.locator("tr", { hasText: "Cachet PDS Mic #6" });
  await row.hover().catch(() => {});
  await row.locator(".dots").click();
  await p.click('#menu [data-k="invoice"]');
  check(`${tag} invoice: drop first, narrow`, (await p.isVisible("#dropzone")) && (mobile || (await box(".panel")).width <= 530));
  await p.click('.pbar [data-act="demo"]');
  await waitForm();
  check(`${tag} invoice gap`, /Prévu 8\s000/.test((await text("#hint-amount")).replace(/\u202f/g, " ")) && /F-2026-118/.test(await text(".panel .paper")));
  await shot("4-ecart-a-gauche");
  await p.click("#save");
  await p.waitForSelector(".toast >> text=Entrée modifiée", { timeout: 3000 });
  await p.click('.rowlink:has-text("Cachet PDS Mic #6")');
  check(`${tag} invoiced sheet thumb`, await p.isVisible(".thumb#sheet-doc"));
  await p.keyboard.press("Escape");

  // Dépenses: the proof on the left, then its sheet; a proof joined from the sheet.
  await p.click(mobile ? '.mtabs [data-k="spends"]' : '.side [data-k="spends"]');
  await p.click("#add-spend");
  await p.click('.pbar [data-act="demo"]');
  await waitForm();
  check(`${tag} proof on the left`, /OVHcloud/.test(await text(".panel .paper")) && (mobile || (await box(".panel")).width > 900));
  await shot("5-justificatif-a-gauche");
  await p.click("#save");
  await p.waitForSelector(".toast >> text=Dépense enregistrée.", { timeout: 3000 });
  await p.click('.rowlink:has-text("Hébergement VPS — novembre 2026")');
  check(`${tag} spend sheet thumb`, await p.isVisible(".thumb#sheet-doc") && /Structure/.test(await text(".sheet-fig")));
  await p.keyboard.press("Escape");
  await p.click('.rowlink:has-text("Location backline — PDS MIC #6")');
  check(`${tag} missing proof said`, /Manquant/.test(await text("#sheet-card")));
  await p.setInputFiles("#sheet-proof", PDF);
  check(`${tag} proof joined from sheet`, await p.waitForSelector(".thumb#sheet-doc", { timeout: 2000 }).then(() => true, () => false));
  await shot("6-fiche-depense");
  if (mobile) check(`${tag} spend sheet scrollWidth`, (await sw()) === width, String(await sw()));

  check(`${tag} errors: []`, errors.length === 0, JSON.stringify(errors));
  await ctx.close();
}

(async () => {
  const b = await chromium.launch({ channel: "chrome", headless: true });
  for (const v of [{ width: 1440, height: 1000, scheme: "light" }, { width: 1440, height: 1000, scheme: "dark" }, { width: 390, height: 844, scheme: "light" }, { width: 390, height: 844, scheme: "dark" }]) { await run(b, v); await runLeft(b, v); }
  await b.close();
  console.log(results.join("\n"));
  console.log(`\n${results.filter((r) => r.startsWith("FAIL")).length} failed of ${results.length} · captures in ${SHOTS}`);
})();

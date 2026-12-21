// Run from the repository root: node docs/protos/tests/negociation-deal.cjs (PROTO=… for a copy)
// Négociation d'un deal (16/12/2026): five versions (v0 Actuel, v1 Où on en est, v2 Revue guidée,
// v3 Pas à pas, v4 Face à l'objectif), the gestures of each, the roles, 1440 px dark and 390 px light.
// Screenshots go to $TMPDIR/pds-protos (never into docs/).
const path = require("path"), os = require("os"), fs = require("fs"), assert = require("assert");
const file = process.env.PROTO || path.resolve(__dirname, "..", "negociation-deal.html");
const out = path.join(os.tmpdir(), "pds-protos"); fs.mkdirSync(out, { recursive: true });
const { chromium } = require(process.cwd() + "/node_modules/playwright-core");
(async () => {
  const b = await chromium.launch({ channel: "chrome", headless: true });
  const ctx = await b.newContext({ viewport: { width: 1440, height: 1000 }, colorScheme: "dark" });
  const p = await ctx.newPage(); p.setDefaultTimeout(5000);
  const errs = []; p.on("pageerror", e => errs.push(e.message)); p.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
  await p.goto("file://" + file);
  await p.evaluate(() => { try { localStorage.clear(); } catch (e) {} });
  const log = [];
  const bar = async (act, v) => p.locator(`.pbar [data-act="${act}"][data-v="${v}"]`).click();
  const act = async (a, k) => p.locator(k ? `#app [data-act="${a}"][data-k="${k}"]` : `[data-act="${a}"]`).first().click();
  const count = async sel => p.locator(sel).count();
  const now = async () => (await p.locator('section[aria-label="Maintenant"]').first().innerText().catch(() => "")).replace(/\s+/g, " ");
  const state = async k => p.locator(`#app [data-key="${k}"]`).first().getAttribute("data-state");
  const shot = async name => { // the proto's bar hidden so that it covers nothing of the page
    await p.evaluate(() => { document.getElementById("pbar").style.visibility = "hidden"; });
    await p.screenshot({ path: `${out}/nego-${name}.png`, fullPage: true });
    await p.evaluate(() => { document.getElementById("pbar").style.visibility = ""; }); };
  const go = async (v, m, role = "glen") => { await bar("ver", v); await bar("role", role); await bar("go", m); };

  // v0 « Actuel »: icon gestures on the cards, a slot opens the form, its error at the first try.
  await go("v0", "call");
  await shot("v0-call");
  log.push("v0 cards: " + await count("#app .term") + " · to check " + await count('#app [data-state="check"]'));
  await act("ok", "master_split");
  assert.equal(await state("master_split"), "done");
  await act("drop", "advance");
  assert.equal(await state("advance"), "todo");
  await act("def", "royalties");
  await p.locator('.sheet button[type="submit"]').click();
  log.push("v0 empty royalties refused: " + (await p.locator(".sheet .err").innerText()));
  await p.fill("#ed-pct", "18"); await p.locator('.sheet button[type="submit"]').click();
  assert.equal(await state("royalties"), "done");
  log.push("v0 now: " + await now());

  // v1 « Où on en est »: three groups, one action, text buttons; a split edited to 100 %.
  await go("v1", "call");
  await shot("v1-call");
  log.push("v1 groups: " + (await p.locator("#nego .grp-h h3").allInnerTexts()).join(" · ") + " · now: " + await now());
  await act("edit", "master_split");
  await p.locator('[data-pp="0"]').fill("50"); await p.locator('[data-pp="1"]').fill("40");
  await p.locator('.sheet button[type="submit"]').click();
  log.push("v1 split error: " + (await p.locator(".sheet .err").innerText()));
  await p.locator('[data-pp="1"]').fill("50"); await p.locator('.sheet button[type="submit"]').click();
  assert.equal(await state("master_split"), "done");
  log.push("v1 out of objective after edit: " + await count("#g-done .warnc"));
  await act("ok", "advance"); await act("drop", "credits");
  log.push("v1 now after all checked: " + await now());
  assert.ok((await now()).includes("Rédiger le deal memo"));

  // Lina reads: no gesture, the wait in blue.
  await bar("role", "lina");
  await bar("go", "call");
  log.push("lina gestures: " + await count('#app [data-act="ok"], #app [data-act="edit"], #app [data-act="def"]') + " · " + await now());
  assert.equal(await count('#app [data-act="ok"]'), 0);

  // v2 « Revue guidée », in the page: confirm, drop, back by a done segment, change to Modifier, pass the last.
  await go("v2", "call");
  await bar("open", "page");
  await act("review");
  await shot("v2-review-page");
  log.push("v2 segments: " + await count("#flow .segs li") + " · current " + await count("#flow .segs .cur"));
  await act("fok");                                    // master_split confirmed
  await act("fdrop");                                  // advance dropped
  log.push("v2 done segments clickable: " + await count("#flow .seg"));
  await p.locator('#flow .seg[data-i="0"]').click();    // back to master_split
  log.push("v2 back on: " + (await p.locator("#flow .qt").innerText()) + " · " + (await p.locator("#flow .decided").innerText()));
  await act("fedit");
  await p.locator('#flow [data-pp="0"]').fill("55"); await p.locator('#flow [data-pp="1"]').fill("45");
  await act("fsave");                                  // → advance (already dropped)
  log.push("v2 after save: " + (await p.locator("#flow .qt").innerText()));
  await act("fpass");                                  // → credits
  await act("fpass");                                  // last: « Terminer », credits left to check
  log.push("v2 banner: " + (await p.locator("#nego .result").innerText()));
  assert.equal(await state("master_split"), "done");
  assert.equal(await state("credits"), "check");
  await shot("v2-after");

  // v2 in the panel on the right: the page stays beside it and changes live.
  await bar("go", "call"); await bar("open", "aside");
  await act("review");
  await shot("v2-review-aside");
  await act("fok");
  log.push("v2 aside, page updated live: " + await state("master_split") + " · aside " + await count("aside.aside"));
  await p.keyboard.press("Escape");                    // previous
  await p.keyboard.press("Escape");                    // out
  log.push("v2 aside closed: " + await count("aside.aside") + " · banner " + (await p.locator("#nego .result").innerText().catch(() => "none")));

  // v3 « Pas à pas » on a new deal: tiles, steps, an error, pass, previous, a done segment.
  await go("v3", "neuf");
  await shot("v3-neuf");
  await act("define");
  await act("fnext");
  log.push("v3 nothing chosen: " + (await p.locator("#flow .qerr").innerText()));
  await p.locator('#flow .tile[data-v="author_composer"]').click(); await act("fnext");
  await p.fill("#qf", "25"); await act("fnext");
  await p.locator('#flow .tile[data-v="none"]').click(); await act("fnext");   // rights done
  log.push("v3 rights card on the page: " + await state("songwriting_split"));
  await shot("v3-define-aside");
  await p.locator('#flow .tile[data-v="60"]').click(); await act("fnext");     // master 60/40
  await act("fskip");                                                           // royalties for later
  await p.locator('#flow .tile[data-v="advance"]').click(); await act("fnext");
  log.push("v3 advance without amount: " + (await p.locator("#flow .qerr").innerText()));
  await p.fill("#qf", "1500"); await act("fnext");
  await p.locator('#flow .seg[data-i="1"]').click();
  log.push("v3 segment back: " + (await p.locator("#flow .qt").innerText()) + " · chosen " + (await p.locator('#flow .tile[aria-pressed="true"]').innerText()).replace(/\s+/g, " "));
  await p.locator('#flow .tile[data-v="70"]').click(); await act("fnext");
  await act("fprev");
  log.push("v3 previous: " + (await p.locator("#flow .qt").innerText()));
  await p.locator('[data-act="fclose"]').click();
  log.push("v3 banner: " + (await p.locator("#nego .result").innerText()) + " · now: " + await now());
  assert.equal(await state("royalties"), "todo");

  // v4 « Face à l'objectif »: the objective first, the split read under it.
  await go("v4", "call");
  await shot("v4-call");
  log.push("v4 band: " + (await p.locator("#objband").innerText()).replace(/\s+/g, " "));
  await go("v4", "proche", "dg");
  await shot("v4-proche-dg");
  log.push("v4 proche dg now: " + await now());

  // 390 px, light: each version and an open flow, no horizontal scroll.
  await p.setViewportSize({ width: 390, height: 844 });
  await p.emulateMedia({ colorScheme: "light" });
  const widths = [];
  for (const v of ["v0", "v1", "v2", "v3", "v4"]) {
    await go(v, "call");
    widths.push(v + ":" + await p.evaluate(() => document.documentElement.scrollWidth));
    await shot(`${v}-390`);
  }
  await bar("go", "neuf"); await act("define");
  widths.push("v4 define:" + await p.evaluate(() => document.documentElement.scrollWidth));
  await shot("v4-define-390");
  await bar("open", "page"); await bar("go", "call"); await act("review");
  widths.push("v4 review page:" + await p.evaluate(() => document.documentElement.scrollWidth));
  await shot("v4-review-390");
  log.push("scrollWidth: " + widths.join(" "));
  assert.ok(widths.every(w => w.endsWith(":390")), "horizontal scroll at 390 px");

  console.log(log.join("\n"));
  console.log("errors:", errs);
  await b.close();
  if (errs.length) process.exit(1);
})().catch(e => { console.error(e); process.exit(1); });

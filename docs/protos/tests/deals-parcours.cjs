// Run from the repository root: node docs/protos/tests/deals-parcours.cjs (PROTO=… for a copy)
// Parcours Deals d'Ibé (réunion du 30/11/2026): objective, call, deal memo, the manager's answer by e-mail.
// Screenshots go to $TMPDIR/pds-protos (never into docs/).
const path = require("path"), os = require("os"), fs = require("fs");
const file = process.env.PROTO || path.resolve(__dirname, "..", "deals-parcours.html");
const out = path.join(os.tmpdir(), "pds-protos"); fs.mkdirSync(out, { recursive: true });
const { chromium } = require(process.cwd() + "/node_modules/playwright-core");
(async () => {
  const b = await chromium.launch({ channel: "chrome", headless: true });
  const p = await b.newPage({ viewport: { width: 1440, height: 1000 } }); p.setDefaultTimeout(6000);
  const errs = []; p.on("pageerror", e => errs.push(e.message)); p.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
  await p.goto("file://" + file);
  const log = [];
  const now = async () => (await p.locator('section[aria-label="Maintenant"]').first().innerText()).replace(/\s+/g, " ").slice(0, 140);
  const act = async (a, opts = {}) => { await p.locator(`[data-act="${a}"]`).first().click(opts); };
  const role = async r => { await p.locator(`.pbar [data-act="role"][data-v="${r}"]`).click(); };
  const submit = async () => { await p.locator('#sf button[type="submit"]').click(); };

  // 1. Lina writes the objective: an empty form is refused, then sent.
  await p.screenshot({ path: `${out}/deals-lina-objective.png` });
  await act("objSend");
  log.push("objective empty error: " + await p.locator(".err").count());
  await p.fill("#omin", "50"); await p.fill("#omax", "70");
  await p.fill("#octx", "Le son a été fait au studio de PDS : viser 70 %.");
  await act("objSend");
  log.push("lina after send: " + await now());
  // 2. Claire asks for a modification without a reason (refused), then with one.
  await role("dg"); await act("objNo"); await submit();
  log.push("motif required: " + await p.locator(".sheet .err").count());
  await p.fill("#mr", "Visez 60 % au moins, le clip est payé par PDS."); await submit();
  await role("lina");
  log.push("lina sees motif: " + await p.locator(".motif").count() + " · " + await now());
  await p.fill("#omin", "60"); await act("objSend");
  await role("dg"); await act("objOk");
  // 3. Lina plans the call; Glen sees the objective in the call.
  await role("lina"); await act("plan"); await submit();
  await role("glen");
  log.push("glen nav (no Label, no Finance): " + (await p.locator(".side").innerText()).replace(/\s+/g, " "));
  log.push("glen call: " + await now());
  log.push("objective in call: " + await p.locator(".box.target").count());
  await p.screenshot({ path: `${out}/deals-glen-call.png`, fullPage: true });
  await act("callDone");
  // 4. Glen cannot send while PO's terms are unchecked; edits the split to three parties.
  await act("toDg");
  log.push("unchecked terms refused: " + (await p.locator(".now .err").innerText()));
  await p.locator('[data-act="tedit"][data-k="master_split"]').click();
  await act("addParty");
  await p.locator('[data-pp="0"]').fill("50"); await p.locator('[data-pp="1"]').fill("25"); await p.locator('[data-pp="2"]').fill("20");
  await submit();
  log.push("split total error: " + (await p.locator(".sheet .err").innerText()));
  await p.locator('[data-pp="2"]').fill("25"); await submit();
  log.push("split saved, under objective: " + await p.locator(".cmp.out").count());
  await act("tok"); await act("tok");
  await act("addTerm"); await p.fill("#al", "Compte YouTube"); await p.fill("#av", "Le clip sort sur la chaîne de PDS"); await submit();
  await act("toDg");
  log.push("glen after send: " + await now());
  // 5. Claire validates on the document; Lina sends it.
  await role("dg");
  log.push("dg decides: " + await now());
  await p.screenshot({ path: `${out}/deals-dg-memo.png`, fullPage: true });
  await act("memoOk");
  await role("lina");
  log.push("lina send: " + await now());
  log.push("private link in the mail: " + (await p.locator(`section[aria-label="Maintenant"]`).innerText()).includes("pdsos.app"));
  await act("send");
  // 6. Yanis answers the e-mail (no private link): his reply lands in the deal, PO reads it, Glen confirms.
  await act("mailIn");
  await role("glen");
  log.push("glen reads the reply: " + await now());
  await p.locator('.pbar [data-act="go"][data-v="wait"]').click();
  await p.locator('[data-act="mailIn"][data-v="no"]').click();
  await role("glen"); await act("readOk");
  log.push("glen gets it back: " + await p.locator(".motif").innerText());
  await act("toDg"); await role("dg"); await act("memoOk");
  await role("lina"); await act("sendOther"); await submit();
  log.push("send other needs channel: " + await p.locator(".sheet .err").count());
  await p.locator('[data-act="how"][data-v="WhatsApp"]').click(); await submit();
  await act("noteReply"); await p.locator('[data-act="rep"][data-v="ok"]').click(); await submit();
  log.push("lina after reply: " + await now());
  // 7. Deals list: Glen does not see « Négocié par », Lina does.
  await act("list");
  log.push("lina list headers: " + (await p.locator("table.list thead").innerText()).replace(/\s+/g, " "));
  await role("glen");
  log.push("glen list headers: " + (await p.locator("table.list thead").innerText()).replace(/\s+/g, " "));
  // 8. Mobile.
  await p.setViewportSize({ width: 390, height: 844 });
  await p.locator('.pbar [data-act="go"][data-v="memo"]').click();
  log.push("mobile scrollWidth: " + await p.evaluate(() => document.documentElement.scrollWidth));
  await p.screenshot({ path: `${out}/deals-mobile-memo.png`, fullPage: true });
  await p.locator('.pbar [data-act="go"][data-v="reply"]').click();
  log.push("mobile reply scrollWidth: " + await p.evaluate(() => document.documentElement.scrollWidth));
  await p.screenshot({ path: `${out}/deals-mobile-reply.png`, fullPage: true });
  console.log(log.join("\n")); console.log("errors:", JSON.stringify(errs));
  await b.close();
})();

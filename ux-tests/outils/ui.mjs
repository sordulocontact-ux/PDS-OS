// Pilote de test : node ux-tests/outils/ui.mjs <role> <<'JS' … JS (navigateur gardé ouvert entre deux appels)
// Aides : page, go(url), see({max,n}), click(nom|RegExp|locator), fill(libellé, valeur), press, shot(nom), wait, scope, login, settle
import { createRequire } from "module";
import fs from "fs";
import os from "os";
import path from "path";
import { spawn } from "child_process";
import { fileURLToPath } from "url";
const ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../..",
);
const { chromium } = createRequire(ROOT + "/package.json")("playwright-core");
const S = process.env.UI_DIR || path.join(os.tmpdir(), "pds-ui");
fs.mkdirSync(S + "/shots", { recursive: true });
const BASE = process.env.UI_BASE || "http://localhost:3002";
const U = {
  dg: "claire.morel",
  cheffe: "lina.haddad",
  bm: "malik.durand",
  da: "nadia.benali",
};
const role = process.argv[2],
  base = role.replace(/\d+$/, ""),
  user = U[base];
const port =
  9330 + Object.keys(U).indexOf(base) + 10 * +(role.match(/\d+$/)?.[0] || 0);
const code = fs.readFileSync(0, "utf8");
let b;
const conn = () => chromium.connectOverCDP("http://127.0.0.1:" + port);
try {
  b = await conn();
} catch {
  spawn(
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    [
      "--headless=new",
      "--remote-debugging-port=" + port,
      "--user-data-dir=" + S + "/chrome-" + role,
      "--window-size=1440,900",
      "--no-first-run",
      "--lang=fr-FR",
      "about:blank",
    ],
    { detached: true, stdio: "ignore" },
  ).unref();
  for (let i = 0; i < 40 && !b; i++) {
    await new Promise((r) => setTimeout(r, 400));
    try {
      b = await conn();
    } catch {}
  }
}
const ctx = b.contexts()[0];
const page = ctx.pages()[0] || (await ctx.newPage());
await page.setViewportSize({ width: 1440, height: 900 });
page.setDefaultTimeout(6000);
const errs = [];
page.on(
  "console",
  (m) =>
    m.type() === "error" && errs.push("console: " + m.text().slice(0, 200)),
);
page.on("pageerror", (e) => errs.push("pageerror: " + String(e).slice(0, 200)));
page.on(
  "response",
  (r) =>
    r.status() >= 400 &&
    errs.push(
      "HTTP " + r.status() + " " + r.url().replace(BASE, "").slice(0, 110),
    ),
);
page.on("dialog", (d) => d.accept());
const wait = (ms) => page.waitForTimeout(ms);
const settle = async () => {
  await wait(200);
  let prev = "",
    same = 0;
  const t = Date.now();
  while (Date.now() - t < 6000) {
    const h = await page
      .evaluate(
        () =>
          (/Chargement…/.test(document.body.innerText)
            ? "L" + Math.random()
            : "") +
          document.body.innerText.length +
          location.href,
      )
      .catch(() => String(Math.random()));
    if (h === prev) {
      if (++same >= 2) return;
    } else same = 0;
    prev = h;
    await wait(150);
  }
};
const go = async (u) => {
  const t = Date.now();
  await page.goto(u.startsWith("http") ? u : BASE + u, {
    waitUntil: "domcontentloaded",
    timeout: 30000,
  });
  await settle();
  console.log(
    "→ " + page.url().replace(BASE, "") + " (" + (Date.now() - t) + " ms)",
  );
};
const scope = () => page.locator("[role=dialog]:visible").last();
const find = (name, o = {}) => {
  if (typeof name !== "string" && !(name instanceof RegExp)) return name;
  const root = o.in || page;
  let l = null;
  for (const r of o.role
    ? [o.role]
    : [
        "button",
        "link",
        "tab",
        "menuitem",
        "option",
        "radio",
        "checkbox",
        "menuitemradio",
        "menuitemcheckbox",
        "switch",
      ]) {
    const x = root.getByRole(r, { name, exact: o.exact });
    l = l ? l.or(x) : x;
  }
  return l.filter({ visible: true }).nth(o.nth || 0);
};
const click = async (name, o = {}) => {
  const d = !o.page && (await page.locator("[role=dialog]:visible").count());
  await find(name, { ...o, in: o.in || (d ? scope() : undefined) }).click();
  await settle();
  console.log("✓ " + name);
};
const fill = async (label, val, o = {}) => {
  const root = (await page.locator("[role=dialog]:visible").count())
    ? scope()
    : page;
  const l =
    typeof label === "string" || label instanceof RegExp
      ? root
          .getByLabel(label, { exact: o.exact })
          .or(root.getByPlaceholder(label))
          .filter({ visible: true })
          .nth(o.nth || 0)
      : label;
  await l.fill(val);
  await wait(400);
};
const press = async (k) => {
  await page.keyboard.press(k);
  await settle();
};
const see = async (o = {}) => {
  const n = o.max || 1200;
  const r = await page.evaluate(() => {
    const vis = (e) => {
      const r = e.getBoundingClientRect();
      const s = getComputedStyle(e);
      return (
        r.width > 1 &&
        r.height > 1 &&
        s.visibility !== "hidden" &&
        s.opacity !== "0"
      );
    };
    const ds = [
      ...document.querySelectorAll(
        "[role=dialog],[role=alertdialog],[role=menu],[role=listbox]",
      ),
    ].filter(vis);
    const root = ds.at(-1) || document.querySelector("main") || document.body;
    const nm = (e) =>
      (
        e.getAttribute("aria-label") ||
        e.innerText ||
        e.labels?.[0]?.innerText ||
        e.placeholder ||
        ""
      )
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 60);
    return {
      w: ds.length ? "FENÊTRE" : "PAGE",
      t: root.innerText.replace(/\n\s*\n+/g, "\n"),
      c: [
        ...root.querySelectorAll(
          "button,a[href],input,textarea,[role=combobox],[role=tab],[role=menuitem],[role=option]",
        ),
      ]
        .filter(vis)
        .map(
          (e) =>
            (e.getAttribute("role") || e.tagName.toLowerCase()) +
            "«" +
            nm(e) +
            "»" +
            (e.disabled ? "(off)" : ""),
        ),
      m: [
        ...document.querySelectorAll(
          "[data-sonner-toast],[role=status],[role=alert]",
        ),
      ]
        .filter(vis)
        .map((e) => e.innerText.trim())
        .filter(Boolean),
    };
  });
  console.log(
    "— " + r.w + " " + page.url().replace(BASE, "") + "\n" + r.t.slice(0, n),
  );
  if (o.ctl !== false)
    console.log(
      "CONTRÔLES(" + r.c.length + ") " + r.c.slice(0, o.n || 30).join(" | "),
    );
  if (r.m.length) console.log("MESSAGES " + r.m.join(" / "));
};
const shot = async (name, o = {}) => {
  const p = (o.dir || S + "/shots") + "/" + name + ".png";
  await page.screenshot({ path: p, scale: "css" });
  console.log("capture " + p);
};
const login = async () => {
  await go("/app");
  if (!page.url().includes("/login")) return;
  const pw = (fs
    .readFileSync(ROOT + "/.env.local", "utf8")
    .match(/^PREPROD_PASSWORD=(.*)$/m) || [])[1]
    .trim()
    .replace(/^["']|["']$/g, "");
  await page.locator("input[type=email]").fill(user + "@preprod.pds");
  await page.locator("input[type=password]").fill(pw);
  await page.keyboard.press("Enter");
  await page.waitForURL((u) => !String(u).includes("/login"), {
    timeout: 20000,
  });
  await settle();
};
const hideBar = () =>
  page
    .addStyleTag({ content: "[data-preprod-bar]{display:none!important}" })
    .catch(() => {});
try {
  await new (Object.getPrototypeOf(async () => {}).constructor)(
    "page",
    "go",
    "see",
    "click",
    "fill",
    "press",
    "shot",
    "wait",
    "find",
    "scope",
    "login",
    "settle",
    "hideBar",
    code,
  )(
    page,
    go,
    see,
    click,
    fill,
    press,
    shot,
    wait,
    find,
    scope,
    login,
    settle,
    hideBar,
  );
} catch (e) {
  console.log("✗ " + String(e.message).split("\n")[0]);
  await see({ max: 700, n: 15 }).catch(() => {});
}
if (errs.length)
  console.log("ERREURS:\n" + [...new Set(errs)].slice(0, 6).join("\n"));
process.exit(0);

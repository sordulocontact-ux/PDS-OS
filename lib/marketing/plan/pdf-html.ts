import { marketingActions } from "@/lib/i18n/fr/marketing-actions";
import { marketingStrategy } from "@/lib/i18n/fr/marketing-strategy";
import { planche } from "@/lib/i18n/fr/planche";
import type { MarketingAction } from "@/lib/marketing/actions/types";
import type { BriefData } from "@/lib/marketing/strategy/brief-data";
import { escapeHtml as esc } from "@/lib/strategy/documents/brief-html";
import { formatDay } from "@/lib/utils/day";
import { formatAmount } from "@/lib/utils/money";

const t = marketingStrategy;
const a = marketingActions;
const p = planche;

// Its days (12/12/2026): a period from its start to its end, « du 10 au 20
// déc. » and « J-14 → J-4 »; its sort in words beside them.
const dayCell = (x: MarketingAction) =>
  !x.date
    ? "—"
    : x.timing === "period" && x.endDate
      ? p.span(x.date, x.endDate)
      : formatDay(x.date);
const jnCell = (x: MarketingAction) =>
  x.offsetDays === null
    ? "—"
    : x.timing === "period" && x.endOffsetDays !== null
      ? p.spanJn(x.offsetDays, x.endOffsetDays)
      : a.jn(x.offsetDays);

/**
 * The Brief de sortie and its rétroplanning as one printable page: the
 * export that replaces the Plan de sortie's generator (Marketing par action,
 * 03/12/2026; « à valider avec Ibé »). Drawn from the live Brief.
 */
export function marketingPlanHtml(
  projectTitle: string,
  brief: BriefData,
  actions: MarketingAction[],
): string {
  const row = (k: string, v: string) =>
    `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`;
  const facts = [
    ...brief.releases.map((r) =>
      row(
        brief.releases.length > 1 ? r.name : t.facts.releaseOn,
        r.date ? formatDay(r.date) : "—",
      ),
    ),
    row(
      t.facts.envelope,
      brief.envelopeCents !== null ? formatAmount(brief.envelopeCents) : "—",
    ),
    ...(brief.objective ? [row(t.facts.objective, brief.objective)] : []),
    ...(brief.priority ? [row(t.facts.priority, brief.priority)] : []),
    row(t.facts.positioning, brief.positioning?.value ?? "—"),
    row(t.facts.audience, brief.audience.value ?? "—"),
  ].join("");
  const retro = brief.releases
    .map((r) => {
      const list = actions
        .filter(
          (x) => !x.cancelled && (x.release.id ?? null) === (r.id ?? null),
        )
        .map(
          (x) =>
            `<tr><td>${esc(dayCell(x))}</td><td>${esc(jnCell(x))}</td><td>${esc(p.timing[x.timing])}</td><td>${esc(x.name)}</td><td>${esc(a.types[x.type])}</td></tr>`,
        )
        .join("");
      return list
        ? `<h3>${esc(r.name)}${r.date ? ` · ${esc(formatDay(r.date))}` : ""}</h3><table class="retro">${list}</table>`
        : "";
    })
    .join("");
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>${esc(t.pdf.title(projectTitle))}</title>
<style>
body{font-family:-apple-system,Helvetica,Arial,sans-serif;color:#111;margin:40px;font-size:12px}
h1{font-size:22px;margin:0 0 20px}h2{font-size:15px;margin:28px 0 8px}h3{font-size:13px;margin:18px 0 6px}
table{width:100%;border-collapse:collapse}th,td{text-align:left;padding:6px 8px;border-bottom:1px solid #e5e5e5;vertical-align:top}
th{width:30%;color:#555;font-weight:500}.retro td:nth-child(2){font-family:monospace;color:#555}
</style></head><body>
<h1>${esc(t.pdf.title(projectTitle))}</h1>
<table>${facts}</table>
<h2>${esc(t.pdf.retro)}</h2>${retro}
${brief.restCents !== null ? `<p>${esc(t.rest)} : <strong>${esc(formatAmount(brief.restCents))}</strong></p>` : ""}
</body></html>`;
}

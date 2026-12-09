"use client";

import { SearchSelectRow } from "@/components/finance/search-select-row";
import { StatusBadge } from "@/components/ui/status-badge";
import type { FinanceTarget } from "@/lib/finance/treasury-queries";
import { clientInvoices } from "@/lib/i18n/fr/client-invoices";
import { budgetTargetHue, type Hue } from "@/lib/ui/category-hues";

const fr = { clientInvoices };

type Kind = "project" | "artist" | "deal";

const KINDS: Kind[] = ["project", "artist", "deal"];
const HUES: Record<Kind, Hue> = { ...budgetTargetHue, deal: "sky" };

export type IncomeFor = { projectId: string; artistId: string; dealId: string };

const keyOf = (kind: Kind, id: string) => `${kind}:${id}`;

/** What the income is for, from its three ids: the first set one. */
const chosen = (value: IncomeFor) =>
  value.projectId
    ? keyOf("project", value.projectId)
    : value.artistId
      ? keyOf("artist", value.artistId)
      : value.dealId
        ? keyOf("deal", value.dealId)
        : "";

/**
 * « Pour » of an income, as its sheet says it: one row choosing among the
 * projects, artists and deals (their kind a badge in its hue), where the
 * form had three menus. The choice sets one of the three ids and clears the
 * others; an income not touched keeps the three it had.
 */
export function IncomeTargetField({
  targets,
  value,
  onChange,
}: {
  targets: FinanceTarget[];
  value: IncomeFor;
  onChange: (value: IncomeFor) => void;
}) {
  const t = fr.clientInvoices.fields;
  const current = chosen(value);
  const live = targets
    .filter((x): x is FinanceTarget & { kind: Kind } =>
      (KINDS as string[]).includes(x.kind),
    )
    .filter((x) => !x.archived || keyOf(x.kind, x.id) === current)
    .sort(
      (a, b) =>
        KINDS.indexOf(a.kind) - KINDS.indexOf(b.kind) ||
        a.name.localeCompare(b.name, "fr"),
    );
  const kindOf = new Map(live.map((x) => [keyOf(x.kind, x.id), x.kind]));
  return (
    <SearchSelectRow
      id="income-target"
      label={t.target}
      options={{
        "": t.targetPlaceholder,
        ...Object.fromEntries(live.map((x) => [keyOf(x.kind, x.id), x.name])),
      }}
      value={current}
      keywords={(key) => {
        const kind = kindOf.get(key);
        return kind ? t.targetKinds[kind] : "";
      }}
      badge={(key) => {
        const kind = kindOf.get(key);
        return kind ? (
          <StatusBadge tone={HUES[kind]} size="sm">
            {t.targetKinds[kind]}
          </StatusBadge>
        ) : null;
      }}
      onChange={(key) => {
        const [kind, id] = key.split(":");
        onChange({
          projectId: kind === "project" ? id : "",
          artistId: kind === "artist" ? id : "",
          dealId: kind === "deal" ? id : "",
        });
      }}
    />
  );
}

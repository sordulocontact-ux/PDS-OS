// What still stands between the SACEM dossier on screen and its version to
// sign: the lines no field answers, and how many things are left. The SQL
// (formality_missing) stays the only judge. Pure, client-safe.

import { routes } from "@/lib/auth/redirects";
import { legalBulletin } from "@/lib/i18n/fr/legal-bulletin";
import { legalClearance } from "@/lib/i18n/fr/legal-clearance";
import { legalFormalities } from "@/lib/i18n/fr/legal-formalities";
import { answeredOnScreen } from "@/lib/legal/formalities/answered";
import { formalityMissingLabel } from "@/lib/legal/formalities/definition";
import type { FieldStateEntry } from "@/lib/legal/formalities/field-states";
import { onBulletin } from "@/lib/legal/formalities/participants";
import {
  lineUnits,
  linesTotal,
  type Shared,
} from "@/lib/legal/formalities/phono-lines";
import type { TitleFormality } from "@/lib/legal/formalities/types";
import { FULL } from "@/lib/legal/splits/shares";
import { legalDemarcheHref } from "@/lib/ui/legal-steps";

const fr = { legalBulletin, legalClearance, legalFormalities };

/** What no field of the page answers, and where it is. */
export type Pending = {
  key: string;
  label: string;
  text?: string;
  href?: string;
  link?: string;
};

export function pendingLines(
  projectId: string,
  title: TitleFormality,
  values: Record<string, unknown>,
): Pending[] {
  const t = fr.legalFormalities;
  const b = fr.legalBulletin.todo;
  return (title.formality?.missing ?? [])
    .filter((code) => !answeredOnScreen(code, values))
    .flatMap((code): Pending[] => {
      const [what, ...rest] = code.split(":");
      const arg = rest.join(":");
      const label = formalityMissingLabel(code);
      switch (what) {
        case "title_provisional":
          return [
            {
              key: code,
              label,
              href: routes.projectTitles(projectId),
              link: t.fieldErrors.nameTitle,
            },
          ];
        case "author_missing":
          return [
            {
              key: code,
              label,
              href: routes.masterCredits(title.masterId),
              link: t.fieldErrors.markInstrumental,
            },
          ];
        case "split_unconfirmed":
        case "split_disputed":
          return [
            {
              key: code,
              label: t.page.split,
              text:
                what === "split_disputed"
                  ? t.page.splitDisputed
                  : t.page.splitAwaited(arg),
              href: legalDemarcheHref(projectId, "split", title.masterId),
              link: b.openSplit,
            },
          ];
        case "borrowing": {
          const status = title.borrowings.find(
            (x) =>
              x.work === arg && !["cleared", "abandoned"].includes(x.status),
          )?.status;
          return [
            {
              key: code,
              label: t.page.borrowings,
              text: [`« ${arg} »`, status && fr.legalClearance.statuses[status]]
                .filter(Boolean)
                .join(" · "),
              href: routes.projectLegalStep(projectId, "clearances"),
              link: b.openClearances,
            },
          ];
        }
        case "composer_missing":
        case "creators":
        case "creators_max":
        case "publishers_max":
        case "publishers_choice":
          return [{ key: code, label }];
        default:
          return [];
      }
    });
}

// Said in a participant's or a publisher's detail.
const IN_DETAIL =
  /^(creator_name|creator_first|publisher_name|publisher_link|publisher_label):(\d+)$/;

/** The rows (from 0) whose detail misses something. */
export function lackingRows(missing: string[]) {
  const rows = { creators: [] as number[], publishers: [] as number[] };
  for (const code of missing) {
    const m = IN_DETAIL.exec(code);
    if (!m) continue;
    const list = m[1].startsWith("creator") ? rows.creators : rows.publishers;
    if (!list.includes(Number(m[2]) - 1)) list.push(Number(m[2]) - 1);
  }
  return rows;
}

/** A line without a share, or lines that do not make 100 %. */
export function sharesWrong(s: Shared): boolean {
  const lines = [
    ...s.creators.flatMap((c, creator) =>
      onBulletin(c) ? c.roles.map((role) => ({ creator, role })) : [],
    ),
    ...s.publishers.map((_, publisher) => ({ publisher })),
  ];
  return (
    lines.length > 0 &&
    (linesTotal(s) !== FULL || lines.some((l) => lineUnits(s, l) === 0))
  );
}

// Answered by a line of its own, by the people's list or by the foot.
const ELSEWHERE = ["creators", "publishers", "phono_split"];

/** The fields of the work (and the publishing contract) that miss. */
export const missingFields = (
  items: FieldStateEntry[],
  keys: ReadonlySet<string>,
  provisional: boolean,
): string[] =>
  items
    .filter((i) => i.state === "missing" && keys.has(i.key))
    .filter((i) => !ELSEWHERE.includes(i.key))
    .filter((i) => !(provisional && i.key === "title"))
    .map((i) => i.key);

export function countLeft(input: {
  fields: string[];
  pending: Pending[];
  shared: Shared;
  missing: string[];
  values: Record<string, unknown>;
}): number {
  return (
    input.fields.length +
    input.pending.length +
    input.shared.creators.filter(
      (c) => !c.performer_only && c.roles.length === 0,
    ).length +
    input.missing.filter(
      (code) => IN_DETAIL.test(code) && !answeredOnScreen(code, input.values),
    ).length +
    (sharesWrong(input.shared) ? 1 : 0)
  );
}

// The SACEM bulletin generated, read as a document (audit du Juridique du
// 04/12/2026, lot 5): one sentence per section of the 725 — Œuvre,
// Créateurs, Éditeurs, Répartition, Exploitation — from the values the
// version was generated with, never recomputed. Pure, client-safe.

import { legalFormalities } from "@/lib/i18n/fr/legal-formalities";
import {
  readCreators,
  readPhonoSplit,
  readPublishers,
} from "@/lib/legal/formalities/participants";
import { formatDay } from "@/lib/utils/day";

const fr = { legalFormalities };

export type SummaryLine = { label: string; text: string };

const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");

export function bulletinSummary(
  values: Record<string, { value: unknown } | undefined>,
): SummaryLine[] {
  const t = fr.legalFormalities;
  const s = t.summary;
  const v = (key: string) => values[key]?.value;
  const creators = readCreators(v("creators")).filter((c) => !c.performer_only);
  const publishers = readPublishers(v("publishers"));
  const split = readPhonoSplit(v("phono_split"));
  const depDr = (v("dep_dr") ?? {}) as { choice?: string };
  const nameOf = (c: (typeof creators)[number]) =>
    c.pseudonym || [c.first_name, c.last_name].filter(Boolean).join(" ");
  const work = [
    str(v("title")) && `« ${str(v("title"))} »`,
    str(v("duration")),
    str(v("genre")),
    str(v("performers")) && s.performedBy(str(v("performers"))),
  ].filter(Boolean);
  const first = str(v("first_exploitation"));
  const lines: SummaryLine[] = [
    { label: s.work, text: work.join(", ") },
    {
      label: s.creators,
      text: creators
        .map(
          (c) =>
            `${nameOf(c)}, ${c.roles
              .map((r) => t.qualities[r]?.toLowerCase() ?? r)
              .join(" et ")}`,
        )
        .join(" ; "),
    },
    {
      label: s.publishers,
      text: split.no_publisher
        ? s.noPublisher
        : publishers
            .map((p) =>
              p.represents?.length
                ? s.publisherOf(
                    p.name,
                    p.represents
                      .map((i) =>
                        creators[i - 1] ? nameOf(creators[i - 1]) : "",
                      )
                      .filter(Boolean)
                      .join(", "),
                  )
                : p.name,
            )
            .join(" ; "),
    },
    {
      label: s.sharing,
      text: [
        split.custom
          ? s.phono(
              split.custom.author,
              split.custom.composer,
              split.custom.publisher,
            )
          : split.no_publisher
            ? s.phonoNoPublisher
            : s.phonoUsual,
        depDr.choice ? (s.depDr[depDr.choice] ?? null) : null,
      ]
        .filter(Boolean)
        .join(" "),
    },
    {
      label: s.exploitation,
      text: [
        first
          ? s.firstOn(
              /^\d{4}-\d{2}-\d{2}$/.test(first) ? formatDay(first) : first,
            )
          : null,
        str(v("territories")) ? s.territories(str(v("territories"))) : null,
      ]
        .filter(Boolean)
        .join(", "),
    },
  ];
  return lines.filter((l) => l.text !== "");
}

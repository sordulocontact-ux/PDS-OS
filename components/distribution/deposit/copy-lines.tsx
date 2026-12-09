import { CopyButton } from "@/components/ui/copy-button";
import { FactSourceHint } from "@/components/ui/fact-source-hint";
import type { DossierSection } from "@/lib/distribution/delivery-file";
import { distribution } from "@/lib/i18n/fr/distribution";
import { distributionJourney } from "@/lib/i18n/fr/distribution-journey";

const fr = { distribution, distributionJourney };

const t = fr.distributionJourney.deposit;
const d = fr.distributionJourney.dossier;

/**
 * « Ce que vous saisissez dans The Orchard » (audit du 04/12/2026, lot 8):
 * the validated version as a document to copy, one line per value with
 * « Copier », grouped as The Orchard's form asks them. The manual deposit
 * is said behind ⓘ, never as a banner. Empty values and the audio (a file,
 * not a value) are left out.
 */
export function CopyLines({ sections }: { sections: DossierSection[] }) {
  const groups = sections
    .map((s) => ({
      key: s.key,
      title: s.title,
      fields: s.groups.flatMap((g) =>
        g.fields
          .filter((f) => f.value && !f.key.startsWith("final-") && f.value !== fr.distribution.dossier.none)
          .map((f) => ({ ...f, id: `${g.key}-${f.key}-${f.label}` })),
      ),
    }))
    .filter((g) => g.fields.length > 0);
  return (
    <section className="flex flex-col gap-3">
      <h3 className="flex items-center gap-1 text-body-md font-semibold">
        {t.copyTitle}
        <FactSourceHint label={t.manual} />
      </h3>
      <div className="flex flex-col divide-y divide-[color:var(--border-hairline)] overflow-hidden rounded-xl border border-[color:var(--border-hairline)] bg-card">
        {groups.map((g) => (
          <div key={g.key} className="flex flex-col">
            <span className="px-4 pt-3 text-caption text-[color:var(--text-tertiary)]">{g.title}</span>
            <ul className="flex flex-col">
              {g.fields.map((f) => (
                <li key={f.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-2.5">
                  <span className="flex min-w-0 flex-col">
                    <span className="text-caption text-[color:var(--text-secondary)]">{f.label}</span>
                    <span className="break-words">{f.value}</span>
                  </span>
                  <CopyButton
                    value={f.value ?? ""}
                    label={d.copy}
                    copiedLabel={d.copied(f.value ?? "")}
                    icon={null}
                    variant="outline"
                    size="sm"
                  />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

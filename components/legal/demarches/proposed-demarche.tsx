import { legalDemarches } from "@/lib/i18n/fr/legal-demarches";
import type { Demarche } from "@/lib/legal/demarches/build";
import { StepSection } from "@/components/shell/journey/step-section";

const fr = { legalDemarches };

const t = fr.legalDemarches.proposed;

/**
 * A démarche the code proposes while the plan is not launched (proto
 * « Projet complet »): what will come, gesture by gesture, with who makes
 * each one (why it starts later: the lock of its step).
 */
export function ProposedDemarche({ demarche }: { demarche: Demarche }) {
  const gestures = t.gestures[demarche.kind] ?? [];
  // Named when the journey knows who (audit du 29/11/2026: « Le
  // responsable »).
  const who = (by: string) =>
    by === "them"
      ? demarche.subject
      : by === "owner"
        ? (demarche.step.owner?.name ?? t.owner)
        : by === "dg"
          ? (demarche.step.validator?.name ?? t.who.dg)
          : (t.who[by] ?? t.owner);
  // Why it starts later is said once, by the lock above (« Se débloque
  // après : Plan d'action »), never again in a note.
  return (
    <div className="flex flex-col gap-3.5 modern:gap-4">
      <StepSection title={t.comes}>
        <ol className="flex flex-col gap-1.5 text-[length:var(--type-body-sm)] leading-[var(--type-body-sm-lh)]">
          {gestures.map(([by, label], index) => (
            <li key={label} className="flex flex-wrap gap-x-2">
              <span className="font-medium">
                {index + 1}. {label}
              </span>
              <span className="text-[color:var(--text-secondary)]">
                {who(by)}
              </span>
            </li>
          ))}
        </ol>
      </StepSection>
    </div>
  );
}

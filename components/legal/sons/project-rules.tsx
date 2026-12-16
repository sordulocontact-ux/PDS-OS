import { GuestTemplateRule } from "@/components/legal/sons/guest-template-rule";
import { SonLines } from "@/components/legal/sons/son-group";
import { StepSection } from "@/components/shell/journey/step-section";
import { legalCollective } from "@/lib/i18n/fr/legal-collective";
import type { SonsConfirmation } from "@/lib/legal/confirmation/sons-queries";

const fr = { legalCollective };

/**
 * « Règles du projet » at the Confirmation (proto « Cartes », 04/12/2026):
 * facts of the project, not people, a line each (RuleLine, the sons'
 * design since 17/12/2026): the
 * main artist of a collective (no agreement, the label's artist), the guest
 * in featuring and its participation's template (GuestTemplateRule: the
 * direction chooses it on the card; a project of its own: only when it has
 * a guest, without template), the SACEM.
 */
export function ProjectRules({
  projectId,
  view,
}: {
  projectId: string;
  view: SonsConfirmation;
}) {
  const t = fr.legalCollective.confirmation;
  const nature = view.rules.artistNature
    ? t.natures[view.rules.artistNature]
    : t.slot;
  const template = view.guestTemplate;
  return (
    <StepSection title={t.rules}>
      <SonLines>
        {view.mainArtist && (
          <RuleLine label={view.mainArtist} value={t.mainArtist} />
        )}
        {view.guestRule && (
          <RuleLine
            label={t.guest}
            value={nature}
            note={
              template ? (
                <GuestTemplateRule
                  projectId={projectId}
                  template={template.template}
                  options={template.options}
                  canChoose={template.canChoose}
                  direction={template.direction}
                />
              ) : undefined
            }
          />
        )}
        <RuleLine
          label={t.sacem}
          value={view.rules.sacemManagedOutside ? t.sacemPublisher : t.sacemPds}
        />
      </SonLines>
    </StepSection>
  );
}

/** A rule of the project, a line: what it is about, then what holds. */
function RuleLine({
  label,
  value,
  note,
}: {
  label: string;
  value: string;
  note?: React.ReactNode;
}) {
  return (
    <div className="grid min-w-0 gap-x-6 gap-y-2 px-4 py-3 @2xl:grid-cols-[minmax(12rem,18rem)_1fr]">
      <span className="flex min-h-[1.875rem] items-center font-medium break-words">
        {label}
      </span>
      <span className="flex min-h-[1.875rem] min-w-0 flex-col justify-center gap-1">
        <span className="break-words text-[color:var(--text-secondary)]">
          {value}
        </span>
        {note}
      </span>
    </div>
  );
}

import { GuestTemplateRule } from "@/components/legal/sons/guest-template-rule";
import { SonCardGrid } from "@/components/legal/sons/son-group";
import { StepSection } from "@/components/shell/journey/step-section";
import { FactCard } from "@/components/ui/fact-card";
import { legalCollective } from "@/lib/i18n/fr/legal-collective";
import type { SonsConfirmation } from "@/lib/legal/confirmation/sons-queries";
import { cn } from "@/lib/utils";

const fr = { legalCollective };

/**
 * « Règles du projet » at the Confirmation (proto « Cartes », 04/12/2026):
 * facts of the project, not people, a FactCard each in the sons' grid: the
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
  // The direction's choice needs the room of two cards.
  const choosing = Boolean(template?.canChoose && !template.template);
  return (
    <StepSection title={t.rules}>
      <SonCardGrid>
        {view.mainArtist && (
          <FactCard label={view.mainArtist} value={t.mainArtist} />
        )}
        {view.guestRule && (
          <div
            className={cn(
              "flex min-w-0 flex-col [&>*]:flex-1",
              choosing && "col-span-full @2xl:col-span-2",
            )}
          >
            <FactCard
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
          </div>
        )}
        <FactCard
          label={t.sacem}
          value={view.rules.sacemManagedOutside ? t.sacemPublisher : t.sacemPds}
        />
      </SonCardGrid>
    </StepSection>
  );
}

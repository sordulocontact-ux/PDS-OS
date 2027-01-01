import type { DeliverableStepProps } from "@/lib/marketing/plan/page-props";
import { ProductionStepPanel } from "@/components/production/journey/production-step-panel";
import { TeamsSection } from "@/components/production/teams/teams-section";
import { EquipmentSection } from "@/components/production/preprod/equipment-section";
import { can } from "@/lib/auth/access";
import { stepContext } from "@/lib/production/journey/context";
import { prepContext } from "@/lib/production/journey/prep-context";

/** Internal production: each team (its people and its brief) and the gear —
 * the director of photography's list arrives here through his link, as needs
 * to price. */
export async function ProductionGearBody({ params }: DeliverableStepProps) {
  const { projectId, deliverableId } = await params;
  const { step, steps, access } = await stepContext(
    projectId,
    deliverableId,
    "gear",
  );
  const { data, sheet, preprod, o, today, common, people } = await prepContext(
    projectId,
    deliverableId,
  );
  return (
    <ProductionStepPanel
      projectId={projectId}
      deliverableId={deliverableId}
      step={step}
      steps={steps}
    >
      <TeamsSection
        {...common}
        {...people}
        deliverableId={deliverableId}
        needs={data.needs}
        director={sheet.director}
        choices={sheet.brief}
        briefs={o.briefs}
        rows={preprod.briefs}
        canAddContact={can(access, "manage_network")}
      />
      <EquipmentSection
        {...common}
        {...people}
        organizationId={access.organizationId}
        preprod={preprod}
        brief={sheet.brief}
        today={today}
      />
    </ProductionStepPanel>
  );
}

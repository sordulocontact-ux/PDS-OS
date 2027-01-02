import type { DeliverableStepProps } from "@/lib/marketing/plan/page-props";
import { ProductionStepPanel } from "@/components/production/journey/production-step-panel";
import { stepContext } from "@/lib/production/journey/context";
import { notFound, redirect } from "next/navigation";

import { MontageView } from "@/components/production/montage/montage-view";
import { CutDecision } from "@/components/production/post/cut-decision";
import { ReferencesSection } from "@/components/production/post/references-section";
import { ShootAlert } from "@/components/production/post/shoot-alert";
import { VersionsSection } from "@/components/production/post/versions-section";
import { LightVersionsStep } from "@/components/production/light/light-steps";
import { can } from "@/lib/auth/access";
import { requireApproved } from "@/lib/auth/dal";
import { actionPointHref } from "@/lib/marketing/actions/href";
import { loadLightFacts } from "@/lib/production/light/queries";
import { trackOf } from "@/lib/production/track";
import { createClient } from "@/lib/supabase/server";
import { routes } from "@/lib/auth/redirects";
import { productionPost } from "@/lib/i18n/fr/production-post";
import { effectiveLogistics } from "@/lib/production/logistics";
import { montageReferences } from "@/lib/production/post/montage";
import { loadProductionSheet } from "@/lib/production/sheet";
import { postFor } from "@/lib/production/tab-data";
import { requireLaunchedProject } from "@/lib/projects/queries";
import { allInOrder } from "@/lib/utils/parallel";

const fr = { productionPost };

const t = fr.productionPost;

/**
 * Marketing › Production › one deliverable › Postproduction (ticket
 * « Workflow Production complet », parcours 14 to 18). Produced by PDS:
 * « Montage » with one editor (MontageView, Sacha 01 and 02/01/2027), its
 * page, the versions watched, one decision each. Produced by a company: the
 * references, the versions it deposits on its link and the decision on them,
 * an external validation beside ours when there is one.
 */
export async function ProductionPostBody({ params }: DeliverableStepProps) {
  const { projectId, deliverableId } = await params;
  // A cover or teasers drawn from the clip: the light journey's Versions.
  const ctx = await stepContext(projectId, deliverableId, "post");
  const light = ctx.data.sheet;
  if (
    light &&
    trackOf(ctx.data.deliverable.title, light.derivedFromSheetId) !== "shoot"
  ) {
    const [facts, { data: canReview }] = await Promise.all([
      loadLightFacts(light.id, deliverableId, light.derivedFromSheetId),
      (await createClient()).rpc("production_can_review", {
        p_project_id: projectId,
      }),
    ]);
    return (
      <ProductionStepPanel
        projectId={projectId}
        deliverableId={deliverableId}
        step={ctx.step}
        steps={ctx.steps}
      >
        <LightVersionsStep
          projectId={projectId}
          data={ctx.data}
          facts={facts}
          organizationId={ctx.access.organizationId}
          canReview={canReview === true}
        />
      </ProductionStepPanel>
    );
  }
  const [access, project] = await allInOrder([
    requireApproved(),
    requireLaunchedProject(projectId),
  ]);
  const data = await loadProductionSheet(projectId, deliverableId, access);
  if (!data) notFound();
  const sheet = data.sheet;
  if (!sheet || !access.organizationId)
    redirect(routes.projectProductionSheet(projectId, deliverableId));

  const people = { members: data.members, contacts: data.contacts };
  const post = await postFor(projectId, deliverableId, access);
  if (!post) notFound();
  const { postStart, postEnd } = effectiveLogistics(
    sheet.logistics,
    data.heritage.fiche,
  );
  const scope = {
    projectId,
    sheetId: sheet.id,
    organizationId: access.organizationId,
    stepDefaults: {
      startsOn: postStart.value,
      endsOn: postEnd.value,
      datesSource: postStart.source ?? postEnd.source,
      accessNote: post.rushesLocation,
    },
  };
  const role = { canOrganize: data.canOrganize, canReview: post.canReview };
  // External: the company deposits on its link; the proto's decision on the
  // latest version, internal then external (PR-12).
  const external = sheet.organization.kind === "external";
  const cutWaiting =
    post.versions.find(
      (v) =>
        (v.status === "in_review" || v.status === "final_review") &&
        !v.intApproved,
    ) ?? null;
  const status =
    data.stageState !== "in_progress"
      ? t.locked
      : !role.canOrganize && !role.canReview
        ? t.readOnly
        : null;

  const { step: journeyStep, steps: journeySteps } = await stepContext(
    projectId,
    deliverableId,
    "post",
  );
  return (
    <ProductionStepPanel
      projectId={projectId}
      deliverableId={deliverableId}
      step={journeyStep}
      steps={journeySteps}
    >
      {status && <p className="text-sm text-muted-foreground">{status}</p>}
      {external ? (
        <>
          {post.shootAlert && <ShootAlert alert={post.shootAlert} />}
          <ReferencesSection
            scope={scope}
            fiche={data.heritage.fiche}
            brief={data.heritage.references}
            references={post.references}
            canOrganize={role.canOrganize}
          />
          <VersionsSection
            scope={scope}
            people={people}
            versions={post.versions}
            role={role}
            defaults={{
              author: null,
              nextNumber: (post.versions[0]?.number ?? 0) + 1,
            }}
            links={post.providerLinks}
          />
          {cutWaiting && role.canReview && (
            <CutDecision
              projectId={projectId}
              versionId={cutWaiting.id}
              number={cutWaiting.number}
            />
          )}
        </>
      ) : (
        <MontageView
          projectId={projectId}
          projectTitle={project.title}
          deliverableId={deliverableId}
          scope={scope}
          post={post}
          people={people}
          references={montageReferences({
            fiche: data.heritage.fiche?.references ?? [],
            brief: data.heritage.references,
            own: post.references,
          })}
          briefHref={
            data.heritage.fiche
              ? actionPointHref(projectId, deliverableId, "fiche")
              : null
          }
          canOrganize={role.canOrganize}
          canAddContact={can(access, "manage_network")}
          viewer={
            data.members.find((m) => m.personId === access.personId)?.name ??
            null
          }
        />
      )}
    </ProductionStepPanel>
  );
}

import { notFound } from "next/navigation";

import { ProjectHeader } from "@/components/projects/project-header";
import { ReleaseActions } from "@/components/projects/releases/release-actions";
import { ReleasesView } from "@/components/projects/releases/releases-view";
import { can } from "@/lib/auth/access";
import { requireApproved } from "@/lib/auth/dal";
import { listMasterCovers } from "@/lib/catalog/covers";
import { loadCommonSettings } from "@/lib/distribution/common-settings-queries";
import { fr } from "@/lib/i18n/fr";
import { canEditProject } from "@/lib/projects/edit-access";
import { requireLaunchedProject } from "@/lib/projects/queries";
import { loadCollectiveReleases } from "@/lib/release/collective-releases";
import type { ModuleFact } from "@/lib/ui/module-frame";
import { allInOrder } from "@/lib/utils/parallel";

export const metadata = { title: fr.collectiveReleases.title };

/**
 * « Sorties » of a launched collective (lot 13 of docs/pds-mic-plan.md,
 * décision 7): its mode (« Modifier » for who writes its titles) and its
 * releases — one per title, the compilation, or both — each with its own
 * date, UPC, ISRC and state. Never shown for another project (404, no entry
 * in its navigation): a simple project's release stays in its Distribution.
 */
export default async function ProjectReleasesPage({
  params,
}: PageProps<"/app/projects/[projectId]/releases">) {
  const { projectId } = await params;
  const [access, project] = await allInOrder([
    requireApproved(),
    requireLaunchedProject(projectId),
  ]);
  if (!project.collective) notFound();
  const data = await loadCollectiveReleases(project, access);
  const t = fr.collectiveReleases;
  // The dossiers are the owner's (RLS): her common gestures only.
  const owns = canEditProject(access, project);
  const masterIds = data.releases.flatMap((r) =>
    r.masterId ? [r.masterId] : [],
  );
  const [settings, covers] = await Promise.all([
    owns ? loadCommonSettings(projectId, data.releases) : null,
    masterIds.length ? listMasterCovers(masterIds) : new Map(),
  ]);
  // The mode is the button's label for who may change it; anyone else
  // reads it as the only fact (the releases are counted by their list).
  const facts: ModuleFact[] = data.canEdit
    ? []
    : [{ key: "mode", label: t.facts.mode, value: t.modes[data.mode] }];
  return (
    <div className="flex flex-col gap-6">
      <ProjectHeader
        projectId={projectId}
        title={t.title}
        facts={facts}
        actions={
          data.canEdit ? (
            <ReleaseActions
              projectId={projectId}
              mode={data.mode}
              settings={settings}
              canEditRights={can(access, "manage_catalog")}
            />
          ) : undefined
        }
      />
      <ReleasesView
        projectId={projectId}
        data={data}
        covers={Object.fromEntries(covers)}
        organizationId={access.organizationId}
        canCatalog={can(access, "manage_catalog")}
        canWaive={can(access, "validate")}
      />
    </div>
  );
}

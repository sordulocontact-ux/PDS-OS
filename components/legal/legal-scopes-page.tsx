import { ReleaseCover } from "@/components/catalog/artist-profile/release-cover";
import { ScopeLineText } from "@/components/legal/scope-line-text";
import { ProjectHeader } from "@/components/projects/project-header";
import { ContentCard } from "@/components/shell/content-card";
import {
  DataTable,
  DataTableBody,
  DataTableCell,
  DataTableHead,
  DataTableHeader,
  DataTableLink,
  DataTableMedia,
  DataTableRow,
} from "@/components/ui/data-table";
import { ToneCallout } from "@/components/ui/tone-callout";
import { ViewLink } from "@/components/ui/view-link";
import { listMasterCovers } from "@/lib/catalog/covers";
import { legalCollective } from "@/lib/i18n/fr/legal-collective";
import { legalDemarches } from "@/lib/i18n/fr/legal-demarches";
import { shell } from "@/lib/i18n/fr/shell";
import { scopeEntryHref } from "@/lib/legal/points";
import { scopeLine } from "@/lib/legal/son-lines";
import { PROJECT_SCOPE, type TitleLayout } from "@/lib/legal/title-groups";

const fr = { legalCollective, legalDemarches, shell };

/**
 * The entry of a collective's Juridique (proto « juridique-par-son »,
 * 03/12/2026; Sacha, 28/11/2026: never a son chosen by the code): « Projet »
 * as a card at the head, its one line of state (no gauge); then a list,
 * since a project may have many sons: each son's cover (the Catalogue's,
 * else the default visual), its name, « feat. … » and « Où il en est »,
 * the whole row opening it on the point of its frieze that waits for the
 * viewer. Before the Confirmation a son is closed (« Après : Confirmation »)
 * and opens the Dossier. `confirmed`: back from
 * the Confirmation, « Dossier confirmé. Les N sons sont ouverts. »
 */
export async function LegalScopesPage({
  projectId,
  layout,
  confirmed = false,
}: {
  projectId: string;
  layout: TitleLayout;
  confirmed?: boolean;
}) {
  const t = fr.legalCollective.list;
  const project = layout.scopes.find((scope) => scope.key === PROJECT_SCOPE);
  const projectEntry = project ? scopeEntryHref(layout, project) : null;
  const sons = layout.scopes.filter((scope) => scope.titleId !== null);
  const masterIds = sons.flatMap((s) => (s.masterId ? [s.masterId] : []));
  const covers =
    masterIds.length > 0 ? await listMasterCovers(masterIds) : new Map();
  const open = sons.filter((s) => !s.closed && !s.abandoned).length;
  return (
    <div className="flex flex-col gap-6">
      <ProjectHeader
        projectId={projectId}
        title={fr.shell.project.sidebar.legal}
      />
      {confirmed && open > 0 && (
        <ToneCallout tone="success" role="status">
          {t.opened(open)}
        </ToneCallout>
      )}
      <div className="flex flex-col gap-3">
        {project && projectEntry && (
          <ContentCard
            label={project.label}
            className="relative gap-1.5 has-[a:hover]:bg-[var(--control-bg-hover)]"
          >
            <ViewLink
              href={projectEntry}
              className="w-fit font-semibold outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:underline"
            >
              {project.label}
            </ViewLink>
            <ScopeLineText line={scopeLine(layout, project)} />
          </ContentCard>
        )}
        {sons.length > 0 && (
          <DataTable>
            <DataTableHeader>
              <DataTableHead fill>{t.son}</DataTableHead>
              <DataTableHead hideBelow="sm" className="w-2/5">
                {t.where}
              </DataTableHead>
            </DataTableHeader>
            <DataTableBody>
              {sons.map((son) => {
                // On its point that waits for the viewer; closed, the
                // Dossier.
                const entry = scopeEntryHref(layout, son);
                const cover = son.masterId ? covers.get(son.masterId) : null;
                return (
                  <DataTableRow key={son.key}>
                    <DataTableCell fill>
                      <DataTableMedia
                        visual={
                          <ReleaseCover
                            coverUrl={cover?.thumbUrl ?? null}
                            className="size-10 shrink-0 rounded-md"
                          />
                        }
                        title={
                          <DataTableLink href={entry}>
                            {son.abandoned
                              ? fr.legalDemarches.groups.abandoned(son.label)
                              : son.label}
                          </DataTableLink>
                        }
                        subtitle={son.guests ? t.feat(son.guests) : undefined}
                      />
                      {/* On a phone, where it stands under its name. */}
                      <span className="mt-1.5 block pl-13 sm:hidden">
                        <ScopeLineText line={scopeLine(layout, son)} />
                      </span>
                    </DataTableCell>
                    <DataTableCell hideBelow="sm" className="w-2/5">
                      <ScopeLineText line={scopeLine(layout, son)} />
                    </DataTableCell>
                  </DataTableRow>
                );
              })}
            </DataTableBody>
          </DataTable>
        )}
      </div>
    </div>
  );
}

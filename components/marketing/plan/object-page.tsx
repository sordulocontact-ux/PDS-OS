import type { ReactNode } from "react";

import { ProjectHeader } from "@/components/projects/project-header";
import { PageAsideHost } from "@/components/shell/page-aside";
import { routes } from "@/lib/auth/redirects";
import { marketingActions } from "@/lib/i18n/fr/marketing-actions";

const t = marketingActions;

/**
 * An object of the Marketing on its own page, like a deal's (proto
 * marketing-action.html, Sacha 03/12/2026): its name as the title with
 * « Qui fait quoi » beside it, the trail « Projet / Marketing / Objet »,
 * then its frieze, then the open point alone, full width, without a card.
 * No journey on the left, no pills: the Marketing page is the way back,
 * by the arrow before the name (Sacha, 04/12/2026). A frame may open at its
 * right (`PageAside`, the panel of an action of the Planche): the page
 * narrows to make room, title and frieze included.
 */
export function ObjectPage({
  projectId,
  title,
  back,
  actions,
  frieze,
  children,
}: {
  projectId: string;
  title: string;
  // Where the arrow before the name leads: the Marketing page, unless the
  // page is one level deeper (a page reached from a step of the Stratégie).
  back?: { href: string; label: string };
  actions?: ReactNode;
  // None on the Stratégie (Sacha 17/12/2026: its steps are the bar of
  // segments of its conversation).
  frieze?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex min-w-0 items-start gap-6">
      <div className="flex min-w-0 flex-1 flex-col gap-6">
        <ProjectHeader
          projectId={projectId}
          title={title}
          back={
            back ?? { href: routes.projectMarketing(projectId), label: t.back }
          }
          crumbs={[
            { label: t.title, href: routes.projectMarketing(projectId) },
            { label: title },
          ]}
          actions={actions}
        />
        {frieze}
        <div className="flex min-w-0 flex-col gap-5">{children}</div>
      </div>
      <PageAsideHost />
    </div>
  );
}

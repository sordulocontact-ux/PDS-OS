import { ProjectHeader } from "@/components/projects/project-header";
import { TitlesActions } from "@/components/projects/titles/titles-actions";
import { DataTableViews } from "@/components/ui/data-table-views";
import { SegmentedLinks } from "@/components/ui/segmented-control";
import { routes } from "@/lib/auth/redirects";
import { projectTitles } from "@/lib/i18n/fr/project-titles";
import { titleTracks } from "@/lib/i18n/fr/title-tracks";
import {
  invitedArtistIds,
  type InvitedTitle,
} from "@/lib/projects/title-rules";
import { legalParticipationsHref } from "@/lib/ui/legal-steps";

const fr = { projectTitles, titleTracks };

// « Titres » of a collective (Maël 25/11/2026): one entry, three views of
// the same titles — « Suivi » (/titles: each title's five steps, where a
// collective opens since 12/12/2026, and where the titles and their artists
// are edited) and « Parcours » (/tracks: each title's journeys, the way into
// its page) and « ISRC et ISWC » (/titles/codes, 01/01/2027: every title's
// codes typed or pasted in one go). The pages share this head and these
// views, so that switching view changes the table alone.

/**
 * The head of « Titres », the same on both views: the main artist, the
 * titles by status and the artists of the project; for its owner
 * « Ajouter un invité », then « ⋯ » (TitlesActions): « Changer l'artiste
 * principal », and « Participations et contrats » for whoever reads the
 * Juridique.
 */
export function TitlesHeader({
  project,
  canManage,
  canOpenLegal,
  choices,
  view,
  titles,
}: {
  // For « Ajouter un invité »: who is on a title already.
  titles: ReadonlyArray<InvitedTitle>;
  project: { id: string; type: string; artistName: string | null };
  canManage: boolean;
  canOpenLegal: boolean;
  // titleBoardChoices: what « Ajouter un titre » and « Changer l'artiste
  // principal » choose from (empty when the viewer does not write).
  choices: {
    masterOptions: Record<string, string>;
    artists: { options: Record<string, string>; mainArtistId: string | null };
  };
  // The view shown: « Participations et contrats » opens over it.
  view: "titles" | "tracks";
}) {
  // No facts line (Sacha, 27/11/2026: « Artiste principal PDS · Titres 2 en
  // cours · Artistes 7 » floated under the title): the counts are the list's,
  // the main artist is changed from « ⋯ ».
  return (
    <ProjectHeader
      projectId={project.id}
      facts={[]}
      actions={
        canManage || canOpenLegal ? (
          <TitlesActions
            projectId={project.id}
            masterOptions={choices.masterOptions}
            artists={choices.artists}
            canManage={canManage}
            guestFirst={project.type === "content"}
            invited={invitedArtistIds(titles)}
            legalHref={
              canOpenLegal ? legalParticipationsHref(project.id, view) : null
            }
          />
        ) : undefined
      }
    />
  );
}

// « Suivi » (/titles), where a collective opens, then « Parcours »
// (/tracks), then « ISRC et ISWC » (/titles/codes).
type TitleView = "tracks" | "artists" | "codes";

function titleViews(projectId: string, current: TitleView) {
  const t = fr.projectTitles.board.views;
  return [
    {
      href: routes.projectTitles(projectId),
      label: t.steps,
      current: current === "artists",
    },
    {
      href: routes.projectTracks(projectId),
      label: t.journeys,
      current: current === "tracks",
    },
    {
      href: routes.projectTitleCodes(projectId),
      label: t.codes,
      current: current === "codes",
    },
  ];
}

/** The views above the table, each its own page. */
export function TitlesViews({
  projectId,
  current,
  children,
}: {
  projectId: string;
  current: TitleView;
  children: React.ReactNode;
}) {
  return (
    <DataTableViews
      label={fr.titleTracks.views.label}
      views={titleViews(projectId, current)}
    >
      {children}
    </DataTableViews>
  );
}

/** The views alone, for a list that puts its filter button beside
 * them (« Suivi », TitlesBoard `views`). */
export function TitlesViewsSwitch({
  projectId,
  current,
}: {
  projectId: string;
  current: TitleView;
}) {
  return (
    <SegmentedLinks
      label={fr.titleTracks.views.label}
      options={titleViews(projectId, current).map((view) => ({
        key: view.href,
        href: view.href,
        label: view.label,
        current: view.current,
      }))}
    />
  );
}

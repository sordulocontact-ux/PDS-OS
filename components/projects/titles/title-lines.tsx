import { IconDisc } from "@/components/icons";
import { EmptyState } from "@/components/shell/empty-state";
import {
  DataTable,
  DataTableBody,
  DataTableCell,
  DataTableGroupRow,
  DataTableHead,
  DataTableHeader,
  DataTableLink,
  DataTableRow,
  EMPTY_CELL,
} from "@/components/ui/data-table";
import { StatusBadge } from "@/components/ui/status-badge";
import { ViewLink } from "@/components/ui/view-link";
import { routes } from "@/lib/auth/redirects";
import { formatDuration } from "@/lib/catalog/types";
import { projectTitles } from "@/lib/i18n/fr/project-titles";
import type { TitleLine } from "@/lib/projects/title-lines";
import { creditsTone } from "@/lib/projects/title-lines-rules";
import { cn } from "@/lib/utils";

const fr = { projectTitles };
const t = fr.projectTitles.lines;

/**
 * « Titres » of a launched collective (Ibé « PDS MIC 3 », subject 01): one
 * line a title, read left to right — name, duration, artists, audio, credits
 * — and its the title's name opens its page, and its credits state, while a composer
 * or an author is missing, leads to its credits at the Catalogue (no button
 * in the rows). The named titles only: those still to be named had nothing
 * in any column (01/01/2027, « trop chargée »), they are one band with their
 * count, which opens « Titres »; the abandoned ones are read there.
 * Rendered on the server; every state is computed (title-lines-rules.ts).
 */
export function TitleLines({
  projectId,
  lines,
  mainArtist,
  canManage,
}: {
  projectId: string;
  lines: TitleLine[];
  // The project's main artist, first of « PDS + Danilo ».
  mainArtist: string | null;
  // The project's owner: the empty state offers « Ajouter un titre ».
  canManage: boolean;
}) {
  if (lines.length === 0) {
    const empty = fr.projectTitles.board.empty;
    return (
      <EmptyState
        icon={IconDisc}
        title={empty.title}
        body={canManage ? empty.body : empty.readOnly}
      />
    );
  }
  const real = lines.filter((l) => l.group === "real");
  const toName = lines.filter((l) => l.group === "to_name");
  const row = (line: TitleLine) => (
    <TitleLineRow
      key={line.id}
      projectId={projectId}
      line={line}
      mainArtist={mainArtist}
    />
  );
  return (
    <DataTable>
      <DataTableHeader>
        <DataTableHead fill icon="master">
          {t.columns.title}
        </DataTableHead>
        <DataTableHead icon="hours" hideBelow="md" className="w-24">
          {t.columns.duration}
        </DataTableHead>
        <DataTableHead icon="artist" hideBelow="md">
          {t.columns.artists}
        </DataTableHead>
        <DataTableHead icon="audio" hideBelow="lg">
          {t.columns.audio}
        </DataTableHead>
        <DataTableHead icon="people" hideBelow="sm">
          {t.columns.credits}
        </DataTableHead>
      </DataTableHeader>
      <DataTableBody>
        {real.map(row)}
        {toName.length > 0 && (
          <DataTableGroupRow columns={5}>
            <ViewLink
              href={routes.projectTracks(projectId)}
              className="text-[length:var(--type-body-md)] font-semibold outline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-[color:var(--focus-ring)]"
            >
              {t.toName}
              <span className="ml-1.5 font-medium text-[color:var(--text-tertiary)]">
                {toName.length}
              </span>
            </ViewLink>
          </DataTableGroupRow>
        )}
      </DataTableBody>
    </DataTable>
  );
}

function TitleLineRow({
  projectId,
  line,
  mainArtist,
}: {
  projectId: string;
  line: TitleLine;
  mainArtist: string | null;
}) {
  const abandoned = line.group === "abandoned";
  const guests = line.guests.join(", ");
  const artists = [mainArtist, guests].filter(Boolean).join(" + ");
  const toComplete =
    !abandoned && line.masterId !== null && line.credits !== "complete";
  return (
    <DataTableRow>
      <DataTableCell fill>
        <DataTableLink href={routes.projectTrack(projectId, line.id)}>
          <span
            className={cn(abandoned && "text-[color:var(--text-secondary)]")}
          >
            {line.label}
          </span>
        </DataTableLink>
      </DataTableCell>
      <DataTableCell hideBelow="md" className="w-24">
        {line.durationSeconds
          ? formatDuration(line.durationSeconds)
          : EMPTY_CELL}
      </DataTableCell>
      <DataTableCell hideBelow="md">
        <span className="truncate">
          {artists || EMPTY_CELL}
          {line.pendingGuests && !abandoned && (
            <span className="text-[color:var(--text-tertiary)]">
              {" "}
              ({t.proposed})
            </span>
          )}
        </span>
      </DataTableCell>
      <DataTableCell hideBelow="lg">
        {abandoned ? (
          EMPTY_CELL
        ) : (
          <StatusBadge tone={line.audio.tone} size="sm" dot>
            {t.audio[line.audio.word]}
          </StatusBadge>
        )}
      </DataTableCell>
      <DataTableCell hideBelow="sm">
        {abandoned || !line.credits ? (
          EMPTY_CELL
        ) : toComplete ? (
          // The state is the link: it leads to the title's credits.
          <ViewLink
            href={routes.masterCredits(line.masterId ?? "")}
            className="relative z-10 inline-flex hover:underline"
          >
            <StatusBadge tone={creditsTone[line.credits]} size="sm" dot>
              {t.credits[line.credits]}
            </StatusBadge>
          </ViewLink>
        ) : (
          <StatusBadge tone={creditsTone[line.credits]} size="sm" dot>
            {t.credits[line.credits]}
          </StatusBadge>
        )}
      </DataTableCell>
    </DataTableRow>
  );
}

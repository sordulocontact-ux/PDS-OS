"use client";

import { IconCalendarDays, IconPenWriting2 } from "nucleo-sharp-essential";
import { useState } from "react";

import { Field } from "@/components/auth/field";
import { FormMessage } from "@/components/auth/form-message";
import { CodeInput } from "@/components/catalog/codes/code-input";
import { TitleCover } from "@/components/catalog/title/title-cover";
import { IconDisc } from "@/components/icons";
import { ReleaseWaiverButtons } from "@/components/legal/participations/waiver-actions";
import { NameTitleButton } from "@/components/projects/releases/name-title-button";
import { OptionSelect } from "@/components/projects/option-select";
import { EmptyState } from "@/components/shell/empty-state";
import {
  DataTable,
  DataTableActionsCell,
  DataTableActionsHead,
  DataTableBody,
  DataTableCell,
  DataTableGroupRow,
  DataTableHead,
  DataTableHeader,
  DataTableRow,
  EMPTY_CELL,
} from "@/components/ui/data-table";
import { DialogFormActions } from "@/components/ui/dialog-form-actions";
import { FormDialog } from "@/components/ui/form-dialog";
import { RowActions, type RowAction } from "@/components/ui/row-actions";
import { SavedInput } from "@/components/ui/saved-input";
import { StatusBadge } from "@/components/ui/status-badge";
import { ViewLink } from "@/components/ui/view-link";
import { routes } from "@/lib/auth/redirects";
import type { MasterCover } from "@/lib/catalog/cover-rules";
import { withRelease } from "@/lib/distribution/scope";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { normalizeUpc, upcError } from "@/lib/distribution/upc";
import { setReleaseUpc } from "@/lib/distribution/upc-actions";
import { collectiveReleases } from "@/lib/i18n/fr/collective-releases";
import { dialogs } from "@/lib/i18n/fr/dialogs";
import { distributionJourney } from "@/lib/i18n/fr/distribution-journey";
import {
  setCollectiveReleaseMode,
  setTitleReleaseDate,
} from "@/lib/release/collective-actions";
import {
  RELEASE_MODES,
  releaseDistributionTone,
  type CollectiveRelease,
  type CollectiveReleases,
  type ReleaseMode,
} from "@/lib/release/collective-rules";
import { formatShortDate } from "@/lib/release/format";
import { cn } from "@/lib/utils";

const fr = { collectiveReleases, dialogs, distributionJourney };
const t = fr.collectiveReleases;

const caption =
  "text-[length:var(--type-caption)] leading-[var(--type-caption-lh)] text-[color:var(--text-tertiary)]";
const muted = "text-[color:var(--text-tertiary)]";

// A project's content is 1180 px at most: four columns beside the name.
const COLUMN = {
  date: "w-32",
  upc: "w-40",
  // A whole ISRC (« FR-Z03-27-90001 ») in its field.
  isrc: "w-52",
  state: "w-28",
  distribution: "w-40",
} as const;

const stateTone = {
  planned: "neutral",
  delivered: "info",
  online: "success",
} as const;

/** The release mode, for who writes the titles. */
export function ModeForm({
  projectId,
  mode,
  onDone,
}: {
  projectId: string;
  mode: ReleaseMode;
  onDone: () => void;
}) {
  const [next, setNext] = useState<ReleaseMode>(mode);
  const { pending, error, run } = useWriteSubmit(onDone, t.mode.done);
  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (next === mode) return onDone();
        run(() => setCollectiveReleaseMode(projectId, next));
      }}
    >
      <OptionSelect
        id="release-mode"
        name="mode"
        label={t.mode.choice}
        required
        items={Object.fromEntries(RELEASE_MODES.map((m) => [m, t.modes[m]]))}
        defaultValue={mode}
        hint={t.modeHints[next]}
        onValueChange={(value) =>
          setNext(
            RELEASE_MODES.find((m) => m === value) ?? ("singles" as const),
          )
        }
      />
      {error && <FormMessage kind="error">{error}</FormMessage>}
      <DialogFormActions
        pending={pending}
        submitLabel={t.mode.submit}
        onCancel={onDone}
      />
    </form>
  );
}

/**
 * The releases of a collective (lot 13): the titles' releases (singles
 * modes), the compilation (modes with one), the abandoned titles' releases
 * kept apart. Each row: date (a title's own; the compilation's is the
 * project's due date), UPC, ISRC (the title's, read in the Catalogue),
 * state, and the contracts its release waits for (lot 12). On a phone: the
 * name and the state, the rest under the name.
 */
export function ReleasesView({
  projectId,
  data,
  ...cells
}: {
  projectId: string;
  data: CollectiveReleases;
} & CatalogCells) {
  if (!data.launched)
    return (
      <EmptyState
        icon={IconDisc}
        title={t.empty.notLaunched.title}
        body={t.empty.notLaunched.body}
      />
    );
  const titles = data.releases.filter(
    (r) => r.kind === "title" && !r.abandoned,
  );
  const compilation = data.releases.filter((r) => r.kind === "compilation");
  const abandoned = data.releases.filter((r) => r.abandoned);
  if (data.releases.length === 0)
    return (
      <div className="flex flex-col gap-3">
        <EmptyState
          icon={IconDisc}
          title={t.empty.none.title}
          body={t.empty.none.body}
        />
        <WaitingTitles projectId={projectId} titles={data.waiting} />
      </div>
    );
  const columns = 7;
  const rows = (list: CollectiveRelease[]) =>
    list.map((release) => (
      <ReleaseRow
        key={release.id}
        projectId={projectId}
        release={release}
        canEdit={data.canEdit && !release.abandoned}
        {...cells}
      />
    ));
  return (
    <div className="flex flex-col gap-3">
      <DataTable>
        <DataTableHeader>
          <DataTableHead fill>{t.columns.release}</DataTableHead>
          <DataTableHead hideBelow="xl" className={COLUMN.date}>
            {t.columns.date}
          </DataTableHead>
          <DataTableHead hideBelow="xl" className={COLUMN.upc}>
            {t.columns.upc}
          </DataTableHead>
          <DataTableHead hideBelow="xl" className={COLUMN.isrc}>
            {t.columns.isrc}
          </DataTableHead>
          <DataTableHead hideBelow="sm" className={COLUMN.state}>
            {t.columns.state}
          </DataTableHead>
          <DataTableHead hideBelow="lg" className={COLUMN.distribution}>
            {t.columns.distribution}
          </DataTableHead>
          <DataTableActionsHead label={t.columns.actions} />
        </DataTableHeader>
        <DataTableBody>
          {titles.length > 0 && (
            <DataTableGroupRow columns={columns}>
              <GroupLabel>{t.groups.titles}</GroupLabel>
            </DataTableGroupRow>
          )}
          {rows(titles)}
          {compilation.length > 0 && (
            <DataTableGroupRow columns={columns}>
              <GroupLabel>{t.groups.compilation}</GroupLabel>
            </DataTableGroupRow>
          )}
          {rows(compilation)}
          {abandoned.length > 0 && (
            <DataTableGroupRow columns={columns}>
              <GroupLabel>{t.groups.abandoned}</GroupLabel>
            </DataTableGroupRow>
          )}
          {rows(abandoned)}
        </DataTableBody>
      </DataTable>
      <WaitingTitles projectId={projectId} titles={data.waiting} />
    </div>
  );
}

/** The live titles not in the Catalogue yet, each opening its page. */
function WaitingTitles({
  projectId,
  titles,
}: {
  projectId: string;
  titles: Array<{ id: string; label: string }>;
}) {
  if (titles.length === 0) return null;
  return (
    <p className={caption}>
      {fr.collectiveReleases.waiting}{" "}
      {titles.map((title, i) => (
        <span key={title.id}>
          {i > 0 && ", "}
          <ViewLink
            href={routes.projectTrack(projectId, title.id)}
            className="underline underline-offset-2"
          >
            {title.label}
          </ViewLink>
        </span>
      ))}
    </p>
  );
}

function GroupLabel({ children }: { children: React.ReactNode }) {
  return (
    <span className="text-[length:var(--type-body-md)] font-semibold">
      {children}
    </span>
  );
}

/** What the cells of the Catalogue are written with: the title's cover and
 * ISRC. */
type CatalogCells = {
  covers: Record<string, MasterCover>;
  organizationId: string | null;
  canCatalog: boolean;
  // The direction waives a missing contract from the row.
  canWaive: boolean;
};

function ReleaseRow({
  projectId,
  release,
  canEdit,
  covers,
  organizationId,
  canCatalog,
  canWaive,
}: {
  projectId: string;
  release: CollectiveRelease;
  canEdit: boolean;
} & CatalogCells) {
  const [dialog, setDialog] = useState<"date" | "upc" | null>(null);
  const compilation = release.kind === "compilation";
  const date = release.date ? formatShortDate(release.date) : t.noDate;
  const upc = release.upc ?? t.noUpc;
  const isrc = compilation ? null : (release.isrc ?? t.noIsrc);
  const gaps = release.gaps
    .map((g) => (compilation ? `${g.artist} (${g.title})` : g.artist))
    .join(", ");
  // Typed in the row until the dossier is sent; the UPC, given at the
  // deposit, stays open after (as in the dossier).
  const unsent = release.distribution.key === "to_prepare";
  const masterId = release.abandoned ? null : release.masterId;
  // Its deposit, opened from here (lot 15).
  const deposit = release.distribution;
  const depositHref = withRelease(routes.projectRelease(projectId), release.id);
  const depositBadge = (
    <StatusBadge tone={releaseDistributionTone[deposit.key]} size="sm">
      {t.distribution[deposit.key](deposit.number)}
    </StatusBadge>
  );
  const actions: RowAction[] = canEdit
    ? [
        // The compilation's date is the project's due date.
        ...(compilation
          ? []
          : [
              {
                key: "date",
                label: t.actions.date,
                icon: IconCalendarDays,
                onSelect: () => setDialog("date"),
              },
            ]),
        {
          key: "upc",
          label: t.actions.upc,
          icon: IconPenWriting2,
          onSelect: () => setDialog("upc"),
        },
      ]
    : [];
  return (
    <DataTableRow>
      <DataTableCell fill className="whitespace-normal">
        <span className="flex items-center gap-3">
          {masterId && (
            <TitleCover
              masterId={masterId}
              organizationId={organizationId}
              title={release.label}
              cover={covers[masterId] ?? null}
              canEdit={canCatalog && unsent}
              small
            />
          )}
          <span className="flex min-w-0 flex-col gap-0.5">
            <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span
                className={cn(
                  "break-words",
                  release.abandoned && "text-[color:var(--text-secondary)]",
                )}
              >
                {release.label}
              </span>
              {/* On a phone, the state beside the name (its column hidden). */}
              <span className="sm:hidden">
                <StatusBadge tone={stateTone[release.state]} size="sm">
                  {t.states[release.state]}
                </StatusBadge>
              </span>
            </span>
            {compilation && (
              <span className={caption}>{t.tracks(release.tracks)}</span>
            )}
            {/* Under 1280 px: the hidden columns, under the name. */}
            <span className="flex flex-wrap gap-x-3 gap-y-0.5 xl:hidden">
              <span className={caption}>
                {`${t.caption.date} : `}
                <span className="text-[color:var(--text-secondary)]">
                  {date}
                </span>
              </span>
              <span className={caption}>
                {`${t.caption.upc} : `}
                <span className="text-[color:var(--text-secondary)]">
                  {upc}
                </span>
              </span>
              {isrc && (
                <span className={caption}>
                  {`${t.caption.isrc} : `}
                  <span className="text-[color:var(--text-secondary)]">
                    {isrc}
                  </span>
                </span>
              )}
            </span>
            {gaps && !release.abandoned && (
              <span
                className={cn(caption, "text-[color:var(--tone-warning-fg)]")}
              >
                {t.gaps(gaps)}
              </span>
            )}
            {canWaive && gaps && !release.abandoned && (
              <span className="flex flex-wrap gap-2">
                <ReleaseWaiverButtons
                  projectId={projectId}
                  gaps={release.gaps}
                />
              </span>
            )}
            {!release.abandoned &&
              release.provisional.map((title) => (
                <NameTitleButton
                  key={title.titleId}
                  projectId={projectId}
                  titleId={title.titleId}
                  label={title.label}
                  // A compilation names which one.
                  named={Boolean(compilation)}
                  canName={canEdit}
                />
              ))}
            {/* Under 1024 px: the deposit, under the name. */}
            <span
              className={cn(caption, "flex items-center gap-1.5 lg:hidden")}
            >
              {`${t.caption.distribution} : `}
              <ViewLink
                href={depositHref}
                aria-label={`${t.actions.distribution} · ${release.label} · ${t.distribution[deposit.key](deposit.number)}`}
                className="relative z-10 rounded-full focus-visible:outline-2"
              >
                {depositBadge}
              </ViewLink>
            </span>
          </span>
        </span>
      </DataTableCell>
      <DataTableCell hideBelow="xl" className={COLUMN.date}>
        <span className="flex flex-col">
          <span className={cn(!release.date && muted)}>{date}</span>
          {compilation && <span className={caption}>{t.dueDate}</span>}
        </span>
      </DataTableCell>
      <DataTableCell hideBelow="xl" className={COLUMN.upc}>
        {canEdit ? (
          <SavedInput
            id={`upc-${release.id}`}
            label={`${t.caption.upc} · ${release.label}`}
            value={release.upc ?? ""}
            placeholder={t.noUpc}
            inputMode="numeric"
            maxLength={40}
            cell
            doneMessage={fr.distributionJourney.upc.saved}
            onSave={(text) => setReleaseUpc(projectId, text, release.id)}
          />
        ) : (
          <span className={cn("classic:tabular-nums", !release.upc && muted)}>
            {upc}
          </span>
        )}
      </DataTableCell>
      <DataTableCell hideBelow="xl" className={COLUMN.isrc}>
        {masterId && canCatalog && unsent && !compilation ? (
          <CodeInput
            kind="isrc"
            masterId={masterId}
            title={release.label}
            code={release.isrc}
          />
        ) : isrc ? (
          <span className={cn("classic:tabular-nums", !release.isrc && muted)}>
            {isrc}
          </span>
        ) : (
          <span className={muted}>{EMPTY_CELL}</span>
        )}
      </DataTableCell>
      <DataTableCell hideBelow="sm" className={COLUMN.state}>
        <StatusBadge tone={stateTone[release.state]} size="sm">
          {t.states[release.state]}
        </StatusBadge>
      </DataTableCell>
      <DataTableCell hideBelow="lg" className={COLUMN.distribution}>
        <ViewLink
          href={depositHref}
          aria-label={`${t.actions.distribution} · ${release.label} · ${t.distribution[deposit.key](deposit.number)}`}
          className="rounded-full focus-visible:outline-2"
        >
          {depositBadge}
        </ViewLink>
      </DataTableCell>
      <DataTableActionsCell>
        <RowActions label={t.actions.label(release.label)} actions={actions} />
        <FormDialog
          open={dialog === "date"}
          onOpenChange={(open) => !open && setDialog(null)}
          title={t.date.title(release.label)}
          closeLabel={fr.dialogs.close}
        >
          {dialog === "date" && (
            <DateForm
              projectId={projectId}
              release={release}
              onDone={() => setDialog(null)}
            />
          )}
        </FormDialog>
        <FormDialog
          open={dialog === "upc"}
          onOpenChange={(open) => !open && setDialog(null)}
          title={t.upc.title(release.label)}
          description={t.upc.description}
          closeLabel={fr.dialogs.close}
        >
          {dialog === "upc" && (
            <UpcForm
              projectId={projectId}
              release={release}
              onDone={() => setDialog(null)}
            />
          )}
        </FormDialog>
      </DataTableActionsCell>
    </DataTableRow>
  );
}

function DateForm({
  projectId,
  release,
  onDone,
}: {
  projectId: string;
  release: CollectiveRelease;
  onDone: () => void;
}) {
  const { pending, error, run } = useWriteSubmit(onDone, t.date.done);
  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        const date = String(
          new FormData(event.currentTarget).get("date") ?? "",
        );
        run(() => setTitleReleaseDate(projectId, release.id, date));
      }}
    >
      <Field
        id={`release-date-${release.id}`}
        name="date"
        type="date"
        label={t.date.label}
        defaultValue={release.date ?? ""}
      />
      {error && <FormMessage kind="error">{error}</FormMessage>}
      <DialogFormActions
        pending={pending}
        submitLabel={t.date.submit}
        onCancel={onDone}
      />
    </form>
  );
}

function UpcForm({
  projectId,
  release,
  onDone,
}: {
  projectId: string;
  release: CollectiveRelease;
  onDone: () => void;
}) {
  const u = fr.distributionJourney.upc;
  const [fieldError, setFieldError] = useState<string | null>(null);
  const { pending, error, run } = useWriteSubmit(onDone, u.saved);
  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        const value = String(
          new FormData(event.currentTarget).get("upc") ?? "",
        );
        const upc = normalizeUpc(value);
        const refused = upc ? upcError(upc) : null;
        if (refused) return setFieldError(u.errors[refused]);
        setFieldError(null);
        run(() => setReleaseUpc(projectId, value, release.id));
      }}
    >
      <Field
        id={`release-upc-${release.id}`}
        name="upc"
        label={t.upc.label}
        inputMode="numeric"
        defaultValue={release.upc ?? ""}
        error={fieldError ?? undefined}
        onChange={() => setFieldError(null)}
      />
      {error && <FormMessage kind="error">{error}</FormMessage>}
      <DialogFormActions
        pending={pending}
        submitLabel={t.upc.submit}
        onCancel={onDone}
      />
    </form>
  );
}

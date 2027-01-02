"use client";

import { CollectiveSelectionField } from "@/components/projects/collective-fields";
import { CollectiveGuests } from "@/components/projects/collective-guests";
import { OptionSelect } from "@/components/projects/option-select";
import { ProjectArtistField } from "@/components/projects/project-artist-field";
import { ChipChoice } from "@/components/ui/chip-choice";
import { FieldFrame } from "@/components/ui/form-layout";
import type { FieldErrors } from "@/lib/auth/form-state";
import type { ArtistOption, MasterOption } from "@/lib/catalog/types";
import { shell } from "@/lib/i18n/fr/shell";
import {
  collectiveKind,
  offeredCollectiveFormats,
  type CollectiveFormat,
} from "@/lib/projects/collective-format";
import type {
  CollectiveContext,
  SelectionOption,
} from "@/lib/projects/collective-rules";
import {
  sentPlacements,
  type GuestPlacement,
} from "@/lib/projects/guest-placements";
import type { ContentFormatOption } from "@/lib/projects/types";

const fr = { shell };

/**
 * The « Format » of a collective, in place of the type and the format: one
 * choice, sent as the fields of any project (`collectiveKind`). `saved`: the
 * value the form opened on, kept as a chip of its own when it is not offered.
 */
export function CollectiveFormatField({
  value,
  saved,
  onChange,
  modelFormatId,
  contentFormats,
  error,
}: {
  value: CollectiveFormat;
  saved: CollectiveFormat;
  onChange: (value: CollectiveFormat) => void;
  modelFormatId: string | null;
  contentFormats: ContentFormatOption[];
  error?: string;
}) {
  const t = fr.shell.newProject.fields;
  const offered = offeredCollectiveFormats(modelFormatId);
  const formats = offered.includes(saved) ? offered : [...offered, saved];
  const label = (format: CollectiveFormat) => {
    const kind = collectiveKind(format, modelFormatId);
    if (kind.musicFormat) return fr.shell.musicFormats[kind.musicFormat];
    if (kind.contentMode === "one_off") return t.contentModes.one_off;
    return (
      contentFormats.find((f) => f.id === kind.contentFormatId)?.name ??
      t.contentFormat
    );
  };
  const sent = collectiveKind(value, modelFormatId);

  return (
    <>
      <ChipChoice
        name="collectiveFormat"
        legend={t.format}
        required
        options={formats.map((f) => ({ value: f, label: label(f) }))}
        value={value}
        onChange={(next) => next && onChange(next)}
        error={error}
      />
      <input type="hidden" name="type" value={sent.type} />
      <input type="hidden" name="musicFormat" value={sent.musicFormat ?? ""} />
      <input type="hidden" name="contentMode" value={sent.contentMode ?? ""} />
      <input
        type="hidden"
        name="contentFormatId"
        value={sent.contentFormatId ?? ""}
      />
    </>
  );
}

/**
 * The people of a collective: its main artist and the artists invited
 * without a son. Also sends where every guest is (`guestPlacements`).
 */
export function CollectivePeopleFields({
  mode,
  artists,
  allArtists,
  mainArtistId,
  onMainArtistChange,
  sons,
  placements,
  onPlacementsChange,
  onArtistCreated,
  errors,
  mainArtistError,
}: {
  mode: "choose" | "holder" | "fixed";
  artists: ArtistOption[];
  allArtists: ArtistOption[];
  mainArtistId: string | null;
  onMainArtistChange: (id: string | null) => void;
  sons: MasterOption[];
  placements: GuestPlacement[];
  onPlacementsChange: (next: GuestPlacement[]) => void;
  onArtistCreated: (artist: ArtistOption) => void;
  errors: FieldErrors;
  mainArtistError?: string;
}) {
  const c = fr.shell.newProject.collective;
  return (
    <>
      <ProjectArtistField
        name="mainArtistId"
        legend={c.mainArtist}
        searchLabel={c.mainArtistSearch}
        required
        artists={artists}
        defaultSelectedId={mainArtistId}
        onChange={onMainArtistChange}
        error={mainArtistError}
      />
      {/* The artists without a son (15/12/2026): those a son brings come
          with it, on its card. */}
      {mode === "choose" && (
        <>
          <FieldFrame
            label={c.guestsField}
            error={errors.guestArtistIds}
            className="gap-2"
          >
            <CollectiveGuests
              sons={sons}
              placements={placements}
              onChange={onPlacementsChange}
              artists={allArtists}
              mainArtistId={mainArtistId}
              onArtistCreated={onArtistCreated}
            />
          </FieldFrame>
          <input
            type="hidden"
            name="guestPlacements"
            value={JSON.stringify(
              sentPlacements(
                placements,
                sons.map((m) => m.id),
                mainArtistId,
              ),
            )}
          />
        </>
      )}
    </>
  );
}

/** Who negotiates the guests' deals, and the selection copied. */
export function CollectiveSourceFields({
  mode,
  context,
  defaultNegotiatorId,
  selectionId,
  onSelect,
  mainArtistId,
  placements,
  errors,
  selectionError,
}: {
  mode: "choose" | "holder" | "fixed";
  context: CollectiveContext | null;
  defaultNegotiatorId: string | null;
  selectionId: string | null;
  onSelect: (selection: SelectionOption | null) => void;
  mainArtistId: string | null;
  placements: GuestPlacement[];
  errors: FieldErrors;
  selectionError?: string;
}) {
  const c = fr.shell.newProject.collective;
  if (mode === "fixed" || !context) return null;
  return (
    <>
      {/* Who negotiates their deals (15/12/2026): the only business manager
          proposed, none when there are several. */}
      {context.negotiators.length > 0 && (
        <OptionSelect
          id="project-deal-negotiator"
          name="dealNegotiatorId"
          label={c.dealNegotiator}
          placeholder={c.dealNegotiatorPlaceholder}
          items={Object.fromEntries(
            context.negotiators.map((n) => [n.id, n.name]),
          )}
          defaultValue={
            defaultNegotiatorId ?? onlyBusinessManager(context.negotiators)
          }
          error={errors.dealNegotiatorId}
        />
      )}
      <CollectiveSelectionField
        selections={context.selections}
        selectedId={selectionId}
        onSelect={onSelect}
        mainArtistId={mainArtistId}
        placedIds={new Set(placements.map((p) => p.artistId))}
        required={mode === "holder"}
        error={selectionError}
      />
    </>
  );
}

/** The negotiator proposed (as organization_business_manager in SQL): the
 * only business manager, else the only member who negotiates. */
function onlyBusinessManager(
  negotiators: CollectiveContext["negotiators"],
): string | null {
  const managers = negotiators.filter((n) => n.role === "business_manager");
  if (managers.length === 1) return managers[0].id;
  return managers.length === 0 && negotiators.length === 1
    ? negotiators[0].id
    : null;
}

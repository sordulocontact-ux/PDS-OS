"use client";

import { IconFolderOpen, IconMicrophone } from "nucleo-sharp-essential";
import { useState } from "react";

import { FieldError } from "@/components/auth/form-message";
import { MasterPicker } from "@/components/catalog/master-picker";
import { IconBriefcase } from "@/components/icons";
import {
  CollectiveOption,
  CollectiveSelectionField,
} from "@/components/projects/collective-fields";
import { CollectiveGuests } from "@/components/projects/collective-guests";
import { CollectiveSons } from "@/components/projects/collective-sons";
import { OptionSelect } from "@/components/projects/option-select";
import { ContentFormatField } from "@/components/projects/content-format-field";
import { ProjectArtistField } from "@/components/projects/project-artist-field";
import { ChipChoice } from "@/components/ui/chip-choice";
import { FieldFrame, useFormLayout } from "@/components/ui/form-layout";
import { ChoiceCards } from "@/components/ui/choice-cards";
import type { FieldErrors } from "@/lib/auth/form-state";
import type { ArtistOption, MasterOption } from "@/lib/catalog/types";
import { shell } from "@/lib/i18n/fr/shell";
import type {
  CollectiveContext,
  SelectionOption,
} from "@/lib/projects/collective-rules";
import {
  sentPlacements,
  syncSons,
  type GuestPlacement,
} from "@/lib/projects/guest-placements";
import {
  CONTENT_MODES,
  MUSIC_FORMATS,
  type ContentFormatOption,
  type ContentMode,
  type MusicFormat,
  type ProjectType,
} from "@/lib/projects/types";
import { cn } from "@/lib/utils";

const fr = { shell };

const TYPE_ICONS: Record<ProjectType, React.ReactNode> = {
  music_release: <IconMicrophone className="size-6" aria-hidden />,
  content: <IconFolderOpen className="size-6" aria-hidden />,
  event: <IconBriefcase className="size-6" aria-hidden />,
};

/**
 * How the « Projet collectif » option shows (lot 5 of docs/pds-mic-plan.md):
 * `choose` = the option to tick (creation by the direction); `holder` = a
 * project made from the viewer's selection, collective whatever happens;
 * `fixed` = a collective being edited (no option, its main artist only).
 */
export type CollectiveMode = "choose" | "holder" | "fixed";

/**
 * "Le projet" of the project form: Type → Format → linked objects. Music:
 * its format, then the masters (one for a single). Content: an existing PDS
 * format or a one-off content, then the artist if there is one. Event: shown,
 * closed in V1. The branch not chosen stays mounted, hidden, so going back
 * and forth loses nothing; the server drops what the type does not use.
 * A collective (ticked under the type): the PDS Mic model proposed (content,
 * PDS Mic), its main artist (PDS proposed) in place of the content's
 * artist, its artists invited without a son (CollectiveGuests) and the
 * selection it copies. Its titles show as cards bringing their credited
 * artists, read only (CollectiveSons, Sacha 15/12/2026): who takes part in
 * a son changes in « Titres », once the project is created.
 */
export function ProjectKindFields({
  type,
  onTypeChange,
  defaults,
  masters,
  artists,
  contentFormats,
  errors,
  onMastersChange,
  collective = false,
  onCollectiveChange,
  collectiveMode = null,
  collectiveContext = null,
  selectionId = null,
  onSelectionChange,
}: {
  type: ProjectType | null;
  onTypeChange: (type: ProjectType) => void;
  // The titles chosen: the project's name follows a single one.
  onMastersChange?: (masters: MasterOption[]) => void;
  defaults: {
    musicFormat: MusicFormat | null;
    contentMode: ContentMode | null;
    contentFormatId: string | null;
    artistId: string | null;
    mainArtistId?: string | null;
    dealNegotiatorId?: string | null;
    masterIds: string[];
    guestArtistIds?: string[];
    guestPlacements?: GuestPlacement[];
  };
  masters: MasterOption[];
  artists: ArtistOption[];
  contentFormats: ContentFormatOption[];
  errors: FieldErrors;
  collective?: boolean;
  onCollectiveChange?: (collective: boolean) => void;
  collectiveMode?: CollectiveMode | null;
  collectiveContext?: CollectiveContext | null;
  selectionId?: string | null;
  onSelectionChange?: (selection: SelectionOption | null) => void;
}) {
  const t = fr.shell.newProject.fields;
  const rows = useFormLayout() === "rows";
  const c = fr.shell.newProject.collective;
  const [musicFormat, setMusicFormat] = useState(defaults.musicFormat);
  const [contentMode, setContentMode] = useState(defaults.contentMode);
  const [contentFormatId, setContentFormatId] = useState(
    defaults.contentFormatId,
  );
  const [mainArtistId, setMainArtistId] = useState(
    defaults.mainArtistId ?? collectiveContext?.houseArtistId ?? null,
  );
  // The guests, each on their son or on none (direction), kept across a
  // refusal; a list without sons (the Réseau, older drafts) is « sans son ».
  const [placements, setPlacements] = useState<GuestPlacement[]>(() =>
    defaults.guestPlacements && defaults.guestPlacements.length > 0
      ? defaults.guestPlacements
      : (defaults.guestArtistIds ?? []).map((artistId) => ({
          artistId,
          masterId: null,
        })),
  );
  // Artists created from a card's search, offered with the others.
  const [createdArtists, setCreatedArtists] = useState<ArtistOption[]>([]);
  const allArtists = [
    ...artists,
    ...createdArtists.filter((a) => !artists.some((b) => b.id === a.id)),
  ];
  // The titles chosen (Maël 23/11/2026: the artists credited on a title
  // chosen are invited with it, on that son).
  const [chosenMasters, setChosenMasters] = useState<MasterOption[]>(() =>
    defaults.masterIds.flatMap((id) => masters.filter((m) => m.id === id)),
  );
  // A field corrected since the server's refusal is back to normal
  // (docs/DESIGN.md « Manques à la validation »): the errors it answered.
  const [corrected, setCorrected] = useState<{
    mainArtistId?: FieldErrors;
    selectionId?: FieldErrors;
  }>({});
  const errorOf = (field: "mainArtistId" | "selectionId") =>
    corrected[field] === errors ? undefined : errors[field];
  // An event created before V1 stays one when it is edited.
  const [eventOpen] = useState(type === "event");
  const single = musicFormat === "single";
  const inviting = collectiveMode === "choose";

  /** A son added brings the artists it credits, on it; a son removed
   * takes its guests (syncSons). */
  function changeMasters(chosen: MasterOption[]) {
    setChosenMasters(chosen);
    onMastersChange?.(chosen);
    if (collective && inviting)
      setPlacements((current) =>
        syncSons(current, chosenMasters, chosen, mainArtistId),
      );
  }

  // Ticked: the PDS Mic model, where nothing else was chosen yet (a music
  // collective keeps its type and its titles).
  function toggleCollective(next: boolean) {
    onCollectiveChange?.(next);
    if (next && inviting && type === "music_release")
      setPlacements((current) =>
        syncSons(current, [], chosenMasters, mainArtistId),
      );
    if (!next || type === "music_release") return;
    if (type !== "content") onTypeChange("content");
    if (!contentMode) setContentMode("format");
    if (!contentFormatId && collectiveContext?.modelFormatId)
      setContentFormatId(collectiveContext.modelFormatId);
  }

  return (
    <>
      <div className="flex flex-col gap-1.5">
        <ChoiceCards
          name="type"
          legend={t.type}
          required
          variant="tile"
          columns={3}
          value={type}
          onChange={onTypeChange}
          choices={(["music_release", "content", "event"] as const).map(
            (value) => ({
              value,
              label: fr.shell.projectTypes[value],
              icon: TYPE_ICONS[value],
              ...(value === "event" && !eventOpen
                ? { hint: t.eventSoon, disabled: true }
                : {}),
            }),
          )}
        />
        <FieldError id="type-error">{errors.type}</FieldError>
      </div>

      {collectiveMode && (
        <CollectiveOption
          checked={collective}
          onChange={toggleCollective}
          locked={
            collectiveMode === "holder"
              ? "selection"
              : collectiveMode === "fixed"
                ? "edit"
                : null
          }
        />
      )}

      <div
        className={cn(
          rows ? "flex flex-col gap-4" : "flex flex-col gap-5",
          type !== "music_release" && "hidden",
        )}
      >
        <ChipChoice
          name="musicFormat"
          legend={t.format}
          required
          options={MUSIC_FORMATS.map((value) => ({
            value,
            label: fr.shell.musicFormats[value],
          }))}
          value={musicFormat}
          onChange={setMusicFormat}
          error={errors.musicFormat}
        />
        <MasterPicker
          masters={masters}
          artists={artists}
          // « Nouveau titre » credits the collective's main artist at once.
          mainArtist={
            collective
              ? (allArtists.find((a) => a.id === mainArtistId) ?? null)
              : null
          }
          renderChosen={
            collective && inviting
              ? (sons, removeSon) => (
                  <CollectiveSons
                    sons={sons}
                    onRemoveSon={removeSon}
                    placements={placements}
                    artistNames={new Map(allArtists.map((a) => [a.id, a.name]))}
                    mainArtistId={mainArtistId}
                  />
                )
              : undefined
          }
          defaultSelectedIds={defaults.masterIds}
          label={single ? t.master : t.masters}
          required
          max={single ? 1 : undefined}
          hint={single ? t.singleHint : undefined}
          error={
            errors.masterIds ??
            (collective && inviting ? errors.guestPlacements : undefined)
          }
          onSelectionChange={changeMasters}
        />
      </div>

      <div
        className={cn(
          rows ? "flex flex-col gap-4" : "flex flex-col gap-5",
          type !== "content" && "hidden",
        )}
      >
        <ChipChoice
          name="contentMode"
          legend={t.format}
          required
          options={CONTENT_MODES.map((value) => ({
            value,
            label: t.contentModes[value],
          }))}
          value={contentMode}
          onChange={setContentMode}
          error={errors.contentMode}
        />
        <div className={cn(contentMode !== "format" && "hidden")}>
          <ContentFormatField
            formats={contentFormats}
            defaultSelectedId={defaults.contentFormatId}
            selectedId={contentFormatId}
            onSelect={setContentFormatId}
            error={errors.contentFormatId}
          />
        </div>
        {/* A collective names its main artist below instead. */}
        <div className={cn(collective && "hidden")}>
          <ProjectArtistField
            artists={artists}
            defaultSelectedId={defaults.artistId}
            error={errors.artistId}
          />
        </div>
      </div>

      {collectiveMode && (
        <div
          className={cn(
            rows ? "flex flex-col gap-4" : "flex flex-col gap-5",
            (!collective || type === null) && "hidden",
          )}
        >
          <ProjectArtistField
            name="mainArtistId"
            legend={c.mainArtist}
            searchLabel={c.mainArtistSearch}
            required
            artists={artists}
            defaultSelectedId={mainArtistId}
            // Any change answers the refusal: the artist it named is gone
            // (emptied, the form asks again on submit).
            onChange={(id) => {
              setMainArtistId(id);
              setCorrected((c) => ({ ...c, mainArtistId: errors }));
            }}
            error={errorOf("mainArtistId")}
          />
          {/* The artists without a son (15/12/2026): those a son brings come
              with it, above. */}
          {collectiveMode === "choose" && (
            <FieldFrame
              label={c.guestsField}
              error={
                type === "music_release"
                  ? errors.guestArtistIds
                  : (errors.guestPlacements ?? errors.guestArtistIds)
              }
              className="gap-2"
            >
              <CollectiveGuests
                sons={type === "music_release" ? chosenMasters : []}
                placements={placements}
                onChange={setPlacements}
                artists={allArtists}
                mainArtistId={mainArtistId}
                onArtistCreated={(artist) =>
                  setCreatedArtists((current) => [...current, artist])
                }
              />
            </FieldFrame>
          )}
          {/* Who negotiates their deals (15/12/2026): the only business
              manager proposed, none when there are several. */}
          {collectiveMode !== "fixed" &&
            collectiveContext &&
            collectiveContext.negotiators.length > 0 && (
              <OptionSelect
                id="project-deal-negotiator"
                name="dealNegotiatorId"
                label={c.dealNegotiator}
                placeholder={c.dealNegotiatorPlaceholder}
                items={Object.fromEntries(
                  collectiveContext.negotiators.map((n) => [n.id, n.name]),
                )}
                defaultValue={
                  defaults.dealNegotiatorId ??
                  onlyBusinessManager(collectiveContext.negotiators)
                }
                error={errors.dealNegotiatorId}
              />
            )}
          {collectiveMode !== "fixed" && collectiveContext && (
            <CollectiveSelectionField
              selections={collectiveContext.selections}
              selectedId={selectionId}
              onSelect={(selection) => {
                onSelectionChange?.(selection);
                setCorrected((c) => ({ ...c, selectionId: errors }));
              }}
              mainArtistId={mainArtistId}
              placedIds={new Set(placements.map((p) => p.artistId))}
              required={collectiveMode === "holder"}
              error={errorOf("selectionId")}
            />
          )}
          {collectiveMode === "choose" && (
            <input
              type="hidden"
              name="guestPlacements"
              value={JSON.stringify(
                sentPlacements(
                  placements,
                  type === "music_release"
                    ? chosenMasters.map((m) => m.id)
                    : [],
                  mainArtistId,
                ),
              )}
            />
          )}
        </div>
      )}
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

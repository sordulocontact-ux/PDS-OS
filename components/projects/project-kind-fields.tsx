"use client";

import { IconFolderOpen, IconMicrophone } from "nucleo-sharp-essential";
import { useState } from "react";

import { FieldError } from "@/components/auth/form-message";
import { MasterPicker } from "@/components/catalog/master-picker";
import { IconBriefcase } from "@/components/icons";
import { CollectiveOption } from "@/components/projects/collective-fields";
import {
  CollectiveFormatField,
  CollectivePeopleFields,
  CollectiveSourceFields,
} from "@/components/projects/collective-kind-fields";
import { CollectiveSons } from "@/components/projects/collective-sons";
import { ContentFormatField } from "@/components/projects/content-format-field";
import { ProjectArtistField } from "@/components/projects/project-artist-field";
import { ChipChoice } from "@/components/ui/chip-choice";
import { useFormLayout } from "@/components/ui/form-layout";
import { ChoiceCards } from "@/components/ui/choice-cards";
import type { FieldErrors } from "@/lib/auth/form-state";
import type { ArtistOption, MasterOption } from "@/lib/catalog/types";
import { shell } from "@/lib/i18n/fr/shell";
import {
  collectiveKind,
  initialCollectiveFormat,
  type CollectiveFormat,
} from "@/lib/projects/collective-format";
import {
  collectiveModelFormatId,
  type CollectiveContext,
  type SelectionOption,
} from "@/lib/projects/collective-rules";
import { syncSons, type GuestPlacement } from "@/lib/projects/guest-placements";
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
 * its format, then the masters (one for a single). Content and event: shown,
 * « Bientôt » (Sacha 02/01/2027), open only on a project or a draft already
 * of that type: an existing PDS format or a one-off content, then the artist
 * if there is one. The branch not chosen stays mounted, hidden, so going back
 * and forth loses nothing; the server drops what the type does not use.
 * A collective (ticked under the type) is musical on screen: its « Format »
 * (`collectiveFormat`, held by the form) says what is sent, a PDS Mic being
 * kept as a content; the format chosen before stays mounted, disabled, for
 * when it is unticked. Its main artist (PDS proposed), its artists invited without a
 * son and the selection it copies. Its titles show as cards bringing their
 * credited artists, read only (CollectiveSons, Sacha 15/12/2026): who takes
 * part in a son changes in « Titres », once the project is created. A PDS
 * Mic invites first and its sons are optional.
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
  collectiveFormat,
  onCollectiveFormatChange,
  selectionId = null,
  onSelectionChange,
}: {
  type: ProjectType | null;
  onTypeChange: (type: ProjectType) => void;
  // The titles chosen: the project's name follows a single one.
  onMastersChange?: (masters: MasterOption[]) => void;
  defaults: {
    type: ProjectType | null;
    collective: boolean;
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
  collectiveFormat: CollectiveFormat;
  onCollectiveFormatChange: (format: CollectiveFormat) => void;
  selectionId?: string | null;
  onSelectionChange?: (selection: SelectionOption | null) => void;
}) {
  const t = fr.shell.newProject.fields;
  const rows = useFormLayout() === "rows";
  const c = fr.shell.newProject.collective;
  const modelFormatId = collectiveModelFormatId(contentFormats);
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
  // A content or an event made before stays one when it is edited.
  const [openedType] = useState(type);
  const chosen = collective
    ? collectiveKind(collectiveFormat, modelFormatId)
    : { type, musicFormat };
  const single = chosen.musicFormat === "single";
  // A content collective (PDS Mic): people first, sons optional.
  const readySons = collective && chosen.type === "content";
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

  // Ticked: the artists of the sons already chosen come with them.
  function toggleCollective(next: boolean) {
    onCollectiveChange?.(next);
    if (next && inviting)
      setPlacements((current) =>
        syncSons(current, [], chosenMasters, mainArtistId),
      );
  }

  const column = rows ? "flex flex-col gap-4" : "flex flex-col gap-5";
  const people = collectiveMode && (
    <div key="people" className={cn(column, !collective && "hidden")}>
      <CollectivePeopleFields
        mode={collectiveMode}
        artists={artists}
        allArtists={allArtists}
        mainArtistId={mainArtistId}
        // Any change answers the refusal: the artist it named is gone
        // (emptied, the form asks again on submit).
        onMainArtistChange={(id) => {
          setMainArtistId(id);
          setCorrected((c) => ({ ...c, mainArtistId: errors }));
        }}
        sons={chosenMasters}
        placements={placements}
        onPlacementsChange={setPlacements}
        onArtistCreated={(artist) =>
          setCreatedArtists((current) => [...current, artist])
        }
        errors={errors}
        mainArtistError={errorOf("mainArtistId")}
      />
    </div>
  );
  const sons = (
    <div
      key="sons"
      className={cn(!collective && type !== "music_release" && "hidden")}
    >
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
            ? (chosenSons, removeSon) => (
                <CollectiveSons
                  sons={chosenSons}
                  onRemoveSon={removeSon}
                  placements={placements}
                  artistNames={new Map(allArtists.map((a) => [a.id, a.name]))}
                  mainArtistId={mainArtistId}
                />
              )
            : undefined
        }
        defaultSelectedIds={defaults.masterIds}
        label={readySons ? c.readySons : single ? t.master : t.masters}
        required={!readySons}
        max={single ? 1 : undefined}
        hint={single ? t.singleHint : undefined}
        error={
          errors.masterIds ??
          (collective && inviting ? errors.guestPlacements : undefined)
        }
        onSelectionChange={changeMasters}
      />
    </div>
  );

  return (
    <>
      <div className="flex flex-col gap-1.5">
        <ChoiceCards
          // A collective sends its type with its format.
          name={collective ? "typeShown" : "type"}
          legend={t.type}
          required
          variant="tile"
          columns={3}
          value={collective ? "music_release" : type}
          onChange={(value) => {
            if (!collective) onTypeChange(value);
          }}
          choices={(["music_release", "content", "event"] as const).map(
            (value) => ({
              value,
              label: fr.shell.projectTypes[value],
              icon: TYPE_ICONS[value],
              ...(value !== "music_release" &&
              (collective || value !== openedType)
                ? { hint: t.typeSoon, disabled: true }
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

      {collective && (
        <CollectiveFormatField
          value={collectiveFormat}
          saved={initialCollectiveFormat(defaults, modelFormatId)}
          onChange={onCollectiveFormatChange}
          modelFormatId={modelFormatId}
          contentFormats={contentFormats}
          error={
            errors.musicFormat ?? errors.contentFormatId ?? errors.contentMode
          }
        />
      )}

      <div className={column}>
        <fieldset
          key="music"
          disabled={collective}
          className={cn((collective || type !== "music_release") && "hidden")}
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
        </fieldset>
        {readySons ? [people, sons] : [sons, people]}
        <fieldset
          key="content"
          disabled={collective}
          className={cn((collective || type !== "content") && "hidden")}
        >
          <div className={column}>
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
            <ProjectArtistField
              artists={artists}
              defaultSelectedId={defaults.artistId}
              error={errors.artistId}
            />
          </div>
        </fieldset>
        {collectiveMode && (
          <div key="source" className={cn(column, !collective && "hidden")}>
            <CollectiveSourceFields
              mode={collectiveMode}
              context={collectiveContext}
              defaultNegotiatorId={defaults.dealNegotiatorId ?? null}
              selectionId={selectionId}
              onSelect={(selection) => {
                onSelectionChange?.(selection);
                setCorrected((c) => ({ ...c, selectionId: errors }));
              }}
              mainArtistId={mainArtistId}
              placements={placements}
              errors={errors}
              selectionError={errorOf("selectionId")}
            />
          </div>
        )}
      </div>
    </>
  );
}

"use client";

import { useState } from "react";

import { AttendeeChips } from "@/components/calls/prep/attendee-chips";
import { MasterForm } from "@/components/catalog/master-page/master-form";
import { SessionEngineerField } from "@/components/catalog/master-page/session-engineer-field";
import {
  SessionNotesField,
  SessionWhenFields,
  useSessionKind,
} from "@/components/catalog/master-page/session-fields";
import { OptionSelect } from "@/components/projects/option-select";
import { SessionTitlesField } from "@/components/sessions/session-titles-field";
import { FormSection } from "@/components/ui/form-section";
import type { PrepPerson } from "@/lib/calls/prep/types";
import { sessions } from "@/lib/i18n/fr/sessions";
import { saveStudioSession } from "@/lib/sessions/actions";
import type { SessionFormData } from "@/lib/sessions/form-data";
import type { StudioSession } from "@/lib/sessions/types";

const fr = { sessions };

/**
 * « Nouvelle session » / « Modifier » (Sessions studio) in three parts (Ibé,
 * 06/11/2026): the séance (kind, date, hours, place), who takes part (its
 * artists first, required, then the engineer and the participants), what is
 * worked on (titles or maquettes, whose projects come along, other projects,
 * the preparation notes). Never a state: it is computed. Opened from an
 * artist or a project, that one is already chosen. A new session opens on
 * its page once created (unless `stay`); its titles are then changed from
 * there.
 */
export function StudioSessionForm({
  data,
  session,
  defaultArtistIds = [],
  defaultProjectIds = [],
  defaults,
  stay = false,
  onSaved,
  onDone,
}: {
  data: SessionFormData;
  session: StudioSession | null;
  defaultArtistIds?: string[];
  defaultProjectIds?: string[];
  // The séance's fields already said, by field name (`date`, `startsAt`,
  // `endsAt`: a slot picked in the Calendrier).
  defaults?: Record<string, string>;
  // A new session does not open on its page once created: the page it was
  // made from stays (the Calendrier).
  stay?: boolean;
  // Once saved, before closing (not on « Annuler »).
  onSaved?: () => void;
  onDone: () => void;
}) {
  const t = fr.sessions.form;
  const [kind, setKind] = useSessionKind(session);
  // Opened from a project: its artist is chosen too (never retyped).
  const artistIds = defaultArtistIds.length
    ? defaultArtistIds
    : [
        ...new Set(
          defaultProjectIds.flatMap((id) => data.projectArtists[id] ?? []),
        ),
      ];
  const [people, setPeople] = useState<PrepPerson[]>(() => {
    const keys = session?.attendees.map((a) => a.key) ?? [];
    return data.people.filter((p) => keys.includes(p.key));
  });
  const [chosenArtists, setChosenArtists] = useState(
    () => session?.artists.map((a) => a.id) ?? artistIds,
  );
  const [projectIds, setProjectIds] = useState(
    () => session?.linkedProjectIds ?? defaultProjectIds,
  );
  const [titleIds, setTitleIds] = useState<string[]>([]);
  // A title picked brings its artists (a guest's title: the guest).
  const addArtistsOf = (titleId: string) =>
    setChosenArtists((current) => [
      ...new Set([
        ...current,
        ...(data.titleArtists[titleId] ?? []).filter(
          (id) => id in data.artists,
        ),
      ]),
    ]);
  return (
    <MasterForm
      action={saveStudioSession}
      hidden={{ sessionId: session?.id, stay: stay ? "1" : undefined }}
      defaults={defaults}
      onDone={() => {
        onSaved?.();
        onDone();
      }}
      onCancel={onDone}
    >
      {({ value, error }) => (
        <>
          <FormSection plain title={t.when}>
            <SessionWhenFields
              session={session}
              onKind={setKind}
              value={value}
              error={error}
            />
          </FormSection>
          <FormSection plain title={t.who}>
            <OptionSelect
              multiple
              name="artistIds"
              label={t.artists}
              required
              placeholder={t.artistsPlaceholder}
              items={data.artists}
              value={chosenArtists}
              onValueChange={setChosenArtists}
              error={error("artistIds")}
            />
            <SessionEngineerField
              masterId={null}
              kind={kind}
              defaultName={value("engineer", session?.engineer)}
              defaultRef={
                value("engineerRef", session?.engineerContactId) || null
              }
              error={error("engineer")}
            />
            <AttendeeChips
              id="session-attendees"
              pool={data.people}
              value={people}
              onChange={setPeople}
              hint={t.participantsHint}
              hiddenNames
              filesEmails
              invitesAll={false}
            />
          </FormSection>
          <FormSection plain title={t.what}>
            {!session && (
              <SessionTitlesField
                titles={data.titles}
                suggested={projectIds.flatMap(
                  (id) => data.projectTitles[id] ?? [],
                )}
                value={titleIds}
                onChange={setTitleIds}
                onPick={addArtistsOf}
                error={error("titleIds")}
              />
            )}
            <OptionSelect
              multiple
              name="projectIds"
              label={t.projects}
              placeholder={t.projectsPlaceholder}
              items={data.projects}
              value={projectIds}
              onValueChange={setProjectIds}
              error={error("projectIds")}
            />
            <SessionNotesField
              session={session}
              label={t.notes}
              placeholder={t.notesPlaceholder}
              value={value}
              error={error}
            />
          </FormSection>
        </>
      )}
    </MasterForm>
  );
}

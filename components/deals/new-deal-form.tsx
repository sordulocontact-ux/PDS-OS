"use client";

import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";

import { Field } from "@/components/auth/field";
import { DealCounterpartField } from "@/components/deals/deal-counterpart-field";
import { NewDealSubjectFields } from "@/components/deals/new-deal-subject-fields";
import { FormMessage } from "@/components/auth/form-message";
import { OptionSelect } from "@/components/projects/option-select";
import { ChipChoice } from "@/components/ui/chip-choice";
import { DialogFormActions } from "@/components/ui/dialog-form-actions";
import { FormMore } from "@/components/ui/form-more";
import { FormRows } from "@/components/ui/form-row";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { routes } from "@/lib/auth/redirects";
import { createDeal } from "@/lib/deals/actions";
import type { NewDealOptions } from "@/lib/deals/new-deal-options";
import { DEAL_KINDS, type DealKind } from "@/lib/deals/types";
import { deals } from "@/lib/i18n/fr/deals";

const fr = { deals };

type Missing =
  "participation" | "project" | "subject" | "artist" | "counterpart";

/**
 * « Nouveau deal » (BIZ 4): its kind first. A music deal is for an artist
 * of a collective (his participation, which names the project and the
 * title), else for a project and/or an artist; a label or brand deal names
 * its label or brand in the Réseau, the artist and the project beside it if
 * known (Ibé 18/11/2026) — always chosen among what exists; then the member
 * who negotiates it and, if known, the next action. Missing choices turn red
 * at the first try; the new deal's page opens.
 */
export function NewDealForm({
  options,
  artistId = null,
  projectId = null,
  onDone,
}: {
  options: NewDealOptions;
  // An artist already chosen (a new deal after an abandoned one).
  artistId?: string | null;
  // The project whose page opened the form: chosen already, still
  // changeable. A collective's project (its deals go through a
  // participation) offers its own participations.
  projectId?: string | null;
  onDone: () => void;
}) {
  const t = fr.deals.create;
  const router = useRouter();
  const created = useRef<string | null>(null);
  const ofProject = Boolean(projectId && !options.projects[projectId]);
  // Seen from a collective's page: only its participations.
  const choices = useMemo<NewDealOptions>(
    () =>
      ofProject
        ? {
            ...options,
            participations: Object.fromEntries(
              Object.entries(options.participations).filter(
                ([id]) => options.participationProjects[id] === projectId,
              ),
            ),
          }
        : options,
    [options, ofProject, projectId],
  );
  const hasParticipations = Object.keys(choices.participations).length > 0;
  const presetProject =
    projectId && options.projects[projectId] ? projectId : "";
  // What PDS OS knows of the project: its artist.
  const projectArtist = presetProject
    ? (options.projectArtists[presetProject] ?? "")
    : "";
  const preset =
    artistId && options.artists[artistId] ? artistId : projectArtist;
  const [kind, setKind] = useState<DealKind>("music");
  const [counterpart, setCounterpart] = useState("");
  const [mode, setMode] = useState<"participation" | "other">(
    ofProject || (hasParticipations && !preset && !presetProject)
      ? "participation"
      : "other",
  );
  const music = kind === "music";
  // A label or brand deal is never a participation's.
  const byParticipation = music && mode === "participation";
  const [participation, setParticipation] = useState("");
  const [project, setProject] = useState(presetProject);
  const [artist, setArtist] = useState(preset);
  // The artist the chosen project filled in, followed by another project
  // until someone picks an artist himself.
  const [filled, setFilled] = useState(projectArtist);
  const [missing, setMissing] = useState<Missing[]>([]);
  const { pending, error, run } = useWriteSubmit(() => {
    onDone();
    if (created.current) router.push(routes.deal(created.current));
  }, fr.deals.done.created);

  const negotiatorIds = Object.keys(options.negotiators);
  const soleNegotiator =
    negotiatorIds.length === 1 ? negotiatorIds[0] : undefined;

  const missingOf = (): Missing[] => {
    if (!music) return counterpart ? [] : ["counterpart"];
    if (mode === "participation") return participation ? [] : ["participation"];
    if (!options.artistAlone && !project) return ["project"];
    if (options.own) return artist ? [] : ["artist"];
    return project || artist ? [] : ["subject"];
  };

  return (
    <form
      noValidate
      className="flex flex-col gap-5"
      onSubmit={(event) => {
        event.preventDefault();
        const lacking = missingOf();
        setMissing(lacking);
        if (lacking.length > 0) {
          document
            .querySelector<HTMLElement>(
              `#new-deal-${lacking[0]} input, #new-deal-${lacking[0]} button`,
            )
            ?.focus();
          return;
        }
        const data = new FormData(event.currentTarget);
        run(async () => {
          const result = await createDeal({
            kind,
            counterpartId: music ? null : counterpart,
            participationId: byParticipation ? participation : null,
            projectId: byParticipation ? null : project,
            artistId: byParticipation ? null : artist,
            assigneeId: String(data.get("assignee") ?? ""),
            nextAction: String(data.get("nextAction") ?? ""),
            nextActionOn: String(data.get("nextActionOn") ?? ""),
          });
          if (result.ok) created.current = result.dealId ?? null;
          return result;
        });
      }}
    >
      <FormRows>
        <ChipChoice
          name="kind"
          legend={t.kind}
          required
          fill
          options={DEAL_KINDS.map((value) => ({
            value,
            label: fr.deals.kinds[value],
          }))}
          value={kind}
          onChange={(v) => {
            if (v) setKind(v);
            // Another kind: its label or brand is chosen again.
            setCounterpart("");
            setMissing([]);
          }}
        />
        {!music && (
          <DealCounterpartField
            key={kind}
            kind={kind}
            error={
              missing.includes("counterpart")
                ? t.required.counterpart[kind]
                : undefined
            }
            onPick={(id) => {
              setCounterpart(id);
              setMissing([]);
            }}
          />
        )}
        {music && (hasParticipations || ofProject) && (
          <ChipChoice
            name="for"
            legend={t.for}
            required
            fill
            options={[
              { value: "participation" as const, label: t.forParticipation },
              { value: "other" as const, label: t.forOther },
            ]}
            value={mode}
            onChange={(v) => {
              if (v) setMode(v);
              setMissing([]);
            }}
          />
        )}
        <NewDealSubjectFields
          options={choices}
          music={music}
          byParticipation={byParticipation}
          values={{ participation, project, artist }}
          onChange={(field, value) => {
            ({
              participation: setParticipation,
              project: setProject,
              artist: setArtist,
            })[field](value);
            if (field === "project" && (!artist || artist === filled)) {
              // What PDS OS knows of the project: its artist, still changeable.
              const own = options.projectArtists[value] ?? "";
              setArtist(own || (artist === filled ? "" : artist));
              setFilled(own);
            }
            if (field === "artist") setFilled("");
            setMissing([]);
          }}
          missing={missing}
        />
        {/* His own deal: nobody else to give it to. */}
        {!options.own && (
          <OptionSelect
            id="new-deal-assignee"
            name="assignee"
            label={t.assignee}
            items={options.negotiators}
            placeholder={t.assigneePlaceholder}
            // The only one who negotiates is chosen already.
            defaultValue={soleNegotiator}
          />
        )}
        <FormMore
          items={[
            {
              key: "nextAction",
              label: t.nextAction,
              content: (
                <Field
                  id="new-deal-next"
                  name="nextAction"
                  label={t.nextAction}
                  maxLength={500}
                />
              ),
            },
            {
              key: "nextActionOn",
              label: t.nextActionOn,
              content: (
                <Field
                  id="new-deal-next-on"
                  name="nextActionOn"
                  type="date"
                  label={t.nextActionOn}
                />
              ),
            },
          ]}
        />
      </FormRows>
      {missing.length > 0 && (
        <FormMessage kind="error">{t.missingCount(missing.length)}</FormMessage>
      )}
      {error && <FormMessage kind="error">{error}</FormMessage>}
      <DialogFormActions
        pending={pending}
        submitLabel={t.submit}
        onCancel={onDone}
      />
    </form>
  );
}

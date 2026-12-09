"use client";

import { useState } from "react";

import { OptionSelect } from "@/components/framing/option-select";
import { Button } from "@/components/ui/button";
import { FormHeadTitle } from "@/components/ui/form-head";
import { FormMore } from "@/components/ui/form-more";
import { FormRow, FormRowInput, FormRows } from "@/components/ui/form-row";
import { Textarea } from "@/components/ui/textarea";
import { strategy } from "@/lib/i18n/fr/strategy";
import { strategyCalendar } from "@/lib/i18n/fr/strategy-calendar";
import type { MilestoneInput } from "@/lib/strategy/actions/plan";
import {
  addDays,
  channelOfKind,
  dayOffset,
  parseRelativeDay,
  type MilestoneChannel,
} from "@/lib/strategy/calendar";
import type { Milestone, StrategyData } from "@/lib/strategy/queries";

const fr = { strategy, strategyCalendar };

const NONE = "none";
type Kind = keyof typeof fr.strategy.calendar.kinds;

const relativeLabel = (days: number) =>
  days === 0 ? "J0" : days < 0 ? `J${days}` : `J+${days}`;

/**
 * A milestone typed by a person: its day relative to the release (« J-10 »,
 * turned into a date by code) or a plain date, its kind, its channel, the
 * deliverable that comes out that day and a note.
 */
export function MilestoneForm({
  milestone,
  referenceDate,
  deliverables,
  pending,
  onSubmit,
  onRemove,
}: {
  milestone: Milestone | null;
  referenceDate: string | null;
  deliverables: StrategyData["deliverables"];
  pending: boolean;
  onSubmit: (input: MilestoneInput) => void;
  onRemove?: () => void;
}) {
  const t = fr.strategyCalendar.dialog;
  const kinds = fr.strategy.calendar.kinds;
  const [title, setTitle] = useState(milestone?.title ?? "");
  const [date, setDate] = useState(milestone?.occurs_on ?? "");
  const [relative, setRelative] = useState(
    milestone && referenceDate
      ? relativeLabel(dayOffset(milestone.occurs_on, referenceDate))
      : "",
  );
  const [kind, setKind] = useState<Kind>(
    (milestone?.kind as Kind) ?? "announcement",
  );
  const [channel, setChannel] = useState<MilestoneChannel>(
    (milestone?.channel as MilestoneChannel) ?? channelOfKind("announcement"),
  );
  // Until the channel is picked by hand, it follows the kind.
  const [channelTouched, setChannelTouched] = useState(milestone !== null);
  const [deliverable, setDeliverable] = useState(
    milestone?.deliverable_id ?? NONE,
  );
  const [notes, setNotes] = useState(milestone?.notes ?? "");
  const relativeDays = parseRelativeDay(relative);
  const relativeInvalid = relative.trim() !== "" && relativeDays === null;

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit({
          title,
          occursOn: date,
          kind,
          channel,
          deliverableId: deliverable === NONE ? "" : deliverable,
          notes,
        });
      }}
    >
      <FormHeadTitle
        name="title"
        label={t.title}
        maxLength={200}
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />
      <FormRows>
        {referenceDate && (
          <FormRowInput
            id="milestone-relative"
            label={t.relative}
            value={relative}
            placeholder={t.relativePlaceholder}
            hint={relativeInvalid ? undefined : t.relativeHint}
            error={relativeInvalid ? t.relativeInvalid : undefined}
            className="tabular-nums"
            onChange={(e) => {
              setRelative(e.target.value);
              const days = parseRelativeDay(e.target.value);
              if (days !== null) setDate(addDays(referenceDate, days));
            }}
          />
        )}
        <FormRowInput
          id="milestone-date"
          label={t.date}
          required
          type="date"
          value={date}
          onChange={(e) => {
            setDate(e.target.value);
            if (referenceDate && e.target.value)
              setRelative(
                relativeLabel(dayOffset(e.target.value, referenceDate)),
              );
          }}
        />
        <FormRow label={t.kind} htmlFor="milestone-kind" required>
          <OptionSelect
            id="milestone-kind"
            required
            label={t.kind}
            options={kinds}
            value={kind}
            onChange={(v) => {
              setKind(v as Kind);
              if (!channelTouched) setChannel(channelOfKind(v));
            }}
          />
        </FormRow>
        <FormRow label={t.channel} htmlFor="milestone-channel" required>
          <OptionSelect
            id="milestone-channel"
            required
            label={t.channel}
            options={fr.strategyCalendar.channels}
            value={channel}
            onChange={(v) => {
              setChannel(v as MilestoneChannel);
              setChannelTouched(true);
            }}
          />
        </FormRow>
        {deliverables.length > 0 && (
          <FormRow label={t.deliverable} htmlFor="milestone-deliverable">
            <OptionSelect
              id="milestone-deliverable"
              label={t.deliverable}
              options={{
                [NONE]: t.noDeliverable,
                ...Object.fromEntries(deliverables.map((d) => [d.id, d.title])),
              }}
              value={deliverable}
              onChange={setDeliverable}
            />
          </FormRow>
        )}
        <FormMore
          items={[
            {
              key: "notes",
              label: t.notes,
              filled: Boolean(milestone?.notes),
              content: (
                <FormRow label={t.notes} htmlFor="milestone-notes">
                  <Textarea
                    id="milestone-notes"
                    rows={3}
                    maxLength={1000}
                    value={notes}
                    placeholder={t.notesPlaceholder}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </FormRow>
              ),
            },
          ]}
        />
      </FormRows>
      <div className="flex flex-wrap items-center justify-between gap-2">
        {onRemove ? (
          <Button
            type="button"
            variant="ghost"
            disabled={pending}
            onClick={onRemove}
          >
            {t.remove}
          </Button>
        ) : (
          <span />
        )}
        <Button
          type="submit"
          disabled={
            pending || title.trim() === "" || date === "" || relativeInvalid
          }
        >
          {pending ? t.saving : milestone ? t.save : t.add}
        </Button>
      </div>
    </form>
  );
}

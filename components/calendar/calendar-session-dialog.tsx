"use client";

import { useRouter } from "next/navigation";

import { StudioSessionForm } from "@/components/sessions/studio-session-form";
import { FormDialog } from "@/components/ui/form-dialog";
import { Loaded } from "@/components/ui/loaded";
import { toast } from "@/components/ui/toast";
import type { CreateSlot } from "@/lib/calendar/create";
import { calendar } from "@/lib/i18n/fr/calendar";
import { records } from "@/lib/i18n/fr/records";
import { sessions } from "@/lib/i18n/fr/sessions";
import { loadSessionFormData } from "@/lib/sessions/form-data";
import { DEFAULT_CALL_MINUTES } from "@/lib/calls/slot";
import { clock } from "@/lib/utils/calendar-period";

const fr = { calendar, records, sessions };

/** The day and hours of the slot as the session form's fields. A click is a
 * half hour: too short to be a session, so only the start is kept; a drawn
 * slot, longer, gives its end too. */
function fieldsOf(slot: CreateSlot): Record<string, string> {
  const fields: Record<string, string> = { date: slot.day };
  if (slot.start === null) return fields;
  fields.startsAt = clock(slot.start);
  if (slot.end !== null && slot.end - slot.start > DEFAULT_CALL_MINUTES)
    fields.endsAt = clock(slot.end);
  return fields;
}

/**
 * « Nouvelle session studio » opened from the Calendrier: the Sessions studio
 * form itself, its day (and hours) already filled. Created, the page stays and
 * is read again, the session on its day. Loaded when it first opens
 * (`next/dynamic`), its choices read by the server when it opens.
 */
export default function CalendarSessionDialog({
  slot,
  open,
  onClose,
}: {
  slot: CreateSlot;
  open: boolean;
  onClose: () => void;
}) {
  const t = fr.sessions.form;
  const router = useRouter();
  return (
    <FormDialog
      open={open}
      onOpenChange={(next) => !next && onClose()}
      title={t.createTitle}
      closeLabel={fr.sessions.page.close}
    >
      <Loaded
        load={loadSessionFormData}
        loadingLabel={fr.records.edit.loading}
        errorLabel={fr.records.edit.loadFailed}
      >
        {(data) => (
          <StudioSessionForm
            data={data}
            session={null}
            defaults={fieldsOf(slot)}
            stay
            onSaved={() => {
              router.refresh();
              toast.success(fr.calendar.create.created.session);
            }}
            onDone={onClose}
          />
        )}
      </Loaded>
    </FormDialog>
  );
}

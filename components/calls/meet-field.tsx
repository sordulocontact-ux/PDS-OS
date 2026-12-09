"use client";

import { Field } from "@/components/auth/field";
import { CheckboxField } from "@/components/ui/checkbox-field";
import { calls } from "@/lib/i18n/fr/calls";

const fr = { calls };

/**
 * The call's video link. With Google Calendar connected, a Meet link is
 * created by default and Google sends the invitations (a yes / no row);
 * set to no, or without Google, a link of another tool is pasted.
 */
export function MeetField({
  idPrefix,
  available,
  google,
  onGoogleChange,
  defaultUrl,
  error,
}: {
  idPrefix: string;
  // Whether Google Calendar is connected (lib/integrations/google-calendar.ts).
  available: boolean;
  google: boolean;
  onGoogleChange: (google: boolean) => void;
  defaultUrl?: string;
  error?: string;
}) {
  const t = fr.calls.schedule;
  const useGoogle = available && google;

  return (
    <>
      {available && (
        <CheckboxField
          label={t.meetGoogle}
          checked={google}
          onChange={onGoogleChange}
        />
      )}
      <input type="hidden" name="meet" value={useGoogle ? "google" : "link"} />
      {!useGoogle && (
        <Field
          id={`${idPrefix}-link`}
          name="meetingUrl"
          type="url"
          inputMode="url"
          label={available ? t.meetOther : fr.calls.create.fieldLink}
          maxLength={500}
          autoComplete="off"
          placeholder={fr.calls.create.linkPlaceholder}
          defaultValue={defaultUrl}
          error={error}
        />
      )}
    </>
  );
}

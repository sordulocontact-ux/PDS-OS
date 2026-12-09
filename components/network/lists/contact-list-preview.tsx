"use client";

import { useState } from "react";

import { OptionSelect } from "@/components/framing/option-select";
import { FieldFrame } from "@/components/ui/form-layout";
import { networkLists } from "@/lib/i18n/fr/network-lists";
import { fillMessage, type ContactTarget } from "@/lib/network/list-contact";

const fr = { networkLists };

/**
 * « Aperçu »: the e-mail as one recipient receives it, « {prénom} » filled
 * by the code as the server fills it, signed with the member's name as
 * every e-mail she sends; it follows the typing. Several recipients: a menu
 * picks whose.
 */
export function ContactListPreview({
  targets,
  subject,
  message,
  signature,
}: {
  // By contact id, in the order of « À ».
  targets: { contactId: string; target: ContactTarget }[];
  subject: string;
  message: string;
  signature: string;
}) {
  const t = fr.networkLists.contact;
  const [chosen, setChosen] = useState<string | null>(null);
  const shown =
    targets.find((x) => x.contactId === chosen) ?? targets[0] ?? null;
  if (!shown) return null;
  const body = message.trim()
    ? `${fillMessage(message.trim(), shown.target)}\n\n${signature}`
    : signature;

  return (
    <FieldFrame label={t.preview}>
      <div className="flex flex-col gap-2">
        {targets.length > 1 && (
          <OptionSelect
            id="contact-list-preview"
            label={t.previewFor}
            fill
            value={shown.contactId}
            onChange={setChosen}
            options={Object.fromEntries(
              targets.map((x) => [x.contactId, x.target.name]),
            )}
          />
        )}
        <div className="flex flex-col gap-2 rounded-[var(--radius-md)] border border-border bg-[var(--surface-sunken)] p-3 text-sm">
          {subject.trim() && (
            <p className="font-medium break-words">
              {fillMessage(subject.trim(), shown.target)}
            </p>
          )}
          <p className="break-words whitespace-pre-wrap">{body}</p>
        </div>
      </div>
    </FieldFrame>
  );
}

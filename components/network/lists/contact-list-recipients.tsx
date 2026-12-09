"use client";

import { IconXmark } from "nucleo-sharp-essential";

import { Avatar } from "@/components/ui/avatar";
import { FieldFrame } from "@/components/ui/form-layout";
import { IconAction } from "@/components/ui/icon-action";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { networkLists } from "@/lib/i18n/fr/network-lists";
import {
  firstNameOf,
  targetOf,
  viasOf,
  type ContactRecipient,
  type ContactVia,
} from "@/lib/network/list-contact";

const fr = { networkLists };

/** A person the window writes to, and to whom (herself or her manager). */
export type ContactRow = { recipient: ContactRecipient; via: ContactVia };

/**
 * « À » of the window « Contacter »: one line per person written to, with
 * who receives the e-mail (her, or « Yanis Belkacem · manager de BOBYTO »)
 * and at which address; « elle / son manager » when both have one; each
 * line removed on its own. Several people: one short line says each gets
 * her own e-mail.
 */
export function ContactListRecipients({
  rows,
  onVia,
  onRemove,
}: {
  rows: ContactRow[];
  onVia: (contactId: string, via: ContactVia) => void;
  onRemove: (contactId: string) => void;
}) {
  const t = fr.networkLists.contact;
  return (
    <FieldFrame
      label={t.to}
      hint={rows.length > 1 ? t.separate : undefined}
      hintId="contact-list-to-hint"
    >
      <ul
        className="flex flex-col divide-y divide-border"
        aria-describedby={rows.length > 1 ? "contact-list-to-hint" : undefined}
      >
        {rows.map(({ recipient, via }) => {
          const target = targetOf(recipient, via);
          if (!target) return null;
          const both = viasOf(recipient).length > 1;
          return (
            <li
              key={recipient.contactId}
              className="flex items-center gap-3 py-2 first:pt-0 last:pb-0"
            >
              <Avatar name={target.name} pictureUrl={target.pictureUrl} />
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">
                    {target.name}
                    {target.isManager && (
                      <span className="font-normal text-muted-foreground">
                        {` · ${t.managerOf(recipient.name)}`}
                      </span>
                    )}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {target.email}
                  </p>
                </div>
                {both && (
                  <SegmentedControl
                    bare
                    className="self-start"
                    aria-label={t.via(recipient.name)}
                    options={[
                      { value: "self", label: firstNameOf(recipient) },
                      { value: "manager", label: t.viaManager },
                    ]}
                    value={via}
                    onChange={(next) =>
                      next && onVia(recipient.contactId, next)
                    }
                  />
                )}
              </div>
              <IconAction
                label={t.remove(recipient.name)}
                icon={IconXmark}
                variant="ghost"
                size="icon-sm"
                onClick={() => onRemove(recipient.contactId)}
              />
            </li>
          );
        })}
      </ul>
    </FieldFrame>
  );
}

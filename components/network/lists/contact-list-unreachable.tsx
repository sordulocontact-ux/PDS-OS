"use client";

import { useTransition } from "react";

import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { FieldFrame } from "@/components/ui/form-layout";
import { toast } from "@/components/ui/toast";
import { networkLists } from "@/lib/i18n/fr/network-lists";
import type { ContactRecipient } from "@/lib/network/list-contact";
import { setNetworkListReply } from "@/lib/network/lists-actions";

const fr = { networkLists };

// How to reach her otherwise: her phone, else her TikTok.
const reachOf = (r: ContactRecipient) =>
  r.phone ?? (r.tiktok ? `@${r.tiktok}` : null);

/**
 * « Sans adresse e-mail » in the window « Contacter »: the people no e-mail
 * can reach (neither they nor their manager have an address the viewer may
 * read), with what is known to reach them, and « Marquer « Contacté » » once
 * written to by other means (set_network_list_reply, without an address).
 */
export function ContactListUnreachable({
  listId,
  recipients,
  onMarked,
}: {
  listId: string;
  recipients: ContactRecipient[];
  onMarked: (contactId: string) => void;
}) {
  const t = fr.networkLists.contact;
  const [pending, startTransition] = useTransition();

  const mark = (recipient: ContactRecipient) =>
    startTransition(async () => {
      const result = await setNetworkListReply({
        listId,
        contactId: recipient.contactId,
        reply: "contacted",
      });
      if (!result.ok) return void toast.error(result.error);
      toast.success(t.marked(recipient.name));
      onMarked(recipient.contactId);
    });

  return (
    <FieldFrame label={t.noAddress}>
      <ul className="flex flex-col divide-y divide-border">
        {recipients.map((recipient) => (
          <li
            key={recipient.contactId}
            className="flex items-center gap-3 py-2 first:pt-0 last:pb-0"
          >
            <Avatar name={recipient.name} pictureUrl={recipient.pictureUrl} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{recipient.name}</p>
              <p className="truncate text-xs text-muted-foreground">
                {reachOf(recipient) ?? t.noCoordinates}
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="xs"
              disabled={pending}
              aria-label={t.markLabel(recipient.name)}
              onClick={() => mark(recipient)}
            >
              {t.mark}
            </Button>
          </li>
        ))}
      </ul>
    </FieldFrame>
  );
}

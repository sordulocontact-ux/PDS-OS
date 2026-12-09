"use client";

import { IconPaperPlane2 } from "nucleo-sharp-essential";
import dynamic from "next/dynamic";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { networkLists } from "@/lib/i18n/fr/network-lists";
import type { ContactRecipient } from "@/lib/network/list-contact";

const fr = { networkLists };

// Heavy and rarely opened: loaded on the first click.
const ContactListDialog = dynamic(() =>
  import("./contact-list-dialog").then((m) => m.ContactListDialog),
);

/**
 * « Contacter (n) » in a list's head, for everybody still « À contacter »;
 * « Contacter » on one row (`row`), for that person alone. Both open the
 * same window. Nothing when nobody is left to contact.
 */
export function ContactListButton({
  listId,
  recipients,
  signature,
  row = false,
  variant = "default",
}: {
  listId: string;
  recipients: ContactRecipient[];
  // « Sacha Moricet, PDS »: how the e-mails are signed.
  signature: string;
  row?: boolean;
  variant?: "default" | "outline";
}) {
  const t = fr.networkLists.contact;
  const [open, setOpen] = useState(false);
  if (recipients.length === 0) return null;
  return (
    <>
      {row ? (
        <Button
          type="button"
          variant="outline"
          size="xs"
          // Above the row's stretched link (DataTableLink).
          className="relative z-10"
          aria-label={t.rowLabel(recipients[0].name)}
          onClick={() => setOpen(true)}
        >
          {t.button}
        </Button>
      ) : (
        <Button
          type="button"
          variant={variant}
          size="lg"
          onClick={() => setOpen(true)}
        >
          <IconPaperPlane2 aria-hidden />
          {t.buttonCount(recipients.length)}
        </Button>
      )}
      {open && (
        <ContactListDialog
          open={open}
          onOpenChange={setOpen}
          listId={listId}
          recipients={recipients}
          signature={signature}
        />
      )}
    </>
  );
}

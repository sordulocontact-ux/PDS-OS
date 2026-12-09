"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { can } from "@/lib/auth/access";
import { requireApproved } from "@/lib/auth/dal";
import { routes } from "@/lib/auth/redirects";
import { emailEnabled } from "@/lib/email/send";
import { networkLists } from "@/lib/i18n/fr/network-lists";
import { memberSenderOf, sendAsMember } from "@/lib/mailbox/send-as-member";
import {
  CONTACT_LIST_MAX,
  CONTACT_MESSAGE_MAX,
  CONTACT_SUBJECT_MAX,
  CONTACT_VIAS,
  fillMessage,
  targetOf,
  type ContactTarget,
  type ContactVia,
} from "@/lib/network/list-contact";
import { loadListContactReach } from "@/lib/network/list-follow";
import { networkListRoutes } from "@/lib/network/lists-types";
import { createClient } from "@/lib/supabase/server";
import type { WriteResult } from "@/lib/utils/write-result";

const t = networkLists.contact;

// The client names people and a choice per person, never an address: the
// addresses are read here, with the sender's session.
const input = z.object({
  listId: z.uuid(),
  recipients: z
    .array(z.object({ contactId: z.uuid(), via: z.enum(CONTACT_VIAS) }))
    .min(1)
    .max(CONTACT_LIST_MAX),
  subject: z.string().trim().min(1).max(CONTACT_SUBJECT_MAX),
  message: z.string().trim().min(1).max(CONTACT_MESSAGE_MAX),
});
export type ContactNetworkListInput = z.input<typeof input>;

// E-mails sent at once through Gmail's SMTP (one connection each).
const PARALLEL = 4;

type Mail = { target: ContactTarget; contactIds: string[]; names: string[] };

/**
 * « Contacter » from a list of the Réseau (ticket « Réseau en dossiers »,
 * decision 7): one e-mail per address, never several people in « À » nor in
 * copy, sent as the page « Mails » sends (lib/mailbox/send-as-member.ts:
 * in the member's name, replies back into PO's mailbox, recorded in
 * « Envoyés »). Only who keeps the list up, only its people still « to
 * contact », only the addresses the sender may read (the person's or her
 * manager's, as she chose). Each e-mail that left marks its people
 * « contacted » by the sender at that address (set_network_list_reply,
 * under her session); a failed one leaves them « to contact » and is named.
 */
export async function contactNetworkList(
  raw: ContactNetworkListInput,
): Promise<WriteResult> {
  const p = input.safeParse(raw);
  if (!p.success) {
    const count = Array.isArray(raw?.recipients) ? raw.recipients.length : 0;
    return {
      ok: false,
      error:
        count > CONTACT_LIST_MAX
          ? t.errors.tooMany(CONTACT_LIST_MAX)
          : t.errors.invalid,
    };
  }
  const lists = networkLists.errors;
  const access = await requireApproved();
  const sender = memberSenderOf(access);
  if (!sender) return { ok: false, error: lists.failed };
  // Who keeps a list up, as lock_network_list decides it: who manages the
  // Réseau, on her own list or a shared one.
  if (!can(access, "manage_network"))
    return { ok: false, error: lists.forbidden };
  if (!emailEnabled()) return { ok: false, error: t.errors.disabled };

  const supabase = await createClient();
  const { data: list, error } = await supabase
    .from("network_lists")
    .select(
      "id, organization_id, owner_person_id, shared, network_list_contacts(contact_id, reply)",
    )
    .eq("id", p.data.listId)
    .maybeSingle();
  if (error) {
    console.error("contactNetworkList list:", error.code);
    return { ok: false, error: lists.failed };
  }
  // A list of another organization the member belongs to: her rights
  // here are this organization's.
  if (!list || list.organization_id !== sender.organizationId)
    return { ok: false, error: lists.notFound };
  if (list.owner_person_id !== sender.personId && !list.shared)
    return { ok: false, error: lists.forbidden };

  const replyOf = new Map(
    list.network_list_contacts.map((c) => [c.contact_id, c.reply]),
  );
  const wanted = new Map<string, ContactVia>();
  for (const r of p.data.recipients)
    if (!wanted.has(r.contactId)) wanted.set(r.contactId, r.via);
  const reach = await loadListContactReach([...wanted.keys()]);
  if (!reach) return { ok: false, error: lists.failed };

  const already: string[] = [];
  const notSent: string[] = [];
  // Two artists with the same manager: one e-mail to him, both marked.
  const mails = new Map<string, Mail>();
  for (const [contactId, via] of wanted) {
    const who = reach.get(contactId);
    // Out of the list, or archived meanwhile: nobody is written to.
    if (!who || !replyOf.has(contactId)) {
      if (who) notSent.push(who.name);
      continue;
    }
    if (replyOf.get(contactId) !== "to_contact") {
      already.push(who.name);
      continue;
    }
    const target = targetOf(who, via);
    if (!target) {
      notSent.push(who.name);
      continue;
    }
    const mail = mails.get(target.email);
    if (mail) {
      mail.contactIds.push(contactId);
      mail.names.push(who.name);
    } else
      mails.set(target.email, {
        target,
        contactIds: [contactId],
        names: [who.name],
      });
  }
  if (mails.size === 0)
    return {
      ok: false,
      error: sentence([
        t.errors.nobody,
        notSent.length ? t.notSent(notSent) : null,
        already.length ? t.already(already) : null,
      ]),
    };

  const notMarked: string[] = [];
  let sent = 0;
  const queue = [...mails.values()];
  for (let i = 0; i < queue.length; i += PARALLEL) {
    const outcomes = await Promise.all(
      queue.slice(i, i + PARALLEL).map(async (mail) => {
        const result = await sendAsMember(
          supabase,
          sender,
          {
            to: [mail.target.email],
            cc: [],
            bcc: [],
            subject: fillMessage(p.data.subject, mail.target),
            message: fillMessage(p.data.message, mail.target),
            references: [],
          },
          "contactNetworkList",
        );
        if (!result.ok) return { mail, sent: false, unmarked: [] };
        const unmarked: string[] = [];
        for (const [index, contactId] of mail.contactIds.entries()) {
          const { error: markError } = await supabase.rpc(
            "set_network_list_reply",
            {
              p_list_id: list.id,
              p_contact_id: contactId,
              p_reply: "contacted",
              p_address: mail.target.email,
            },
          );
          if (markError) {
            console.error("contactNetworkList mark:", markError.code);
            unmarked.push(mail.names[index]);
          }
        }
        return { mail, sent: true, unmarked };
      }),
    );
    for (const outcome of outcomes) {
      if (outcome.sent) sent += 1;
      else notSent.push(...outcome.mail.names);
      notMarked.push(...outcome.unmarked);
    }
  }

  if (sent > 0) {
    revalidatePath(networkListRoutes.lists, "layout");
    revalidatePath(routes.mailbox);
  }
  const details = [
    notSent.length ? t.notSent(notSent) : null,
    already.length ? t.already(already) : null,
    notMarked.length ? t.notMarked(notMarked) : null,
  ];
  if (sent === 0)
    return { ok: false, error: sentence([t.errors.noneSent, ...details]) };
  return details.some(Boolean)
    ? { ok: true, notice: sentence([t.sent(sent), ...details]) }
    : { ok: true, done: t.sent(sent) };
}

// « 2 mails envoyés. Non envoyé : Inès Haddad. »
function sentence(parts: (string | null)[]): string {
  return parts
    .filter((part): part is string => Boolean(part))
    .map((part) => part.replace(/\.$/, ""))
    .join(". ")
    .concat(".");
}

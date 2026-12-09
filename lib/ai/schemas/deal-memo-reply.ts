import { z } from "zod";

/**
 * What PO reads in the counterpart's answer to the mail of the deal memo
 * (lot L5, proto docs/protos/deals-parcours.html `replyBlock`): the passage
 * that carries the answer first, then what it says. Compatible with
 * Anthropic's strict structured output: every field required, no default.
 * The code keeps the reading only when the quote is found word for word in
 * the mail (lib/deals/memo-reply-read.ts, then receive_deal_memo_reply); it
 * never changes a state (rule 6): a person confirms it.
 */
export const dealMemoReplySchema = z.object({
  quote: z
    .string()
    .describe(
      "La phrase du mail, recopiée mot pour mot, la plus courte qui porte la réponse ; chaîne vide si kind vaut unclear.",
    ),
  kind: z
    .enum(["confirms", "asks_changes", "unclear"])
    .describe(
      "confirms : confirme l'accord tel quel ; asks_changes : demande une modification ; unclear : ni l'un ni l'autre.",
    ),
});

export type DealMemoReplyReading = z.infer<typeof dealMemoReplySchema>;

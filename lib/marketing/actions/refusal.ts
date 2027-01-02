import { marketingPlanche } from "@/lib/i18n/fr/marketing-planche";
import { dbWrite } from "@/lib/strategy/write";

// What add_marketing_action and remove_marketing_action refuse, in words.

const errors = marketingPlanche.collective.errors;

export const failure = (key: keyof typeof errors) => ({
  ok: false as const,
  error: errors[key],
});

/** A refusal of the two functions in words, else the common one. */
export function refused(error: { code?: string; message?: string }) {
  const message = error.message ?? "";
  return message in errors
    ? failure(message as keyof typeof errors)
    : (dbWrite(error) as { ok: false; error: string });
}

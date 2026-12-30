"use client";

import { useState, useTransition } from "react";

import { FormMessage } from "@/components/auth/form-message";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { masterRound } from "@/lib/i18n/fr/master-round";
import { takeMasterPackage } from "@/lib/master-workflow/transmission-public-actions";

const fr = { masterRound };

const t = fr.masterRound.take;

/**
 * « Prendre en charge le dossier » on the engineer's link: one button, no
 * amount (the rate is agreed by word of mouth or message, Ibé 21/12/2026).
 */
export function TakeChargeForm({ token }: { token: string }) {
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        setError(null);
        start(async () => {
          const result = await takeMasterPackage(token);
          if (!result.ok) return setError(result.error);
          toast.success(`${t.done}.`);
        });
      }}
    >
      <FormMessage kind="error">{error}</FormMessage>
      <Button
        type="submit"
        className="self-start"
        disabled={pending}
        aria-busy={pending || undefined}
      >
        {t.button}
      </Button>
    </form>
  );
}

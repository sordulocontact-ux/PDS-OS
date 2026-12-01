"use client";

import { IconUserLaptop } from "nucleo-sharp-essential";

import { buttonVariants, ButtonRoll } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { calls } from "@/lib/i18n/fr/calls";
import { cn } from "@/lib/utils";

const fr = { calls };

/**
 * "Rejoindre": opens the call's video link (Meet, Zoom…) in a new tab. In a
 * table row (`inRow`), it sits above the row's stretched link. `recordHint`
 * (whoever records it, on the call's page): the click also leaves a toast
 * saying to start the recording here, which leads to it (Ibé 30/11/2026,
 * who joined the Meet and never found « Commencer l'enregistrement »).
 */
export function JoinCallLink({
  url,
  title,
  size = "default",
  variant = "outline",
  inRow = false,
  recordHint = false,
}: {
  url: string;
  title: string;
  size?: "sm" | "default";
  // `default`: the page's main action (a call's details).
  variant?: "outline" | "default";
  inRow?: boolean;
  recordHint?: boolean;
}) {
  const t = fr.calls.join;
  const hint = () =>
    toast.info(t.recordHint.title, {
      id: "call-record-hint",
      description: t.recordHint.description,
      duration: Infinity,
      action: {
        label: t.recordHint.action,
        onClick: () =>
          document
            .getElementById("call-recording")
            ?.scrollIntoView({ behavior: "smooth", block: "start" }),
      },
    });
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t.label(title)}
      onClick={recordHint ? hint : undefined}
      className={cn(
        buttonVariants({ variant, size }),
        inRow && "relative z-10",
      )}
    >
      <ButtonRoll>
        <IconUserLaptop aria-hidden data-icon="inline-start" />
        {t.action}
      </ButtonRoll>
    </a>
  );
}

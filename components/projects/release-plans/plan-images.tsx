"use client";

import { IconImage, IconXmark } from "nucleo-sharp-essential";
import { useState } from "react";

import { usePlanDraft } from "@/components/projects/release-plans/plan-draft";
import { FieldError } from "@/components/auth/form-message";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { titleReleasePlans } from "@/lib/i18n/fr/title-release-plans";
import { cn } from "@/lib/utils";
import type { WriteResult } from "@/lib/utils/write-result";

const t = titleReleasePlans.forms;

/**
 * The images of one place of the plan (a placement's logo, an action's page,
 * the cover), picked among the plan's own and saved at once: what is chosen
 * as thumbnails, each with its ✕, then a button that opens the plan's
 * images. Nothing to pick among: nothing shown (« Moodboard et assets » says
 * where they are added). `max` 1: picking closes. `shown` false: the button
 * alone, the image being shown elsewhere (the cover).
 */
export function PlanImages({
  id,
  label,
  chosen,
  max = 1,
  shown = true,
  button,
  onChange,
}: {
  id: string;
  // What they are for, read aloud (« Images de la page Clip »).
  label: string;
  chosen: string[];
  max?: number;
  shown?: boolean;
  button: string;
  onChange: (keys: string[]) => Promise<WriteResult>;
}) {
  const { plan } = usePlanDraft();
  const [open, setOpen] = useState(false);
  const { error, run } = useWriteSubmit(undefined, t.saved);
  const visuals = plan.visuals;
  if (visuals.length === 0) return null;
  const images = chosen.flatMap((key) => {
    const visual = visuals.find((v) => v.key === key);
    return visual ? [visual] : [];
  });
  const save = (keys: string[]) => run(() => onChange(keys));
  const toggle = (key: string) => {
    if (max === 1) {
      setOpen(false);
      if (!chosen.includes(key)) save([key]);
      return;
    }
    if (chosen.includes(key)) save(chosen.filter((k) => k !== key));
    else if (chosen.length < max) save([...chosen, key]);
  };
  return (
    <div className="flex min-h-10 flex-col justify-center gap-1.5">
      <div
        role="group"
        aria-label={label}
        className="flex flex-wrap items-center gap-2.5"
      >
        {shown &&
          images.map((visual) => (
            <span key={visual.key} className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element -- signed URL */}
              <img
                src={visual.previewUrl}
                alt={visual.name}
                className="size-10 rounded-md bg-muted object-cover"
              />
              <button
                type="button"
                aria-label={t.images.remove(visual.name)}
                onClick={() => save(chosen.filter((k) => k !== visual.key))}
                className="absolute -top-1.5 -right-1.5 flex size-5 cursor-pointer items-center justify-center rounded-full bg-[var(--control-primary-bg)] text-[color:var(--control-primary-fg)] outline-none after:absolute after:-inset-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--focus-ring)]"
              >
                <IconXmark aria-hidden className="size-3" />
              </button>
            </span>
          ))}
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger
            render={
              <Button
                id={id}
                type="button"
                variant="outline"
                size="sm"
                aria-label={label}
              />
            }
          >
            <IconImage aria-hidden />
            {button}
          </PopoverTrigger>
          <PopoverContent align="start" aria-label={label}>
            <div className="grid grid-cols-4 gap-2 overflow-y-auto p-3">
              {visuals.map((visual) => {
                const on = chosen.includes(visual.key);
                return (
                  <button
                    key={visual.key}
                    type="button"
                    aria-pressed={on}
                    aria-label={visual.name}
                    title={visual.name}
                    disabled={!on && max > 1 && chosen.length >= max}
                    onClick={() => toggle(visual.key)}
                    className={cn(
                      "aspect-square cursor-pointer overflow-hidden rounded-md outline-offset-2 disabled:cursor-not-allowed disabled:opacity-40",
                      on
                        ? "outline-2 outline-[color:var(--selection)]"
                        : "focus-visible:outline-2 focus-visible:outline-[color:var(--focus-ring)]",
                    )}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element -- signed URL */}
                    <img
                      src={visual.previewUrl}
                      alt=""
                      loading="lazy"
                      className="size-full bg-muted object-cover"
                    />
                  </button>
                );
              })}
            </div>
          </PopoverContent>
        </Popover>
      </div>
      <FieldError id={`${id}-refusal`}>{error ?? undefined}</FieldError>
    </div>
  );
}

"use client";

import { useRouter } from "next/navigation";
import { useOptimistic, useTransition } from "react";

import { IconLayers } from "@/components/icons";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { viewHref } from "@/lib/ui/view-href";

const NONE = "none";

/**
 * « Grouper » in a list's tool line (Sessions studio, Sacha 08/12/2026): a
 * button that says the grouping chosen (« Grouper : État ») and opens its
 * choices, « Aucun » first. The choice lives in the URL with the page's
 * other params (tab…), as `UrlFilters` does; the button shows it at once,
 * before the page answers.
 */
export function UrlGroupBy({
  path,
  params,
  paramKey,
  label,
  noneLabel,
  options,
  current,
}: {
  path: string;
  // The URL's other params (tab…), kept by the choice.
  params: Record<string, string | null>;
  // The URL param it writes (?grouper=).
  paramKey: string;
  label: string;
  noneLabel: string;
  // value = what the URL says.
  options: { value: string; label: string }[];
  current: string | null;
}) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [chosen, choose] = useOptimistic(
    current ?? NONE,
    (_state: string, next: string) => next,
  );
  const choices = [{ value: NONE, label: noneLabel }, ...options];
  const chosenLabel = choices.find((o) => o.value === chosen)?.label;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="outline"
            className="shrink-0 border-input bg-[var(--control-bg)]"
          >
            <IconLayers aria-hidden data-icon="inline-start" />
            {chosen === NONE ? label : `${label} : ${chosenLabel}`}
          </Button>
        }
      />
      <DropdownMenuContent align="end">
        <DropdownMenuRadioGroup
          value={chosen}
          onValueChange={(value: string) =>
            startTransition(() => {
              choose(value);
              router.push(
                viewHref(path, {
                  ...params,
                  [paramKey]: value === NONE ? null : value,
                }),
                { scroll: false },
              );
            })
          }
        >
          {choices.map((option) => (
            <DropdownMenuRadioItem
              key={option.value}
              value={option.value}
              closeOnClick
            >
              {option.label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

"use client";

import { IconPlus } from "nucleo-sharp-essential";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";

export type FormMoreItem = {
  key: string;
  // The field's label, on its « + » button.
  label: string;
  // Already filled: shown from the start (a record being changed).
  filled?: boolean;
  content: React.ReactNode;
};

/**
 * The rare fields of a form, kept for later (Sacha 30/11/2026, proto
 * « Modales comme la fiche », « Fiche + compléments »): only the rows of the
 * record's sheet are open; the others wait as « + Échéance », « + Note »
 * buttons, as « + E-mail » on a contact, and open in one click, focused.
 * A filled field is open from the start and stays open, even emptied. A
 * field not opened is not in the form (nothing is submitted for it).
 */
export function FormMore({ items }: { items: FormMoreItem[] }) {
  const [open, setOpen] = useState<string[]>(() =>
    items.filter((item) => item.filled).map((item) => item.key),
  );
  const [focusKey, setFocusKey] = useState<string | null>(null);
  const root = useRef<HTMLDivElement>(null);

  // The field just opened takes the focus.
  useEffect(() => {
    if (!focusKey) return;
    root.current
      ?.querySelector<HTMLElement>(
        `[data-more="${focusKey}"] :is(input:not([type=hidden]), textarea, button, [tabindex])`,
      )
      ?.focus();
  }, [focusKey]);

  const waiting = items.filter((item) => !open.includes(item.key));
  return (
    <div ref={root} className="contents">
      {items
        .filter((item) => open.includes(item.key))
        .map((item) => (
          <div key={item.key} data-more={item.key} className="contents">
            {item.content}
          </div>
        ))}
      {waiting.length > 0 && (
        <div className="flex flex-wrap gap-2 pt-2">
          {waiting.map((item) => (
            <Button
              key={item.key}
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setOpen((keys) => [...keys, item.key]);
                setFocusKey(item.key);
              }}
            >
              <IconPlus aria-hidden />
              {item.label}
            </Button>
          ))}
        </div>
      )}
    </div>
  );
}

"use client";

import { Switch as SwitchPrimitive } from "@base-ui/react/switch";

import { cn } from "@/lib/utils";

/**
 * On or off, at once, on the line of what it concerns (an action « Dans le
 * document », a date « Validée »; Sacha, 01/01/2027). Only for a state that
 * already has a value and changes in one click: a question with no answer
 * yet stays « Oui | Non » in segments (YesNoChoice, CheckboxField). `label`
 * is read aloud: the line says it.
 */
export function Switch({
  id,
  label,
  checked,
  onChange,
  disabled,
}: {
  id?: string;
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <SwitchPrimitive.Root
      id={id}
      aria-label={label}
      checked={checked}
      disabled={disabled}
      onCheckedChange={onChange}
      className={cn(
        "relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full bg-[var(--border-hover)] p-0.5 transition-[background-color] duration-[var(--duration-fast)] outline-none",
        // A finger's target around a small control.
        "after:absolute after:-inset-x-1.5 after:-inset-y-2.5",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--focus-ring)]",
        "data-checked:bg-[var(--selection)] data-disabled:cursor-not-allowed data-disabled:opacity-50",
      )}
    >
      <SwitchPrimitive.Thumb className="size-4 rounded-full bg-[var(--po-white)] transition-transform duration-[var(--duration-fast)] data-checked:translate-x-4 motion-reduce:transition-none" />
    </SwitchPrimitive.Root>
  );
}

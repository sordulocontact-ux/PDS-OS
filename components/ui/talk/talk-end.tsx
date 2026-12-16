"use client";

import { useEffect, useRef } from "react";

import { FormMessage } from "@/components/auth/form-message";

/**
 * The end of a brief in conversation (proto brief-questions, version 13):
 * the app's own buttons, in a row under the Brief read back — « Envoyer à
 * … » full, « Modifier » in outline — what failed above them, an extra
 * field when the send asks for one.
 * Full width at the bottom of a phone.
 */
export function TalkEnd({
  children,
  error,
  extra,
  say,
  autoFocus = false,
}: {
  children: React.ReactNode;
  error?: string | null;
  extra?: React.ReactNode;
  // PO's last words, above the buttons (« Reste à poser les actions… »).
  say?: string | null;
  // The first button takes the focus on its own (a brief's conversation
  // focuses it itself, once the Brief read back is framed).
  autoFocus?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!autoFocus) return;
    ref.current
      ?.querySelector<HTMLElement>("button")
      ?.focus({ preventScroll: true });
  }, [autoFocus]);
  return (
    <div className="flex flex-col gap-3 max-sm:border-t max-sm:border-[color:var(--border-hairline)] max-sm:bg-[var(--surface-page)] max-sm:px-4 max-sm:py-3 max-sm:pb-[max(0.75rem,env(safe-area-inset-bottom))]">
      {say && <p className="text-body-lg">{say}</p>}
      {extra}
      {error && <FormMessage kind="error">{error}</FormMessage>}
      <div
        ref={ref}
        className="flex flex-wrap gap-2 max-sm:flex-nowrap max-sm:[&>*]:h-12 max-sm:[&>*]:flex-1 max-sm:[&>*:first-child]:flex-[1.7]"
      >
        {children}
      </div>
    </div>
  );
}

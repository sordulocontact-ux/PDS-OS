"use client";

import type { ReactNode } from "react";

import { FieldError } from "@/components/auth/form-message";
import { AddEmailButton } from "@/components/legal/splits/add-email-button";
import type { SendMiss } from "@/lib/legal/splits/send-check";

/** What stops the sending, line by line, each with the gesture that mends
 * it: the address added here, or `linkButton` for a person with no card. */
export function SendMissList({
  projectId,
  misses,
  onEmailAdded,
  linkButton,
}: {
  projectId: string;
  misses: SendMiss[];
  onEmailAdded?: (contactId: string) => void;
  linkButton: (name: string) => ReactNode;
}) {
  if (misses.length === 0) return null;
  return (
    <ul className="flex flex-col gap-2">
      {misses.map((miss, i) => (
        <li key={miss.message} className="flex flex-wrap items-center gap-2">
          <FieldError id={`split-send-miss-${i}`}>{miss.message}</FieldError>
          {miss.kind === "noEmail" && miss.contactId && (
            <AddEmailButton
              projectId={projectId}
              contactId={miss.contactId}
              name={miss.name}
              onAdded={() => onEmailAdded?.(miss.contactId!)}
            />
          )}
          {miss.kind === "noContact" && linkButton(miss.name)}
        </li>
      ))}
    </ul>
  );
}

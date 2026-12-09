"use client";

import { useId } from "react";

import { useFormLayout } from "@/components/ui/form-layout";
import { sectionCardClass } from "@/components/ui/section-card";
import { TitleBlock } from "@/components/ui/title-block";
import { cn } from "@/lib/utils";

// A titled block of a long form, on its own white card (the "Nouveau
// projet" page: Le projet, Informations initiales, Équipe). `plain`: the
// same block without the card, inside a modal.
// `description`: one line under the title, what the block is for.
// In a modal laid out in rows (FormDialog), no titled block in the middle
// of the form (Sacha 30/11/2026): its fields simply follow the others, the
// title read by screen readers only.
export function FormSection({
  title,
  description,
  plain = false,
  children,
}: {
  title: string;
  description?: string;
  plain?: boolean;
  children: React.ReactNode;
}) {
  const id = useId();
  const rows = useFormLayout() === "rows";
  if (rows) {
    return (
      <section aria-labelledby={id} className="flex min-w-0 flex-col gap-4">
        <h2 id={id} className="sr-only">
          {title}
        </h2>
        {children}
      </section>
    );
  }
  return (
    <section
      aria-labelledby={id}
      className={cn(
        "flex min-w-0 flex-col gap-5",
        !plain && sectionCardClass,
      )}
    >
      <TitleBlock>
        <h2 id={id} className="text-base font-medium">
          {title}
        </h2>
        {description && (
          <p className="text-sm text-muted-foreground">{description}</p>
        )}
      </TitleBlock>
      {children}
    </section>
  );
}

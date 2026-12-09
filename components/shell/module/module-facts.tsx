import { moduleFrame } from "@/lib/i18n/fr/module-frame";
import type { ModuleFact } from "@/lib/ui/module-frame";
import { cn } from "@/lib/utils";

const fr = { moduleFrame };

export type { ModuleFact };

/** The line of facts under a module's title (docs/DESIGN.md § 4). */
export function ModuleFacts({
  facts,
  label = fr.moduleFrame.facts.label,
  className,
}: {
  facts: ModuleFact[];
  label?: string;
  className?: string;
}) {
  if (facts.length === 0) return null;
  return (
    <ul
      aria-label={label}
      className={cn(
        "flex flex-wrap gap-x-4.5 gap-y-1.5 text-[length:var(--type-body-sm)] leading-[var(--type-body-sm-lh)] text-[color:var(--text-secondary)]",
        className,
      )}
    >
      {facts.map((fact) => (
        <li key={fact.key}>
          {fact.label ? (
            <>
              {fact.label}{" "}
              <b
                className={cn(
                  "font-semibold text-[color:var(--text-primary)]",
                  fact.alert && "text-[color:var(--tone-danger-fg)]",
                )}
              >
                {fact.value}
              </b>
            </>
          ) : (
            fact.value
          )}
          {fact.alert && <span className="sr-only">, {fact.alert}</span>}
        </li>
      ))}
    </ul>
  );
}

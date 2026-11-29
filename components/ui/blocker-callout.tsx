import { buttonVariants, ButtonRoll } from "@/components/ui/button";
import { ToneCallout } from "@/components/ui/tone-callout";
import { ViewLink } from "@/components/ui/view-link";
import { journey } from "@/lib/i18n/fr/journey";
import { HIDDEN_IN_LOCKED_STEP, type Blocker } from "@/lib/ui/journey";
import { cn } from "@/lib/utils";

const fr = { journey };

/**
 * What stops an action (retour « Néons » 05): each reason on its line, with
 * « Résoudre le blocage » to the place where it is lifted; `title` heads a
 * list, `then` says how the action resumes once lifted. Never in a locked
 * step (HIDDEN_IN_LOCKED_STEP): its « Se débloque quand … » says what is
 * awaited and leads there, an inert « Résoudre le blocage » would do
 * nothing (Sacha, 29/11/2026).
 */
export function BlockerCallout({
  blockers,
  title,
  then,
}: {
  blockers: Blocker[];
  title?: string;
  then?: string;
}) {
  if (blockers.length === 0) return null;
  return (
    <ToneCallout
      tone="warning"
      as="div"
      className={HIDDEN_IN_LOCKED_STEP}
      contentClassName="flex flex-col gap-2"
    >
      {title && <span className="font-semibold">{title}</span>}
      {blockers.map((b) => (
        <span
          key={b.text}
          className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5"
        >
          <span className="min-w-0 flex-1 basis-60">{b.text}</span>
          {b.href && (
            <ViewLink
              href={b.href}
              className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
            >
              <ButtonRoll>{fr.journey.resolveBlocker}</ButtonRoll>
            </ViewLink>
          )}
        </span>
      ))}
      {then && <span>{then}</span>}
    </ToneCallout>
  );
}

import { NowFrame } from "@/components/shell/journey/now-card";
import { TitleBlock } from "@/components/ui/title-block";
import { cn } from "@/lib/utils";

const secondary =
  "text-[length:var(--type-body-sm)] leading-[var(--type-body-sm-lh)] text-[color:var(--text-secondary)]";

/**
 * One « Maintenant » of a call's page, in the frame of the home and the
 * Travail (NowFrame): the gesture, why, what comes after, then the gesture
 * itself (a button, the recorder, the processing). No « À vous · … » line
 * above it (as the modules' StepPanel, Sacha 04/12/2026): the page's head
 * already names the call and says its state.
 */
export function CallNowBlock({
  label,
  title,
  why,
  then,
  children,
}: {
  label: string;
  title: string;
  why: string;
  // « Ensuite : … », what the call asks after this.
  then?: { label: string; value: string } | null;
  children?: React.ReactNode;
}) {
  return (
    <NowFrame label={label}>
      <TitleBlock>
        <h2 className="text-[length:var(--type-display-sm)] leading-[var(--type-display-sm-lh)] font-medium tracking-[var(--type-display-tracking)] text-balance">
          {title}
        </h2>
        <p className={cn(secondary, "text-pretty")}>{why}</p>
      </TitleBlock>
      {then && (
        <dl className={cn(secondary, "flex flex-wrap gap-1.5")}>
          <dt>{then.label} :</dt>
          <dd className="font-semibold text-[color:var(--text-primary)]">
            {then.value}
          </dd>
        </dl>
      )}
      {children}
    </NowFrame>
  );
}

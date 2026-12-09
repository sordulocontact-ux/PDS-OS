import { Avatar } from "@/components/ui/avatar";
import { StatusDot } from "@/components/ui/status-dot";
import { framingIntel } from "@/lib/i18n/fr/framing-intel";
import { planCards } from "@/lib/i18n/fr/plan-steps";
import { workflowStatus } from "@/lib/i18n/fr/workflow-status";
import { workflowStatusTone } from "@/lib/ui/state-tones";
import { cn } from "@/lib/utils";
import { formatDay } from "@/lib/utils/day";
import type { CommonStatus } from "@/lib/workflow-status/rules";

const fr = { framingIntel, workflowStatus };

const frame =
  "flex w-full min-w-0 flex-col gap-3 rounded-[var(--radius-lg)] border border-[color:var(--border-hairline)] bg-card px-4 py-3.5 text-left";

/**
 * A card of the plan's fil conducteur (proto « cadrage-simple.html » v2,
 * Sacha 04/12/2026): its workflow (« Marketing », « Commence par la
 * Stratégie » under it), its real state once it runs, its pilot — and the
 * master final's day on the Master's card only. At rest it reads; with
 * `onOpen` the whole card is the button that opens its pilot (`below`, the
 * open card's chooser). Server-safe.
 */
export function PlanCard({
  title,
  sub,
  status,
  pilot,
  dueDate,
  onOpen,
  open = false,
  below,
  actions,
}: {
  title: string;
  sub: string | null;
  status: CommonStatus | null;
  pilot: string | null;
  dueDate: string | null;
  onOpen?: () => void;
  open?: boolean;
  below?: React.ReactNode;
  // « Lancer maintenant » of a workflow the plan left waiting.
  actions?: React.ReactNode;
}) {
  const who = pilot ?? fr.framingIntel.plan.noOwner;
  const head = (
    <span className="flex min-w-0 flex-col gap-0.5">
      <span className="font-semibold">{title}</span>
      {sub && (
        <span className="text-body-sm text-[color:var(--text-secondary)]">
          {sub}
        </span>
      )}
      {status && (
        <StatusDot
          tone={workflowStatusTone[status]}
          label={fr.workflowStatus.statuses[status]}
          showLabel
          className="text-caption text-[color:var(--text-secondary)]"
        />
      )}
    </span>
  );
  const person = (
    <span className="flex min-w-0 items-center gap-2">
      <Avatar name={who} pictureUrl={null} />
      <span className="flex min-w-0 flex-col text-body-sm">
        <span className="truncate">{who}</span>
        {dueDate && (
          <span className="text-[color:var(--text-secondary)]">
            {planCards.masterFinal(formatDay(dueDate))}
          </span>
        )}
      </span>
    </span>
  );
  if (open)
    return (
      <div className={cn(frame, "bg-[var(--surface-soft)]")}>
        {head}
        {below}
      </div>
    );
  if (onOpen)
    return (
      <button
        type="button"
        onClick={onOpen}
        aria-label={planCards.changePilot(title, who)}
        className={cn(
          frame,
          "cursor-pointer hover:border-[color:var(--border-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--selection)]",
        )}
      >
        {head}
        {person}
      </button>
    );
  return (
    <div className={frame}>
      {head}
      <span className="flex flex-wrap items-center justify-between gap-2">
        {person}
        {actions}
      </span>
    </div>
  );
}

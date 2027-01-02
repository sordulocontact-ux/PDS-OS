import { IconCheck } from "nucleo-sharp-essential";

import { StatusDot } from "@/components/ui/status-dot";
import { planche } from "@/lib/i18n/fr/planche";
import { cn } from "@/lib/utils";

import { fullName, type BoardItem, type BoardKind } from "./model";

const t = planche;

/**
 * A line of the list (« Liste », and the Marketing page on a phone), read as
 * text at rest: the name, its type and day (« échéance J-7 · sam. 28/11 »,
 * « du 10 au 20 déc. »), its state at the right — late in red, the viewer's
 * in the selection colour.
 */
export function BoardRowBody({
  item,
  kind,
  when,
}: {
  item: BoardItem;
  kind: BoardKind | undefined;
  when: string | null;
}) {
  const late = item.state?.late ?? false;
  const mine = item.state?.mine ?? false;
  return (
    <>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-3">
        <span className="flex min-w-0 items-center gap-1.5 font-[550]">
          {item.done && <IconCheck aria-hidden className="size-3.5 shrink-0" />}
          {item.proposal && <StatusDot tone="warning" label={t.proposal} />}
          <span className="break-words">{fullName(item)}</span>
        </span>
        <span className="text-[length:var(--type-caption)] text-[color:var(--text-tertiary)]">
          {kind?.label}
          {when && (
            <>
              {" · "}
              <span className="tabular-nums">{when}</span>
            </>
          )}
        </span>
      </span>
      {item.state?.text && (
        <span
          className={cn(
            "text-[length:var(--type-body-sm)] sm:text-right",
            late
              ? "text-[color:var(--tone-danger-fg)]"
              : mine
                ? "text-[color:var(--selection)]"
                : "text-[color:var(--text-secondary)]",
          )}
        >
          {item.state.text}
        </span>
      )}
    </>
  );
}

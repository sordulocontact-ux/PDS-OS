import { isAsked } from "@/lib/brief-talk/engine";
import type { TalkQuestion } from "@/lib/brief-talk/types";
import { cn } from "@/lib/utils";

/** « Question 1 sur n » and its thin bar of segments (proto brief-questions,
 * version 10): answered in ink, the current one in the selection. */
export function TilesProgress({
  text,
  list,
  current,
}: {
  text: string;
  list: TalkQuestion[];
  current: string;
}) {
  return (
    <div className="flex items-center gap-3 text-body-sm text-[color:var(--text-secondary)]">
      <span className="tabular-nums">{text}</span>
      <span aria-hidden className="flex max-w-90 flex-1 gap-1">
        {list.map((x) => (
          <i
            key={x.key}
            className={cn(
              "h-1 flex-1 rounded-full bg-[var(--border-hairline)]",
              isAsked(x) && "bg-[var(--text-primary)]",
              x.key === current && "bg-[var(--selection)]",
            )}
          />
        ))}
      </span>
    </div>
  );
}

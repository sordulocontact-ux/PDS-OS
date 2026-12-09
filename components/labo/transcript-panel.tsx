import type { Transcript } from "@/lib/ai/schemas/transcript";
import { labo } from "@/lib/i18n/fr/labo";
import { formatTimestamp } from "@/lib/labo/format";
import { cn } from "@/lib/utils";

const fr = { labo };

/** The transcript, segment by segment with its timing when available. In a
 * box that scrolls within, or (`fill`, a call's « Transcription » tab) at its
 * full height, the page scrolling. */
export function TranscriptPanel({
  transcript,
  fill = false,
}: {
  transcript: Transcript;
  fill?: boolean;
}) {
  const box = fill ? "" : "max-h-80 overflow-y-auto";
  if (transcript.segments.length === 0) {
    return (
      <div className="space-y-2">
        <p className="text-xs text-muted-foreground">
          {fr.labo.transcript.noTiming}
        </p>
        <p className={cn(box, "text-sm whitespace-pre-wrap")}>
          {transcript.text}
        </p>
      </div>
    );
  }

  // Each moment can be linked to (« Voir le passage » of a Cadrage source,
  // PROJ-BUG-02): the first segment starting at that second carries its id.
  const used = new Set<number>();
  const anchorOf = (start: number) => {
    const second = Math.floor(start);
    if (used.has(second)) return undefined;
    used.add(second);
    return `t-${second}`;
  };

  return (
    <ol className={cn(box, "space-y-1.5 text-sm")}>
      {transcript.segments.map((segment, index) => (
        <li
          key={index}
          id={anchorOf(segment.start)}
          // In the page (fill), clear of its top band when a link lands here.
          className={cn(
            "grid grid-cols-[3rem_1fr] gap-3 rounded-md target:bg-[var(--tone-info-bg)] target:text-[color:var(--tone-info-fg)]",
            fill ? "scroll-mt-24" : "scroll-mt-2",
          )}
        >
          <span className="pt-0.5 font-mono text-xs text-muted-foreground">
            {formatTimestamp(segment.start)}
          </span>
          <span>
            {/* Who spoke, when the source knows it (a Meet transcript). */}
            {segment.speaker && (
              <span className="font-semibold">{segment.speaker} : </span>
            )}
            {segment.text}
          </span>
        </li>
      ))}
    </ol>
  );
}

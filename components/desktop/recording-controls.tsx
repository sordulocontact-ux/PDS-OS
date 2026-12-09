import { IconPause, IconPlay, IconStop } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { desktop } from "@/lib/i18n/fr/desktop";
import { cn } from "@/lib/utils";

const fr = { desktop };

/**
 * Pause and the red Arrêter of the recording pill, side by side, or one under
 * the other when the pill stands as a column on a side of the screen.
 */
export function RecordingControls({
  paused,
  canPause,
  canStop,
  column,
  onPause,
  onStop,
}: {
  paused: boolean;
  // The capture runs (it starts at the click, before the take is open).
  canPause: boolean;
  canStop: boolean;
  column: boolean;
  onPause: () => void;
  onStop: () => void;
}) {
  const t = fr.desktop.recorder;
  return (
    <span className={cn("flex gap-1", column && "flex-col")}>
      <Button
        size="icon-round"
        variant="floating"
        aria-label={paused ? t.resume : t.pause}
        aria-pressed={paused}
        disabled={!canPause}
        onClick={onPause}
      >
        {paused ? (
          <IconPlay aria-hidden className="size-5" />
        ) : (
          <IconPause aria-hidden className="size-5" />
        )}
      </Button>
      <Button
        size="icon-round"
        variant="record"
        aria-label={t.stop}
        disabled={!canStop}
        onClick={onStop}
      >
        <IconStop aria-hidden className="size-5" />
      </Button>
    </span>
  );
}

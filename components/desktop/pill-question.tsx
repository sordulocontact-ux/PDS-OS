import { Button } from "@/components/ui/button";

/**
 * The question the recording pill asks under its line, when the call seems
 * over (the call app let the microphone go) or nothing was heard for long
 * (« Toujours là ? »): stop and send, or keep recording.
 */
export function PillQuestion({
  title,
  detail,
  stopLabel,
  onStop,
  stayLabel,
  onStay,
}: {
  title: string;
  detail?: string;
  stopLabel: string;
  onStop: () => void;
  stayLabel: string;
  onStay: () => void;
}) {
  return (
    <div role="alert" className="grid gap-3 px-3.5 pt-1 pb-3">
      <div className="pointer-events-none">
        <p className="font-medium">{title}</p>
        {detail && (
          <p className="text-[color:var(--text-on-dark-secondary)]">{detail}</p>
        )}
      </div>
      <div className="flex gap-2">
        <Button size="sm" variant="floating-primary" onClick={onStop}>
          {stopLabel}
        </Button>
        <Button size="sm" variant="floating" onClick={onStay}>
          {stayLabel}
        </Button>
      </div>
    </div>
  );
}

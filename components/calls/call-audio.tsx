import { AudioPlayer } from "@/components/ui/audio-player";
import { calls } from "@/lib/i18n/fr/calls";

const fr = { calls };

/** The stored recording, to listen back: each take in order when in parts.
 * No file type or size under it (Sacha 04/12/2026, nothing for machines). */
export function CallAudio({ audioUrls }: { audioUrls: Array<string | null> }) {
  const t = fr.calls.audio;
  const parts = audioUrls.length > 1;
  return (
    <div className="grid gap-2">
      {audioUrls.length === 0 || audioUrls.some((url) => url === null) ? (
        <p className="text-sm text-muted-foreground">{t.playerUnavailable}</p>
      ) : (
        audioUrls.map((url, i) => (
          <div key={url} className="grid gap-1">
            {parts && (
              <p className="text-xs text-muted-foreground">{t.part(i + 1)}</p>
            )}
            {url && (
              <AudioPlayer
                src={url}
                label={parts ? t.listenPart(i + 1) : t.listen}
              />
            )}
          </div>
        ))
      )}
    </div>
  );
}

import type { VoiceErrorCode } from "@/lib/voice/constants";

export type DictationAnswer =
  { ok: true; text: string } | { ok: false; error: VoiceErrorCode };

/**
 * Browser-side: sends a dictation to /api/voice/transcribe and returns its
 * text. Shared by voice typing in the app and the Mac app's dictation
 * shortcut. The audio is not kept.
 */
export async function postDictation(audio: File): Promise<DictationAnswer> {
  const body = new FormData();
  body.append("audio", audio);
  return fetch("/api/voice/transcribe", { method: "POST", body })
    .then((response) => response.json() as Promise<DictationAnswer>)
    .catch(() => ({ ok: false, error: "provider_error" }) as const);
}

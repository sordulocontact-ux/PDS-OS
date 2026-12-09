import { DesktopDictation } from "@/components/desktop/desktop-dictation";

/**
 * The dictation pill of the Mac app. Signed out, /api/voice/transcribe
 * answers « unauthorized » and the pill says so.
 */
export default function DesktopDictationPage() {
  return <DesktopDictation />;
}

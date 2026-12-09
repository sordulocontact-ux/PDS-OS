import { DesktopRecorder } from "@/components/desktop/desktop-recorder";
import { DesktopSignedOut } from "@/components/desktop/desktop-signed-out";
import { getAccess } from "@/lib/auth/dal";

/** The meeting card of the Mac app (desktop/src-tauri/src/windows.rs). */
export default async function DesktopRecorderPage() {
  const access = await getAccess();
  if (access.state !== "approved" || !access.organizationId)
    return <DesktopSignedOut />;
  return <DesktopRecorder organizationId={access.organizationId} />;
}

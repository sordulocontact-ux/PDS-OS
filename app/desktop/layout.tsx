import type { Metadata } from "next";

import { desktop } from "@/lib/i18n/fr/desktop";

export const metadata: Metadata = { title: desktop.recorder.manual };

/**
 * The pages of the Mac app's floating windows (desktop/): no shell, and a
 * transparent page (globals.css, `data-desktop-surface`) so only their card
 * shows over the desktop.
 */
export default function DesktopLayout({ children }: LayoutProps<"/desktop">) {
  return <div data-desktop-surface>{children}</div>;
}

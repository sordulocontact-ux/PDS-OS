import type { Metadata } from "next";

import { core } from "@/lib/i18n/fr/core";
import { shell } from "@/lib/i18n/fr/shell";

/**
 * The tab names the page, then Finance, then the app (Sacha 30/11/2026):
 * « Vue d'ensemble · Finance · PDS OS », « Trésorerie · Finance · PDS OS ».
 * Each Finance page gives only its own name (`title`).
 */
export const metadata: Metadata = {
  title: {
    template: `%s · ${shell.nav.finance} · ${core.app.name}`,
    default: `${shell.nav.finance} · ${core.app.name}`,
  },
};

export default function FinanceLayout({
  children,
}: LayoutProps<"/app/finance">) {
  return children;
}

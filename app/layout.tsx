import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Google_Sans_Flex } from "next/font/google";
import localFont from "next/font/local";

import { EntrySplash } from "@/components/shell/entry-splash";
import { ThemeProvider } from "@/components/shell/theme-provider";
import { Toaster } from "@/components/ui/toaster";
import { fr } from "@/lib/i18n/fr";
import {
  DESIGN_STYLE_COOKIE,
  designStyleAttribute,
} from "@/lib/ui/design-style";

import "./globals.css";

// Typography of docs/DESIGN.md § 2: Google Sans Flex for display and text,
// Geist Mono for ids. Variable weight axis only: the other axes keep their defaults.
const googleSansFlex = Google_Sans_Flex({
  variable: "--font-google-sans-flex",
  subsets: ["latin", "latin-ext"],
  weight: "variable",
  // Next has no fallback metrics for this family yet: plain system fallback.
  adjustFontFallback: false,
  fallback: ["system-ui", "sans-serif"],
});
// Geist Mono is served from the repo (OFL, latin subset of the variable font):
// next/font/google broke the dev build when Google answered with dynamic
// `fonts.gstatic.com/l/font?…&…` URLs, which Turbopack cannot resolve (02/12/2026).
const geistMono = localFont({
  variable: "--font-geist-mono",
  src: "./fonts/geist-mono-latin.woff2",
  weight: "100 900",
  display: "swap",
});

export const metadata: Metadata = {
  title: fr.app.name,
  description: fr.app.description,
  // The tab icon follows the browser's theme: the dark icon on a light tab bar,
  // the light one on a dark tab bar (Figma « PDS OS » › LOGO, docs/DESIGN.md).
  icons: {
    icon: [
      {
        url: "/icons/icon-dark-192.png",
        type: "image/png",
        sizes: "192x192",
        media: "(prefers-color-scheme: light)",
      },
      {
        url: "/icons/icon-light-192.png",
        type: "image/png",
        sizes: "192x192",
        media: "(prefers-color-scheme: dark)",
      },
    ],
  },
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  // The style chosen in Réglages (lib/ui/design-style.ts), in the HTML itself.
  const style = designStyleAttribute(
    (await cookies()).get(DESIGN_STYLE_COOKIE)?.value,
  );
  return (
    <html
      lang="fr"
      data-style={style}
      className={`${googleSansFlex.variable} ${geistMono.variable} h-full antialiased`}
      // next-themes sets the "dark" class before the first paint, and
      // Réglages switches data-style in place (useDesignStyle).
      suppressHydrationWarning
    >
      <body className="flex min-h-full flex-col">
        <EntrySplash />
        <ThemeProvider>
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}

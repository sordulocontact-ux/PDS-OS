import { redirect } from "next/navigation";

import { routes } from "@/lib/auth/redirects";

// The selections of artists became the lists of the artists' page (Sacha,
// 31/12/2026): their old addresses still lead there.
export default function ArtistSelectionsPage() {
  redirect(routes.artists);
}

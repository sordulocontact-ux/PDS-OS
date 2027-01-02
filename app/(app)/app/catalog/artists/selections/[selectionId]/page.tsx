import { redirect } from "next/navigation";

import { routes } from "@/lib/auth/redirects";

// A former selection: the list it became, under the same id.
export default async function ArtistSelectionPage({
  params,
}: PageProps<"/app/catalog/artists/selections/[selectionId]">) {
  redirect(routes.artistSelection((await params).selectionId));
}

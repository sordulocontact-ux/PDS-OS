// The head of a deal's page (proto « Parcours d'un deal » v5, `dealHead`):
// its photo, then who the deal is with in the title (« BOBYTO ») and what it
// is about under it (« « BENDO » · PDS MIC 5 »). A deal with a label or a
// brand, or without an artist, keeps its name. Client-safe.

import { dealName } from "@/lib/deals/names";
import type { Deal } from "@/lib/deals/types";
import { deals } from "@/lib/i18n/fr/deals";

const t = deals.name;

export function dealHeadOf(
  deal: Pick<
    Deal,
    | "artistName"
    | "titleLabel"
    | "titlePosition"
    | "projectTitle"
    | "counterpartName"
  >,
): { title: string; line: string | null } {
  const title =
    deal.titleLabel ??
    (deal.titlePosition !== null ? t.title(deal.titlePosition) : null);
  if (deal.counterpartName || !deal.artistName)
    return {
      title: dealName(deal),
      line: title && deal.projectTitle ? deal.projectTitle : null,
    };
  const about = [title && t.quoted(title), deal.projectTitle].filter(
    (part): part is string => Boolean(part),
  );
  return {
    title: deal.artistName,
    line: about.length > 0 ? about.join(" · ") : null,
  };
}

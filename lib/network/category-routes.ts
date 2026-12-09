import { routes } from "@/lib/auth/redirects";
import type { NetworkCategoryId } from "@/lib/network/categories";
import { viewHref } from "@/lib/ui/view-href";

/** The Réseau's table opened on one category. */
export const networkCategoryHref = (id: NetworkCategoryId) =>
  viewHref(routes.network, { metier: id });

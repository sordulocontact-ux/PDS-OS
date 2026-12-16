import { SegmentedLinks } from "@/components/ui/segmented-control";
import { networkFolders } from "@/lib/i18n/fr/network-folders";
import {
  ARTIST_STATUSES,
  type ArtistStatus,
  type NetworkCategoryId,
} from "@/lib/network/categories";
import { routes } from "@/lib/auth/redirects";
import type { NetworkRole } from "@/lib/network/types";
import { viewHref } from "@/lib/ui/view-href";

const fr = { networkFolders };

/**
 * The filter of an open family (Ibé, 09/12/2026): « Tous · Repérés ·
 * Signés » for the artists, « Tous » then each métier of the family held by
 * someone for the others (none when there is a single one). One choice,
 * kept in the URL (`?statut=`, `?metier=`) with `params` (the page's other
 * filters), so segments rather than chips that combine.
 */
export function FamilyFilter({
  family,
  roles,
  role,
  status,
  params,
}: {
  family: NetworkCategoryId;
  // The métiers of the family someone holds.
  roles: NetworkRole[];
  role: NetworkRole | null;
  status: ArtistStatus | null;
  params: Record<string, string | null>;
}) {
  const t = fr.networkFolders;
  const href = (own: Record<string, string | null>) =>
    viewHref(routes.network, { famille: family, ...params, ...own });
  if (family === "artists")
    return (
      <SegmentedLinks
        label={t.filter.statusLabel}
        options={[
          {
            key: "all",
            label: t.filter.all,
            href: href({}),
            current: status === null,
          },
          ...ARTIST_STATUSES.map((key) => ({
            key,
            label: t.filter.status[key],
            href: href({ statut: key }),
            current: status === key,
          })),
        ]}
      />
    );
  if (roles.length < 2) return null;
  return (
    <SegmentedLinks
      label={t.filter.metierLabel}
      options={[
        { key: "all", label: t.filter.all, href: href({}), current: !role },
        ...roles.map((key) => ({
          key,
          label: t.roles[key],
          href: href({ metier: key }),
          current: role === key,
        })),
      ]}
    />
  );
}

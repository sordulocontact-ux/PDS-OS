import { CategoryTile } from "@/components/network/folders/category-tile";
import { ListTile } from "@/components/network/folders/list-tile";
import { NewListButton } from "@/components/network/lists/new-list-button";
import { FolderTileGrid, RoundFolderRow } from "@/components/ui/folder-tile";
import { ViewLink } from "@/components/ui/view-link";
import { networkFolders } from "@/lib/i18n/fr/network-folders";
import { networkCategories } from "@/lib/network/categories";
import { networkListRoutes } from "@/lib/network/lists-types";
import type { NetworkListItem } from "@/lib/network/lists-types";
import type { NetworkContactRow } from "@/lib/network/types";

const fr = { networkFolders };

// The lists shown on the entry, the most recently changed first.
const LISTS_SHOWN = 6;

/**
 * The Réseau's entry (Ibé, 30/11/2026, « comme Google Drive, on arrive sur
 * des dossiers et on rentre dedans »): the lists the viewer reads, then the
 * categories, one disc per family of métiers. Shown while the search is empty (NetworkList).
 */
export function NetworkFolders({
  contacts,
  lists,
  canCreateList,
}: {
  contacts: NetworkContactRow[];
  // Null when they could not be read: the categories stay.
  lists: NetworkListItem[] | null;
  canCreateList: boolean;
}) {
  const t = fr.networkFolders;
  const byId = new Map(contacts.map((c) => [c.id, c]));
  const shown = (lists ?? []).slice(0, LISTS_SHOWN);
  const categories = networkCategories(contacts);
  return (
    <div className="flex flex-col gap-8">
      {(shown.length > 0 || canCreateList) && (
        <section
          aria-labelledby="network-lists"
          className="flex flex-col gap-3"
        >
          <div className="flex items-baseline justify-between gap-3">
            <h2
              id="network-lists"
              className="text-body-md font-semibold text-[color:var(--text-primary)]"
            >
              {t.lists.title}
            </h2>
            {shown.length > 0 && (
              <ViewLink
                href={networkListRoutes.lists}
                className="text-body-sm text-[color:var(--text-secondary)] underline-offset-4 hover:underline"
              >
                {t.lists.all}
              </ViewLink>
            )}
          </div>
          <FolderTileGrid>
            {shown.map((list) => (
              <ListTile key={list.id} list={list} contacts={byId} />
            ))}
            {canCreateList && <NewListButton tile />}
          </FolderTileGrid>
        </section>
      )}
      <section
        aria-labelledby="network-categories"
        className="flex flex-col gap-3"
      >
        <h2
          id="network-categories"
          className="text-body-md font-semibold text-[color:var(--text-primary)]"
        >
          {t.categories.title}
        </h2>
        <RoundFolderRow>
          {categories.map((category) => (
            <CategoryTile key={category.id} category={category} />
          ))}
        </RoundFolderRow>
      </section>
    </div>
  );
}

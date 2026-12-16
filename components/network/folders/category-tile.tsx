import { familyIcons } from "@/components/network/folders/family-icons";
import { RoundFolderTile } from "@/components/ui/folder-tile";
import { networkFolders } from "@/lib/i18n/fr/network-folders";
import type { NetworkCategory } from "@/lib/network/categories";
import { networkCategoryHref } from "@/lib/network/category-routes";

const fr = { networkFolders };

/** A family of the Réseau as a disc: its icon, its name, its count. */
export function CategoryTile({ category }: { category: NetworkCategory }) {
  const t = fr.networkFolders;
  return (
    <RoundFolderTile
      href={networkCategoryHref(category.id)}
      icon={familyIcons[category.id]}
      name={t.families[category.id]}
      meta={t.categories.count(category.contacts.length)}
    />
  );
}

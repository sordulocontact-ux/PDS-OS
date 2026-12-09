import { IconFolderOpen } from "nucleo-sharp-essential";

import { AvatarStack, FolderTile } from "@/components/ui/folder-tile";
import { networkFolders } from "@/lib/i18n/fr/network-folders";
import type { NetworkCategory } from "@/lib/network/categories";
import { networkCategoryHref } from "@/lib/network/category-routes";

const fr = { networkFolders };

/** A category of the Réseau as a folder: its name, its count, three faces. */
export function CategoryTile({ category }: { category: NetworkCategory }) {
  const t = fr.networkFolders;
  return (
    <FolderTile
      href={networkCategoryHref(category.id)}
      icon={IconFolderOpen}
      name={t.names[category.id]}
      meta={t.categories.count(category.contacts.length)}
      faces={<AvatarStack people={category.contacts} />}
    />
  );
}

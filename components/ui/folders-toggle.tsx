import { IconFolderOpen, IconUnorderedList } from "nucleo-sharp-essential";

import { ViewToggle } from "@/components/ui/view-toggle";

/** Folders or the whole table (Réseau, 09/12/2026; Artistes, Sessions
 * studio and Deals, 31/12/2026): two icons at the end of the tools. */
export function FoldersToggle({
  words,
  folders,
  foldersHref,
  tableHref,
}: {
  words: { label: string; folders: string; table: string };
  // The folders are what is shown.
  folders: boolean;
  foldersHref: string;
  tableHref: string;
}) {
  return (
    <ViewToggle
      label={words.label}
      options={[
        {
          href: foldersHref,
          label: (
            <>
              <IconFolderOpen aria-hidden className="size-4" />
              <span className="sr-only">{words.folders}</span>
            </>
          ),
          current: folders,
        },
        {
          href: tableHref,
          label: (
            <>
              <IconUnorderedList aria-hidden className="size-4" />
              <span className="sr-only">{words.table}</span>
            </>
          ),
          current: !folders,
        },
      ]}
    />
  );
}

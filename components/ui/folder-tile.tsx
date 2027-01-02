import type { ComponentType, ReactNode } from "react";

import { Avatar } from "@/components/ui/avatar";
import { ViewLink } from "@/components/ui/view-link";
import { cn } from "@/lib/utils";
import { initials } from "@/lib/utils/initials";

// The look of a folder tile, shared by the link and the dashed « new » one.
export const folderTileClass = cn(
  "flex min-h-28 min-w-0 flex-col gap-3 rounded-xl border border-[color:var(--border-hairline)] bg-[var(--surface-raised)] p-3.5 text-left no-underline",
  "focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
  "[@media(hover:hover)]:hover:border-[color:var(--border-hover)]",
);

export type FolderIcon = ComponentType<{
  className?: string;
  "aria-hidden"?: boolean;
}>;

/** The class of the dashed tile that makes a new folder (« Nouvelle liste »). */
export const newFolderTileClass = cn(
  folderTileClass,
  "w-full cursor-pointer flex-row items-center justify-center gap-2 border-dashed bg-transparent text-body-md text-[color:var(--text-secondary)]",
  "[@media(hover:hover)]:hover:text-[color:var(--text-primary)]",
);

/** Folders in a grid that folds to two columns on a phone. */
export function FolderTileGrid({ children }: { children: ReactNode }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-[repeat(auto-fill,minmax(13rem,1fr))]">
      {children}
    </div>
  );
}

/** Up to three round pictures, overlapping. */
export function AvatarStack({
  people,
}: {
  people: { id: string; name: string; pictureUrl: string | null }[];
}) {
  return (
    <span className="flex">
      {people.slice(0, 3).map((person, index) => (
        <Avatar
          key={person.id}
          name={person.name}
          pictureUrl={person.pictureUrl}
          className={cn(
            // An opaque disc: the grey of an avatar is a see-through tint in
            // the dark theme, and the face under would show through the next.
            "size-7 text-[length:var(--type-micro)] bg-[var(--surface-raised)] bg-[image:linear-gradient(var(--surface-sunken),var(--surface-sunken))] ring-2 ring-[color:var(--surface-raised)]",
            index > 0 && "-ml-1",
          )}
        />
      ))}
    </span>
  );
}

/**
 * A folder of a page that opens onto its content (Réseau: lists and
 * categories; Contrats and Fichiers next): an icon and a few faces on top,
 * its name and one quiet line under, then `footer` (a progress bar). The
 * whole tile is the link.
 */
export function FolderTile({
  href,
  icon: Icon,
  image,
  name,
  meta,
  faces,
  footer,
}: {
  href: string;
  icon: FolderIcon;
  // A picture that replaces the icon (a list that « images the group »).
  image?: string | null;
  name: string;
  meta: string;
  faces?: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <ViewLink href={href} className={folderTileClass}>
      <span className="flex items-center justify-between gap-2">
        {image ? (
          // A plain <img>: a signed storage address, no optimisation pipeline.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image}
            alt=""
            loading="lazy"
            className="size-7 shrink-0 rounded-md object-cover"
          />
        ) : (
          <Icon
            aria-hidden
            className="size-5 text-[color:var(--text-tertiary)]"
          />
        )}
        {faces}
      </span>
      <span className="mt-auto flex min-w-0 flex-col gap-0.5">
        <span className="font-semibold [overflow-wrap:anywhere] text-[color:var(--text-primary)]">
          {name}
        </span>
        <span className="text-body-sm text-[color:var(--text-secondary)] tabular-nums">
          {meta}
        </span>
      </span>
      {footer}
    </ViewLink>
  );
}

/** Round folders in a compact row: the families of the Réseau, which must
 * not look like its (rectangular) lists. */
export function RoundFolderRow({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap gap-x-4 gap-y-5">{children}</div>;
}

/**
 * A folder as a disc: its icon in a circle, its name and one quiet line
 * under, centred. The whole tile is the link. Same use as `FolderTile`,
 * for categories rather than things made by hand.
 */
export function RoundFolderTile({
  href,
  icon: Icon,
  person = false,
  name,
  meta,
  alert,
}: {
  href: string;
  icon: FolderIcon;
  // What is late in it, in the danger ink under the line.
  alert?: string;
  // Someone's folder: their initials in the disc rather than the icon.
  person?: boolean;
  name: string;
  meta: string;
}) {
  return (
    <ViewLink
      href={href}
      className="group flex w-24 min-w-0 flex-col items-center gap-2 rounded-xl p-1 text-center no-underline focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none sm:w-28"
    >
      <span className="flex size-16 items-center justify-center rounded-[var(--radius-circle)] border border-[color:var(--border-hairline)] bg-[var(--surface-raised)] text-[color:var(--text-secondary)] [@media(hover:hover)]:group-hover:border-[color:var(--border-hover)] [@media(hover:hover)]:group-hover:text-[color:var(--text-primary)]">
        {person ? (
          <span aria-hidden className="text-body-md font-medium">
            {initials(name)}
          </span>
        ) : (
          <Icon aria-hidden className="size-6" />
        )}
      </span>
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="text-body-sm font-semibold text-balance [overflow-wrap:anywhere] text-[color:var(--text-primary)]">
          {name}
        </span>
        <span className="text-body-sm text-balance text-[color:var(--text-secondary)] tabular-nums">
          {meta}
        </span>
        {alert && (
          <span className="text-body-sm text-[color:var(--tone-danger-fg)] tabular-nums">
            {alert}
          </span>
        )}
      </span>
    </ViewLink>
  );
}

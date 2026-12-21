import { Avatar } from "@/components/ui/avatar";

/**
 * One line of a term read as shares (proto « Parcours d'un deal » v5,
 * `termValue`): its picture or initials for a named party, its name, what
 * it is below, its share in bold on the right. The master's split and the
 * artist's rights (TermShareList, TermRightsView). Name and share take the
 * size of the value around them (a card's, the guided review's).
 */
export function TermLine({
  name,
  caption,
  share,
  avatar = false,
}: {
  name: string;
  caption?: string | null;
  share: string | null;
  avatar?: boolean;
}) {
  return (
    <li className="flex min-w-0 items-center justify-between gap-3">
      <span className="flex min-w-0 items-center gap-2">
        {avatar && <Avatar name={name} pictureUrl={null} className="size-6" />}
        <span className="flex min-w-0 flex-col">
          <span className="truncate font-normal">{name}</span>
          {caption && (
            <span className="truncate text-caption font-normal text-[color:var(--text-secondary)]">
              {caption}
            </span>
          )}
        </span>
      </span>
      {share && <b className="shrink-0 font-semibold">{share}</b>}
    </li>
  );
}

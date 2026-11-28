/**
 * A state pill and a grey line under it, in one cell of a table (the
 * titles of the Confirmation juridique and of the Brief du Master): the
 * pill says where it stands, the line what it is (« Règle du projet »,
 * « Propre au titre »). No line when there is nothing to add.
 */
export function BadgeLine({
  badge,
  line,
}: {
  badge: React.ReactNode;
  line?: string | null;
}) {
  return (
    <span className="flex min-w-0 flex-col items-start gap-1">
      {badge}
      {line && (
        <span className="text-caption break-words whitespace-normal text-[color:var(--text-secondary)]">
          {line}
        </span>
      )}
    </span>
  );
}

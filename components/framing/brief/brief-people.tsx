import { Avatar } from "@/components/ui/avatar";
import type { BriefField } from "@/lib/framing/brief-form";
import { framingBrief } from "@/lib/i18n/fr/framing-brief";

const t = framingBrief;

/** The team's lines as people (Sacha 04/12/2026: « l'équipe en cartes de
 * personnes »): each name with its initials, the role said when mix and
 * mastering are two people. A version read back keeps its words. */
export function peopleOf(
  field: BriefField,
): Array<{ name: string; role: string | null }> | null {
  if (field.value === null) return null;
  if (field.key === "owner" || field.key === "creative_direction")
    return [{ name: field.value, role: null }];
  if (field.key !== "engineers" || field.editor.kind !== "engineers")
    return null;
  const { mix, mastering } = field.editor;
  if (mix && mastering && mix.name !== mastering.name)
    return [
      { name: mix.name, role: t.edit.mix },
      { name: mastering.name, role: t.edit.mastering },
    ];
  const one = mix ?? mastering;
  return one ? [{ name: one.name, role: mix ? null : t.edit.mastering }] : null;
}

export function People({
  people,
}: {
  people: Array<{ name: string; role: string | null }>;
}) {
  return (
    <span className="flex flex-col gap-2">
      {people.map((p) => (
        <span key={p.name} className="flex min-w-0 items-center gap-2">
          <Avatar name={p.name} pictureUrl={null} className="size-7" />
          <span className="min-w-0 break-words">{p.name}</span>
          {p.role && (
            <span className="text-body-sm font-normal text-[color:var(--text-secondary)]">
              {p.role}
            </span>
          )}
        </span>
      ))}
    </span>
  );
}

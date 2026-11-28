"use client";

import { OptionSelect } from "@/components/framing/option-select";
import { useFramingAction } from "@/components/framing/use-framing-action";
import { toast } from "@/components/ui/toast";
import { setPartyOwner } from "@/lib/framing/actions/legal-parties";
import type { LegalPartyLine } from "@/lib/framing/legal-parties";
import { framingIntel } from "@/lib/i18n/fr/framing-intel";

const fr = { framingIntel };

/**
 * « Responsable du dossier » (was « Qui suit », PDS MIC 3, 02): who prepares
 * the party's dossier for the Juridique, the project's owner unless someone
 * else is named; saved at the change.
 */
export function PartyOwner({
  projectId,
  line,
  members,
}: {
  projectId: string;
  line: LegalPartyLine;
  members: Array<{ personId: string; name: string }>;
}) {
  const t = fr.framingIntel.parties;
  const { pending, run } = useFramingAction();
  const id = `party-owner-${line.key}`;
  return (
    <div className="flex flex-col gap-1.5" aria-busy={pending || undefined}>
      <label htmlFor={id} className="text-caption font-medium">
        {t.ownerLabel}
      </label>
      <OptionSelect
        id={id}
        label={t.ownerLabel}
        value={line.ownerId ?? ""}
        disabled={pending}
        onChange={(owner) =>
          run(
            () =>
              setPartyOwner(projectId, {
                key: line.key,
                ownerPersonId: owner || null,
              }),
            () => toast.success(t.card.ownerSaved),
          )
        }
        options={Object.fromEntries(members.map((m) => [m.personId, m.name]))}
      />
      <p className="text-caption text-[color:var(--text-secondary)]">
        {t.ownerHint}
      </p>
    </div>
  );
}

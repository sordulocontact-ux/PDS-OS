"use client";

import { useTransition } from "react";

import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { saveContributor } from "@/lib/catalog/master/item-actions";
import { legalDemarches } from "@/lib/i18n/fr/legal-demarches";
import { legalSplits } from "@/lib/i18n/fr/legal-splits";
import type { DeclaredCreator } from "@/lib/legal/splits/declared";
import { splitRoleOf } from "@/lib/legal/splits/shares";

const fr = { legalDemarches, legalSplits };

/** Who declared having written the title on their fiche, each credited in
 * one click (the Catalogue's own action), never retyped. */
export function DeclaredCreators({
  masterId,
  people,
}: {
  masterId: string;
  people: DeclaredCreator[];
}) {
  const t = fr.legalDemarches.titleCredits;
  const [pending, startTransition] = useTransition();
  const credit = (person: DeclaredCreator) =>
    startTransition(async () => {
      const data = new FormData();
      data.set("masterId", masterId);
      data.set("name", person.name);
      data.set("contactId", person.contactId);
      data.set("roles", JSON.stringify(person.roles));
      data.set("detail", "");
      const result = await saveContributor({ status: "idle" }, data);
      if (result.status === "error")
        toast.error(result.formError ?? t.failed(person.name));
    });
  return (
    <ul className="flex flex-col gap-2">
      {people.map((person) => {
        const role = splitRoleOf(person.roles);
        return (
          <li
            key={person.contactId}
            className="flex flex-wrap items-center gap-3"
          >
            <span>
              {[
                person.name,
                role && fr.legalSplits.roles[role],
                person.ipi && t.ipi(person.ipi),
              ]
                .filter(Boolean)
                .join(" · ")}
            </span>
            <Button
              size="sm"
              disabled={pending}
              aria-label={t.confirmOf(person.name)}
              onClick={() => credit(person)}
            >
              {t.confirm}
            </Button>
          </li>
        );
      })}
    </ul>
  );
}

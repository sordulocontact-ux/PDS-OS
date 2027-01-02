// The generated bulletin's people, one line each: who, what they did, their
// Phono share and their signature (proto V2, Sacha 02/01/2027: two lists of
// the same people made one). Pure, server and client.

import { legalFormalities } from "@/lib/i18n/fr/legal-formalities";
import {
  bulletinShares,
  onBulletin,
  readCreators,
  readPhonoSplit,
  readPublishers,
} from "@/lib/legal/formalities/participants";
import {
  signatureRole,
  type Signature,
} from "@/lib/legal/formalities/signature-view";
import type { FormalityView } from "@/lib/legal/formalities/types";
import { shareOf, totalUnits } from "@/lib/legal/splits/shares";

const fr = { legalFormalities };

export type BulletinPerson = {
  key: string;
  name: string;
  detail: string;
  // Phono units; null: a signature no line of the bulletin answers.
  units: number | null;
  signature: Signature | null;
};

const percent = (units: number) =>
  `${shareOf(units)
    .replace(/\.?0+$/, "")
    .replace(".", ",")} %`;

export const civilName = (c: { first_name: string; last_name: string }) =>
  [c.first_name, c.last_name].filter((x) => x.trim()).join(" ");

export function bulletinPeople(f: FormalityView): BulletinPerson[] {
  const t = fr.legalFormalities;
  const creators = readCreators(f.values.creators?.value);
  const publishers = readPublishers(f.values.publishers?.value);
  const shares = bulletinShares(
    creators,
    publishers,
    readPhonoSplit(f.values.phono_split?.value),
  );
  const left = new Set(f.signatures);
  // By the Réseau contact, else the name the version was made with.
  const take = (
    publisher: boolean,
    contactId: string | undefined,
    name: string,
  ) => {
    const of = [...left].filter((s) => (s.role === "publisher") === publisher);
    const found =
      of.find((s) => contactId && s.contactId === contactId) ??
      of.find((s) => s.signer.trim() === name.trim());
    if (found) left.delete(found);
    return found ?? null;
  };
  const people: BulletinPerson[] = [
    ...creators.flatMap((c, i) => {
      if (!onBulletin(c)) return [];
      const civil = civilName(c);
      return [
        {
          key: `c${i}`,
          name: civil || c.pseudonym,
          detail: [
            c.pseudonym && c.pseudonym !== civil ? c.pseudonym : null,
            c.roles.length > 1
              ? shares.creators[i]
                  .map((l, k) => {
                    const role = t.qualities[l.quality];
                    return `${k ? role.toLowerCase() : role} ${percent(l.phono)}`;
                  })
                  .join(" et ")
              : c.roles.map((r) => t.qualities[r]).join(", "),
          ]
            .filter(Boolean)
            .join(" · "),
          units: totalUnits(shares.creators[i].map((l) => l.phono)),
          signature: take(false, c.contact_id, civil),
        },
      ];
    }),
    ...publishers.map((p, i) => ({
      key: `p${i}`,
      name: p.name,
      detail: t.page.publisherRole,
      units: shares.publishers[i],
      signature: take(true, p.contact_id, p.name),
    })),
  ];
  // Never a signature lost from sight.
  return [
    ...people,
    ...[...left].map((s) => ({
      key: s.id,
      name: s.signer,
      detail: signatureRole(s),
      units: null,
      signature: s,
    })),
  ];
}

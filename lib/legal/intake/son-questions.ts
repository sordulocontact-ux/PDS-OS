// The three questions « Questions sur les sons » asks of each son (Sacha,
// 17/12/2026, proto « juridique-questions-sons », variant « Lignes par
// question »): who wrote or composed, who sings or plays, who recorded,
// mixed or mastered. Each question is a line of the son; the credits it
// holds are the roles of its family. A person sits in every line whose roles
// they hold. Pure and client-safe.

import type { ContributorRole } from "@/lib/catalog/master/rules";
import type { SonPerson } from "@/lib/legal/intake/sons";

export const SON_QUESTIONS = [
  { id: "write", roles: ["composer", "lyricist", "arranger"] },
  { id: "perform", roles: ["musician"] },
  {
    id: "make",
    roles: [
      "producer",
      "co_producer",
      "recording_engineer",
      "mix_engineer",
      "mastering_engineer",
      "other",
    ],
  },
] as const satisfies ReadonlyArray<{
  id: string;
  roles: readonly ContributorRole[];
}>;

export type SonQuestionId = (typeof SON_QUESTIONS)[number]["id"];
/** « unset »: the line of people with no role yet (known from the Cadrage,
 * a session or PO, not credited). */
export type SonLineId = SonQuestionId | "unset";

export const questionOf = (id: SonQuestionId) =>
  SON_QUESTIONS.find((q) => q.id === id)!;

export const lineOfRole = (role: ContributorRole): SonQuestionId =>
  SON_QUESTIONS.find((q) =>
    (q.roles as readonly ContributorRole[]).includes(role),
  )!.id;

/** The roles a person holds in one question. */
export const rolesIn = (person: SonPerson, id: SonQuestionId) =>
  person.roles.filter((r) => lineOfRole(r) === id);

/** The roles one ticks in a question's line: its family's, the
 * co-production only for whom already holds it. */
export const choicesIn = (
  id: SonQuestionId,
  held: readonly ContributorRole[],
) =>
  (questionOf(id).roles as readonly ContributorRole[]).filter(
    (r) => r !== "co_producer" || held.includes(r),
  );

/** A person without a role yet, to place on the line « Rôle à choisir »:
 * never the main artist or a guest (their line is « Qui chante »). */
export const isUnset = (p: SonPerson) =>
  !p.removed && p.kind !== "main" && p.kind !== "guest" && p.roles.length === 0;

/** Who sits on a question's line. The main artist and the guests always
 * sit on « Qui chante ou joue » (their featuring is their role there); the
 * person whose card is open sits on the line it was opened from. */
export function peopleOn(
  people: SonPerson[],
  id: SonQuestionId,
  open: { key: string; line: SonLineId } | null,
): SonPerson[] {
  return people.filter(
    (p) =>
      !p.removed &&
      (rolesIn(p, id).length > 0 ||
        (id === "perform" && (p.kind === "main" || p.kind === "guest")) ||
        (open?.key === p.key && open.line === id)),
  );
}

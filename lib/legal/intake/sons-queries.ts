import "server-only";

import { groupContributors } from "@/lib/catalog/master/contributor-groups";
import type { ContributorRole } from "@/lib/catalog/master/rules";
import { CONTRIBUTOR_ROLES } from "@/lib/catalog/master/rules";
import { loadKnownPeople } from "@/lib/legal/intake/known-queries";
import {
  dossierNoun,
  EMPTY_ANSWERS,
  type SonCard,
  type SonPerson,
  type SonsAnswers,
  type SonsForm,
} from "@/lib/legal/intake/sons";
import type { IntakeQuestion, QuestionKey } from "@/lib/legal/intake/types";
import { legalJourneyContext } from "@/lib/legal/journey-context";
import { mainArtistOf } from "@/lib/legal/main-artist";
import { collectiveSons, ownSons } from "@/lib/legal/intake/sons-bases";
import { createClient } from "@/lib/supabase/server";
import { normalizeSearch } from "@/lib/utils/search";

const isRole = (role: string): role is ContributorRole =>
  (CONTRIBUTOR_ROLES as readonly string[]).includes(role);

/** Yes when any son's answer names something, no when every one says
 * « none », null while one is not answered. */
function yesNoOf(questions: IntakeQuestion[], key: QuestionKey) {
  const own = questions.filter((q) => q.key === key);
  if (own.length === 0 || own.some((q) => !q.answered)) return null;
  return own.some((q) => q.facts.some((f) => f.kind !== "none"))
    ? ("yes" as const)
    : ("no" as const);
}

/** The Cadrage's words on a question still open (its first title's). */
const cadrageOf = (questions: IntakeQuestion[], key: QuestionKey) =>
  questions.find(
    (q) => q.key === key && !q.answered && q.suggestionFrom === "cadrage",
  )?.suggestion ?? null;

/** What the questions answered say, to edit them again. */
function answersOf(questions: IntakeQuestion[]): SonsAnswers {
  const facts = (key: QuestionKey) =>
    questions
      .filter((q) => q.key === key)
      .flatMap((q) => q.facts.map((fact) => ({ fact, masterId: q.masterId })));
  const taken = facts("third_party").find((f) => f.fact.kind === "third_party");
  const publisher = facts("publisher").find((f) => f.fact.kind === "publisher");
  const agreement = facts("agreements").find(
    (f) => f.fact.kind === "agreement",
  );
  return {
    reprise: {
      ...EMPTY_ANSWERS.reprise,
      answer: yesNoOf(questions, "third_party"),
      ...(taken?.fact.kind === "third_party" && {
        masterId: taken.masterId,
        element: taken.fact.value.element,
        work: taken.fact.value.work,
        author: taken.fact.value.author ?? "",
      }),
    },
    publisher: {
      answer: yesNoOf(questions, "publisher"),
      name:
        publisher?.fact.kind === "publisher" ? publisher.fact.value.name : "",
    },
    agreements: {
      answer: yesNoOf(questions, "agreements"),
      party:
        agreement?.fact.kind === "agreement" ? agreement.fact.value.party : "",
      type:
        agreement?.fact.kind === "agreement" ? agreement.fact.value.type : null,
    },
  };
}

/**
 * The form of the Dossier's questions, read with the viewer's session:
 * each live son (a collective) or title (a project of its own) in the
 * Catalogue with its people (its main artists and their credits, its
 * guests, its other credits, then whom the Cadrage or a session names and
 * the Catalogue does not credit yet, pre-filled), and the Oui / Non still
 * asked by the intake (lib/legal/intake/questions.ts: what the Cadrage or
 * the data settled is not asked).
 */
export async function loadSonsForm(projectId: string): Promise<SonsForm> {
  const ctx = await legalJourneyContext(projectId);
  const collective = ctx.project.collective;
  const main = mainArtistOf(ctx.project);
  const bases = collective
    ? await collectiveSons(projectId, main)
    : await ownSons(ctx.project.masters);
  const masterIds = bases.map((b) => b.masterId);
  const supabase = await createClient();
  // Each guest's Réseau contact (every artist has one since 17/12/2026):
  // listed first when a person is added to their son.
  const guestArtistIds = [
    ...new Set(bases.flatMap((b) => b.guests.map((g) => g.artistId))),
  ];
  const [credits, known, guestContacts] = await Promise.all([
    masterIds.length > 0
      ? supabase
          .from("master_contributors")
          .select("id, master_id, name, role, detail, contact_id")
          .in("master_id", masterIds)
          .order("created_at")
      : Promise.resolve({ data: [], error: null }),
    loadKnownPeople(projectId, masterIds, main),
    guestArtistIds.length > 0
      ? supabase
          .from("network_contacts")
          .select("id, artist_id")
          .in("artist_id", guestArtistIds)
          .is("archived_at", null)
      : Promise.resolve({ data: [], error: null }),
  ]);
  if (guestContacts.error)
    console.error("loadSonsForm guests:", guestContacts.error.message);
  const contactOfArtist = new Map(
    (guestContacts.data ?? []).map((c) => [c.artist_id, c.id]),
  );
  if (credits.error)
    console.error("loadSonsForm credits:", credits.error.message);

  const sons = bases.map((base): SonCard => {
    const masterId = base.masterId;
    const people: SonPerson[] = [];
    const keyOf = (name: string) => normalizeSearch(name);
    for (const m of base.mains)
      people.push({
        // A collective's one main artist keeps its key (« main »).
        key: collective ? "main" : `main:${m.artistId ?? keyOf(m.name)}`,
        kind: "main",
        name: m.name,
        contactId: m.contactId,
        roles: [],
        itemIds: [],
        ...(collective ? {} : { artistId: m.artistId }),
      });
    for (const g of base.guests)
      people.push({
        key: `guest:${g.artistId}`,
        kind: "guest",
        name: g.name,
        contactId: contactOfArtist.get(g.artistId) ?? null,
        roles: [],
        itemIds: [],
      });
    const rows = (credits.data ?? []).flatMap((row) =>
      row.master_id === masterId && isRole(row.role)
        ? [
            {
              id: row.id,
              name: row.name,
              role: row.role,
              detail: row.detail,
              contactId: row.contact_id,
            },
          ]
        : [],
    );
    for (const group of groupContributors(rows)) {
      const same = people.find(
        (p) =>
          (p.kind === "main" || p.kind === "guest") &&
          keyOf(p.name) === keyOf(group.name),
      );
      if (same) {
        same.roles = [...new Set([...same.roles, ...group.roles])];
        same.itemIds = [...same.itemIds, ...group.itemIds];
        same.contactId ??= group.contactId;
        continue;
      }
      people.push({
        key: `credit:${group.key}`,
        kind: "credit",
        name: group.name,
        contactId: group.contactId,
        roles: group.roles,
        itemIds: group.itemIds,
      });
    }
    // Whom the Cadrage or a session names, not credited yet: pre-filled.
    for (const person of known.get(masterId) ?? []) {
      const roles = person.roles.filter(isRole);
      if (roles.length === 0) continue;
      const same = people.find(
        (p) =>
          keyOf(p.name) === keyOf(person.name) ||
          (person.contactId !== null && p.contactId === person.contactId),
      );
      if (same) {
        if (same.kind === "guest") continue;
        same.roles = [...new Set([...same.roles, ...roles])];
        continue;
      }
      people.push({
        key: `known:${keyOf(person.name)}`,
        kind: "known",
        name: person.name,
        contactId: person.contactId,
        roles,
        itemIds: [],
      });
    }
    return {
      masterId,
      titleId: base.titleId,
      label: base.label,
      people,
    };
  });

  const questions = ctx.intake.questions;
  const askedOf = (key: QuestionKey) =>
    questions.filter((q) => q.key === key).map((q) => q.masterId);
  const masters = (key: QuestionKey) =>
    askedOf(key).filter((id): id is string => id !== null);
  const confirmation = ctx.steps.find((s) => s.key === "confirmation");
  const owner =
    ctx.project.ownerPersonId === null ||
    ctx.project.ownerPersonId === ctx.access.personId;
  return {
    noun: dossierNoun(collective, sons.length),
    sons,
    ask: {
      reprise: askedOf("third_party").length > 0,
      publisher: askedOf("publisher").length > 0,
      agreements: askedOf("agreements").length > 0,
    },
    asked: {
      third_party: masters("third_party"),
      publisher: masters("publisher"),
      agreements: askedOf("agreements"),
    },
    answers: answersOf(questions),
    publishers: Object.fromEntries(
      questions.flatMap((q) => {
        const named = q.facts.find((f) => f.kind === "publisher");
        return q.key === "publisher" &&
          q.masterId &&
          named?.kind === "publisher"
          ? [[q.masterId, named.value.name] as const]
          : [];
      }),
    ),
    borrowed: questions.flatMap((q) =>
      q.key === "third_party" &&
      q.masterId &&
      q.facts.some((f) => f.kind === "third_party")
        ? [q.masterId]
        : [],
    ),
    cadrage: {
      reprise: cadrageOf(questions, "third_party"),
      publisher: cadrageOf(questions, "publisher"),
      agreements: cadrageOf(questions, "agreements"),
    },
    editable: owner && confirmation?.status !== "done",
    answered: questions.length > 0 && questions.every((q) => q.answered),
  };
}

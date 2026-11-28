// The legal frame of a project read title by title (retours d'Ibé « PDS MIC
// 3 », 04 et 05): for each title, its parties, each person's contract
// (nature and state, « Contrat à choisir » while unknown, an agreement the
// Cadrage declared with its document joined or verified), its SACEM decision
// (and who), its publishers apart, its credits, and its next action; the
// decisions to make first. Shared by the Confirmation, the Plan d'action and
// the Cadrage (lots L4, L7). Decided by code, never by the model (CLAUDE.md,
// rule 6). Client-safe, pure.

import { legal } from "@/lib/i18n/fr/legal";
import { masterPage } from "@/lib/i18n/fr/master-page";
import {
  agreementNatureLabel,
  type AgreementNature,
} from "@/lib/legal/agreement-nature";
import { isToDecide } from "@/lib/legal/contracts/decision-view";
import type { AgreementRow } from "@/lib/legal/contracts/mapping";
import type { AgreementState } from "@/lib/legal/contracts/state";
import { featuredArtists, featuredKey } from "@/lib/legal/forms/people";
import type { InventoryRows } from "@/lib/legal/inventory-rows";
import { factLabel } from "@/lib/legal/intake/labels";
import type { FactValue, QuestionKey } from "@/lib/legal/intake/types";
import { isMainArtist, type MainArtist } from "@/lib/legal/main-artist";
import {
  sacemToDecide,
  sacemToFollow,
  type ProjectRules,
  type TitleSacem,
} from "@/lib/legal/sacem-titles";
import { normalizeSearch } from "@/lib/utils/search";

const fr = { legal, masterPage };
const t = fr.legal.titles;

/** An active fact of the Cadrage juridique's answers, with its stored
 * status (legal_facts). */
export type AnswerFact = {
  question: QuestionKey;
  masterId: string | null;
  fact: FactValue;
  // legal_facts.status: the ticket's seven statuses.
  status: string;
  // legal_facts.source_quote: the words it was read from.
  quote: string | null;
};

/** Which default of the project's rules a person falls under. */
export type RuleKind = "artist" | "beatmaker";

/** A guest artist (featuring) takes the artist's default; a composer (a
 * beatmaker) the beatmaker's; anyone else has no default. */
export function ruleKindOf(
  row: Pick<AgreementRow, "featuring" | "creditRoles" | "formRoles">,
): RuleKind | null {
  if (row.featuring) return "artist";
  if (
    row.creditRoles.includes("composer") ||
    row.formRoles.includes("composer")
  )
    return "beatmaker";
  return null;
}

/** The nature the project's rule gives this person, if it says one. */
export function ruleNatureOf(
  rules: ProjectRules,
  row: Pick<AgreementRow, "featuring" | "creditRoles" | "formRoles">,
): AgreementNature | null {
  const kind = ruleKindOf(row);
  if (kind === "artist") return rules.artistNature;
  if (kind === "beatmaker") return rules.beatmakerNature;
  return null;
}

export type TitleContractStatus =
  "to_choose" | "to_confirm" | "not_needed" | "agreement" | "contract";

/** One person's contract on a title. */
export type TitleContract = {
  personKey: string;
  name: string;
  // Their roles on this title (« Compositeur·rice · Artiste interprète »).
  roles: string;
  status: TitleContractStatus;
  // The nature decided, else the one proposed (rule of the project, else
  // their roles).
  nature: AgreementNature | null;
  proposed: AgreementNature | null;
  // The nature in words (« Licence instrumentale », « Proposé : … »).
  natureText: string | null;
  // Decided as the project's rule says.
  fromRule: boolean;
  // The agreement's state once decided (lib/legal/contracts/state.ts).
  state: AgreementState;
  contractId: string | null;
  // An agreement the Cadrage declared with them: its document joined, and
  // verified (signed).
  declared: "verified" | "attached" | "missing" | null;
  // What comes next for this person, in words; null when nothing.
  next: string | null;
};

export type TitleDecision =
  { kind: "contract"; personKey: string; name: string } | { kind: "sacem" };

export type TitleView = "decide" | "follow" | "clear";

export type TitleSynthesis = {
  masterId: string;
  title: string;
  artists: string;
  // Who the title binds, in one line (the main artist first).
  parties: string[];
  // Each person once, every role together.
  credits: Array<{ name: string; roles: string[] }>;
  contracts: TitleContract[];
  // PDS's editorial role apart from the decision to declare: the
  // publishers the splits and the answers name; `none` = « Pas d'éditeur ».
  publishers: { names: string[]; none: boolean };
  // Elements taken from an existing work (the answers).
  elements: string[];
  sacem: TitleSacem;
  decisions: TitleDecision[];
  next: string | null;
  view: TitleView;
};

type Build = {
  rows: InventoryRows;
  agreements: AgreementRow[];
  answers: AnswerFact[];
  rules: ProjectRules;
  sacem: Record<string, TitleSacem>;
  mainArtist?: MainArtist | null;
};

const SIGNED: readonly AgreementState[] = ["signed", "ended"];

/** What comes next for a person: their decision, their fiche, the template,
 * the contract to generate or to sign; nothing once signed or not needed. */
function nextOfContract(row: AgreementRow): string | null {
  if (isToDecide(row)) return t.next.chooseContract(row.name);
  if (row.contract)
    return SIGNED.includes(row.state) ? null : t.next.sign(row.name);
  if (row.decision.kind !== "agreement") return null;
  if (row.fiche !== "complete") return t.next.fiche(row.name);
  if (!row.template) return t.next.template(row.name);
  return t.next.generate(row.name);
}

function statusOf(row: AgreementRow): TitleContractStatus {
  if (row.contract) return "contract";
  switch (row.decision.kind) {
    case "undecided":
      return "to_choose";
    case "to_confirm":
      return "to_confirm";
    case "not_needed":
      return "not_needed";
    case "agreement":
      return "agreement";
  }
}

/** The people of a title, as keys of the agreements (formPeople's keys). */
function peopleKeysOf(
  b: Build,
  masterId: string,
): Array<{ key: string; roles: string[] }> {
  const out = new Map<string, string[]>();
  const add = (key: string, role: string) => {
    const roles = out.get(key) ?? [];
    if (!roles.includes(role)) roles.push(role);
    out.set(key, roles);
  };
  for (const credit of b.rows.creditsOf.get(masterId) ?? [])
    add(normalizeSearch(credit.name), fr.masterPage.credits.roles[credit.role]);
  for (const artist of featuredArtists(b.rows)) {
    const onTitle = (b.rows.performersOf.get(masterId) ?? []).some(
      (p) => p.featuring && p.artistId === artist.artistId,
    );
    if (!onTitle) continue;
    const key =
      b.agreements.find(
        (r) => artist.contact && r.contactId === artist.contact.id,
      )?.key ??
      (b.rows.collective && !artist.contact
        ? b.agreements.find((r) => r.key === normalizeSearch(artist.name))?.key
        : undefined) ??
      featuredKey(artist);
    add(key, fr.legal.inventory.facts.featuring);
  }
  return [...out].map(([key, roles]) => ({ key, roles }));
}

function contractOf(
  b: Build,
  row: AgreementRow,
  roles: string[],
): TitleContract {
  const status = statusOf(row);
  const rule = ruleNatureOf(b.rules, row);
  const decided =
    row.decision.kind === "agreement" ? row.decision.nature : null;
  const proposed = decided ? null : (rule ?? row.proposal.nature);
  const key = normalizeSearch(row.name);
  const declaredFact = b.answers.some(
    (a) =>
      a.question === "agreements" &&
      a.fact.kind === "agreement" &&
      normalizeSearch(a.fact.value.party) === key,
  );
  const document = b.rows.contracts.find(
    (c) =>
      (row.contactId && c.partyIds.includes(row.contactId)) ||
      c.parties.some((p) => normalizeSearch(p) === key),
  );
  return {
    personKey: row.key,
    name: row.name,
    roles: roles.join(" · "),
    status,
    nature: decided,
    proposed,
    natureText: decided
      ? agreementNatureLabel(decided)
      : proposed
        ? t.sheet.proposed(agreementNatureLabel(proposed))
        : null,
    fromRule: decided !== null && rule !== null && decided === rule,
    state: row.state,
    contractId: row.contract?.id ?? null,
    declared: declaredFact
      ? document?.status === "signed"
        ? "verified"
        : document
          ? "attached"
          : "missing"
      : null,
    next: nextOfContract(row),
  };
}

function publishersOf(b: Build, masterId: string) {
  const names = new Set<string>();
  for (const s of b.rows.splitsOf.get(masterId) ?? [])
    if (s.kind === "publishing" && s.role === "publisher") names.add(s.party);
  let none = false;
  for (const a of b.answers) {
    if (a.question !== "publisher" || a.masterId !== masterId) continue;
    if (a.fact.kind === "publisher") names.add(a.fact.value.name);
    if (a.fact.kind === "none") none = true;
  }
  return { names: [...names], none: names.size === 0 && none };
}

function sacemNext(s: TitleSacem): string | null {
  if (sacemToDecide(s)) return t.next.decideSacem;
  if (!sacemToFollow(s)) return null;
  return s.handledBy === "third_party"
    ? t.next.follow(s.thirdParty)
    : t.next.declare;
}

/** Every title of the project, in its order. */
export function buildTitleSynthesis(b: Build): TitleSynthesis[] {
  const main = b.mainArtist ?? null;
  return b.rows.titles.map((master): TitleSynthesis => {
    const people = peopleKeysOf(b, master.id);
    const contracts = people.flatMap(({ key, roles }) => {
      const row = b.agreements.find((r) => r.key === key);
      return row && !row.onlyAbandoned ? [contractOf(b, row, roles)] : [];
    });
    const sacem = b.sacem[master.id];

    // Credits: each person once, then a performance the answers declared
    // and the catalog does not hold.
    const credits = new Map<string, { name: string; roles: string[] }>();
    const credit = (name: string, role: string) => {
      const k = normalizeSearch(name);
      const entry = credits.get(k) ?? { name, roles: [] };
      if (!entry.roles.includes(role)) entry.roles.push(role);
      credits.set(k, entry);
    };
    for (const p of b.rows.performersOf.get(master.id) ?? [])
      if (!isMainArtist(main, p))
        credit(
          p.name,
          p.featuring
            ? fr.legal.inventory.facts.featuring
            : fr.legal.inventory.facts.performer,
        );
    for (const c of b.rows.creditsOf.get(master.id) ?? [])
      credit(c.name, fr.masterPage.credits.roles[c.role]);
    const performs = new Set(
      (b.rows.performersOf.get(master.id) ?? []).map((p) =>
        normalizeSearch(p.name),
      ),
    );
    for (const a of b.answers)
      if (
        a.question === "contributors" &&
        a.masterId === master.id &&
        a.fact.kind === "contribution" &&
        // A performance the catalog already holds is said once.
        !(
          a.fact.value.role === "performer" &&
          performs.has(normalizeSearch(a.fact.value.name))
        )
      )
        credit(
          a.fact.value.name,
          a.fact.value.role === "performer"
            ? fr.legal.intake.facts.performer
            : fr.masterPage.credits.roles[a.fact.value.role],
        );

    const elements = b.answers.flatMap((a) =>
      a.question === "third_party" &&
      a.masterId === master.id &&
      a.fact.kind === "third_party"
        ? [factLabel(a.fact, "third_party")]
        : [],
    );

    const decisions: TitleDecision[] = [
      ...contracts
        .filter((c) => c.status === "to_choose" || c.status === "to_confirm")
        .map((c): TitleDecision => ({
          kind: "contract",
          personKey: c.personKey,
          name: c.name,
        })),
      ...(sacem && sacemToDecide(sacem) ? [{ kind: "sacem" as const }] : []),
    ];
    const pendingContract = contracts.find((c) => c.next !== null);
    const next =
      contracts.find(
        (c) => c.status === "to_choose" || c.status === "to_confirm",
      )?.next ??
      (sacem && sacemToDecide(sacem) ? t.next.decideSacem : null) ??
      pendingContract?.next ??
      (sacem ? sacemNext(sacem) : null);
    const parties = [
      ...(b.rows.performersOf.get(master.id) ?? [])
        .filter((p) => !p.featuring)
        .map((p) => p.name),
      ...contracts.map((c) => c.name),
    ].filter((name, i, all) => all.indexOf(name) === i);

    return {
      masterId: master.id,
      title: master.title,
      artists: master.artists,
      parties,
      credits: [...credits.values()],
      contracts,
      publishers: publishersOf(b, master.id),
      elements,
      sacem,
      decisions,
      next,
      view:
        decisions.length > 0
          ? "decide"
          : pendingContract || (sacem && sacemToFollow(sacem))
            ? "follow"
            : "clear",
    };
  });
}

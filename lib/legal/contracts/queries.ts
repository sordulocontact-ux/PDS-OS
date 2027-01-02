import "server-only";

import { can, type Access } from "@/lib/auth/access";
import { contractStateOf, todayInParis } from "@/lib/contracts/types";
import { feeCentsOf } from "@/lib/legal/contracts/fields";
import { isAgreementNature } from "@/lib/legal/agreement-nature";
import {
  agreementRows,
  type AgreementFiche,
  type AgreementRow,
  type StoredDecision,
} from "@/lib/legal/contracts/mapping";
import { loadAwaitingAgreements } from "@/lib/legal/title-contracts";
import { readGuestTemplate } from "@/lib/legal/confirmation/guest-template";
import { linkedDealTerms } from "@/lib/legal/contracts/deal-terms";
import { listTemplates } from "@/lib/legal/contracts/templates";
import {
  titleNameOf,
  type ContractTitle,
} from "@/lib/legal/contracts/title-name";
import type { ValueContext } from "@/lib/legal/contracts/values";
import { FORM_ROLES, type FormRole } from "@/lib/legal/forms/definition";
import {
  featuredArtists,
  featuredKey,
  formPeople,
  onlyOnAbandoned,
} from "@/lib/legal/forms/people";
import { readInventoryRows } from "@/lib/legal/inventory-rows";
import { abandonedMasterIds } from "@/lib/legal/shared-rows";
import { canEditProject } from "@/lib/projects/edit-access";
import { projectTitleLabel } from "@/lib/projects/title-rules";
import { personName } from "@/lib/projects/types";
import { createClient } from "@/lib/supabase/server";
import { normalizeSearch } from "@/lib/utils/search";

// The project's agreements (ticket Juridique 03), read with the viewer's
// session (RLS: manage_legal on a visible project).

export type Agreements = {
  rows: AgreementRow[];
  hasValidatedTemplate: boolean;
  approval: { by: string; at: string } | null;
};

type Project = {
  id: string;
  // A collective's guests wait for their accord (§ 3.5); absent: not.
  collective?: boolean;
  title: string;
  artistName: string | null;
  masters: Array<{ id: string; title: string; artists: string }>;
};

const asText = (value: unknown): Record<string, string> =>
  value && typeof value === "object"
    ? Object.fromEntries(
        Object.entries(value as Record<string, unknown>).map(([k, v]) => [
          k,
          String(v ?? ""),
        ]),
      )
    : {};

export async function loadAgreements(
  project: Project,
  access: Access,
): Promise<Agreements> {
  const supabase = await createClient();
  const [
    rows,
    templates,
    needs,
    forms,
    money,
    approval,
    organization,
    noAgreement,
    decisions,
  ] = await Promise.all([
    readInventoryRows(
      project.id,
      project.masters,
      can(access, "manage_catalog"),
    ),
    listTemplates(),
    supabase
      .from("legal_agreement_needs")
      .select(
        "id, contact_id, roles, template_id, fee_cents, contract_id, agreement_nature, contract_type, typed_values",
      )
      .eq("project_id", project.id),
    supabase
      .from("legal_forms")
      .select("id, contact_id, status, expires_at")
      .eq("project_id", project.id)
      .neq("status", "revoked")
      .order("created_at", { ascending: false }),
    supabase
      .from("financial_needs")
      .select("contract_id, amount_cents")
      .eq("project_id", project.id),
    supabase
      .from("contract_events")
      .select("actor_person_id, created_at")
      .eq("project_id", project.id)
      .is("contract_id", null)
      .eq("kind", "contract_mapping.approved")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    access.organizationId
      ? supabase
          .from("organizations")
          .select("name")
          .eq("id", access.organizationId)
          .maybeSingle()
      : Promise.resolve({ data: null, error: null }),
    supabase
      .from("legal_no_agreement_reasons")
      .select("contact_id, reason")
      .eq("project_id", project.id),
    // Each person's decision, saved alone (PDS MIC 3, 09).
    supabase
      .from("legal_agreement_decisions")
      .select("person_key, contact_id, decision, nature, reason")
      .eq("project_id", project.id),
  ]);
  for (const [scope, result] of Object.entries({
    needs,
    forms,
    money,
    approval,
    decisions,
  }))
    if (result.error)
      console.error(`loadAgreements ${scope}:`, result.error.message);

  // Only complete fiches give values; the others still wait for the
  // person (JUR-16: « en attente d'un tiers »).
  const complete = (forms.data ?? []).filter((f) => f.status === "complete");
  const ficheWaitingOf = new Set(
    (forms.data ?? [])
      .filter(
        (f) =>
          f.status !== "complete" &&
          !complete.some((c) => c.contact_id === f.contact_id),
      )
      .map((f) => f.contact_id),
  );
  const ficheRoles = await submittedRoles(
    supabase,
    complete.map((f) => f.id),
    new Map(complete.map((f) => [f.id, f.contact_id])),
  );
  // The roles a person ticked on their fiche count for their contract too.
  const people = formPeople(rows).map((person) => {
    const ticked = person.contactId ? ficheRoles.get(person.contactId) : null;
    return ticked
      ? {
          ...person,
          formRoles: [...new Set([...person.formRoles, ...ticked])],
        }
      : person;
  });
  const contactIds = people.flatMap((p) => (p.contactId ? [p.contactId] : []));
  const formIds = complete.map((f) => f.id);
  const [contacts, details, submissions, approver] = await Promise.all([
    contactIds.length > 0
      ? supabase
          .from("network_contacts")
          .select("id, name, email, phone, artist_id")
          .in("id", contactIds)
      : Promise.resolve({ data: [], error: null }),
    contactIds.length > 0
      ? supabase
          .from("contact_legal_details")
          .select("contact_id, details")
          .in("contact_id", contactIds)
      : Promise.resolve({ data: [], error: null }),
    formIds.length > 0
      ? supabase
          .from("legal_form_submissions")
          .select("form_id, contribution, created_at")
          .in("form_id", formIds)
          .order("created_at", { ascending: false })
      : Promise.resolve({ data: [], error: null }),
    approval.data?.actor_person_id
      ? supabase
          .from("people")
          .select("first_name, last_name")
          .eq("id", approval.data.actor_person_id)
          .maybeSingle()
      : Promise.resolve({ data: null, error: null }),
  ]);

  // The titles each person is credited or featured on (same key as
  // formPeople).
  const titlesOf = new Map<string, string[]>();
  const addTitle = (key: string, title: string) => {
    const list = titlesOf.get(key) ?? [];
    if (!list.includes(title)) list.push(title);
    titlesOf.set(key, list);
  };
  for (const title of rows.titles)
    for (const credit of rows.creditsOf.get(title.id) ?? [])
      addTitle(normalizeSearch(credit.name), title.title);
  for (const artist of featuredArtists(rows)) {
    const key =
      people.find((p) => artist.contact && p.contactId === artist.contact.id)
        ?.key ??
      // A collective's guest merged with the credit of the same name.
      people.find((p) => p.artistId === artist.artistId)?.key ??
      featuredKey(artist);
    for (const title of artist.titles) addTitle(key, title);
  }

  // A deal's terms, for the people not generated yet whose template asks one
  // or whose fee is still to write.
  const templateFields = new Map(templates.map((t) => [t.id, t.fields]));
  const settled = new Set(
    (needs.data ?? []).flatMap((n) =>
      n.contract_id ||
      (n.fee_cents !== null &&
        !(templateFields.get(n.template_id ?? "") ?? []).some((f) =>
          f.startsWith("deal."),
        ))
        ? [n.contact_id]
        : [],
    ),
  );
  const dealTermsOf = await linkedDealTerms(
    project.id,
    (contacts.data ?? [])
      .filter((c) => !settled.has(c.id))
      .map((c) => ({ id: c.id, artistId: c.artist_id })),
  );
  const detailsOf = new Map(
    (details.data ?? []).map((d) => [d.contact_id, asText(d.details)]),
  );
  // {{titre.nom}}: read only when a template asks it.
  const { titles: contractTitles, ownerPersonId } = templates.some((t) =>
    t.fields.includes("titre.nom"),
  )
    ? await loadContractTitles(project.id)
    : { titles: [], ownerPersonId: null };
  const canName = canEditProject(access, { ownerPersonId });
  const contextOf = new Map<string, Omit<ValueContext, "feeCents">>();
  for (const contact of contacts.data ?? []) {
    const person = people.find((p) => p.contactId === contact.id);
    const title = titleNameOf(contractTitles, {
      contactId: contact.id,
      artistId: contact.artist_id,
      masterIds: person?.masterIds ?? [],
    });
    contextOf.set(contact.id, {
      titleName: title.name,
      unnamedTitle: title.unnamed && {
        projectId: project.id,
        titleId: title.unnamed.id,
        label: title.unnamed.label,
        canName,
      },
      contact: {
        name: contact.name,
        email: contact.email,
        phone: contact.phone,
      },
      details: detailsOf.get(contact.id) ?? {},
      dealTerms: dealTermsOf.get(contact.id)?.values,
      creditRoles: person?.creditRoles ?? [],
      titles: person ? (titlesOf.get(person.key) ?? []) : [],
      project: { title: project.title, artistName: project.artistName },
      organizationName: organization.data?.name ?? null,
    });
  }

  // « Rémunération convenue » of the latest complete fiche, when it is a
  // plain amount.
  const contactOfForm = new Map(complete.map((f) => [f.id, f.contact_id]));
  const ficheFeeOf = new Map<string, number>();
  for (const s of submissions.data ?? []) {
    const contact = contactOfForm.get(s.form_id);
    const cents = feeCentsOf(asText(s.contribution).agreed_fee);
    if (contact && cents && !ficheFeeOf.has(contact))
      ficheFeeOf.set(contact, cents);
  }

  // The latest fiche of each contact (newest first), as its list says it.
  const now = new Date().toISOString();
  const ficheOf = new Map<string, AgreementFiche>();
  for (const f of forms.data ?? [])
    if (!ficheOf.has(f.contact_id))
      ficheOf.set(
        f.contact_id,
        (f.status === "link_generated" || f.status === "sent") &&
          f.expires_at < now
          ? "expired"
          : (f.status as AgreementFiche),
      );
  const savedDecisions: StoredDecision[] = (decisions.data ?? []).flatMap(
    (d) =>
      d.decision === "to_confirm" ||
      d.decision === "not_needed" ||
      d.decision === "agreement"
        ? [
            {
              personKey: d.person_key,
              contactId: d.contact_id,
              decision: d.decision,
              nature: isAgreementNature(d.nature) ? d.nature : null,
              reason: d.reason,
            },
          ]
        : [],
  );

  const today = todayInParis(new Date());
  // A guest artist whose accord is not validated: the contract of their
  // person is not drafted before (the database refuses it too).
  const awaiting: Record<string, string[]> = project.collective
    ? (await loadAwaitingAgreements(project.id)).titlesByContact
    : {};
  const agreed = agreementRows({
    people,
    needs: (needs.data ?? []).map((n) => ({
      id: n.id,
      contactId: n.contact_id,
      roles: n.roles,
      templateId: n.template_id,
      feeCents: n.fee_cents,
      contractId: n.contract_id,
      nature: isAgreementNature(n.agreement_nature) ? n.agreement_nature : null,
      contractType: n.contract_type,
      typedValues: asText(n.typed_values),
    })),
    templates,
    guestTemplateId: project.collective
      ? ((await readGuestTemplate(project.id))?.id ?? null)
      : null,
    dealFeeOf: new Map(
      [...dealTermsOf].flatMap(([id, d]) =>
        d.feeCents === null ? [] : [[id, d.feeCents] as const],
      ),
    ),
    contracts: rows.contracts.map((c) => ({
      id: c.id,
      title: c.title,
      state: contractStateOf(c, today),
      partyIds: c.partyIds,
      returned: c.returned,
      countersigned: c.countersigned,
    })),
    contextOf,
    ficheFeeOf,
    financialNeedOf: new Map(
      (money.data ?? []).map((m) => [m.contract_id, m.amount_cents]),
    ),
    ficheWaitingOf,
    noAgreementOf: new Map(
      (noAgreement.data ?? []).map((r) => [r.contact_id, r.reason]),
    ),
    decisions: savedDecisions,
    ficheOf,
  });
  // A collective's abandoned titles (lot 9): who is only on them, credited
  // or featured (a guest without a contact too), has nothing to decide nor
  // to draft (audit du 28/11/2026, test des cas limites du 29/11), the
  // démarche being obsolete; computed, so a reactivation brings it back.
  const gone = await abandonedMasterIds(project.id);
  const goneKeys = new Set(
    people.filter((p) => onlyOnAbandoned(p, gone)).map((p) => p.key),
  );
  return {
    rows: agreed.map((row) => {
      const titles =
        row.contactId && !row.contract ? awaiting[row.contactId] : undefined;
      const marked = goneKeys.has(row.key)
        ? { ...row, onlyAbandoned: true }
        : row;
      return titles &&
        (row.state === "needs_info" || row.state === "ready_to_generate")
        ? { ...marked, awaitingAgreement: titles }
        : marked;
    }),
    hasValidatedTemplate: templates.some((t) => t.status === "validated"),
    approval: approval.data
      ? {
          by: approver.data
            ? personName(approver.data.first_name, approver.data.last_name)
            : "",
          at: approval.data.created_at,
        }
      : null,
  };
}

async function loadContractTitles(
  projectId: string,
): Promise<{ titles: ContractTitle[]; ownerPersonId: string | null }> {
  const supabase = await createClient();
  const { data: project } = await supabase
    .from("projects")
    .select("owner_person_id")
    .eq("id", projectId)
    .maybeSingle();
  const { data, error } = await supabase
    .from("project_titles")
    .select(
      "id, position, working_title, master_id, link:project_masters!project_titles_link(master:masters!project_masters_master_same_org(title, title_is_provisional)), participations:title_participations!title_participations_title(artist_id, contact_id, status, artist:artists!title_participations_artist_same_org(name))",
    )
    .eq("project_id", projectId)
    .neq("status", "abandoned")
    .order("position");
  if (error) console.error("loadContractTitles:", error.message);
  const titles = (data ?? []).map((row) => {
    const on = row.participations.filter(
      (p) => p.status !== "declined" && p.status !== "withdrawn",
    );
    const master = row.link?.master;
    const masterTitle = master?.title_is_provisional
      ? null
      : (master?.title ?? null);
    return {
      id: row.id,
      masterId: row.master_id,
      name: row.working_title ?? masterTitle,
      label: projectTitleLabel({
        position: row.position,
        workingTitle: row.working_title,
        masterTitle,
        artists: on.flatMap((p) => (p.artist ? [p.artist.name] : [])),
      }),
      guests: on.map((p) => ({
        artistId: p.artist_id,
        contactId: p.contact_id,
      })),
    };
  });
  return { titles, ownerPersonId: project?.owner_person_id ?? null };
}

// The roles ticked on each person's complete fiche, by contact.
async function submittedRoles(
  supabase: Awaited<ReturnType<typeof createClient>>,
  formIds: string[],
  contactOfForm: Map<string, string>,
): Promise<Map<string, FormRole[]>> {
  if (formIds.length === 0) return new Map();
  const { data } = await supabase
    .from("legal_form_submissions")
    .select("form_id, roles")
    .in("form_id", formIds);
  const out = new Map<string, FormRole[]>();
  for (const row of data ?? []) {
    const contact = contactOfForm.get(row.form_id);
    if (!contact) continue;
    const roles = (row.roles ?? []).filter((r): r is FormRole =>
      (FORM_ROLES as readonly string[]).includes(r),
    );
    out.set(contact, [...new Set([...(out.get(contact) ?? []), ...roles])]);
  }
  return out;
}

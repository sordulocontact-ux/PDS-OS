import "server-only";

import { can } from "@/lib/auth/access";
import { listMasterCovers } from "@/lib/catalog/covers";
import { legalDemarches } from "@/lib/i18n/fr/legal-demarches";
import {
  guestTemplateOptions,
  readGuestTemplate,
  type RuleTemplate,
} from "@/lib/legal/confirmation/guest-template";

import {
  collectiveRules,
  sonDecisionCards,
  type SonDecisionCard,
} from "@/lib/legal/confirmation/sons";
import { loadSonsForm } from "@/lib/legal/intake/sons-queries";
import { rolesText, type DossierNoun } from "@/lib/legal/intake/sons";
import { legalJourneyContext } from "@/lib/legal/journey-context";
import { mainArtistOf } from "@/lib/legal/main-artist";
import type { ProjectRules } from "@/lib/legal/sacem-titles";

export type SonsConfirmation = {
  // « son », « titles » or « title »: the words of the page.
  noun: DossierNoun;
  cards: SonDecisionCard[];
  // The project's rules as the confirmation applies them.
  rules: ProjectRules;
  // A publisher answered for the sons: the SACEM is the publisher's.
  publisher: boolean;
  // A collective's main artist (no agreement, said in the rules); null for
  // a project of its own, whose main artist has a card like anyone else.
  mainArtist: string | null;
  // « Invité en featuring » said in the rules: always for a collective,
  // only with a guest for a project of its own.
  guestRule: boolean;
  // A project of its own: its main artist may be added to the Réseau from
  // their card (manage_network).
  canAddToNetwork: boolean;
  // The project's owner, the questions answered, not confirmed yet.
  editable: boolean;
  // Questions still open: the Confirmation waits for them.
  open: boolean;
  // The participation's template (Sacha, 03/12/2026), when the project has
  // guests: chosen once by the direction, else whom it waits for.
  guestTemplate: {
    template: RuleTemplate | null;
    options: Array<{ id: string; label: string }>;
    canChoose: boolean;
    direction: string;
  } | null;
};

/** Each son's cover in the Catalogue (thumbnail), by master: shown in the
 * head of its group, never sent back with the answers. */
export async function loadSonCovers(
  masterIds: string[],
): Promise<Record<string, string | null>> {
  if (masterIds.length === 0) return {};
  const covers = await listMasterCovers(masterIds);
  return Object.fromEntries(
    masterIds.map((id) => [id, covers.get(id)?.thumbUrl ?? null]),
  );
}

/** The Confirmation of the Dossier, read with the viewer's session: each
 * live son (a collective) or title (a project of its own) with whom it
 * binds (lib/legal/confirmation/sons.ts). A project of its own has no
 * participation's template to choose: its guests take the rule alone. */
export async function loadSonsConfirmation(
  projectId: string,
): Promise<SonsConfirmation> {
  const [ctx, form] = await Promise.all([
    legalJourneyContext(projectId),
    loadSonsForm(projectId),
  ]);
  const covers = await loadSonCovers(form.sons.map((son) => son.masterId));
  const publisher = form.answers.publisher.answer === "yes";
  const rules = collectiveRules(ctx.confirmation.rules, publisher);
  const main = mainArtistOf(ctx.project);
  const collective = ctx.project.collective;
  const synthesis = new Map(
    ctx.confirmation.titles.map((title) => [title.masterId, title]),
  );
  const cards = sonDecisionCards({
    sons: form.sons.map((son) => ({
      masterId: son.masterId,
      label: son.label,
      coverUrl: covers[son.masterId] ?? null,
      guests:
        son.people
          .filter((p) => p.kind === "guest")
          .map((p) => p.name)
          .join(", ") || null,
      contracts: (synthesis.get(son.masterId)?.contracts ?? []).map((c) => ({
        personKey: c.personKey,
        roles: c.roles,
      })),
      people: son.people.map((p) => ({
        name: p.name,
        role: rolesText(p),
        main: collective && p.kind === "main",
        guest: p.kind === "guest",
        ...(!collective &&
          p.kind === "main" && {
            lead: { artistId: p.artistId ?? null, contactId: p.contactId },
          }),
      })),
    })),
    rows: ctx.agreements.rows,
    rules,
    main,
  });
  const confirmation = ctx.steps.find((s) => s.key === "confirmation");
  const hasGuests = ctx.agreements.rows.some((r) => r.featuring);
  const guestTemplateShown = collective && hasGuests;
  const canChoose = can(ctx.access, "validate_contracts");
  const [template, options] = guestTemplateShown
    ? await Promise.all([
        readGuestTemplate(projectId),
        canChoose ? guestTemplateOptions() : Promise.resolve([]),
      ])
    : [null, []];
  const open = ctx.intake.questions.some((q) => !q.answered);
  return {
    noun: form.noun,
    cards,
    rules,
    publisher,
    mainArtist: main?.name ?? null,
    guestRule:
      collective ||
      form.sons.some((son) => son.people.some((p) => p.kind === "guest")),
    canAddToNetwork: can(ctx.access, "manage_network"),
    editable:
      (ctx.project.ownerPersonId === null ||
        ctx.project.ownerPersonId === ctx.access.personId) &&
      confirmation?.status !== "done" &&
      !open,
    open,
    guestTemplate: guestTemplateShown
      ? {
          template,
          options,
          canChoose,
          direction: ctx.direction ?? legalDemarches.direction,
        }
      : null,
  };
}

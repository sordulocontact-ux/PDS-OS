// « Qui fait quoi » of the Master (C7, proto rolesModal): who coordinates,
// who mixes and masters through a private link, who validates the versions,
// and the engineers' links. Built by code from the journey's facts. Pure.

import type { PrivateLinkRow } from "@/components/shell/module/private-links";
import type { RoleRow } from "@/components/shell/module/roles-panel";
import { masterJourney } from "@/lib/i18n/fr/master-journey";
import { masterStepHref } from "@/lib/ui/master-steps";

import { masterTitleName, vocalsFrom } from "./journey";
import type { MasterJourneyFacts } from "./journey-facts";
import { vocalsAwaited } from "./source-rules";

const fr = { masterJourney };

const t = fr.masterJourney.roles;

export function masterRoles(
  facts: MasterJourneyFacts,
  owner: string | null,
  // The project: an engineer not chosen yet opens the Brief, where they
  // are (audit du 29/11/2026).
  projectId: string | null = null,
): { roles: RoleRow[]; links: PrivateLinkRow[] } {
  const b = facts.brief;
  const brief = projectId ? masterStepHref(projectId, "brief") : null;
  // The artists whose final vocals a title waits for, one row per title.
  const awaited = facts.titles.filter(
    (x) =>
      vocalsAwaited(x.sources[0] ?? null) &&
      !facts.versions.some(
        (v) =>
          v.masterId === x.id && v.stage === "mix" && v.decision === "approved",
      ),
  );
  // A contact of the Réseau (through their link) or a member of PDS
  // (in-house engineer, in the app).
  const mixHolder = b?.mixContact
    ? { name: b.mixContact.name, viaLink: true }
    : b?.mixPerson
      ? { name: b.mixPerson.name }
      : null;
  const masteringHolder = b?.masteringSame
    ? mixHolder
    : b?.masteringContact
      ? { name: b.masteringContact.name, viaLink: true }
      : b?.masteringPerson
        ? { name: b.masteringPerson.name }
        : null;
  const validator = b?.validatorName ?? owner;
  const roles: RoleRow[] = [
    {
      key: "owner",
      label: t.owner,
      kind: "coord",
      holder: owner ? { name: owner } : null,
      what: t.ownerWhat,
    },
    {
      key: "mix",
      label: t.mix,
      kind: "exec",
      holder: mixHolder,
      what: t.mixWhat,
      href: brief,
    },
    {
      key: "mastering",
      label: t.mastering,
      kind: "exec",
      holder: masteringHolder,
      what: t.masteringWhat,
      href: brief,
    },
    {
      key: "validator",
      label: t.validator,
      kind: "valid",
      holder: validator ? { name: validator } : null,
      what: t.validatorWhat,
      href: brief,
    },
    ...awaited.map((x): RoleRow => ({
      key: `vocals:${x.id}`,
      label: t.vocals,
      kind: "exec",
      holder: {
        name: vocalsFrom(x),
        ...(facts.titles.length > 1 && { detail: masterTitleName(x) }),
      },
      what: t.vocalsWhat,
    })),
  ];
  const seen = new Set<string>();
  const links: PrivateLinkRow[] = facts.transmissions.flatMap((x) => {
    if (seen.has(x.contactId)) return [];
    seen.add(x.contactId);
    const all = facts.transmissions.filter((y) => y.contactId === x.contactId);
    return [
      {
        key: x.id,
        name: x.contactName,
        role: x.role === "mix" ? t.mix : t.mastering,
        link: {
          number: all.length,
          createdAt: x.createdAt,
          createdBy: x.sentBy,
          sentAt: x.linkSentAt,
          openedAt: x.openedAt,
          expiresAt: x.expiresAt,
          revokedAt: x.revokeReason ? x.revokedAt : null,
        },
      },
    ];
  });
  return { roles, links };
}

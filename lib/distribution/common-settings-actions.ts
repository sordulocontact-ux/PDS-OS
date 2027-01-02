"use server";

import { z } from "zod";

import { savePLine } from "@/lib/catalog/master/codes-actions";
import { requireApproved } from "@/lib/auth/dal";
import { isMarkable } from "@/lib/distribution/checks";
import { PRICE_TIERS, TERRITORY_MODES } from "@/lib/distribution/dossier";
import { distributionContext } from "@/lib/distribution/journey-context";
import { updateDistributionParams } from "@/lib/distribution/params-actions";
import { recordDistributionCheck } from "@/lib/distribution/validation-actions";
import { fr } from "@/lib/i18n/fr";
import { loadProjectTitles } from "@/lib/projects/titles";
import { getProject } from "@/lib/projects/queries";
import { loadCollectiveReleases } from "@/lib/release/collective-releases";
import { formatDay } from "@/lib/utils/day";
import type { WriteResult } from "@/lib/utils/write-result";

const t = fr.collectiveReleases.common;
const p = fr.distributionJourney.params;

const date = z.iso.date().nullable().optional();
const schema = z.object({
  projectId: z.uuid(),
  releaseIds: z.array(z.uuid()).max(200),
  territoryMode: z.enum(TERRITORY_MODES).optional(),
  territories: z.array(z.string().length(2)).max(300).optional(),
  preorder: z.enum(["yes", "no"]).optional(),
  preorderOn: date,
  prelisten: z.enum(["yes", "no"]).optional(),
  prelistenOn: date,
  priceTier: z.enum(PRICE_TIERS).optional(),
  holder: z.string().trim().max(200).optional(),
  year: z.string().trim().max(4).optional(),
});

/** The releases a common gesture may touch: live, and never sent (a dossier
 * sent or locked is left as it is). Read again here, never the client's word. */
async function openReleases(projectId: string) {
  const access = await requireApproved();
  const project = await getProject(projectId);
  if (!project?.collective) return null;
  const { releases } = await loadCollectiveReleases(project, access);
  const live = releases.filter((r) => !r.abandoned);
  return {
    releases: live.filter((r) => r.distribution.key === "to_prepare"),
    // A compilation already sent holds every title's ℗.
    compilationSent: live.some(
      (r) => r.kind === "compilation" && r.distribution.key !== "to_prepare",
    ),
  };
}

/**
 * « Réglages communs » of a collective's releases: what is filled is written
 * on each chosen release, what is left empty is untouched (a title keeps its
 * exception). Every date is checked before the first write; each release then
 * goes through the same server rules as its own dossier, and a refusal stops
 * the loop and names the release.
 */
export async function saveCommonSettings(
  input: z.input<typeof schema>,
): Promise<WriteResult> {
  const parsed = schema.safeParse(input);
  if (!parsed.success) return { ok: false, error: p.errors.generic };
  const { projectId, releaseIds, holder, year, ...patch } = parsed.data;
  const open = await openReleases(projectId);
  if (!open) return { ok: false, error: p.errors.generic };
  const targets = open.releases.filter((r) => releaseIds.includes(r.id));
  if (targets.length === 0) return { ok: false, error: t.none };
  const params = Object.fromEntries(
    Object.entries(patch).filter(([, value]) => value !== undefined),
  );
  const hasParams = Object.keys(params).length > 0;
  if (!hasParams && !holder && !year) return { ok: false, error: t.empty };
  if (
    patch.territoryMode &&
    patch.territoryMode !== "world" &&
    !patch.territories?.length
  )
    return { ok: false, error: p.errors.countries };
  for (const r of targets) {
    if (!r.date) continue;
    if (patch.preorder === "yes" && (patch.preorderOn ?? "") >= r.date)
      return {
        ok: false,
        error: t.stopped(r.label, p.errors.preorderLate(formatDay(r.date))),
      };
    if (patch.prelisten === "yes" && (patch.prelistenOn ?? "") >= r.date)
      return {
        ok: false,
        error: t.stopped(r.label, p.errors.prelistenLate(formatDay(r.date))),
      };
  }
  const titles =
    (holder || year) && !open.compilationSent
      ? await loadProjectTitles(projectId)
      : [];
  for (const r of targets) {
    if (hasParams) {
      const result = await updateDistributionParams(
        { projectId, releaseId: r.id, patch: params },
        "",
      );
      if (!result.ok)
        return { ok: false, error: t.stopped(r.label, result.error) };
    }
    const masterId = titles.find((x) => x.id === r.titleId)?.master?.id;
    if (masterId) {
      const result = await savePLine({
        masterId,
        ...(holder && { holder }),
        ...(year && { year }),
      });
      if (!result.ok)
        return { ok: false, error: t.stopped(r.label, result.error) };
    }
  }
  return { ok: true, done: t.done(targets.length) };
}

/** « Marquer conformes les contrôles cohérents » on every release not sent:
 * each check recorded at the person's name, by the same function as on a
 * dossier; never a gap, never « Droits et territoires ». */
export async function markAllCoherent(projectId: string): Promise<WriteResult> {
  if (!z.uuid().safeParse(projectId).success)
    return { ok: false, error: p.errors.generic };
  const open = await openReleases(projectId);
  if (!open) return { ok: false, error: p.errors.generic };
  let checks = 0;
  let releases = 0;
  for (const r of open.releases) {
    const ctx = await distributionContext(projectId, r.id);
    if (!ctx?.view.canCheck) continue;
    const coherent = ctx.view.checks.filter(isMarkable);
    for (const check of coherent) {
      const result = await recordDistributionCheck({
        projectId,
        releaseId: r.id,
        key: check.key,
        result: "compliant",
        note: "",
      });
      if (!result.ok)
        return { ok: false, error: t.stopped(r.label, result.error) };
    }
    checks += coherent.length;
    if (coherent.length) releases += 1;
  }
  return {
    ok: true,
    done: checks ? t.marked(checks, releases) : t.nothingToMark,
  };
}

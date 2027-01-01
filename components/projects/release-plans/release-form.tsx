"use client";

import { IconImage, IconPlus, IconXmark } from "nucleo-sharp-essential";

import { CopyPlanButton } from "@/components/projects/release-plans/copy-plan";
import {
  caption,
  secondary,
} from "@/components/projects/release-plans/plan-classes";
import { usePlanDraft } from "@/components/projects/release-plans/plan-draft";
import { PlanImages } from "@/components/projects/release-plans/plan-images";
import { useDraftItems } from "@/components/projects/release-plans/use-draft-items";
import { SettingsRow } from "@/components/settings/settings-row";
import { PageSection } from "@/components/shell/page-section";
import { Button } from "@/components/ui/button";
import { Rows } from "@/components/ui/rows";
import { SavedChips } from "@/components/ui/saved-chips";
import { SavedInput } from "@/components/ui/saved-input";
import { Thumbnail } from "@/components/ui/thumbnail";
import { collectiveReleases } from "@/lib/i18n/fr/collective-releases";
import { release } from "@/lib/i18n/fr/release";
import { titleReleasePlans } from "@/lib/i18n/fr/title-release-plans";
import type { PlanCopySource } from "@/lib/projects/title-plan/copy";
import {
  MAX_PLACEMENTS,
  MAX_PLATFORMS,
  type TitlePlanPlacement,
} from "@/lib/projects/title-plan/model";
import { PLATFORMS } from "@/lib/release/platforms";
import { cn } from "@/lib/utils";

const fr = { collectiveReleases, release, titleReleasePlans };
const r = fr.titleReleasePlans.sections.release;
const f = fr.titleReleasePlans.forms;

const HTTPS = /^https:\/\/[^\s"'<>]+$/i;

// Where a single is streamed: YouTube itself is a channel of the timeline.
const USUAL: string[] = PLATFORMS.filter((p) => p !== "youtube").map(
  (p) => fr.release.platforms[p],
);

/** « Sortie » in place (Sacha, 01/01/2027, proto « Plan de sortie d'un
 * titre »): who and the cover, then the platforms, the placements and the
 * listening link, each saved as it is filled. */
export function ReleaseForm({ sources }: { sources: PlanCopySource[] }) {
  return (
    <PageSection
      id="plan-release"
      title={r.title}
      action={<CopyPlanButton sources={sources} />}
    >
      <Rows>
        <CoverRow />
        <PlatformsRow />
        <PlacementsRow />
        <ListeningRow />
      </Rows>
    </PageSection>
  );
}

function CoverRow() {
  const { plan, config, write } = usePlanDraft();
  const key = config.cover ?? plan.defaultCover;
  const cover = plan.visuals.find((v) => v.key === key);
  const { release } = plan;
  return (
    <li className="flex items-center gap-4 px-5 py-4">
      <Thumbnail
        src={cover?.previewUrl ?? null}
        icon={IconImage}
        className="size-20"
      />
      <div className="flex min-w-0 flex-col gap-0.5">
        <span className="font-medium break-words">
          {r.who(plan.artist.name, plan.guests.join(", "))}
        </span>
        <span className={cn("text-sm", secondary)}>
          {[
            plan.pending.length > 0 &&
              r.notConfirmed(plan.pending.map((p) => p.name).join(", ")),
            release.state
              ? r.distributionState(fr.collectiveReleases.states[release.state])
              : r.noRelease,
            !release.single && r.withCompilation,
          ]
            .filter(Boolean)
            .join(" · ")}
        </span>
        {plan.visuals.length > 0 ? (
          <PlanImages
            id="plan-cover"
            label={r.cover}
            chosen={key ? [key] : []}
            shown={false}
            button={cover ? f.images.changeCover : f.images.chooseCover}
            onChange={(keys) => write(() => ({ cover: keys[0] ?? null }))}
          />
        ) : (
          <span className={caption}>{r.noCover}</span>
        )}
      </div>
    </li>
  );
}

function PlatformsRow() {
  const { config, write } = usePlanDraft();
  const chosen = config.platforms ?? [];
  const names = [...USUAL, ...chosen.filter((p) => !USUAL.includes(p))];
  return (
    <SettingsRow label={r.platforms} stack>
      <SavedChips
        id="plan-platforms"
        label={r.platforms}
        chips={names.map((name) => ({ key: name, label: name }))}
        chosen={chosen}
        other={{ chip: f.release.other, field: f.release.otherPlatform }}
        doneMessage={f.saved}
        onChange={async (platforms) =>
          platforms.length > MAX_PLATFORMS
            ? { ok: false, error: f.release.tooMany }
            : write(() => ({ platforms }))
        }
      />
    </SettingsRow>
  );
}

function PlacementsRow() {
  const placements = useDraftItems<TitlePlanPlacement>({
    read: (config) => config.placements ?? [],
    patch: (items) => ({ placements: items }),
    blank: (id) => ({ id, label: "", visual: null }),
    named: (item) => item.label.trim() !== "",
    missing: f.release.placementRequired,
  });
  return (
    <SettingsRow label={r.placements} stack>
      <div className="flex flex-col gap-3">
        {placements.items.map((item, i) => (
          <div
            key={item.id}
            className="flex flex-wrap items-start gap-x-2.5 gap-y-2"
          >
            <div className="flex min-w-60 flex-1 items-start gap-1">
              <SavedInput
                id={`plan-placement-${item.id}`}
                label={f.release.placementLabel(i + 1)}
                value={item.label}
                maxLength={80}
                placeholder={f.release.placementPlaceholder}
                autoFocus={placements.isNew(item.id)}
                doneMessage={f.saved}
                onSave={(label) => placements.put(item, { label })}
              />
              <Button
                type="button"
                variant="ghost"
                size="icon-lg"
                aria-label={f.release.removePlacement(i + 1)}
                onClick={() => placements.remove(item.id)}
              >
                <IconXmark aria-hidden />
              </Button>
            </div>
            {/* Once it has a name: a line without one is not in the draft. */}
            {item.label && (
              <PlanImages
                id={`plan-placement-${item.id}-image`}
                label={f.release.placementLogo(i + 1)}
                chosen={item.visual ? [item.visual] : []}
                button={
                  item.visual ? f.images.change : f.release.placementImage
                }
                onChange={(keys) =>
                  placements.put(item, { visual: keys[0] ?? null })
                }
              />
            )}
          </div>
        ))}
        {placements.items.length < MAX_PLACEMENTS && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="self-start"
            onClick={placements.add}
          >
            <IconPlus aria-hidden />
            {f.release.addPlacement}
          </Button>
        )}
      </div>
    </SettingsRow>
  );
}

function ListeningRow() {
  const { config, write } = usePlanDraft();
  const url = config.listeningUrl ?? "";
  const visual = config.listeningVisual;
  return (
    <SettingsRow label={r.listening} htmlFor="plan-listening" stack>
      <div className="flex flex-wrap items-start gap-2.5">
        <div className="flex min-w-60 flex-1">
          <SavedInput
            id="plan-listening"
            label={r.listening}
            value={url}
            type="url"
            inputMode="url"
            maxLength={1000}
            placeholder="https://"
            doneMessage={f.saved}
            onSave={async (next) =>
              next && !HTTPS.test(next)
                ? { ok: false, error: f.release.badUrl }
                : write(() => ({
                    listeningUrl: next,
                    ...(!next && { listeningVisual: null }),
                  }))
            }
          />
        </div>
        {/* Its picture only shows above a link. */}
        {url && (
          <PlanImages
            id="plan-listening-image"
            label={f.release.listeningImage}
            chosen={visual ? [visual] : []}
            button={visual ? f.images.change : f.images.one}
            onChange={(keys) =>
              write(() => ({ listeningVisual: keys[0] ?? null }))
            }
          />
        )}
      </div>
    </SettingsRow>
  );
}

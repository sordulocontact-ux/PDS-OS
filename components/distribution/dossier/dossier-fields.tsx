import { BlockerSlot } from "@/components/distribution/dossier/blocker-slot";
import { fieldIcon } from "@/components/distribution/dossier/field-icon";
import { UpcCard } from "@/components/distribution/dossier/upc-card";
import { CoverThumb } from "@/components/distribution/params/cover-thumb";
import { AudioFile } from "@/components/ui/audio-file";
import { FactCard, FactSlot } from "@/components/ui/fact-card";
import { FactSourceHint } from "@/components/ui/fact-source-hint";
import type { DossierField } from "@/lib/distribution/delivery-file";
import type { ParamsData } from "@/lib/distribution/params-view";
import type { ReadinessItem } from "@/lib/distribution/readiness";
import { distribution } from "@/lib/i18n/fr/distribution";
import { distributionJourney } from "@/lib/i18n/fr/distribution-journey";

const fr = { distribution, distributionJourney };

const doc = fr.distributionJourney.doc;
const d = fr.distribution.dossier;

export type FieldContext = {
  items: ReadinessItem[];
  // The live dossier's blockers (none on a version's snapshot).
  blockers: Set<string>;
  // The reader may open the module where a blocker is corrected.
  canGo: boolean;
  params: ParamsData;
  releaseSource: string | null;
};

// Where a source teaches the reader something (the audit: « un ⓘ
// seulement là où la source apprend quelque chose »), never on every card.
const HINTED = /^(releaseDate|credits-|pline-|legal|constraint-)/;

/**
 * One value of the delivery file as a card: its icon, label and value;
 * a blocker of the Préparation as a dashed slot with « Aller au … »; the
 * master final with its player; the UPC on its own card (editable after
 * the sending). What is empty and optional is not shown.
 */
export function DossierFieldCard({
  field,
  ctx,
}: {
  field: DossierField;
  ctx: FieldContext;
}) {
  const item = ctx.items.find((i) => i.key === field.key);
  const icon = fieldIcon(field.key);
  if (field.key === "upc") return <UpcCard data={ctx.params} />;
  if (item && ctx.blockers.has(item.key))
    return <ItemSlot item={item} label={field.label} ctx={ctx} />;
  if (field.key.startsWith("others-") && field.value === d.none) return null;
  if (field.value === null)
    return (
      <FactSlot
        icon={icon}
        label={field.label}
        actionText=""
        emptyLabel={item?.detail ?? d.missing}
      />
    );
  const hint =
    field.key === "releaseDate"
      ? ctx.releaseSource
      : HINTED.test(field.key)
        ? (item?.source ?? d.origins[field.origin])
        : null;
  if (field.key.startsWith("final-"))
    return (
      <FactCard
        icon={icon}
        label={field.label}
        value={item?.media?.fileName ?? field.value}
        note={
          <span className="flex flex-col gap-2">
            {item?.media && (
              <span className="text-caption text-[color:var(--text-secondary)]">
                {field.value}
              </span>
            )}
            {item?.media && (
              <AudioFile
                label={fr.distribution.readiness.listen(item.media.fileName)}
                listenUrl={item.media.listenUrl}
                downloadUrl={item.media.downloadUrl}
              />
            )}
          </span>
        }
        className="@md:col-span-2"
      />
    );
  if (field.key === "cover")
    return (
      <FactCard
        icon={icon}
        label={field.label}
        value={
          <span className="flex items-center gap-3">
            <CoverThumb title={field.value} src={item?.thumbUrl} />
            <span>{field.value}</span>
          </span>
        }
        badge={
          item?.source ? <FactSourceHint label={item.source} /> : undefined
        }
      />
    );
  return (
    <FactCard
      icon={icon}
      label={field.label}
      value={field.value}
      prose={field.key.startsWith("constraint-")}
      badge={hint ? <FactSourceHint label={hint} /> : undefined}
    />
  );
}

/** An element the Préparation reads that is not a value of the document
 * (contracts of a collective, an authorisation to secure…): a card when
 * ready, a slot with « Aller au … » when it blocks. */
export function ItemCard({
  item,
  ctx,
}: {
  item: ReadinessItem;
  ctx: FieldContext;
}) {
  if (ctx.blockers.has(item.key))
    return <ItemSlot item={item} label={item.label} ctx={ctx} />;
  return (
    <FactCard
      icon={fieldIcon(item.key)}
      label={item.label}
      value={item.detail}
      badge={item.source ? <FactSourceHint label={item.source} /> : undefined}
    />
  );
}

function ItemSlot({
  item,
  label,
  ctx,
}: {
  item: ReadinessItem;
  label: string;
  ctx: FieldContext;
}) {
  return (
    <BlockerSlot
      itemKey={item.key}
      label={label}
      detail={item.detail}
      href={item.href}
      go={doc.goTo[item.module]}
      iconKey={item.key}
      canGo={ctx.canGo}
    />
  );
}

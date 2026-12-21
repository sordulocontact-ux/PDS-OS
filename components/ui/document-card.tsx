import {
  IconCircleInfo,
  IconFile,
  type IconProps,
} from "nucleo-sharp-essential";
import type { ReactNode } from "react";

import {
  documentCardClass,
  documentHeadClass,
} from "@/components/ui/document-card-classes";
import { DocumentCardFold } from "@/components/ui/document-card-fold";
import { cn } from "@/lib/utils";

/**
 * A document in head of its step (docs/VISION-UX.md rule 18, proto
 * `.doccard`, the one design since 04/11/2026): one frame, the head on a
 * soft strip — icon, name (« Contrat_Kader_Neons_v1.pdf »), the line that
 * says where it comes from, its state or action on the right (« Voir le
 * PDF ») —, what changed since the first version on an info strip, then its
 * body flush against the frame: `FactRows className="rounded-none
 * border-0"`, other content with its own padding (`px-3.5`). Without a body
 * (the Brief, a deposited file), the head alone: name and download.
 * `collapsible`: a chevron at the end of the head folds a long body (the
 * SACEM bulletin and its dossier, a person's link), open unless
 * `defaultOpen={false}` (the SACEM bulletin, folded on arrival: Sacha,
 * 10/11/2026); the info strip (`change`) stays in sight when folded.
 * `badge`: its state as a pill right after its name (a person's Fiche,
 * Contrat and Deal in « Accords », Sacha 17/12/2026), the head's right side
 * left to its gestures and its « ⋯ ».
 */
export function DocumentCard({
  name,
  line,
  badge,
  action,
  change,
  children,
  className,
  collapsible = false,
  defaultOpen = true,
  icon: Icon = IconFile,
}: {
  name: string;
  line?: ReactNode;
  // Its state, after the name.
  badge?: ReactNode;
  // A state pill, « Voir le PDF », « Voir le modèle »…
  action?: ReactNode;
  // « Changé depuis la v1 : … ».
  change?: ReactNode;
  children?: ReactNode;
  className?: string;
  collapsible?: boolean;
  defaultOpen?: boolean;
  // A file by default; an envelope for an e-mail about to leave.
  icon?: React.ComponentType<IconProps>;
}) {
  const body = Boolean(change || children);
  const head = (
    <>
      <Icon aria-hidden className="size-5 shrink-0 text-foreground" />
      {/* A base width: on a phone the state and « Voir le PDF » wrap under the
          name instead of squeezing it to a letter a line. */}
      <span className="flex min-w-0 flex-1 basis-48 flex-col">
        {badge ? (
          <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <b className="font-semibold break-words">{name}</b>
            {badge}
          </span>
        ) : (
          <b className="font-semibold break-words">{name}</b>
        )}
        {line && (
          <span className="text-[length:var(--type-body-sm)] leading-[var(--type-body-sm-lh)] text-[color:var(--text-secondary)]">
            {line}
          </span>
        )}
      </span>
    </>
  );
  const strip = (ruled: boolean) =>
    change && (
      <p
        className={cn(
          "flex items-start gap-2.5 bg-[var(--tone-info-bg)] px-3.5 py-2.5 text-[length:var(--type-body-sm)] leading-[var(--type-body-sm-lh)] text-[color:var(--tone-info-fg)]",
          ruled && "border-b border-[color:var(--border-hairline)]",
        )}
      >
        <IconCircleInfo aria-hidden className="mt-0.5 size-4 shrink-0" />
        <span className="min-w-0">{change}</span>
      </p>
    );
  const rest = (
    <>
      {strip(Boolean(children))}
      {children}
    </>
  );
  // Folded, what changed stays in sight under the head (Sacha 22/11/2026:
  // « même quand le chevron est fermé »); only the body folds.
  if (collapsible && children)
    return (
      <DocumentCardFold
        name={name}
        head={head}
        action={action}
        className={className}
        defaultOpen={defaultOpen}
        strip={change ? (open: boolean) => strip(open) : undefined}
      >
        {children}
      </DocumentCardFold>
    );
  return (
    <section className={cn(documentCardClass, className)}>
      <div className={documentHeadClass(body)}>
        {head}
        {action}
      </div>
      {rest}
    </section>
  );
}

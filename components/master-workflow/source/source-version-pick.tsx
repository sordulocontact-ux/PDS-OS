"use client";

import { StepSection } from "@/components/shell/journey/step-section";

import { OptionSelect } from "@/components/projects/option-select";
import { catalog } from "@/lib/i18n/fr/catalog";
import { masterReceived } from "@/lib/i18n/fr/master-received";
import { masterSource } from "@/lib/i18n/fr/master-source";
import type { SourceVersion } from "@/lib/master-workflow/source-step";

import { AudioFileActions } from "./audio-file-actions";
import { AudioFileCard } from "@/components/master-workflow/shared/audio-file-card";

const fr = { catalog, masterReceived, masterSource };

const t = fr.masterSource;

/**
 * The version the mix starts from: shown as the file it is (AudioFileCard,
 * subject 03: player, state, format, weight, « Remplacer », « Supprimer »),
 * to listen to on the spot — never a lone radio already ticked (Sacha,
 * 09/11/2026). The
 * newest is chosen; « Partir d'une autre version » only when the Catalogue
 * has others, then « Importer une version » when the right one is missing:
 * all about the version in one place, the submit alone below (Sacha,
 * 09/11/2026).
 */
export function SourceVersionPick({
  id,
  candidates,
  currentId = null,
  value,
  onChange,
  imports,
  organizationId,
}: {
  id: string;
  // manage_catalog: « Remplacer », « Supprimer ».
  organizationId: string | null;
  // Newest first: the first is the detected one.
  candidates: SourceVersion[];
  // « Changer la source »: the source in force, already shown above as
  // « Source confirmée », never again here as « À confirmer » (audit of
  // 29/11/2026).
  currentId?: string | null;
  value: string;
  onChange: (fileId: string) => void;
  imports?: React.ReactNode;
}) {
  // Uncontrolled menu: it starts again from the form's value only when the
  // versions change (a version dropped or deleted), never on a pick.
  const versions = candidates.map((c) => c.id).join(" ");
  const index = Math.max(
    0,
    candidates.findIndex((c) => c.id === value),
  );
  const chosen = candidates[index];
  // « v3 »: its rank among the title's versions, oldest first.
  const rank = (i: number) => candidates.length - i;
  if (!chosen) return null;
  const kept = chosen.id === currentId;
  // The newest needs no title: its card says « la plus récente » (audit
  // du 04/12/2026: four blocks for one decision).
  const title = kept ? t.current.change : index === 0 ? null : t.chosen;
  const content = (
    <>
      {!kept && (
        <AudioFileCard
          file={chosen}
          badge={{ tone: "warning", label: fr.masterReceived.state.toConfirm }}
          line={t.versionLine(rank(index), index === 0)}

          menu={
            organizationId && (
              <AudioFileActions
                organizationId={organizationId}
                masterId={id}
                file={chosen}
              />
            )
          }
        />
      )}
      {candidates.length > 1 && (
        <OptionSelect
          key={versions}
          id={`source-version-${id}`}
          name={`source-${id}`}
          label={t.otherVersion}
          items={Object.fromEntries(
            candidates.map((c, i) => [
              c.id,
              t.versionOption(
                rank(i),
                fr.catalog.audioStates[c.audioState],
                c.fileName,
              ),
            ]),
          )}
          defaultValue={value}
          onValueChange={onChange}
        />
      )}
      {imports}
    </>
  );
  return title ? (
    <StepSection className="gap-3" title={title}>
      {content}
    </StepSection>
  ) : (
    <div className="flex min-w-0 flex-col gap-3">{content}</div>
  );
}

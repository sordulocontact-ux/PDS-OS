import { NameTitleButton } from "@/components/projects/releases/name-title-button";
import { ToneCallout } from "@/components/ui/tone-callout";
import { ViewLink } from "@/components/ui/view-link";
import { legalDemarches } from "@/lib/i18n/fr/legal-demarches";
import type { ValueFix } from "@/lib/legal/contracts/fix";
import type { AgreementField } from "@/lib/legal/contracts/mapping";

const fr = { legalDemarches };

/** A contract's text in paragraphs: a template's « **ARTICLE 1** » is a
 * heading, never its asterisks read as they are (Sacha, 17/12/2026). */
export function contractParagraphs(
  text: string,
): Array<{ text: string; heading: boolean }> {
  return text
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => {
      const heading = /^\*\*[^*]+\*\*$/.test(p);
      return { text: p.replace(/\*\*/g, ""), heading };
    });
}

/** What still blocks the contract, said FIRST, each with where it is fixed:
 * « À compléter » above a long text said nothing of what nor where (Sacha,
 * 17/12/2026). */
export function MissingValues({
  fields,
  sourceOf,
  fix,
}: {
  fields: AgreementField[];
  sourceOf: (field: AgreementField) => string | null;
  fix?: (field: AgreementField) => ValueFix;
}) {
  if (fields.length === 0) return null;
  const t = fr.legalDemarches.cards;
  return (
    <ToneCallout tone="warning" as="div" className="m-4">
      <span className="flex flex-col gap-1">
        {fields.map((field) => {
          const target = fix?.(field);
          return (
            <span
              key={field.id}
              className="flex flex-wrap items-center gap-x-2"
            >
              <span>{t.missingValue(field.label, sourceOf(field))}</span>
              {field.nameTitle && (
                <NameTitleButton {...field.nameTitle} named={false} />
              )}
              {target && (
                <ViewLink
                  href={target.href}
                  className="font-medium underline underline-offset-4"
                >
                  {target.label}
                </ViewLink>
              )}
            </span>
          );
        })}
      </span>
    </ToneCallout>
  );
}

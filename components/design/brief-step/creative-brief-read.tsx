import { FactRow, FactRows } from "@/components/ui/fact-row";
import { designSteps } from "@/lib/i18n/fr/design-steps";

import { ReferencePictures, type BriefReference } from "./creative-references";
import type { BriefTopic } from "./creative-topic-row";

const fr = { designSteps };

const t = fr.designSteps.creativeBrief;

/**
 * The Brief créatif to read, one line per topic said, the references as
 * pictures after the intention and the tone. `flush`: against the frame of
 * its document (« Brief créatif · V1 »).
 */
export function CreativeBriefRead({
  topics,
  references,
  flush = false,
}: {
  topics: BriefTopic[];
  references: BriefReference[];
  flush?: boolean;
}) {
  const said = topics.filter((x) => x.value);
  if (said.length === 0 && references.length === 0) return null;
  const row = (x: BriefTopic) => (
    <FactRow
      key={x.topic}
      label={t.labels[x.topic]}
      value={<span className="whitespace-pre-line">{x.value}</span>}
    />
  );
  return (
    <FactRows className={flush ? "rounded-none border-0" : undefined}>
      {said.filter((x) => x.required).map(row)}
      {references.length > 0 && (
        <FactRow
          label={t.labels.refs}
          value={<ReferencePictures references={references} />}
        />
      )}
      {said.filter((x) => !x.required).map(row)}
    </FactRows>
  );
}

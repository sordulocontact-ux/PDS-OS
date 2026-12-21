import {
  BriefSheet,
  type SheetItem,
} from "@/components/ui/brief-sheet/brief-sheet";
import { talkWords } from "@/lib/i18n/fr/brief-talk";
import type { BriefData } from "@/lib/marketing/strategy/brief-data";
import { decidedFacts } from "@/lib/marketing/strategy/brief-talk";

const fr = { talkWords };
const w = fr.talkWords;

/**
 * The Brief de sortie read back (proto brief-questions, version 13; Ibé
 * 09/12, D3): the shared BriefSheet — the release and the money large,
 * what the release puts forward, whom it speaks to and what matters most,
 * then what the Cadrage decided. In the thread (`onOpen`: the two fields
 * open their question) and in the document the direction reads.
 */
export function MarketingSheet({
  brief,
  cover,
  name,
  onOpen,
  onEdit,
  framed,
}: {
  brief: BriefData;
  cover: React.ReactNode;
  name: string;
  onOpen?: (key: string) => void;
  onEdit?: () => void;
  framed?: boolean;
}) {
  const facts = decidedFacts(brief);
  const fact = (key: string): SheetItem | null => {
    const f = facts.find((x) => x.key === key);
    return f ? { key, label: f.topic, text: f.text, fixed: true } : null;
  };
  const asked = (key: "positioning" | "audiences", text: string | null) => ({
    key,
    label: w.marketing.topics[key],
    text,
    empty: text ? null : { text: w.panel.toAnswer, missing: Boolean(onOpen) },
  });
  const known = (items: Array<SheetItem | null>) =>
    items.filter((x): x is SheetItem => x !== null);
  const release = fact("release");
  return (
    <BriefSheet
      cover={cover}
      kind={w.marketing.kind([])}
      name={name}
      essentials={known([
        release && !release.text?.includes(" ; ") ? release : null,
        fact("money"),
      ])}
      lead={asked("positioning", brief.positioning?.value ?? null)}
      pair={known([asked("audiences", brief.audience.value), fact("priority")])}
      columns={[
        known([release?.text?.includes(" ; ") ? release : null]),
        known([fact("objective"), fact("kpis")]),
      ]
        .filter((items) => items.length > 0)
        .map((items, i) => ({
          title: i === 0 ? w.marketing.decidedTitle : null,
          items,
        }))}
      onOpen={onOpen}
      onEdit={onEdit}
      framed={framed}
    />
  );
}

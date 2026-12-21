import {
  BriefSheet,
  type SheetItem,
  type SheetPerson,
} from "@/components/ui/brief-sheet/brief-sheet";
import type { TalkQuestion } from "@/lib/brief-talk/types";
import {
  fieldOf,
  type BriefField,
  type BriefFieldKey,
  type BriefModel,
} from "@/lib/framing/brief-form";
import { talkWords } from "@/lib/i18n/fr/brief-talk";
import { framingBrief } from "@/lib/i18n/fr/framing-brief";

const fr = { talkWords, framingBrief };
const w = fr.talkWords;

/**
 * The Brief de cadrage read back (proto brief-questions, version 13; Ibé
 * 09/12, D3): the shared BriefSheet filled from the model — the release
 * and the money large, the aim, the success and what matters most, what
 * to make and the dates to avoid in bullets, the team. In the thread
 * (`questions`, `onOpen`: a line opens its question, what is missing says
 * « À répondre »), and for the direction, a version read as sent.
 */
export function FramingSheet({
  model,
  questions,
  cover,
  kind,
  name,
  onOpen,
  onEdit,
  framed,
}: {
  model: BriefModel;
  questions?: TalkQuestion[];
  cover: React.ReactNode;
  kind: string;
  name: string;
  onOpen?: (key: string) => void;
  onEdit?: () => void;
  framed?: boolean;
}) {
  const topics = w.framing.topics;
  const item = (key: BriefFieldKey): SheetItem => {
    const f = fieldOf(model, key);
    const q = questions?.find((x) => x.key === key);
    const none = q?.value?.kind === "none";
    const text = f?.value ?? (none ? (q?.text ?? null) : null);
    return {
      key,
      label: topics[key as keyof typeof topics] ?? f?.label ?? key,
      text,
      items: text ? itemsOf(key, f, q) : null,
      empty: text
        ? null
        : f?.required
          ? {
              text: questions ? w.panel.toAnswer : fr.framingBrief.notProvided,
              missing: Boolean(questions),
            }
          : { text: w.panel.nothing, missing: false },
      fixed: !q,
    };
  };

  const person = (key: BriefFieldKey, role: string): SheetPerson | null => {
    const f = fieldOf(model, key);
    const q = questions?.find((x) => x.key === key);
    if (!f?.value && !(questions && q)) return null;
    return {
      key,
      name: f?.value ?? w.panel.toAnswer,
      role,
      openKey: q ? key : undefined,
      empty: !f?.value,
    };
  };
  const people = [
    person("owner", w.framing.owner),
    person("creative_direction", topics.creative_direction),
    person("engineers", topics.engineers),
  ].filter((p): p is SheetPerson => p !== null);

  return (
    <BriefSheet
      cover={cover}
      kind={kind}
      name={name}
      essentials={[item("target_date"), item("budget_envelope")]}
      lead={item("objective")}
      pair={[item("success_criteria"), item("main_priority")]}
      columns={[
        { items: [item("needs")] },
        { items: [item("calendar_constraints"), item("deadlines")] },
      ]}
      team={{ title: w.framing.team, people }}
      onOpen={onOpen}
      onEdit={onEdit}
      framed={framed}
    />
  );
}

/** One bullet per thing, from the lists themselves: the needs chosen, the
 * question's items; a version read as sent only keeps its words (the
 * needs joined by commas, the rest by « ; »). */
function itemsOf(
  key: BriefFieldKey,
  f: BriefField | null,
  q: TalkQuestion | undefined,
): string[] | null {
  if (f?.editor.kind === "needs") return f.editor.chosen.map((c) => c.label);
  if (q?.items) return q.items;
  const sep = key === "needs" ? ", " : " ; ";
  const list = (f?.value ?? "").split(sep).filter(Boolean);
  return list.length > 1 ? list : null;
}

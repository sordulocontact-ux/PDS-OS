import { FactRow, FactRows } from "@/components/ui/fact-row";
import type { SheetFieldView } from "@/lib/design/sheet-model";

/**
 * The Fiche to read: one line per field that says something, its source in
 * an ⓘ. `flush`: against the frame of its document (« Fiche · Clip · V1 »).
 */
export function SheetRead({
  fields,
  flush = false,
}: {
  fields: SheetFieldView[];
  flush?: boolean;
}) {
  const written = fields.filter((f) => f.text);
  if (written.length === 0) return null;
  return (
    <FactRows className={flush ? "rounded-none border-0" : undefined}>
      {written.map((f) => (
        <FactRow
          key={f.key}
          label={f.label}
          value={<span className="whitespace-pre-line">{f.text}</span>}
          source={f.source}
        />
      ))}
    </FactRows>
  );
}

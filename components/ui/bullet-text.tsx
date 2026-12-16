import { bulletItems } from "@/components/ui/bullet-items";

/**
 * A text value of a brief's card: several elements (lines, or « ; »
 * between them) as a bulleted list, a text in one piece as it is
 * (`bulletItems`). Spans with list roles, not `ul`: a card may be a
 * button, which only holds phrasing content.
 */
export function BulletText({ text }: { text: string }) {
  const items = bulletItems(text);
  if (!items) return text;
  return (
    <span role="list" className="flex flex-col gap-1">
      {items.map((item, i) => (
        <span key={`${i}-${item}`} role="listitem" className="flex gap-2">
          <span
            aria-hidden
            className="mt-[0.6em] size-1 shrink-0 rounded-full bg-[color:var(--text-secondary)]"
          />
          <span className="min-w-0">{item}</span>
        </span>
      ))}
    </span>
  );
}

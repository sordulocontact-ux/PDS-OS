import { journeyTodos } from "@/lib/i18n/fr/journey-todos";

const fr = { journeyTodos };

export type StepTodo = {
  key: string;
  node: React.ReactNode;
  // A card of its own already (the thread with the engineer): not framed
  // again.
  bare?: boolean;
};

/**
 * The viewer's gestures at the head of a step, in the order they matter
 * (audit Master et Distribution du 04/12/2026, M-B1: three gestures of the
 * owner at the Mixage — a closed package, the engineer's question, a rate —
 * read without « À vous » nor order). Each one a card framed in the
 * selection colour, its own title and button inside; « 3 choses à faire »
 * above them when there are several. One gesture: its card alone.
 */
export function StepTodos({ items }: { items: StepTodo[] }) {
  if (items.length === 0) return null;
  return (
    <div className="flex flex-col gap-3">
      {items.length > 1 && (
        <h2 className="text-body-lg font-semibold">
          {fr.journeyTodos.count(items.length)}
        </h2>
      )}
      {items.map((item) =>
        item.bare ? (
          <div key={item.key} className="min-w-0">
            {item.node}
          </div>
        ) : (
          <div
            key={item.key}
            className="flex min-w-0 flex-col gap-3 rounded-xl border border-[color:var(--selection)] bg-card p-4"
          >
            {item.node}
          </div>
        ),
      )}
    </div>
  );
}

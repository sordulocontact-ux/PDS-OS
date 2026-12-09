/** A form opened in place in a step (« Signaler un blocage », « Noter une
 * information »): a card on the soft background, its title above. `bare`:
 * the form alone, in a modal that already says its title (the module
 * header's « ⋯ », StepTools). */
export function ToolCard({
  title,
  bare = false,
  children,
}: {
  title: string;
  bare?: boolean;
  children: React.ReactNode;
}) {
  if (bare) return <div className="flex flex-col gap-4">{children}</div>;
  return (
    <section className="flex flex-col gap-4 rounded-xl border border-[color:var(--border-hairline)] bg-[var(--surface-soft)] p-4">
      <h3 className="text-body-md font-semibold">{title}</h3>
      {children}
    </section>
  );
}

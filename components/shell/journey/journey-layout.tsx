/**
 * The layout of every module page with a journey (docs/VISION-UX.md § 4).
 *
 * `frieze` (Sacha 03/12/2026, « étends la frise partout » 04/12/2026), the
 * pattern of every module: like a deal's page, the page's head (its title
 * with « Qui fait quoi » on its right, the module's facts, then the
 * attention chips), the frieze of the module's points, then the open point
 * alone, full width, without a card. No « Parcours » column; on a phone the
 * same order, the frieze scrolling in its own box (StepFrieze).
 *
 * `spine`: the former layout (proto « Mise en page des modules », Sacha
 * 10/11/2026), kept for the Cadrage until it is redone: the journey on the
 * left, full height, the head and the step on its right.
 *
 * The trail stays in the page's top bar: the head's ModuleHeader positions
 * it there, so nothing here is a positioned box (no `relative`).
 */
export function JourneyLayout({
  head,
  frieze,
  spine,
  children,
}: {
  head: React.ReactNode;
  children: React.ReactNode;
} & (
  | { frieze: React.ReactNode; spine?: never }
  | { spine: React.ReactNode; frieze?: never }
)) {
  if (spine === undefined)
    return (
      <div className="flex min-w-0 flex-col gap-6">
        <div className="flex min-w-0 flex-col gap-5">{head}</div>
        {frieze}
        <div className="flex min-w-0 flex-col gap-5">{children}</div>
      </div>
    );
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-y-6 [grid-template-areas:'head'_'spine'_'body'] min-[900px]:grid-cols-[240px_minmax(0,1fr)] min-[900px]:grid-rows-[auto_1fr] min-[900px]:gap-x-6 min-[900px]:[grid-template-areas:'spine_head'_'spine_body'] xl:grid-cols-[272px_minmax(0,1fr)] xl:gap-x-8">
      <div className="flex min-w-0 flex-col gap-5 [grid-area:head]">{head}</div>
      <div className="min-w-0 self-stretch [grid-area:spine]">{spine}</div>
      <div className="min-w-0 [grid-area:body]">{children}</div>
    </div>
  );
}

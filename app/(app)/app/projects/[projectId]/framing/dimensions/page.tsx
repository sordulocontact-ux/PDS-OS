import { redirect } from "next/navigation";

import { routes } from "@/lib/auth/redirects";

const first = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] : value;

/**
 * « Les 6 dimensions » left the screen on 04/12/2026 (proto
 * « cadrage-simple.html »: the Brief de cadrage is the form, their rows
 * stay in base). Its links (notifications, e-mails, Travail) land on the
 * Brief, the question asked (`?q=`, `?line=`) opened on its line.
 */
export default async function FramingDimensionsPage({
  params,
  searchParams,
}: PageProps<"/app/projects/[projectId]/framing/dimensions">) {
  const [{ projectId }, sp] = await Promise.all([params, searchParams]);
  const key = first(sp.q) ?? first(sp.line) ?? null;
  redirect(
    key
      ? routes.projectFramingQuestion(projectId, "", key)
      : routes.projectFramingStep(projectId, "brief"),
  );
}

import { redirect } from "next/navigation";

import { routes } from "@/lib/auth/redirects";

/** An old address of the Marketing (03/12/2026): it leads to the Marketing by action. */
export default async function Page({
  params,
  searchParams,
}: PageProps<"/app/projects/[projectId]/strategy/release-plan">) {
  const [{ projectId }, query] = await Promise.all([params, searchParams]);
  void query;
  redirect(routes.projectMarketingStrategy(projectId, "brief"));
}

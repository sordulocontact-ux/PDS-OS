import { redirect } from "next/navigation";

import { routes } from "@/lib/auth/redirects";

/** An old address of the Marketing (03/12/2026): it leads to the Marketing by action. */
export default async function Page({
  params,
  searchParams,
}: PageProps<"/app/projects/[projectId]/design/brief">) {
  const [{ projectId }, query] = await Promise.all([params, searchParams]);
  void query;
  const v = typeof query.v === "string" ? `&v=${query.v}` : "";
  redirect(`${routes.projectMarketingCreative(projectId, "brief")}${v}`);
}

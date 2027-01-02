import { getAccess } from "@/lib/auth/dal";
import { fr } from "@/lib/i18n/fr";
import { loadMarketingActions } from "@/lib/marketing/actions/load";
import { actionName } from "@/lib/marketing/actions/types";
import { marketingPlanHtml } from "@/lib/marketing/plan/pdf-html";
import { loadBriefData } from "@/lib/marketing/strategy/brief-data";
import { htmlToPdf } from "@/lib/pdf/render";
import { strategyStepData } from "@/lib/strategy/step-data";

// Starting a browser and printing takes a few seconds, more on a cold start.
export const maxDuration = 60;

/** The Brief de sortie and its rétroplanning as a PDF file (the export
 * that replaces the Plan de sortie's generator), read with the viewer's
 * session (RLS). */
export async function GET(
  _request: Request,
  { params }: RouteContext<"/api/projects/[projectId]/marketing-plan">,
) {
  const access = await getAccess();
  if (access.state !== "approved")
    return Response.json({ ok: false, error: "unauthorized" }, { status: 401 });
  const { projectId } = await params;
  const ctx = await strategyStepData(projectId);
  if (!ctx)
    return Response.json({ ok: false, error: "not_found" }, { status: 404 });
  const [brief, actions] = await Promise.all([
    loadBriefData(projectId, ctx),
    loadMarketingActions(projectId),
  ]);
  let pdf: Uint8Array;
  try {
    // A pushed title's action says which title it is for.
    const lines = actions.map((a) => ({ ...a, name: actionName(a) }));
    pdf = await htmlToPdf(marketingPlanHtml(ctx.project.title, brief, lines));
  } catch (error) {
    console.error("[marketing-plan] pdf failed:", error);
    return Response.json({ ok: false, error: "pdf_failed" }, { status: 500 });
  }
  const name = fr.marketingStrategy.pdf.fileName(ctx.project.title);
  return new Response(
    new Blob([pdf as BlobPart], { type: "application/pdf" }),
    {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="brief.pdf"; filename*=UTF-8''${encodeURIComponent(name)}`,
        "Cache-Control": "private, no-store",
      },
    },
  );
}

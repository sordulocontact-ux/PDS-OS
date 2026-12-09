import { SonsConfirmationView } from "@/components/legal/sons/sons-confirmation";
import { SonsQuestions } from "@/components/legal/sons/sons-questions";
import {
  loadSonCovers,
  loadSonsConfirmation,
} from "@/lib/legal/confirmation/sons-queries";
import { loadSonsForm } from "@/lib/legal/intake/sons-queries";

/** « Questions sur les sons » once read (behind SonsLoading: the frieze
 * shows at once, the cards when their data is there). */
export async function SonsQuestionsLoaded({
  projectId,
}: {
  projectId: string;
}) {
  const form = await loadSonsForm(projectId);
  const covers = await loadSonCovers(form.sons.map((son) => son.masterId));
  return <SonsQuestions projectId={projectId} form={form} covers={covers} />;
}

/** The Confirmation once read (behind SonsLoading). */
export async function SonsConfirmationLoaded({
  projectId,
}: {
  projectId: string;
}) {
  return (
    <SonsConfirmationView
      projectId={projectId}
      view={await loadSonsConfirmation(projectId)}
    />
  );
}

// A task « tied to no workflow »: nothing in a journey carries it (a task of a
// call's report, of the old board). The home, the Travail and the Calendrier
// list it as is; only these may be moved by a drag in the Calendrier. One
// definition, read by `loadMyTodo` and by the Calendrier's move.

/** The columns that tie a task to a workflow (select them with the task). */
export const TASK_LINK_COLUMNS =
  "legal_plan_item_id, master_question_id, deliverable_id, activation_id, strategy_recommendations(id), design_version_id, strategy_reserve_id, design_decision_id";

type TaskLinks = {
  legal_plan_item_id: string | null;
  master_question_id: string | null;
  deliverable_id: string | null;
  activation_id: string | null;
  strategy_recommendations: unknown[];
  design_version_id: string | null;
  strategy_reserve_id: string | null;
  design_decision_id: string | null;
};

export function isFreeTask(task: TaskLinks): boolean {
  return (
    !task.legal_plan_item_id &&
    !task.master_question_id &&
    !task.deliverable_id &&
    !task.activation_id &&
    !task.design_version_id &&
    !task.strategy_reserve_id &&
    !task.design_decision_id &&
    task.strategy_recommendations.length === 0
  );
}

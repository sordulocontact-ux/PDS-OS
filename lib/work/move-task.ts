import "server-only";

import { revalidatePath } from "next/cache";

import type { Access } from "@/lib/auth/access";
import { routes } from "@/lib/auth/redirects";
import type { MoveResult } from "@/lib/calendar/move";
import { TASK_LINK_COLUMNS, isFreeTask } from "@/lib/insights/free-task";
import { createClient } from "@/lib/supabase/server";

/**
 * A task dragged in the Calendrier: its due date, nothing else. Only the
 * viewer's own, still to do, and tied to no workflow (the journeys carry the
 * others and their dates command them). RLS writes again (the assignee ticks
 * and re-dates their task: `tasks_update_owner_or_assignee`).
 */
export async function moveTask(
  access: Access,
  taskId: string,
  day: string,
): Promise<MoveResult> {
  const supabase = await createClient();
  const { data: task, error } = await supabase
    .from("tasks")
    .select(
      `id, project_id, status, assignee_person_id, ${TASK_LINK_COLUMNS}` as const,
    )
    .eq("id", taskId)
    .maybeSingle();
  if (error) {
    console.error("moveTask:", error.message);
    return { ok: false, error: "failed" };
  }
  if (!task) return { ok: false, error: "not_found" };
  if (
    access.personId === null ||
    task.assignee_person_id !== access.personId ||
    !isFreeTask(task)
  )
    return { ok: false, error: "forbidden" };
  if (task.status !== "todo") return { ok: false, error: "closed" };

  const { data: moved, error: writeError } = await supabase
    .from("tasks")
    .update({ due_date: day })
    .eq("id", taskId)
    .eq("status", "todo")
    .select("id");
  if (writeError) {
    console.error("moveTask:", writeError.message);
    return { ok: false, error: "failed" };
  }
  if (moved.length === 0) return { ok: false, error: "forbidden" };
  revalidatePath(routes.project(task.project_id), "layout");
  revalidatePath(routes.work);
  return { ok: true, googleFailed: false };
}

"use server";

import { getAccess } from "@/lib/auth/dal";
import { routes } from "@/lib/auth/redirects";
import { planCall } from "@/lib/calls/plan-call";
import { desktop } from "@/lib/i18n/fr/desktop";
import { createClient } from "@/lib/supabase/server";

/**
 * The calls a meeting recorded by the Mac app can go to (desktop/), and the
 * meeting it creates when none fits. Everything runs with the user's session:
 * the recording itself is saved by the same takes and pieces as the browser's.
 */

export type DesktopCall = {
  id: string;
  title: string;
  projectTitle: string | null;
  href: string;
};

type Result<T> = { ok: true } & T;
type Failure = { ok: false; error: "unauthorized" | "save_failed" };

// A call is offered from this long before its start…
const BEFORE_MS = 30 * 60_000;
// …to this long after its end (a call that runs late).
const AFTER_MS = 30 * 60_000;
// The length of a call without an end, and of a meeting created here.
const DEFAULT_MS = 60 * 60_000;

async function session() {
  const access = await getAccess();
  if (access.state !== "approved" || !access.organizationId) return null;
  return { access, supabase: await createClient() };
}

/** Calls of mine to record now, nearest to now first. */
export async function desktopCalls(): Promise<
  Result<{ calls: DesktopCall[] }> | Failure
> {
  const s = await session();
  if (!s) return { ok: false, error: "unauthorized" };
  const now = Date.now();
  const { data, error } = await s.supabase
    .from("calls")
    .select(
      "id, title, occurred_at, ends_at, project_id, project:projects!calls_project_same_org(title)",
    )
    .is("audio_path", null)
    .lte("occurred_at", new Date(now + BEFORE_MS).toISOString())
    .gte("occurred_at", new Date(now - 12 * DEFAULT_MS).toISOString())
    .order("occurred_at", { ascending: false })
    .limit(20);
  if (error) return { ok: false, error: "save_failed" };

  const open = data.filter((call) => {
    const start = Date.parse(call.occurred_at);
    const end = call.ends_at ? Date.parse(call.ends_at) : start + DEFAULT_MS;
    return end + AFTER_MS >= now;
  });
  // Recording writes the call's audio: its owner only (as on its page).
  const owned = await Promise.all(
    open.map(async (call) => {
      const { data: owner } = await s.supabase.rpc("is_call_owner", {
        p_call_id: call.id,
      });
      return owner ? call : null;
    }),
  );
  const calls = owned
    .filter((call) => call !== null)
    .sort(
      (a, b) =>
        Math.abs(Date.parse(a.occurred_at) - now) -
        Math.abs(Date.parse(b.occurred_at) - now),
    )
    .map((call) => ({
      id: call.id,
      title: call.title,
      projectTitle: call.project?.title ?? null,
      href: call.project_id
        ? routes.projectCall(call.project_id, call.id)
        : routes.call(call.id),
    }));
  return { ok: true, calls };
}

const whenFormat = new Intl.DateTimeFormat("fr-FR", {
  timeZone: "Europe/Paris",
  day: "numeric",
  month: "long",
  hour: "2-digit",
  minute: "2-digit",
});

/** No planned call fits: an internal meeting starting now, to record. */
export async function startDesktopMeeting(): Promise<
  Result<{ call: DesktopCall }> | Failure
> {
  const s = await session();
  if (!s) return { ok: false, error: "unauthorized" };
  const start = new Date();
  // « 1 décembre à 14:05 »
  const title = desktop.recorder.meetingTitle(whenFormat.format(start));
  const form = new FormData();
  form.set("title", title);
  form.set("occurredAt", start.toISOString());
  form.set("endsAt", new Date(start.getTime() + DEFAULT_MS).toISOString());
  const planned = await planCall(s, form, null);
  if (!planned.ok) return { ok: false, error: "save_failed" };
  return {
    ok: true,
    call: {
      id: planned.id,
      title,
      projectTitle: null,
      href: routes.call(planned.id),
    },
  };
}

/**
 * A meeting created by the card (startDesktopMeeting) ends when its
 * recording is sent: its slot becomes the real one (« 10:51 – 10:54 »), not
 * the hour it was created with (Sacha 04/12/2026). Computed here, at least a
 * minute; the owner's session writes it, as any change of the slot (RLS).
 */
export async function endDesktopMeeting(
  callId: string,
): Promise<{ ok: true } | Failure> {
  const s = await session();
  if (!s) return { ok: false, error: "unauthorized" };
  const { data: call } = await s.supabase
    .from("calls")
    .select("occurred_at")
    .eq("id", callId)
    .maybeSingle();
  if (!call) return { ok: false, error: "save_failed" };
  const start = Date.parse(call.occurred_at);
  const end = Math.max(Date.now(), start + 60_000);
  const { error } = await s.supabase
    .from("calls")
    .update({
      ends_at: new Date(end).toISOString(),
      duration_minutes: Math.round((end - start) / 60_000),
    })
    .eq("id", callId);
  if (error) {
    console.error("[desktop] end meeting:", error.message);
    return { ok: false, error: "save_failed" };
  }
  return { ok: true };
}

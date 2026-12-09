"use client";

import { useEffect, useState } from "react";

import { TabBar } from "@/components/ui/tab-bar";
import { calls } from "@/lib/i18n/fr/calls";

const fr = { calls };

type Tab = "summary" | "transcript";

// #transcript (the Mac app, once a recording is sent) or a passage of it
// (#t-…, « Voir le passage ») opens the transcript.
const tabOfHash = (hash: string): Tab =>
  hash === "#transcript" || hash.startsWith("#t-") ? "transcript" : "summary";

/**
 * A recorded call in two tabs, as a Notion meeting note (Sacha 04/12/2026):
 * « Résumé » (decisions, actions, open points, agenda) and « Transcription »
 * at its full height. Without a transcript yet, the summary alone, no bar;
 * asked for on #transcript before it exists (the processing still runs), the
 * tab opens as soon as it arrives.
 */
export function CallTabs({
  summary,
  transcript,
}: {
  summary: React.ReactNode;
  // The transcript, once there.
  transcript: React.ReactNode | null;
}) {
  const t = fr.calls.page.tabs;
  const [tab, setTab] = useState<Tab>("summary");
  const ready = transcript !== null;

  useEffect(() => {
    const follow = () => {
      const wanted = tabOfHash(window.location.hash);
      if (wanted === "transcript" && !ready) return;
      setTab(wanted);
      // The tab or the passage it holds, brought into view.
      const hash = window.location.hash;
      if (wanted === "transcript")
        requestAnimationFrame(() =>
          document.getElementById(hash.slice(1))?.scrollIntoView(),
        );
    };
    follow();
    window.addEventListener("hashchange", follow);
    return () => window.removeEventListener("hashchange", follow);
  }, [ready]);

  if (!ready) return <div className="flex flex-col gap-6">{summary}</div>;

  return (
    <div id="transcript" className="flex scroll-mt-24 flex-col gap-6">
      <TabBar
        label={t.label}
        items={[
          {
            label: t.summary,
            current: tab === "summary",
            onSelect: () => setTab("summary"),
          },
          {
            label: t.transcript,
            current: tab === "transcript",
            onSelect: () => setTab("transcript"),
          },
        ]}
      />
      {tab === "summary" ? (
        <div className="flex flex-col gap-6">{summary}</div>
      ) : (
        transcript
      )}
    </div>
  );
}

"use client";

import { useState } from "react";

import { Field } from "@/components/auth/field";
import { FormMessage } from "@/components/auth/form-message";
import { PlatformConfirm } from "@/components/distribution/platforms/platform-confirm";
import { PlatformProblem } from "@/components/distribution/platforms/platform-problem";
import { IconXmark } from "nucleo-sharp-essential";

import { IconRefresh as IconArrowRotateClockwise } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { FactSourceHint } from "@/components/ui/fact-source-hint";
import { RowActions } from "@/components/ui/row-actions";
import { StatusDot } from "@/components/ui/status-dot";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { saveDistributionPlatform } from "@/lib/distribution/platforms-actions";
import { distribution } from "@/lib/i18n/fr/distribution";
import { distributionJourney } from "@/lib/i18n/fr/distribution-journey";
import { useDistributionRelease } from "@/components/distribution/frame/release-scope";
import { cn } from "@/lib/utils";

const fr = { distribution, distributionJourney };

const t = fr.distributionJourney.platforms;
const p = fr.distribution.platforms;

export type PlatformLine = {
  platform: string;
  name: string;
  extra: boolean;
  // The link saved, else the one the detection found (proposed).
  url: string | null;
  saved: boolean;
  // « Trouvé par la détection automatique le 05/12 ».
  source: string | null;
  verification: "unchecked" | "verified" | "unavailable";
  compliance: "unchecked" | "compliant" | "non_compliant";
  // « Vérifiée par Lina Haddad le 07/12, 16:22 ».
  by: string | null;
  // « Constatée le 07/12 · France » and its proof (DIST-005).
  seen: string | null;
  proof: { label: string; href: string | null } | null;
  // The number verified once this one is (for the toast).
  nextCount: number;
};

/**
 * One platform as a card (audit du 04/12/2026, lot 8, proto `ptOnline`):
 * its name and state, its link (opened in a new tab), where it comes from,
 * who verified it and what they saw behind ⓘ; « Coller le lien » while
 * none, « Tout est bon » (available and compliant, with the territory and
 * the proof, recette DIST-005) and « Il y a un problème » (what was seen,
 * and the anomaly it opens) on the card; « Revérifier » in its « ⋯ ».
 */
export function PlatformRow({
  projectId,
  line,
  canAct,
  organizationId,
  territory,
  members,
  ownerPersonId,
}: {
  projectId: string;
  line: PlatformLine;
  canAct: boolean;
  organizationId: string | null;
  // The territory typed last on another platform, proposed again.
  territory: string;
  members: Array<{ personId: string; name: string }>;
  ownerPersonId: string | null;
}) {
  const releaseId = useDistributionRelease();
  const [mode, setMode] = useState<
    "idle" | "link" | "problem" | "recheck" | "confirm"
  >("idle");
  const [linkError, setLinkError] = useState<string>();
  const reset = () => setMode("idle");
  const { pending, error, run } = useWriteSubmit(reset, t.linkSaved);
  const ask =
    line.verification === "unchecked" ||
    mode === "recheck" ||
    mode === "confirm";
  const linkToSave = line.saved ? "" : (line.url ?? "");

  const saveLink = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const url = String(
      new FormData(event.currentTarget).get("url") ?? "",
    ).trim();
    if (!/^https:\/\/\S+\.\S+$/.test(url)) return setLinkError(t.linkInvalid);
    setLinkError(undefined);
    run(
      () =>
        saveDistributionPlatform({
          projectId,
          releaseId,
          platform: line.platform as never,
          label: line.extra ? line.name : "",
          url,
          available: false,
        }),
      t.linkSaved,
    );
  };

  const state =
    line.verification === "verified"
      ? { tone: "success" as const, label: p.verifications.verified }
      : line.verification === "unavailable"
        ? { tone: "danger" as const, label: t.problemSaid }
        : line.url
          ? { tone: "action" as const, label: p.verifications.unchecked }
          : { tone: "neutral" as const, label: t.toFind };
  // Who verified, what they saw, where the link comes from: behind ⓘ.
  const hint = [
    line.extra ? t.extra : null,
    line.source,
    line.by,
    line.seen,
    line.verification === "verified" ? p.compliances[line.compliance] : null,
  ]
    .filter(Boolean)
    .join(" — ");
  const wide = mode !== "idle" && mode !== "recheck";
  return (
    <div
      className={cn(
        "flex min-w-0 flex-col gap-2 rounded-xl border border-[color:var(--border-hairline)] bg-card p-4",
        wide && "border-[color:var(--selection-border)] @md:col-span-2",
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="flex items-center gap-1">
          <b className="font-semibold">{line.name}</b>
          {hint && <FactSourceHint label={hint} />}
        </span>
        <span className="flex items-center gap-2">
          <StatusDot tone={state.tone} label={state.label} showLabel />
          {/* Verified: « Revérifier » waits in the card's « ⋯ ». */}
          {canAct && mode === "idle" && line.url && !ask && (
            <RowActions
              label={t.more}
              actions={[
                {
                  key: "recheck",
                  label: t.recheck,
                  icon: IconArrowRotateClockwise,
                  onSelect: () => setMode("recheck"),
                },
              ]}
            />
          )}
        </span>
      </div>
      {line.url ? (
        <a
          href={line.url}
          target="_blank"
          rel="noreferrer"
          className="truncate text-body-sm text-[color:var(--text-secondary)] underline-offset-2 hover:underline"
        >
          {line.url.replace(/^https:\/\//, "")}
        </a>
      ) : null}
      {line.proof?.href && (
        <a
          href={line.proof.href}
          target="_blank"
          rel="noreferrer"
          className="text-caption text-[color:var(--text-secondary)] underline underline-offset-2"
        >
          {line.proof.label}
        </a>
      )}
      {canAct &&
        (mode === "idle" || mode === "recheck") &&
        (!line.url || ask) && (
          <div className="mt-auto flex flex-wrap items-center gap-2 pt-1">
            {!line.url ? (
              <Button
                size="sm"
                variant="outline"
                onClick={() => setMode("link")}
              >
                {t.pasteLink}
              </Button>
            ) : ask ? (
              <>
                <Button size="sm" onClick={() => setMode("confirm")}>
                  {t.allGood}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setMode("problem")}
                >
                  {t.problem}
                </Button>
                {mode === "recheck" && (
                  <RowActions
                    label={t.more}
                    actions={[
                      {
                        key: "cancel",
                        label: t.cancel,
                        icon: IconXmark,
                        onSelect: reset,
                      },
                    ]}
                  />
                )}
              </>
            ) : null}
          </div>
        )}
      {mode === "confirm" && (
        <PlatformConfirm
          projectId={projectId}
          organizationId={organizationId}
          platform={line.platform}
          name={line.name}
          url={linkToSave}
          territory={territory}
          done={t.verified(line.name, line.nextCount)}
          onCancel={reset}
        />
      )}
      {mode === "link" && (
        <form noValidate onSubmit={saveLink} className="flex flex-col gap-2">
          <Field
            name="url"
            type="url"
            label={t.linkLabel}
            required
            placeholder="https://…"
            hint={t.linkHint}
            error={linkError}
            autoFocus
          />
          <div className="flex justify-end gap-2">
            <Button type="button" size="sm" variant="outline" onClick={reset}>
              {t.cancel}
            </Button>
            <Button type="submit" size="sm" disabled={pending}>
              {t.save}
            </Button>
          </div>
        </form>
      )}
      {mode === "problem" && (
        <PlatformProblem
          projectId={projectId}
          platform={line.platform}
          name={line.name}
          url={linkToSave}
          members={members}
          ownerPersonId={ownerPersonId}
          onCancel={reset}
        />
      )}
      {mode === "idle" && error && (
        <FormMessage kind="error">{error}</FormMessage>
      )}
    </div>
  );
}

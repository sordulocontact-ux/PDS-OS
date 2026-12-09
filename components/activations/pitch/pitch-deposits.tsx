import { IconUnorderedList } from "nucleo-sharp-essential";

import { PersonCard } from "@/components/legal/sons/person-card";
import { ButtonRoll, buttonVariants } from "@/components/ui/button";
import { FactCards } from "@/components/ui/fact-card";
import { StatusBadge } from "@/components/ui/status-badge";
import { ViewLink } from "@/components/ui/view-link";
import { curatorOpen, depositState } from "@/lib/activations/pitch/model";
import type { PitchView } from "@/lib/activations/pitch/queries";
import { routes } from "@/lib/auth/redirects";
import { activationPitch } from "@/lib/i18n/fr/activation-pitch";
import { formatShortDay } from "@/lib/utils/day";

import {
  ClosePitchDepositsButton,
  CuratorButtons,
  PlatformDepositButtons,
} from "./pitch-deposit-buttons";

const fr = { activationPitch };

const t = fr.activationPitch;
const short = (d: string) => formatShortDay(d, { bare: true });

/**
 * « Déposer les pitchs » (Sacha, 07/12/2026, proto ptLancer): one card per
 * platform — where to deposit and before when, « Copier le pitch » and
 * « Pitch déposé », « Déposé le … », « Trop tard depuis le … », locked while
 * the title is not deposited at the distributor — then one card per curator
 * (from the release day only), then « Clore les dépôts ».
 */
export function PitchDeposits({
  projectId,
  activationId,
  view,
  releaseDate,
  today,
  canAct,
  canPitch,
  emailOn,
  closed,
}: {
  projectId: string;
  activationId: string;
  view: PitchView;
  releaseDate: string | null;
  today: string;
  // The owner, while the deposits are open.
  canAct: boolean;
  // The owner, until the action is closed: a curator is pitched from the
  // release day, the platforms' deposits may be closed before.
  canPitch: boolean;
  // PDS OS sends e-mails (SMTP configured).
  emailOn: boolean;
  // « Clore les dépôts » done: a platform not deposited says so.
  closed: boolean;
}) {
  const ids = { projectId, activationId };
  const pitch = view.text?.body ?? "";
  const out = curatorOpen(releaseDate, today);
  const curatorBody = view.listenUrl
    ? `${pitch}\n\n${t.deposit.listen(view.listenUrl)}`
    : pitch;
  return (
    <div className="flex flex-col gap-5">
      {view.platforms.length > 0 && (
        <section className="flex flex-col gap-3">
          <h3 className="font-semibold">{t.prepare.platforms}</h3>
          <FactCards>
            {view.platforms.map((p) => {
              const open = depositState({
                platform: p.platform,
                depositedAt: p.depositedAt,
                releaseDate,
                today,
                titleDeposited: view.titleDeposited,
              });
              // Deposits closed: never an empty card (07/12/2026).
              const s =
                closed && open.kind !== "done"
                  ? ({ kind: "missed" } as const)
                  : open;
              return (
                <PersonCard
                  key={p.platform}
                  name={t.platforms[p.platform]}
                  icon={<IconUnorderedList />}
                  sub={`${t.how[p.platform]}${s.kind === "open" && s.before ? t.deposit.before(short(s.before)) : ""}`}
                  aside={
                    s.kind === "done" ? (
                      <StatusBadge tone="success">
                        {t.deposit.done(short(s.on))}
                      </StatusBadge>
                    ) : s.kind === "late" ? (
                      <StatusBadge tone="neutral">
                        {t.deposit.late(short(s.since))}
                      </StatusBadge>
                    ) : s.kind === "missed" ? (
                      <StatusBadge tone="neutral">
                        {t.deposit.notDeposited}
                      </StatusBadge>
                    ) : undefined
                  }
                  text={s.kind === "locked" ? t.deposit.locked : undefined}
                  note={
                    s.kind === "locked" ? (
                      <ViewLink
                        href={routes.projectReleaseTracking(projectId)}
                        className={buttonVariants({ variant: "outline", size: "sm", className: "self-start" })}
                      >
                        <ButtonRoll>{t.deposit.toDistribution}</ButtonRoll>
                      </ViewLink>
                    ) : s.kind === "open" && canAct ? (
                      <PlatformDepositButtons
                        ids={ids}
                        platform={p.platform}
                        pitch={pitch}
                      />
                    ) : undefined
                  }
                />
              );
            })}
          </FactCards>
        </section>
      )}
      {view.curators.length > 0 && (
        <section className="flex flex-col gap-3">
          <h3 className="font-semibold">{t.prepare.curators}</h3>
          <FactCards>
            {view.curators.map((c) => (
              <PersonCard
                key={c.targetId}
                name={c.name}
                sub={c.email}
                aside={
                  c.sentOn || c.repliedAt ? (
                    <StatusBadge tone="success">
                      {c.repliedAt
                        ? t.deposit.replied
                        : t.deposit.sent(short(c.sentOn ?? ""))}
                    </StatusBadge>
                  ) : undefined
                }
                text={
                  !out && releaseDate && !c.sentOn
                    ? t.deposit.fromRelease(short(releaseDate))
                    : undefined
                }
                note={
                  canPitch && out && !c.repliedAt ? (
                    <CuratorButtons
                      ids={ids}
                      targetId={c.targetId}
                      name={c.name}
                      hasEmail={emailOn && Boolean(c.email)}
                      body={curatorBody}
                      sent={Boolean(c.sentOn)}
                    />
                  ) : undefined
                }
              />
            ))}
          </FactCards>
        </section>
      )}
      {canAct && <ClosePitchDepositsButton ids={ids} />}
    </div>
  );
}

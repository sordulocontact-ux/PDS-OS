import { EngineerThreadSection } from "@/components/master-workflow/engineer-thread-section";
import { PackagePreview } from "@/components/master-workflow/package-preview";
import { TitlesCallout } from "@/components/master-workflow/shared/titles-callout";
import { BlockerCallout } from "@/components/ui/blocker-callout";
import { FactRow, FactRows } from "@/components/ui/fact-row";
import { ToneCallout } from "@/components/ui/tone-callout";
import { VersionCard } from "@/components/ui/version-card";
import { invoices } from "@/lib/i18n/fr/invoices";
import { masterWorkflow } from "@/lib/i18n/fr/master-workflow";
import { masterInHouse } from "@/lib/i18n/fr/master-inhouse";
import { masterRound } from "@/lib/i18n/fr/master-round";
import { loadEngineerMessages } from "@/lib/master-workflow/engineer-thread";
import type { RoundStepView } from "@/lib/master-workflow/round-step";
import { masterStepHref } from "@/lib/ui/master-steps";
import { formatDay, formatShortDay, formatShortInstant } from "@/lib/utils/day";

import { LinkPanel } from "./link-panel";
import { RoundAside } from "./round-aside";
import { AssignRound } from "./assign-round";
import { InHouseDeposit } from "./inhouse-deposit";
import { RateBlock } from "./rate-block";
import { RoundVersions } from "./round-versions";
import { SendForm } from "./send-form";

const fr = { invoices, masterRound, masterInHouse, masterWorkflow };

const t = fr.masterRound;
const caption =
  "text-[length:var(--type-caption)] text-[color:var(--text-secondary)]";

/**
 * The Mixage or the Mastering step (proto `master-v2.html`): before the
 * sending, what is ready, the package exactly as the engineer will get it,
 * the e-mail to write and « Envoyer à … »; once sent, the versions with
 * their feedback and decision, the rate, the private link and the thread
 * with the engineer. With a lead (the validator's decision at the head of
 * the step, RoundLead), the rest — older versions apart — folds under one
 * line (lot 4 of Ibé's feedback). A question of the engineer the owner
 * has to answer (the journey's « À vous : répondre à Karim ») heads the
 * step, before the versions and the rate (audit of 29/11/2026, 21).
 */
export async function RoundStep({
  round,
  viewerIsOwner,
  projectTitle,
  leadIds,
  threadInLead = false,
  closedInLead = false,
}: {
  round: RoundStepView;
  viewerIsOwner: boolean;
  projectTitle: string;
  leadIds?: ReadonlySet<string>;
  // The thread heads the page already (RoundStepPage's lead): not again.
  threadInLead?: boolean;
  // The closed package heads the page already (RoundStepPage's todos, M-B1):
  // not again below.
  closedInLead?: boolean;
}) {
  const { view, stage, link, inHouse } = round;
  const engineer =
    view.engineer?.name ?? link?.contactName ?? inHouse?.name ?? "";
  if (stage === "mix" && round.notNeeded.length > 0 && view.titles.length === 0)
    return (
      <div className="flex flex-col gap-3">
        {round.notNeeded.map((n) => (
          <ToneCallout key={n.title} tone="success">
            {t.notNeeded(n.file, n.by, formatShortDay(n.at), null)}
          </ToneCallout>
        ))}
      </div>
    );
  const sent = link !== null || Boolean(inHouse?.assignedAt);
  // A title without its source is not in the package: it follows.
  const awaitedSources = view.titles.filter((x) => !x.source);
  const noStems = view.titles
    .filter((x) => x.source && x.stems === 0)
    .map((x) => x.title);
  const sameEngineer =
    stage === "mastering" &&
    (view.brief?.masteringSameEngineer === true || view.reusesMixLink);
  const { blockers } = round;
  // Every title has its final version: the step shows it, the rate, link
  // and thread wait in the anchored frame (Ibé, 04/11/2026: « que
  // l'essentiel sur la page du mix validé »).
  // PDS OS sends the e-mail itself: configured, and an address to write to.
  const mailed = round.emailEnabled && Boolean(view.engineer?.email);
  const messages = await loadEngineerMessages(view.projectId);
  // The journey's rule (« répondre à Karim »): an open message of this
  // stage, for the owner.
  const answerFirst =
    viewerIsOwner &&
    messages.some((m) => m.stage === stage && m.status === "open");
  const thread = threadInLead ? null : (
    <EngineerThreadSection
      view={view}
      messages={messages}
      isDirection={round.isDirection}
      direction={round.direction ?? fr.invoices.team.direction}
    />
  );
  // The follow-up (rate, link, exchanges) in the anchored frame (M-G9);
  // the in-house engineer's deposit is a gesture: it stays in the step.
  const deposit = sent && inHouse?.isViewer && inHouse.assignedAt && (
    <InHouseDeposit round={round} />
  );
  const followUp = (
    <>
      {sent && (
        <>
          {round.canSeeBudget && inHouse && (
            <FactRows>
              <FactRow
                label={fr.masterInHouse.inHouse}
                value={inHouse.name}
                source={fr.masterInHouse.budget}
              />
            </FactRows>
          )}
          {round.canSeeBudget && !inHouse && (
            <RateBlock
              projectId={view.projectId}
              engineer={engineer}
              rates={round.rates}
              canEdit={viewerIsOwner}
            />
          )}
        </>
      )}

      {link && !closedInLead && (
        <LinkPanel
          projectId={view.projectId}
          stage={stage}
          engineer={link.contactName}
          contactId={view.engineer?.id ?? null}
          email={view.engineer?.email ?? null}
          title={projectTitle}
          transmission={{
            id: link.id,
            continued: link.continued,
            linkSentAt: link.linkSentAt,
            openedAt: link.openedAt,
            revokedAt: link.revokedAt,
            revokeReason: link.revokeReason,
            expiresAt: link.expiresAt,
            daysLeft: link.daysLeft,
          }}
          page={round.page}
          mailed={mailed}
          canEdit={viewerIsOwner}
          canSeeLink={viewerIsOwner || round.isDirection}
        />
      )}
      {/* No exchange yet: no empty card (audit, « Aucun échange »). */}
      {!answerFirst && messages.length > 0 && thread}
    </>
  );
  const hasFollowUp =
    (sent && round.canSeeBudget) ||
    (link !== null && !closedInLead) ||
    (!answerFirst && thread !== null && messages.length > 0);
  const rest = (
    <>
      {!sent && (
        <>
          <BlockerCallout
            blockers={blockers}
            title={fr.masterWorkflow.mix.blockers.title}
          />
          {/* The card's line already says the rates stay internal. */}
          <PackagePreview view={view} />
          {view.reusesMixLink && engineer && (
            <p className={caption}>{t.dossier.sameLink(engineer)}</p>
          )}
        </>
      )}

      {sent &&
        (round.briefChangedSinceSent ||
          round.missingFromPackage.length > 0) && (
          <VersionCard
            title={t.package.title[stage]}
            meta={formatShortInstant(link!.createdAt)}
          >
            <PackagePreview view={view} />
          </VersionCard>
        )}

      {/* Another title not in the package: said here without alert nor
          gesture, sent again from its own page (audit du 29/11/2026). */}
      {sent && round.missingElsewhere.length > 0 && (
        <TitlesCallout
          text={t.send.missingElsewhere(
            engineer,
            round.missingElsewhere.map((x) => x.title),
          )}
          links={round.missingElsewhere.map((x) => ({
            key: x.id,
            href: `${masterStepHref(view.projectId, stage)}?titre=${x.id}`,
            label: t.send.openTitle(x.title),
          }))}
        />
      )}

      {sent && awaitedSources.length > 0 && (
        <TitlesCallout
          text={(stage === "mix" ? t.send.awaitedSources : t.send.awaitedMixes)(
            awaitedSources.map((x) => x.title),
          )}
          links={awaitedSources.map((x) => ({
            key: x.id,
            href: `${masterStepHref(view.projectId, stage === "mix" ? "source" : "mix")}?titre=${x.id}`,
            label: t.send.openTitle(x.title),
          }))}
        />
      )}

      {inHouse && !inHouse.assignedAt && (
        <>
          <p className={caption}>{fr.masterInHouse.note(inHouse.name)}</p>
          {viewerIsOwner && blockers.length === 0 && (
            <AssignRound
              projectId={view.projectId}
              stage={stage}
              name={inHouse.name}
            />
          )}
        </>
      )}
      {inHouse?.assignedAt && (
        <p className={caption}>
          {fr.masterInHouse.assignedLine(
            inHouse.name,
            formatShortDay(inHouse.assignedAt, { bare: true }),
            null,
          )}
        </p>
      )}
      {viewerIsOwner &&
        view.engineer &&
        (!sent ||
          round.briefChangedSinceSent ||
          round.missingFromPackage.length > 0) && (
          <>
            {sent && round.briefChangedSinceSent && (
              <ToneCallout tone="warning">
                {t.send.briefChanged(engineer)}
              </ToneCallout>
            )}
            {sent && round.missingFromPackage.length > 0 && (
              <ToneCallout tone="warning">
                {t.send.missing(engineer, round.missingFromPackage)}
              </ToneCallout>
            )}
            {blockers.length === 0 && (
              <SendForm
                projectId={view.projectId}
                stage={stage}
                engineer={view.engineer.name}
                label={
                  sent
                    ? t.send.resend
                    : sameEngineer
                      ? t.send.sameEngineer
                      : t.send.to(view.engineer.name)
                }
                done={
                  sent
                    ? t.send.resent
                    : mailed
                      ? t.email.sent(view.engineer.name)
                      : t.send.done(view.engineer.name)
                }
                withoutStems={stage === "mix" && noStems.length > 0}
                mail={
                  sent
                    ? null
                    : {
                        sends: mailed,
                        title: mailed
                          ? t.email.sendTitle
                          : t.email.declaredTitle,
                        line: mailed
                          ? t.email.sendLine(round.senderName)
                          : t.email.declaredLine,
                        to: view.engineer.email
                          ? `${view.engineer.name} <${view.engineer.email}>`
                          : `${view.engineer.name} · ${t.email.noEmail}`,
                        subject: t.email.subjectValue(projectTitle, stage),
                        defaultMessage: t.email.defaultMessage(
                          view.engineer.name,
                          projectTitle,
                          stage,
                        ),
                        added: view.reusesMixLink
                          ? t.email.addedSame
                          : t.email.added,
                        open: view.reusesMixLink
                          ? t.email.openSame
                          : t.email.openNew,
                        validity: t.email.linkValidity(
                          formatDay(round.linkUntil),
                        ),
                      }
                }
              />
            )}
          </>
        )}
    </>
  );
  return (
    <div className="flex flex-col gap-5">
      {answerFirst && thread}
      {stage === "mastering" && round.mixReady && engineer && (
        <ToneCallout tone="success">
          <b className="font-semibold">{t.mastering.ready}</b>{" "}
          {sameEngineer
            ? t.mastering.same(engineer)
            : t.mastering.other(engineer)}
        </ToneCallout>
      )}
      {sent && (
        <RoundVersions
          round={round}
          engineer={engineer}
          viewerIsOwner={viewerIsOwner}
          leadIds={leadIds}
        />
      )}
      {deposit}
      {rest}
      {hasFollowUp && (
        <RoundAside
          label={t.aside.button(engineer)}
          title={t.aside.title(engineer)}
        >
          {followUp}
        </RoundAside>
      )}
    </div>
  );
}

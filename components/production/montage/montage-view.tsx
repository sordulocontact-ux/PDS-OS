import { ChangeEditor } from "@/components/production/montage/change-editor";
import { DepositMontage } from "@/components/production/montage/deposit-montage";
import {
  EditorBrief,
  type EditorBriefProps,
} from "@/components/production/montage/editor-brief";
import { MontageVersions } from "@/components/production/montage/montage-versions";
import { SendToEditor } from "@/components/production/montage/send-to-editor";
import { ShootAlert } from "@/components/production/post/shoot-alert";
import { PersonLink } from "@/components/portal/person-link";
import { Fold } from "@/components/ui/fold";
import { routes } from "@/lib/auth/redirects";
import { productionMontage } from "@/lib/i18n/fr/production-montage";
import { shortDay, type MontageReference } from "@/lib/production/post/montage";
import type {
  PostPeople,
  PostProductionData,
  PostScope,
} from "@/lib/production/post/types";

const t = productionMontage;

/**
 * « Montage » of a shot deliverable produced by PDS (Sacha, 01 and
 * 02/01/2027, proto « La page Montage »): one editor, one thing at a time —
 * send them their page, watch what came, validate or ask for corrections.
 * No step to plan: the final files are the delivery's. Their link is the
 * card of the Master and the Juridique (`PersonLink`); whoever organises may
 * deposit the video for them. Readers see where it stands.
 */
export function MontageView({
  projectId,
  projectTitle,
  deliverableId,
  scope,
  post,
  people,
  references,
  briefHref,
  canOrganize,
  canAddContact,
  viewer,
}: {
  projectId: string;
  projectTitle: string;
  deliverableId: string;
  scope: PostScope;
  post: PostProductionData;
  people: PostPeople;
  references: MontageReference[];
  briefHref: string | null;
  canOrganize: boolean;
  // Adds to the Réseau (manage_network).
  canAddContact: boolean;
  // The reader's name, as their feedback is signed.
  viewer: string | null;
}) {
  const step = post.steps.find((s) => s.key === "edit") ?? null;
  const editor = step?.holder ?? null;
  const contact = editor?.kind === "contact" ? editor : null;
  const sent =
    contact !== null &&
    step?.status !== "todo" &&
    Boolean(post.providerLinks[contact.id]);
  const first = editor?.name.split(" ")[0] ?? null;
  const versions = post.versions.filter((v) => v.status !== "draft");
  const draft = post.versions.find((v) => v.status === "draft") ?? null;
  const latest = versions[0] ?? null;
  const dueOn = step?.endsOn ?? scope.stepDefaults?.endsOn ?? null;
  const brief: EditorBriefProps = {
    scope,
    name: first,
    dueOn,
    word: step?.responsibilities ?? null,
    rushes: step?.accessNote ?? scope.stepDefaults?.accessNote ?? null,
    briefHref,
    references,
    canEdit: canOrganize,
  };

  const link = contact && sent && (
    <PersonLink
      open
      projectId={projectId}
      projectTitle={projectTitle}
      contactId={contact.id}
      tools={
        canOrganize && (
          <ChangeEditor
            projectId={projectId}
            sheetId={scope.sheetId}
            name={contact.name}
          />
        )
      }
    >
      <Fold summary={t.waiting.received(first ?? contact.name)}>
        <EditorBrief {...brief} />
      </Fold>
    </PersonLink>
  );
  const send = canOrganize && !sent && (
    <SendToEditor
      brief={brief}
      holder={editor}
      people={people}
      canAddContact={canAddContact}
    />
  );
  const deposit = canOrganize && (
    <DepositMontage
      key={versions.length}
      scope={scope}
      number={draft?.number ?? (latest?.number ?? 0) + 1}
      author={editor ? `${editor.kind}:${editor.id}` : ""}
      draftId={draft?.id ?? null}
      main={editor?.kind === "person"}
    />
  );
  const next = (
    <div className="flex flex-col gap-5">
      {link || send}
      {deposit}
    </div>
  );

  return (
    <section
      id="montage"
      className="mx-auto flex w-full max-w-3xl scroll-mt-24 flex-col gap-5 py-2"
    >
      {post.shootAlert && !latest && <ShootAlert alert={post.shootAlert} />}
      {latest ? (
        <MontageVersions
          projectId={projectId}
          versions={versions}
          editor={editor?.name ?? null}
          canReview={post.canReview}
          reviewers={post.reviewers}
          viewer={viewer}
          deliveryHref={routes.projectProductionStep(
            projectId,
            deliverableId,
            "delivery",
          )}
          next={next}
        />
      ) : (
        <>
          <div className="flex flex-col gap-0.5">
            <h3 className="text-display-sm font-medium text-balance">
              {canOrganize && !sent
                ? editor?.kind === "person"
                  ? t.deposit.first
                  : t.send.title
                : editor
                  ? t.waiting.first(editor.name)
                  : t.waiting.firstNobody}
            </h3>
            {(sent || !canOrganize) && dueOn && (
              <p className="text-body-sm text-[color:var(--text-secondary)]">
                {t.waiting.due(shortDay(dueOn))}
              </p>
            )}
          </div>
          {next}
        </>
      )}
    </section>
  );
}

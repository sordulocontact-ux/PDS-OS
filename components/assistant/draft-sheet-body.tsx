"use client";

import { useState } from "react";

import { ArtistDraftFlow } from "@/components/assistant/artist-draft-flow";
import {
  FeedbackReviewDraftForm,
  FeedbackTopicDraftForm,
} from "@/components/assistant/feedback-draft-forms";
import {
  MasterDraftForm,
  ProjectDraftForm,
  type SavedLink,
} from "@/components/assistant/draft-forms";
import {
  ContractDraftForm,
  ContractTemplateDraftForm,
  MeetingDraftForm,
  NetworkContactDraftForm,
  TaskDraftForm,
} from "@/components/assistant/record-draft-forms";
import {
  NetworkListDraftForm,
  NetworkListPeopleDraftForm,
} from "@/components/assistant/network-list-draft-form";
import {
  BudgetLineDraftForm,
  CostCenterDraftForm,
  SpendImportDraftForm,
} from "@/components/assistant/finance-draft-forms";
import { TitleItemDraftForm } from "@/components/assistant/title-item-draft-form";
import {
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FormLayoutProvider } from "@/components/ui/form-layout";
import type { DraftProposal } from "@/lib/assistant/drafts";
import { assistant } from "@/lib/i18n/fr/assistant";
import { assistantRecords } from "@/lib/i18n/fr/assistant-records";

const fr = { assistant, assistantRecords };

// Inside the review modal, loaded only when a draft is opened
// (next/dynamic): the real form of the draft's kind, pre-filled.
export default function DraftSheetBody({
  proposal,
  onSaved,
  onCancel,
}: {
  proposal: DraftProposal;
  onSaved: (saved: SavedLink) => void;
  onCancel: () => void;
}) {
  const t = { ...fr.assistant.drafts.sheet, ...fr.assistantRecords.sheet };
  const { draft } = proposal;
  // Said only once the artist exists and the flow moves on to what follows.
  const [description, setDescription] = useState<string | undefined>(
    draft.kind === "artist" && draft.artistId ? t.artistProfile : undefined,
  );

  return (
    <>
      <DialogHeader>
        <DialogTitle>{proposal.title}</DialogTitle>
        {description && <DialogDescription>{description}</DialogDescription>}
      </DialogHeader>
      <FormLayoutProvider layout="rows">
        {draft.kind === "artist" && (
          <ArtistDraftFlow
            draft={draft}
            onSaved={onSaved}
            onCancel={onCancel}
            onStep={setDescription}
          />
        )}
        {draft.kind === "master" && (
          <MasterDraftForm
            draft={draft}
            onSaved={onSaved}
            onCancel={onCancel}
          />
        )}
        {draft.kind === "project" && (
          <ProjectDraftForm
            draft={draft}
            onSaved={onSaved}
            onCancel={onCancel}
          />
        )}
        {draft.kind === "feedbackTopic" && (
          <FeedbackTopicDraftForm
            draft={draft}
            onSaved={onSaved}
            onCancel={onCancel}
          />
        )}
        {draft.kind === "feedbackReview" && (
          <FeedbackReviewDraftForm
            draft={draft}
            onSaved={onSaved}
            onCancel={onCancel}
          />
        )}
        <RecordDraftBody
          proposal={proposal}
          onSaved={onSaved}
          onCancel={onCancel}
        />
      </FormLayoutProvider>
    </>
  );
}

// The record drafts (lib/assistant/draft-records.ts), one real form each.
function RecordDraftBody({
  proposal: { draft },
  onSaved,
  onCancel,
}: {
  proposal: DraftProposal;
  onSaved: (saved: SavedLink) => void;
  onCancel: () => void;
}) {
  const props = { onSaved, onCancel };
  switch (draft.kind) {
    case "contractTemplate":
      return <ContractTemplateDraftForm draft={draft} {...props} />;
    case "contract":
      return <ContractDraftForm draft={draft} {...props} />;
    case "networkContact":
      return <NetworkContactDraftForm draft={draft} {...props} />;
    case "networkList":
      return <NetworkListDraftForm draft={draft} {...props} />;
    case "networkListPeople":
      return <NetworkListPeopleDraftForm draft={draft} {...props} />;
    case "task":
      return <TaskDraftForm draft={draft} {...props} />;
    case "meeting":
      return <MeetingDraftForm draft={draft} {...props} />;
    case "budgetLine":
      return <BudgetLineDraftForm draft={draft} {...props} />;
    case "costCenter":
      return <CostCenterDraftForm draft={draft} {...props} />;
    case "spendImport":
      return <SpendImportDraftForm draft={draft} {...props} />;
    case "titleItem":
      return <TitleItemDraftForm draft={draft} {...props} />;
    default:
      return null;
  }
}

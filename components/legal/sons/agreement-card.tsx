"use client";

import { AgreementEditor } from "@/components/legal/sons/agreement-editor";
import { AgreementNetworkCard } from "@/components/legal/sons/agreement-network-card";
import { PersonLine } from "@/components/legal/sons/person-line";
import { legalCollective } from "@/lib/i18n/fr/legal-collective";
import type { SlotChoice, SonLine } from "@/lib/legal/confirmation/sons";

const fr = { legalCollective };

const reasonNote = (reason: string | null | undefined) =>
  reason ? (
    <span className="text-caption break-words text-[color:var(--text-secondary)]">
      {reason}
    </span>
  ) : null;

/**
 * A person of a son at the Confirmation (proto « Cartes », 04/12/2026):
 * their line (PersonLine, Sacha 17/12/2026) with their role and the agreement planned, in bold (decided,
 * or settled by the project's rule). An exception (`choosable`) is a dashed
 * « + Choisir l'accord » until chosen; a click opens it across the row
 * (AgreementEditor), then it reads its choice and reopens on a click. Read
 * only, an exception still to choose says « À choisir ». A project of its
 * own's main artist not in the Réseau yet is to add there first
 * (AgreementNetworkCard, `canAddToNetwork`). `error`: from the first try
 * only.
 */
export function AgreementCard({
  id,
  line,
  choosable,
  choice,
  error,
  open,
  onOpen,
  onChange,
  onCancel,
  onSave,
  canAddToNetwork = false,
}: {
  id: string;
  line: SonLine;
  choosable: boolean;
  canAddToNetwork?: boolean;
  choice: SlotChoice | undefined;
  error: string | undefined;
  open: boolean;
  onOpen: () => void;
  onChange: (choice: SlotChoice) => void;
  onCancel: () => void;
  onSave: () => void;
}) {
  const t = fr.legalCollective.confirmation;
  const sub = line.role || null;
  const errorId = `${id}-error`;
  const { state } = line;
  if (state.kind === "network")
    return (
      <AgreementNetworkCard
        id={id}
        name={line.name}
        sub={sub}
        artistId={state.artistId}
        canAdd={choosable && canAddToNetwork}
        error={error}
      />
    );
  if (state.kind !== "choose")
    return (
      <PersonLine
        id={id}
        name={line.name}
        sub={sub}
        value={state.text}
        note={state.kind === "decided" ? reasonNote(state.note) : null}
      />
    );
  if (!choosable)
    return <PersonLine id={id} name={line.name} sub={sub} slot={t.slot} />;
  if (open)
    return (
      <PersonLine id={id} name={line.name} sub={sub}>
        <AgreementEditor
          id={id}
          name={line.name}
          choice={choice}
          error={error}
          onChange={onChange}
          onCancel={onCancel}
          onSave={onSave}
        />
      </PersonLine>
    );
  if (!choice)
    return (
      <PersonLine
        id={id}
        name={line.name}
        sub={sub}
        slot={t.pick}
        error={error}
        errorId={errorId}
        actionLabel={t.openAgreement(line.name)}
        onClick={onOpen}
      />
    );
  return (
    <PersonLine
      id={id}
      name={line.name}
      sub={sub}
      value={
        choice.decision === "agreement"
          ? t.natures[choice.nature]
          : t.noAgreement
      }
      note={choice.decision === "not_needed" ? reasonNote(choice.reason) : null}
      error={error}
      errorId={errorId}
      onClick={onOpen}
    />
  );
}

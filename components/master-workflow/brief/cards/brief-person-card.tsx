"use client";

import { IconPlus } from "nucleo-sharp-essential";

import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { FactSourceHint } from "@/components/ui/fact-source-hint";
import { PickListDoneContext } from "@/components/ui/pick-list-context";
import { masterBrief } from "@/lib/i18n/fr/master-brief";
import { cn } from "@/lib/utils";

const fr = { masterBrief };

const t = fr.masterBrief.cards;

/**
 * A person of the Brief du master as a card (PRINCIPES 4: a person = a
 * card; audit du 04/12/2026, M-G1): initials, name, what they do here, where
 * the choice comes from behind ⓘ. For whoever may change them (the owner,
 * the DG for a correction), a click opens the card across the grid on the
 * list to choose from (`picker`, closed once chosen). Nobody yet: a dashed
 * place (« Choisir l'ingénieur du mastering »), red after a refused save.
 */
export function BriefPersonCard({
  id,
  label,
  name,
  sub,
  info,
  slot,
  error,
  open,
  onOpen,
  picker,
}: {
  id?: string;
  label: string;
  name: string | null;
  sub: string;
  info?: string | null;
  slot: string;
  error?: string | null;
  open: boolean;
  onOpen: (open: boolean) => void;
  // The list to choose from; null: read only.
  picker: React.ReactNode | null;
}) {
  if (open && picker)
    return (
      <div
        id={id}
        className="col-span-full flex min-w-0 flex-col gap-3 rounded-xl border border-[color:var(--selection)] bg-card p-4"
        onKeyDown={(e) => {
          if (e.key !== "Escape") return;
          e.stopPropagation();
          onOpen(false);
        }}
      >
        <span className="text-caption text-[color:var(--text-secondary)]">
          {label}
        </span>
        <PickListDoneContext value={() => onOpen(false)}>
          {picker}
        </PickListDoneContext>
        <Button
          size="sm"
          variant="outline"
          className="self-end"
          onClick={() => onOpen(false)}
        >
          {t.cancel}
        </Button>
      </div>
    );
  const frame = cn(
    "flex min-h-16 min-w-0 items-center gap-3 rounded-xl border bg-card p-4 text-left",
    error ? "border-error" : "border-[color:var(--border-hairline)]",
  );
  if (!name)
    return (
      <button
        type="button"
        id={id}
        disabled={!picker}
        onClick={() => onOpen(true)}
        className={cn(
          frame,
          "border-dashed bg-transparent font-semibold text-[color:var(--text-secondary)] enabled:cursor-pointer enabled:hover:border-[color:var(--border-default)]",
          error && "text-error",
        )}
      >
        <IconPlus aria-hidden className="size-4 shrink-0" />
        <span className="text-body-sm">
          {error ?? (picker ? slot : t.toChoose(label))}
        </span>
      </button>
    );
  const body = (
    <>
      <Avatar name={name} pictureUrl={null} />
      <span className="flex min-w-0 flex-1 flex-col">
        <b className="truncate text-body-md font-semibold">{name}</b>
        <span className="flex items-center gap-1.5 text-caption text-[color:var(--text-secondary)]">
          {sub}
          {info && <FactSourceHint label={info} inert={Boolean(picker)} />}
        </span>
      </span>
    </>
  );
  return picker ? (
    <button
      type="button"
      id={id}
      onClick={() => onOpen(true)}
      aria-label={t.change(label, name)}
      className={cn(
        frame,
        "cursor-pointer transition-colors hover:border-[color:var(--border-default)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--selection)]",
      )}
    >
      {body}
    </button>
  ) : (
    <div id={id} className={frame}>
      {body}
    </div>
  );
}

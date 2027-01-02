"use client";

import { Field } from "@/components/auth/field";
import type { TermControlProps } from "@/components/deals/terms/term-control";
import { useTermDraft } from "@/components/deals/terms/use-term-draft";
import { PersonPickerField } from "@/components/network/person-picker-field";
import { OptionSelect } from "@/components/projects/option-select";
import { pointsText } from "@/lib/deals/term-format";
import {
  RIGHTS_PUBLISHERS,
  RIGHTS_ROLES,
  RIGHTS_STATUSES,
  type RightsValue,
} from "@/lib/deals/term-rights";
import {
  draftOf,
  draftRest,
  hasEditorial,
  rightsFromDraft,
  type RightsDraft,
} from "@/lib/deals/term-rights-input";
import { dealTerms } from "@/lib/i18n/fr/deal-terms";
import { listNetworkPeople } from "@/lib/network/people-actions";

const t = dealTerms.rights;

const items = <K extends string>(
  keys: readonly K[],
  labels: Record<K, string>,
) => Object.fromEntries(keys.map((key) => [key, labels[key]]));

/** Anything given but the status, which starts « Prévisionnel ». */
const begunIn = (d: RightsDraft) =>
  d.role !== null || d.creator.trim() !== "" || d.publisher !== null;

/**
 * « Droits d'auteur et édition de l'artiste » (spec PDS of 15/12/2026, § 4),
 * its fields side by side: the artist's role and share out of 100, its
 * publisher (another one named in the Réseau), the editorial share when there
 * is a publisher, the status. Saved once it holds; the rest to give, or the
 * excess, said under it.
 */
export function TermRights({
  id,
  value,
  onChange,
  onIncomplete,
  invalid,
  describedBy,
}: TermControlProps<RightsValue>) {
  const { draft, setDraft, send } = useTermDraft(value, draftOf);
  const give = (next: RightsDraft) => {
    // A publisher not said yet is saved « À confirmer »: the role and the
    // share typed are never lost (test PDS Mic of 01/01/2027).
    const unsaid =
      !next.publisher || (next.publisher === "other" && !next.contact);
    const read = rightsFromDraft(
      unsaid ? { ...next, publisher: "to_confirm" } : next,
    );
    if (!("value" in read)) {
      onIncomplete(begunIn(next));
      return setDraft(next);
    }
    onIncomplete(false);
    send(next, read.value);
    onChange(read.value);
  };
  const rest = draftRest(draft);
  const shared = {
    "aria-invalid": invalid || undefined,
    "aria-describedby": describedBy,
    autoComplete: "off",
    inputMode: "decimal",
  } as const;
  const leave = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    e.currentTarget.blur();
  };
  return (
    <div className="flex flex-col gap-2">
      <div className="grid items-start gap-3 sm:grid-cols-3">
        <OptionSelect
          id={id}
          name={`${id}-role`}
          label={t.role}
          placeholder={t.choose}
          items={items(RIGHTS_ROLES, t.roles)}
          defaultValue={draft.role}
          onValueChange={(role) =>
            give({ ...draft, role: role as RightsDraft["role"] })
          }
        />
        <Field
          {...shared}
          id={`${id}-creator`}
          name={`${id}-creator`}
          label={t.share}
          suffix={t.suffix}
          value={draft.creator}
          onChange={(e) => setDraft({ ...draft, creator: e.target.value })}
          onBlur={() => give(draft)}
          onKeyDown={leave}
        />
        <OptionSelect
          id={`${id}-publisher`}
          name={`${id}-publisher`}
          label={t.publisher}
          placeholder={t.choose}
          items={items(RIGHTS_PUBLISHERS, t.publishers)}
          defaultValue={draft.publisher}
          onValueChange={(publisher) =>
            give({
              ...draft,
              publisher: publisher as RightsDraft["publisher"],
              editorial: publisher === "none" ? "" : draft.editorial,
              contact: publisher === "other" ? draft.contact : null,
            })
          }
        />
        {draft.publisher === "other" && (
          <PersonPickerField
            refName={`${id}-contact`}
            nameName={`${id}-contact-name`}
            legend={t.contact}
            load={listNetworkPeople}
            defaultRef={draft.contact?.id ?? null}
            defaultName={draft.contact?.name ?? null}
            createRoles={["publisher"]}
            createKind="organization"
            refOfContact={(contactId) => contactId}
            allowNameOnly={false}
            onPick={(option) =>
              give({
                ...draft,
                contact: option ? { id: option.id, name: option.label } : null,
              })
            }
          />
        )}
        {hasEditorial(draft) && (
          <Field
            {...shared}
            id={`${id}-editorial`}
            name={`${id}-editorial`}
            label={t.editorialShare}
            suffix={t.suffix}
            value={draft.editorial}
            onChange={(e) => setDraft({ ...draft, editorial: e.target.value })}
            onBlur={() => give(draft)}
            onKeyDown={leave}
          />
        )}
        {begunIn(draft) && (
          <OptionSelect
            id={`${id}-status`}
            name={`${id}-status`}
            label={t.status}
            items={items(RIGHTS_STATUSES, t.statuses)}
            defaultValue={draft.status}
            onValueChange={(status) =>
              give({ ...draft, status: status as RightsDraft["status"] })
            }
          />
        )}
      </div>
      {begunIn(draft) && (
        <p
          aria-live="polite"
          className={
            rest < 0
              ? "text-caption text-error"
              : "text-caption text-[color:var(--text-secondary)]"
          }
        >
          {rest >= 0
            ? `${t.rest} : ${pointsText(rest)}`
            : t.excess(pointsText(-rest) ?? "")}
        </p>
      )}
    </div>
  );
}

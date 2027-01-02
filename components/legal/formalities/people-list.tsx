"use client";

import { IconCheck, IconPlus } from "nucleo-sharp-essential";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { FieldError } from "@/components/auth/form-message";
import { usePickerLoad } from "@/components/network/use-picker-load";
import { StepSection } from "@/components/shell/journey/step-section";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { CheckboxField } from "@/components/ui/checkbox-field";
import { FactSourceHint } from "@/components/ui/fact-source-hint";
import { textLinkClass } from "@/components/ui/text-link";
import { legalBulletin } from "@/lib/i18n/fr/legal-bulletin";
import { legalFormalities } from "@/lib/i18n/fr/legal-formalities";
import { civilName } from "@/lib/legal/formalities/bulletin-lines";
import type { Creator, Publisher } from "@/lib/legal/formalities/definition";
import type { Dossier } from "@/lib/legal/formalities/dossier";
import {
  CATEGORY_OF,
  categoriesOf,
  creatorName,
  onBulletin,
  reshare,
  type ShareCategory,
} from "@/lib/legal/formalities/participants";
import {
  ensureMainArtistContact,
  listPublishingContracts,
  listSacemCreators,
  listSacemPublishers,
  type PublishingContractOption,
} from "@/lib/legal/formalities/party-actions";
import {
  canEqualize,
  equalLines,
  isUsual,
  lineUnits,
  linesTotal,
  usualLines,
  withLine,
  withPeople,
  type LineRef,
} from "@/lib/legal/formalities/phono-lines";
import { FULL, formatShare } from "@/lib/legal/splits/shares";
import { legalDemarcheHref } from "@/lib/ui/legal-steps";
import { cn } from "@/lib/utils";

import { CreatorDetail } from "./creator-detail";
import { PersonRow } from "./person-row";
import { PublisherDetail } from "./publisher-detail";
import { ShareInput } from "./share-input";
import type { Rows } from "./use-rows";

const fr = { legalBulletin, legalFormalities };

const blankCreator: Creator = {
  last_name: "",
  first_name: "",
  pseudonym: "",
  ipi: "",
  roles: [],
  shares: {},
  signs: true,
};
const blankPublisher: Publisher = { name: "", ipi: "", share: "" };

// The bulletin names five creators at most; performers only come too.
const MAX = { creators: 10, publishers: 3 };

// The categories whose members a change of roles changes.
function rolesChanged(before: Creator, after: Creator): ShareCategory[] {
  const was = onBulletin(before) ? before.roles : [];
  const is = onBulletin(after) ? after.roles : [];
  return [
    ...was.filter((r) => !is.includes(r)),
    ...is.filter((r) => !was.includes(r)),
  ].map((r) => CATEGORY_OF[r]);
}

/** A participant changed; who joins or leaves a category shares it equally
 * again (`reshare`). */
export function changeCreator(
  d: Pick<Dossier, "shared" | "setShared">,
  i: number,
  patch: Partial<Creator>,
) {
  const { creators, publishers } = d.shared;
  const after = { ...creators[i], ...patch };
  const next = creators.map((c, j) => (j === i ? after : c));
  const changed = rolesChanged(creators[i], after);
  d.setShared(
    changed.length > 0
      ? withPeople(d.shared, reshare(next, publishers, changed))
      : { ...d.shared, creators: next },
  );
}

/**
 * « Participants et parts » of the SACEM bulletin being filled (proto V2,
 * Sacha 02/01/2027): creators then publishers, one line each, with whether
 * they sign and their Phono share as the bulletin prints it; the total under
 * them. Their name, IPI, contract are in the line's detail.
 */
export function PeopleList({
  d,
  rows,
  splitHref,
  fromSplit,
  hasSplit,
}: {
  d: Dossier;
  rows: { creators: Rows; publishers: Rows };
  // The title's Répartition, when it has one.
  splitHref: string | null;
  // The shares come from it, untouched.
  fromSplit: boolean;
  hasSplit: boolean;
}) {
  const t = fr.legalBulletin.people;
  const { errors, shared, setShared, masterId } = d;
  const { creators, publishers, split } = shared;
  const canCreators = d.editable("creators");
  const canPublishers = d.editable("publishers");
  const canShare = canCreators && canPublishers && d.editable("phono_split");
  const loadCreators = usePickerLoad(() => listSacemCreators(masterId));
  const loadPublishers = usePickerLoad(() => listSacemPublishers(masterId));
  const [contracts, setContracts] = useState<PublishingContractOption[]>([]);
  useEffect(() => {
    let active = true;
    listPublishingContracts(d.f.id).then((list) => {
      if (active) setContracts(list);
    });
    return () => {
      active = false;
    };
  }, [d.f.id]);

  // A main artist without a Réseau fiche gets one from their artist of the
  // Catalogue, and the participant is filled with it (Sacha, 09/11/2026):
  // once, when the editor opens.
  const linking = useRef(false);
  const latest = useRef(shared);
  useEffect(() => {
    latest.current = shared;
  }, [shared]);
  useEffect(() => {
    if (!canCreators || linking.current) return;
    const todo = creators.filter(
      (c) => c.main_artist && c.artist_id && !c.contact_id,
    );
    if (todo.length === 0) return;
    linking.current = true;
    Promise.all(
      todo.map((c) =>
        ensureMainArtistContact(masterId, c.artist_id!).then(
          (id) => [c.artist_id!, id] as const,
        ),
      ),
    ).then(async (pairs) => {
      const idOf = new Map(
        pairs.flatMap(([artist, id]) => (id ? [[artist, id] as const] : [])),
      );
      if (idOf.size === 0) return;
      // The picker reads the new fiche from a fresh list.
      await loadCreators(true);
      const now = latest.current;
      setShared({
        ...now,
        creators: now.creators.map((c) =>
          c.artist_id && !c.contact_id && idOf.has(c.artist_id)
            ? { ...c, contact_id: idOf.get(c.artist_id) }
            : c,
        ),
      });
    });
  }, [canCreators, creators, masterId, setShared, loadCreators]);

  const total = linesTotal(shared);
  const held = creators.some(onBulletin) || publishers.length > 0;
  const wrong = held && total !== FULL;
  const tried = errors !== null;
  const share = (ref: LineRef, name: string, role?: string) => {
    const units = lineUnits(shared, ref);
    const id = `share-${"publisher" in ref ? `p${ref.publisher}` : `c${ref.creator}-${ref.role}`}`;
    return (
      <ShareInput
        key={id}
        id={`${d.f.id}-${id}`}
        label={role ? t.shareAs(name, role) : t.share(name)}
        units={units}
        invalid={tried && (wrong || units === 0)}
        disabled={!canShare}
        onUnits={(next) => setShared(withLine(shared, ref, next))}
      />
    );
  };
  const publisherChange = (i: number, patch: Partial<Publisher>) =>
    setShared({
      ...shared,
      publishers: publishers.map((p, j) => (j === i ? { ...p, ...patch } : p)),
    });
  const removeCreator = (i: number) => {
    rows.creators.remove(i);
    const removed = i + 1;
    setShared(
      withPeople(
        shared,
        reshare(
          creators.filter((_, j) => j !== i),
          // The publishers' links follow the participants' new positions.
          publishers.map((p) => ({
            ...p,
            represents: (p.represents ?? [])
              .filter((n) => n !== removed)
              .map((n) => (n > removed ? n - 1 : n)),
          })),
          categoriesOf(creators[i]),
        ),
      ),
    );
  };
  const named = creators.flatMap((c, i) =>
    onBulletin(c) ? [{ position: i + 1, name: creatorName(c) }] : [],
  );

  return (
    <StepSection
      title={t.title}
      aside={
        <span className="flex flex-1 items-center justify-between gap-2">
          {fromSplit || !hasSplit ? (
            <FactSourceHint label={fromSplit ? t.fromSplit : t.noSplit} />
          ) : (
            <span />
          )}
          {splitHref && (
            <Link
              href={splitHref}
              className="text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground"
            >
              {t.openSplit}
            </Link>
          )}
        </span>
      }
    >
      {(creators.length > 0 || publishers.length > 0) && (
        <ul className="flex flex-col">
          {creators.map((c, i) => {
            const civil = civilName(c);
            const name = civil || c.pseudonym || t.newCreator;
            const rowErrors = errors?.creators[i];
            return (
              <PersonRow
                key={rows.creators.ids[i] ?? i}
                id={`${d.f.id}-creator-${rows.creators.ids[i] ?? i}`}
                name={name}
                sub={[
                  c.pseudonym && c.pseudonym !== name ? c.pseudonym : null,
                  c.performer_only
                    ? fr.legalFormalities.roles.performer
                    : c.roles
                        .map((r) => fr.legalFormalities.qualities[r])
                        .join(", ") || t.noRole,
                  c.main_artist ? t.mainArtist : null,
                ]
                  .filter(Boolean)
                  .join(" · ")}
                note={
                  onBulletin(c) &&
                  c.roles.some(
                    (role) => lineUnits(shared, { creator: i, role }) === 0,
                  ) && (
                    <Link
                      href={legalDemarcheHref(d.projectId, "split", masterId)}
                      className={cn(textLinkClass, "w-fit text-caption")}
                    >
                      {t.toFix}
                    </Link>
                  )
                }
                signs={
                  onBulletin(c) && (
                    <label className="flex min-h-8 cursor-pointer items-center gap-2 text-sm">
                      <Checkbox
                        checked={c.signs}
                        disabled={!canCreators}
                        onChange={(e) =>
                          changeCreator(d, i, { signs: e.target.checked })
                        }
                      />
                      {t.signs}
                    </label>
                  )
                }
                share={
                  !onBulletin(c) ? (
                    <span
                      aria-label={t.noShare}
                      className="w-22 text-right text-[color:var(--text-tertiary)]"
                    >
                      —
                    </span>
                  ) : c.roles.length === 1 ? (
                    share({ creator: i, role: c.roles[0] }, name)
                  ) : (
                    // One line of the bulletin per role, each its own share.
                    <span className="flex flex-col gap-1.5">
                      {c.roles.map((role) => {
                        const label = fr.legalFormalities.qualities[role];
                        return (
                          <span
                            key={role}
                            className="flex items-center justify-end gap-2"
                          >
                            <span
                              aria-hidden
                              className="text-caption text-muted-foreground"
                            >
                              {label}
                            </span>
                            {share({ creator: i, role }, name, label)}
                          </span>
                        );
                      })}
                    </span>
                  )
                }
                open={rows.creators.isOpen(i)}
                lacking={Boolean(
                  rowErrors?.last_name ||
                  rowErrors?.first_name ||
                  rowErrors?.roles,
                )}
                onToggle={() => rows.creators.toggle(i)}
              >
                <CreatorDetail
                  rowId={`${masterId}-${rows.creators.ids[i] ?? i}`}
                  name={name}
                  creator={c}
                  load={loadCreators}
                  disabled={!canCreators}
                  errors={rowErrors}
                  onChange={(patch) => changeCreator(d, i, patch)}
                  onRemove={() => removeCreator(i)}
                />
              </PersonRow>
            );
          })}
          {publishers.map((p, i) => {
            const name = p.name.trim() || t.newPublisher;
            const rowErrors = errors?.publishers[i];
            return (
              <PersonRow
                key={rows.publishers.ids[i] ?? i}
                id={`${d.f.id}-publisher-${rows.publishers.ids[i] ?? i}`}
                name={name}
                sub={fr.legalFormalities.page.publisherRole}
                signs={
                  // A publisher always signs: said, not asked.
                  <span className="flex items-center gap-2 text-sm text-muted-foreground">
                    <IconCheck aria-hidden className="size-4" />
                    {t.signs}
                  </span>
                }
                share={share({ publisher: i }, name)}
                open={rows.publishers.isOpen(i)}
                lacking={Boolean(
                  rowErrors?.name || rowErrors?.link || rowErrors?.label,
                )}
                onToggle={() => rows.publishers.toggle(i)}
              >
                <PublisherDetail
                  rowId={`${masterId}-${rows.publishers.ids[i] ?? i}`}
                  name={name}
                  publisher={p}
                  load={loadPublishers}
                  disabled={!canPublishers}
                  errors={rowErrors}
                  creators={named}
                  contracts={contracts}
                  onChange={(patch) => publisherChange(i, patch)}
                  onRemove={() => {
                    rows.publishers.remove(i);
                    setShared(
                      withPeople(
                        shared,
                        reshare(
                          creators,
                          publishers.filter((_, j) => j !== i),
                          ["publisher"],
                        ),
                      ),
                    );
                  }}
                />
              </PersonRow>
            );
          })}
        </ul>
      )}
      {held && (
        <div
          aria-live="polite"
          className={cn(
            "flex flex-wrap items-baseline justify-end gap-x-4 gap-y-1 border-t border-[color:var(--border-default)] pt-2.5 font-semibold",
            wrong &&
              (tried ? "text-error" : "text-[color:var(--tone-warning-fg)]"),
          )}
        >
          {wrong && (
            <span className="text-caption font-medium">{t.totalWrong}</span>
          )}
          <span>
            {t.total} <span className="tabular-nums">{formatShare(total)}</span>
          </span>
        </div>
      )}
      {canShare && held && (!isUsual(shared) || canEqualize(shared)) && (
        <div className="flex flex-wrap justify-end gap-2">
          {!isUsual(shared) && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => setShared(usualLines(shared))}
            >
              {t.usual}
            </Button>
          )}
          {canEqualize(shared) && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => setShared(equalLines(shared))}
            >
              {t.equal}
            </Button>
          )}
        </div>
      )}
      <FieldError id={`creators-${masterId}-error`}>
        {errors?.fields.creators}
      </FieldError>
      <div className="flex flex-wrap gap-2 pt-1 empty:hidden">
        {canCreators && (
          <Button
            size="sm"
            variant="outline"
            disabled={creators.length >= MAX.creators}
            onClick={() => {
              rows.creators.add();
              setShared({ ...shared, creators: [...creators, blankCreator] });
            }}
          >
            <IconPlus aria-hidden />
            {fr.legalFormalities.creator.add}
          </Button>
        )}
        {canPublishers && (
          <Button
            size="sm"
            variant="outline"
            disabled={publishers.length >= MAX.publishers}
            onClick={() => {
              rows.publishers.add();
              const next = withPeople(
                shared,
                reshare(
                  creators,
                  [...publishers, blankPublisher],
                  ["publisher"],
                ),
              );
              setShared({
                ...next,
                split: { ...next.split, no_publisher: false },
              });
            }}
          >
            <IconPlus aria-hidden />
            {fr.legalFormalities.publisher.add}
          </Button>
        )}
      </div>
      {publishers.length === 0 && (
        <>
          <CheckboxField
            label={fr.legalFormalities.publisher.none}
            checked={Boolean(split.no_publisher)}
            disabled={!canPublishers}
            onChange={(none) =>
              setShared({ ...shared, split: { ...split, no_publisher: none } })
            }
          />
          <FieldError id={`publishers-${masterId}-error`}>
            {errors?.fields.publishers}
          </FieldError>
        </>
      )}
    </StepSection>
  );
}

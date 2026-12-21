"use client";

import { nestedCardClass } from "@/components/ui/nested-card";
import { Field } from "@/components/auth/field";
import { FieldError } from "@/components/auth/form-message";
import { Button } from "@/components/ui/button";
import { legalFormalities } from "@/lib/i18n/fr/legal-formalities";
import type {
  Creator,
  PhonoSplit,
  Publisher,
} from "@/lib/legal/formalities/definition";
import type { DossierErrors } from "@/lib/legal/formalities/field-errors";
import {
  CATEGORIES,
  categoryParts,
  categoryTotal,
  creatorName,
  equalShares,
  membersOf,
  usualParts,
  type Member,
  type ShareCategory,
} from "@/lib/legal/formalities/participants";
import { FULL, formatShare } from "@/lib/legal/splits/shares";
import { cn } from "@/lib/utils";

const fr = { legalFormalities };

/**
 * The head of « 4. Répartition » (retour d'Ibé du 02/11/2026): each category
 * — Auteur, Compositeur, Éditeur — shared on its own, its total checked
 * apart (« Parts égales » in one click, a member alone is 100 %); then the
 * Phono parts between the categories, the usual ones or a contract's. The
 * bulletin's Phono shares are derived from both, so they always make 100 %.
 */
export function CategoryShares({
  id,
  creators,
  publishers,
  split,
  disabled,
  errors,
  onPeople,
  onSplit,
}: {
  id: string;
  creators: Creator[];
  publishers: Publisher[];
  split: PhonoSplit;
  disabled: boolean;
  errors: DossierErrors | null;
  onPeople: (next: { creators: Creator[]; publishers: Publisher[] }) => void;
  onSplit: (next: PhonoSplit) => void;
}) {
  const t = fr.legalFormalities.categories;
  const members = membersOf(creators, publishers);
  const held = CATEGORIES.filter((c) => members[c].length > 0);
  // Never an empty row: what fills it, said.
  if (held.length === 0)
    return <p className="text-body-sm text-muted-foreground">{t.nobody}</p>;

  const nameOf = (m: Member) =>
    m.publisher !== undefined
      ? publishers[m.publisher].name || "—"
      : creatorName(creators[m.creator!]) || "—";
  const roleOf = (m: Member) =>
    m.role ? fr.legalFormalities.qualities[m.role] : t.names.publisher;
  const setShares = (list: Member[], values: string[]) =>
    onPeople({
      creators: creators.map((c, i) => {
        const mine = list.filter((m) => m.creator === i);
        if (mine.length === 0) return c;
        const shares = { ...c.shares };
        mine.forEach((m) => {
          shares[m.role!] = values[list.indexOf(m)];
        });
        return { ...c, shares };
      }),
      publishers: publishers.map((p, i) => {
        const k = list.findIndex((m) => m.publisher === i);
        return k < 0 ? p : { ...p, share: values[k] };
      }),
    });

  const parts = categoryParts(members, split);
  const custom = split.custom ?? null;

  // The row's label already says « Parts Phono entre catégories »: the parts
  // come first, on one line, then each category's own sharing. No frame, no
  // help sentence (Sacha, 21/12/2026: cards in a card, too much text).
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3">
        {custom ? (
          <div className="grid gap-3 sm:grid-cols-3">
            {held.map((c) => (
              <Field
                key={c}
                name={`${id}-part-${c}`}
                label={t.names[c]}
                inputMode="decimal"
                suffix="%"
                value={custom[c].replace(".", ",")}
                disabled={disabled}
                onChange={(e) =>
                  onSplit({
                    ...split,
                    custom: {
                      ...custom,
                      [c]: e.target.value.replace(",", "."),
                    },
                  })
                }
              />
            ))}
          </div>
        ) : (
          <p className="text-sm">
            {held
              .map((c) => `${t.names[c]} ${formatShare(parts[c])}`)
              .join(" · ")}
          </p>
        )}
        <FieldError id={`${id}-parts-error`}>
          {errors?.fields.phono_split}
        </FieldError>
        {!disabled && (
          <Button
            size="sm"
            variant="underline"
            className="self-start px-0"
            onClick={() =>
              onSplit({ ...split, custom: custom ? null : usualParts(members) })
            }
          >
            {custom ? t.partsReset : t.partsEdit}
          </Button>
        )}
      </div>
      {held.map((category) => (
        <CategoryBox
          key={category}
          id={`${id}-${category}`}
          category={category}
          list={members[category]}
          disabled={disabled}
          error={errors?.sharing[category]}
          nameOf={nameOf}
          roleOf={roleOf}
          onShares={(values) => setShares(members[category], values)}
        />
      ))}
    </div>
  );
}

function CategoryBox({
  id,
  category,
  list,
  disabled,
  error,
  nameOf,
  roleOf,
  onShares,
}: {
  id: string;
  category: ShareCategory;
  list: Member[];
  disabled: boolean;
  error?: string;
  nameOf: (m: Member) => string;
  roleOf: (m: Member) => string;
  onShares: (values: string[]) => void;
}) {
  const t = fr.legalFormalities.categories;
  const total = categoryTotal(list);
  // Words and music by one person only: their role says which line it is.
  const showRole = (m: Member) => m.role === "arranger" || m.role === "adapter";
  const who = (m: Member) =>
    showRole(m) ? `${nameOf(m)} · ${roleOf(m)}` : nameOf(m);

  // A member alone holds the whole category: one line, nothing to type.
  if (list.length === 1)
    return (
      <div className="flex flex-col gap-1">
        <p className="text-sm">
          <span className="font-medium">{t.names[category]}</span>
          <span className="text-muted-foreground">
            {" "}
            · {who(list[0])} · {t.sole}
          </span>
        </p>
        <FieldError id={`${id}-error`}>{error}</FieldError>
      </div>
    );

  return (
    <div className={cn(nestedCardClass, "flex flex-col gap-3")}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="text-sm font-medium">{t.names[category]}</span>
        <span
          className={cn(
            "text-sm",
            total === FULL
              ? "text-muted-foreground"
              : error
                ? "text-error"
                : "text-[color:var(--tone-warning-fg)]",
          )}
        >
          {t.total(formatShare(total))}
        </span>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {list.map((m, k) => (
          <Field
            key={`${m.creator ?? "p"}-${m.role ?? m.publisher}`}
            name={`${id}-${k}`}
            label={who(m)}
            inputMode="decimal"
            suffix="%"
            value={m.share.replace(".", ",")}
            disabled={disabled}
            aria-invalid={error ? true : undefined}
            onChange={(e) =>
              onShares(
                list.map((x, j) =>
                  j === k ? e.target.value.replace(",", ".") : x.share,
                ),
              )
            }
          />
        ))}
      </div>
      <FieldError id={`${id}-error`}>{error}</FieldError>
      {!disabled && (
        <Button
          size="sm"
          variant="outline"
          className="self-start"
          onClick={() => onShares(equalShares(list.length))}
        >
          {t.equal}
        </Button>
      )}
    </div>
  );
}

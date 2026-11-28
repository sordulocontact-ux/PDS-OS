"use client";

import { useId, useMemo, useState } from "react";

import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { SearchKeysHint } from "@/components/ui/search-keys-hint";
import { SearchField } from "@/components/ui/search-field";
import { SearchGroupLabel } from "@/components/ui/search-group-label";
import { shortcuts as shortcutsText } from "@/lib/i18n/fr/shortcuts";
import { TARGET_GROUPS, type ShortcutTarget } from "@/lib/shortcuts/targets";
import { cn } from "@/lib/utils";
import { fold } from "@/lib/utils/fold";

const fr = { shortcuts: shortcutsText };

/**
 * « Nouveau raccourci »: the actions and pages that have no shortcut yet,
 * by category, in the look of the ⌘K (search field, grouped list, ↑ ↓
 * Entrée or a click). Case and accents do not count in the search.
 */
export function ShortcutTargetDialog({
  open,
  targets,
  onOpenChange,
  onPick,
}: {
  open: boolean;
  targets: readonly ShortcutTarget[];
  onOpenChange: (open: boolean) => void;
  onPick: (target: ShortcutTarget) => void;
}) {
  const t = fr.shortcuts;
  const listId = useId();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);

  const rows = useMemo(() => {
    const needle = fold(query.trim());
    const found = targets.filter((target) =>
      fold(target.label).includes(needle),
    );
    return TARGET_GROUPS.flatMap((group) =>
      found.filter((target) => target.group === group),
    );
  }, [targets, query]);
  const current = Math.min(active, Math.max(rows.length - 1, 0));

  function changeOpen(next: boolean) {
    onOpenChange(next);
    if (!next) {
      setQuery("");
      setActive(0);
    }
  }

  function pick(target: ShortcutTarget | undefined) {
    if (!target) return;
    changeOpen(false);
    onPick(target);
  }

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <DialogContent
        closeLabel={t.picker.close}
        showClose={false}
        side="center"
        className="gap-3 p-3 sm:top-[12vh] sm:max-w-[560px] sm:translate-y-0"
      >
        <DialogTitle className="sr-only">{t.picker.title}</DialogTitle>
        <SearchField
          autoFocus
          role="combobox"
          aria-label={t.picker.title}
          aria-expanded
          aria-controls={listId}
          aria-activedescendant={
            rows[current] ? `${listId}-${current}` : undefined
          }
          placeholder={t.picker.placeholder}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setActive(0);
          }}
          onKeyDown={(event) => {
            if (
              (event.key === "ArrowDown" || event.key === "ArrowUp") &&
              rows.length
            ) {
              event.preventDefault();
              const step = event.key === "ArrowDown" ? 1 : -1;
              setActive((current + step + rows.length) % rows.length);
            } else if (event.key === "Enter") {
              event.preventDefault();
              pick(rows[current]);
            }
          }}
        />
        <ul
          id={listId}
          role="listbox"
          aria-label={t.picker.title}
          className="flex max-h-[min(420px,55dvh)] flex-col overflow-y-auto empty:hidden"
        >
          {rows.map((target, index) => (
            <li key={target.id} role="presentation" className="contents">
              {target.group !== rows[index - 1]?.group && (
                <SearchGroupLabel first={index === 0}>
                  {t.targets.groups[target.group]}
                </SearchGroupLabel>
              )}
              <span
                id={`${listId}-${index}`}
                role="option"
                aria-selected={index === current}
                onPointerMove={() => setActive(index)}
                onClick={() => pick(target)}
                className={cn(
                  "flex cursor-pointer items-baseline gap-3 rounded-lg px-2 py-2",
                  index === current && "bg-[var(--selection-bg)]",
                )}
              >
                <span className="min-w-0 flex-1 truncate text-body-sm text-[color:var(--text-primary)]">
                  {target.label}
                </span>
              </span>
            </li>
          ))}
        </ul>
        {!rows.length && (
          <p className="px-2 py-6 text-center text-body-sm text-[color:var(--text-secondary)]">
            {t.picker.none}
          </p>
        )}
        <SearchKeysHint move={t.picker.move} open={t.picker.open} />
      </DialogContent>
    </Dialog>
  );
}

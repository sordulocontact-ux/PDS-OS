"use client";

import { useEffect, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

import { RowActions, type RowAction } from "@/components/ui/row-actions";

import { useModuleMenuSlot } from "./use-module-menu-slot";

// One « ⋯ » in the module header, whoever brings its entries (07/12/2026:
// a campaign's « Suspendre / Annuler » floated alone under the point, and a
// content's would have made a second « ⋯ » beside the step's tools). Each
// contributor registers its entries; the first one (by `order`) draws the
// menu, with every entry, in ModuleHeader's slot. Without a slot, each one
// stays in place, as before.
type Entry = { order: number; label: string; actions: RowAction[] };

const entries = new Map<string, Entry>();
const listeners = new Set<() => void>();
let version = "";

const signature = () =>
  [...entries]
    .toSorted((a, b) => a[1].order - b[1].order)
    .map(([k, e]) => `${k}:${e.actions.map((a) => a.key).join(",")}`)
    .join("|");

function put(key: string, entry: Entry | null) {
  if (entry) entries.set(key, entry);
  else entries.delete(key);
  const next = signature();
  if (next === version) return;
  version = next;
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};

/** Entries of the header's « ⋯ ». `order`: the step's tools first (0), the
 * object's life (suspend, cancel) after (1). */
export function ModuleMenu({
  menuKey,
  order,
  label,
  actions,
}: {
  menuKey: string;
  order: number;
  label: string;
  actions: RowAction[];
}) {
  const slot = useModuleMenuSlot();
  const current = useSyncExternalStore(
    subscribe,
    () => version,
    () => "",
  );
  // The forms' closures kept up to date at each render, without telling
  // anyone; the others are told when an entry comes, goes or changes keys.
  if (entries.has(menuKey)) entries.set(menuKey, { order, label, actions });
  const keys = actions.map((a) => a.key).join(",");
  useEffect(() => {
    put(menuKey, { order, label, actions });
    return () => put(menuKey, null);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- by its keys
  }, [menuKey, order, keys]);
  if (!slot)
    return (
      <div className="flex justify-end">
        <RowActions label={label} actions={actions} />
      </div>
    );
  const all = [...entries]
    .toSorted((a, b) => a[1].order - b[1].order)
    .filter(([k]) => current.includes(`${k}:`) || k === menuKey);
  if (all[0]?.[0] !== menuKey) return null;
  return createPortal(
    <RowActions label={label} actions={all.flatMap(([, e]) => e.actions)} />,
    slot,
  );
}

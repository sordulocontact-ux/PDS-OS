"use client";

import {
  transmittable,
  type BoardRow,
} from "@/components/projects/titles/board-rows";
import { SelectAllBox, SelectRowBox } from "@/components/ui/row-selection";
import { pdsMic } from "@/lib/i18n/fr/pds-mic";

const fr = { pdsMic };

/** A row's checkbox for « Transmettre au business manager » (PDS MIC):
 * on a participation in play not given to a negotiator yet (transmittable),
 * registered as « Artiste · Titre » for the form's reminder; any other row
 * keeps the names aligned. Inside a RowSelection (TransmitSelection). */
export function BoardSelectBox({ row }: { row: BoardRow }) {
  const p = row.participation;
  if (!p || !transmittable(row))
    return <span aria-hidden className="-ml-2.5 size-9 shrink-0" />;
  const label = row.title.recap.label;
  return (
    <SelectRowBox
      row={{ id: p.id, name: `${p.artist.name} · ${label}` }}
      label={fr.pdsMic.transmit.selectRow(p.artist.name, label)}
    />
  );
}

/** Every artist that may be transmitted, before Artiste's head. */
export function BoardSelectAll() {
  return <SelectAllBox label={fr.pdsMic.transmit.selectAll} />;
}

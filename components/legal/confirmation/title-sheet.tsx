"use client";

import { IconUser } from "nucleo-sharp-essential";
import { useState } from "react";

import { SheetEntries } from "@/components/legal/confirmation/sheet-entries";
import {
  TitleContractRow,
  type DecideContext,
} from "@/components/legal/confirmation/title-contract-row";
import { TitleSacemBlock } from "@/components/legal/confirmation/title-sacem-block";
import { EmptyNote } from "@/components/shell/empty-state";
import {
  SheetBlock,
  SheetLine,
  SheetLines,
} from "@/components/ui/record-sheet";
import { SheetItemList } from "@/components/ui/record-sheet-blocks";
import { SideSheet } from "@/components/ui/side-sheet";
import { legal } from "@/lib/i18n/fr/legal";
import type { TitleFocus } from "@/lib/legal/confirmation/synthesis";
import type { TitleSynthesis } from "@/lib/legal/title-synthesis";

const fr = { legal };

/**
 * A title of the Confirmation, opened from its line or from a decision
 * (PDS MIC 3, 05): each contract one by one (party, nature, state, next
 * action, its decision under the line), the SACEM decision apart from the
 * editorial role (who declares, where it stands, its proof, the rule or the
 * title's exception, changed here for this title only), then the credits
 * grouped. ↑ ↓ go to the title before or after.
 */
export function TitleSheet({
  titles,
  index,
  focus,
  onMove,
  onClose,
  canAct,
  decide,
}: {
  titles: TitleSynthesis[];
  index: number;
  // What opened it: a person's contract, or its SACEM, opened at once.
  focus: TitleFocus | null;
  onMove: (to: number) => void;
  onClose: () => void;
  canAct: boolean;
  decide: DecideContext;
}) {
  return (
    <SideSheet
      open
      onClose={onClose}
      title={titles[index].title}
      index={index}
      total={titles.length}
      onMove={onMove}
    >
      <TitleSheetBody
        // Another title: its own state, nothing left open from the last.
        key={titles[index].masterId}
        title={titles[index]}
        focus={focus}
        canAct={canAct}
        decide={decide}
      />
    </SideSheet>
  );
}

function TitleSheetBody({
  title,
  focus,
  canAct,
  decide,
}: {
  title: TitleSynthesis;
  focus: TitleFocus | null;
  canAct: boolean;
  decide: DecideContext;
}) {
  const s = fr.legal.titles.sheet;
  const [editing, setEditing] = useState<string | null>(
    focus?.kind === "contract" ? focus.personKey : null,
  );

  return (
    <>
      <SheetBlock title={s.contracts}>
        {title.contracts.length === 0 ? (
          <EmptyNote>{s.noContracts}</EmptyNote>
        ) : (
          <SheetEntries>
            {title.contracts.map((c) => (
              <TitleContractRow
                key={c.personKey}
                contract={c}
                decide={decide}
                canAct={canAct}
                editing={editing === c.personKey}
                onEdit={(open) => setEditing(open ? c.personKey : null)}
                onSaved={() => setEditing(null)}
              />
            ))}
          </SheetEntries>
        )}
      </SheetBlock>

      <TitleSacemBlock
        projectId={decide.projectId}
        title={title}
        canAct={canAct}
        startOpen={focus?.kind === "sacem"}
      />

      <SheetBlock title={s.credits}>
        {title.credits.length === 0 ? (
          <EmptyNote>{s.noCredits}</EmptyNote>
        ) : (
          <SheetLines>
            {title.credits.map((c) => (
              <SheetLine key={c.name} icon={IconUser} label={c.name}>
                {c.roles.join(" · ")}
              </SheetLine>
            ))}
          </SheetLines>
        )}
      </SheetBlock>

      {title.elements.length > 0 && (
        <SheetBlock title={s.elements}>
          <SheetItemList
            items={title.elements.map((e) => ({ id: e, label: e }))}
          />
        </SheetBlock>
      )}
    </>
  );
}

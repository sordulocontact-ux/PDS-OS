"use client";

import { IconPaperPlane2 } from "nucleo-sharp-essential";
import { useState } from "react";

import { TransmitForm } from "@/components/deals/transmit-form";
import { Button } from "@/components/ui/button";
import { FormDialog } from "@/components/ui/form-dialog";
import { RowSelection, useRowSelection } from "@/components/ui/row-selection";
import { SelectionBar } from "@/components/ui/selection-bar";
import type { DealNegotiator } from "@/lib/deals/types";
import { dialogs } from "@/lib/i18n/fr/dialogs";
import { pdsMic } from "@/lib/i18n/fr/pds-mic";

const fr = { dialogs, pdsMic };

/** What « Transmettre au business manager » needs of the page: who may
 * negotiate, the project's accords deadline (S-3), Paris's day. */
export type TransmitSetup = {
  negotiators: DealNegotiator[];
  dueOn: string | null;
  today: string;
};

/**
 * The artists of a PDS MIC ticked to go to the business manager (Ibé
 * 02/12/2026): the list's checkboxes (`children`, SelectRowBox on each
 * participation in play), then the floating bar with « Transmettre au
 * business manager », which opens its form; once sent, the toast says how
 * many went to whom and the selection empties.
 */
export function TransmitSelection({
  projectId,
  setup,
  children,
}: {
  projectId: string;
  setup: TransmitSetup;
  children: React.ReactNode;
}) {
  return (
    <RowSelection>
      {children}
      <TransmitBar projectId={projectId} setup={setup} />
    </RowSelection>
  );
}

function TransmitBar({
  projectId,
  setup,
}: {
  projectId: string;
  setup: TransmitSetup;
}) {
  const t = fr.pdsMic.transmit;
  const { selected, clear } = useRowSelection();
  const [open, setOpen] = useState(false);
  return (
    <>
      <SelectionBar paused={open}>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          aria-label={t.action}
          onClick={() => setOpen(true)}
        >
          <IconPaperPlane2 aria-hidden data-icon="inline-start" />
          {/* The whole gesture from 640 px; a phone's bar keeps its verb. */}
          <span className="sm:hidden">{t.actionShort}</span>
          <span className="hidden sm:inline">{t.action}</span>
        </Button>
      </SelectionBar>
      <FormDialog
        open={open && selected.length > 0}
        onOpenChange={setOpen}
        title={t.title}
        closeLabel={fr.dialogs.close}
      >
        <TransmitForm
          projectId={projectId}
          participations={selected.map(({ id, name }) => ({ id, name }))}
          negotiators={setup.negotiators}
          dueOn={setup.dueOn}
          today={setup.today}
          onDone={() => {
            setOpen(false);
            clear();
          }}
          onCancel={() => setOpen(false)}
        />
      </FormDialog>
    </>
  );
}

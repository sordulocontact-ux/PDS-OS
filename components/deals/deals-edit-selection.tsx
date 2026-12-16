"use client";

import { IconPenWriting2 } from "nucleo-sharp-essential";
import { useState, useTransition } from "react";

import { DealsEditForm } from "@/components/deals/deals-edit-form";
import { Button } from "@/components/ui/button";
import { FormDialog } from "@/components/ui/form-dialog";
import { RowSelection, useRowSelection } from "@/components/ui/row-selection";
import { SelectionBar } from "@/components/ui/selection-bar";
import {
  loadDealsEditDefaults,
  type DealsEditDefaults,
} from "@/lib/deals/edit-deals-actions";
import type { DealNegotiator } from "@/lib/deals/types";
import { deals } from "@/lib/i18n/fr/deals";
import { dialogs } from "@/lib/i18n/fr/dialogs";

const fr = { deals, dialogs };

/** What « Modifier les deals » needs of the page: who may negotiate,
 * Paris's day. `dueOn` (the project's accords date) is no longer read: the
 * form opens on the deals' own date (loadDealsEditDefaults). */
export type DealsEditSetup = {
  negotiators: DealNegotiator[];
  dueOn: string | null;
  today: string;
};

/**
 * The artists of a PDS MIC ticked to change their deals (12/12/2026: each
 * artist added has his deal at once, the hand-made transmission left the
 * screen): the list's checkboxes (`children`, SelectRowBox on each
 * participation whose deal may change), then the floating bar with
 * « Modifier les deals », which reads what the ticked deals have in common
 * then opens its form on it; once saved, the toast says how many went to
 * whom and the selection empties.
 */
export function DealsEditSelection({
  projectId,
  setup,
  children,
}: {
  projectId: string;
  setup: DealsEditSetup;
  children: React.ReactNode;
}) {
  return (
    <RowSelection>
      {children}
      <DealsEditBar projectId={projectId} setup={setup} />
    </RowSelection>
  );
}

function DealsEditBar({
  projectId,
  setup,
}: {
  projectId: string;
  setup: DealsEditSetup;
}) {
  const t = fr.deals.editDeals;
  const { selected, clear } = useRowSelection();
  const [open, setOpen] = useState(false);
  const [defaults, setDefaults] = useState<DealsEditDefaults | null>(null);
  const [loading, startLoading] = useTransition();
  const edit = () =>
    startLoading(async () => {
      setDefaults(await loadDealsEditDefaults(selected.map(({ id }) => id)));
      setOpen(true);
    });
  return (
    <>
      <SelectionBar paused={open}>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          aria-label={t.action}
          disabled={loading}
          onClick={edit}
        >
          <IconPenWriting2 aria-hidden data-icon="inline-start" />
          {/* The whole gesture from 640 px; a phone's bar keeps its verb. */}
          <span className="sm:hidden">{t.actionShort}</span>
          <span className="hidden sm:inline">{t.action}</span>
        </Button>
      </SelectionBar>
      <FormDialog
        open={open && defaults !== null && selected.length > 0}
        onOpenChange={setOpen}
        title={t.title}
        closeLabel={fr.dialogs.close}
      >
        <DealsEditForm
          projectId={projectId}
          participations={selected.map(({ id, name }) => ({ id, name }))}
          negotiators={setup.negotiators}
          defaults={defaults ?? { assigneeId: null, dueOn: null, note: null }}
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

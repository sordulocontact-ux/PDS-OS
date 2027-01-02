"use client";

import { IconUsers2 } from "nucleo-sharp-essential";
import { useState } from "react";

import { FormDialog } from "@/components/ui/form-dialog";
import { dialogs } from "@/lib/i18n/fr/dialogs";
import { roles } from "@/lib/i18n/fr/roles";
import { stepTools } from "@/lib/i18n/fr/step-tools";

import { ModuleMenu } from "./module-menu";
import { RolesPanel, type RolesPanelProps } from "./roles-panel";
import { useStepWhy } from "./step-why";

const fr = { dialogs, roles, stepTools };

const t = fr.roles;

/**
 * « Qui fait quoi » in the large modal (proto rolesModal), under its title
 * the open step's why, which the module's head no longer writes (Sacha,
 * 27/11/2026), else what the panel lists.
 */
export function RolesDialog({
  open,
  onOpenChange,
  ...panel
}: RolesPanelProps & {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const why = useStepWhy();
  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={t.title}
      description={why ?? t.description}
      closeLabel={fr.dialogs.close}
      size="wide"
    >
      <RolesPanel {...panel} />
    </FormDialog>
  );
}

/**
 * « Qui fait quoi » of a module's header: an entry of its « ⋯ »
 * (02/01/2027: repeated on every page, never a button of its own), which
 * opens `RolesDialog`. Stand-alone: `ModuleHeader` lays it in its actions;
 * the module builds the roles, links and history (models:
 * `ProductionRoles`, `DesignRoles`).
 */
export function WhoDoesWhatButton(props: RolesPanelProps) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <ModuleMenu
        menuKey="roles"
        order={-1}
        label={fr.stepTools.more}
        actions={[
          {
            key: "roles",
            label: t.button,
            icon: IconUsers2,
            onSelect: () => setOpen(true),
          },
        ]}
      />
      <RolesDialog {...props} open={open} onOpenChange={setOpen} />
    </>
  );
}

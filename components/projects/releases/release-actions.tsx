"use client";

import { IconCheck, IconLayers, IconSliders } from "nucleo-sharp-essential";
import { useState } from "react";

import { FormMessage } from "@/components/auth/form-message";
import { SettingsForm } from "@/components/projects/releases/common-settings";
import { ModeForm } from "@/components/projects/releases/releases-view";
import { FormDialog } from "@/components/ui/form-dialog";
import { RowActions } from "@/components/ui/row-actions";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { markAllCoherent } from "@/lib/distribution/common-settings-actions";
import type { CommonSettings } from "@/lib/distribution/common-settings-queries";
import { collectiveReleases } from "@/lib/i18n/fr/collective-releases";
import { dialogs } from "@/lib/i18n/fr/dialogs";
import type { ReleaseMode } from "@/lib/release/collective-rules";

const fr = { collectiveReleases, dialogs };
const t = fr.collectiveReleases;

/** The page's gestures, all in one « … » (Sacha 02/01/2027: too many
 * buttons): the settings the releases share, their mode (its item says the
 * one in force), the coherent checks of all of them at once. */
export function ReleaseActions({
  projectId,
  mode,
  settings,
  canEditRights,
}: {
  projectId: string;
  mode: ReleaseMode;
  // Null for who does not hold the dossiers; nothing common to one release.
  settings: CommonSettings | null;
  // The ℗ is the Catalogue's.
  canEditRights: boolean;
}) {
  const [open, setOpen] = useState<"settings" | "mode" | null>(null);
  const { pending, error, run } = useWriteSubmit(
    undefined,
    t.common.markCoherent,
  );
  const common = settings && settings.releases.length > 1 ? settings : null;
  const close = () => setOpen(null);
  return (
    <>
      <RowActions
        label={t.common.more}
        size="icon-lg"
        actions={[
          ...(common
            ? [
                {
                  key: "settings",
                  label: t.common.open,
                  icon: IconSliders,
                  onSelect: () => setOpen("settings"),
                },
                {
                  key: "coherent",
                  label: t.common.markCoherent,
                  icon: IconCheck,
                  onSelect: () => {
                    if (!pending) run(() => markAllCoherent(projectId));
                  },
                },
              ]
            : []),
          {
            key: "mode",
            label: `${t.mode.title} · ${t.modes[mode]}`,
            icon: IconLayers,
            onSelect: () => setOpen("mode"),
          },
        ]}
      />
      {error && <FormMessage kind="error">{error}</FormMessage>}
      <FormDialog
        open={open !== null}
        onOpenChange={(next) => !next && close()}
        title={open === "mode" ? t.mode.title : t.common.open}
        description={open === "mode" ? t.mode.description : undefined}
        closeLabel={fr.dialogs.close}
      >
        {open === "settings" && common && (
          <SettingsForm
            projectId={projectId}
            settings={common}
            canEditRights={canEditRights}
            onDone={close}
          />
        )}
        {open === "mode" && (
          <ModeForm projectId={projectId} mode={mode} onDone={close} />
        )}
      </FormDialog>
    </>
  );
}

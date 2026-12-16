"use client";

import { ModuleMenu } from "@/components/shell/module/module-menu";
import { IconXmark } from "nucleo-sharp-essential";

import { IconPause } from "@/components/icons";
import { ReasonForm } from "@/components/ui/reason-form";
import { setActivationLife } from "@/lib/activations/journey-actions";
import { activationJourney } from "@/lib/i18n/fr/activation-journey";

const fr = { activationJourney };

const t = fr.activationJourney.life;

/**
 * « Suspendre » and « Annuler l'activation » at the foot of the open
 * activation (proto reasonModal): the glass modal says what follows and
 * asks the reason. « Reprendre » sits in « Maintenant ».
 */
export function LifeButtons({
  projectId,
  activationId,
  title,
  canSuspend,
}: {
  projectId: string;
  activationId: string;
  title: string;
  canSuspend: boolean;
}) {
  const ids = { projectId, activationId };
  // In the header's « ⋯ », beside the title (07/12/2026: it floated alone
  // under the point), with the step's tools when there are (`ModuleMenu`).
  return (
    <ModuleMenu
      menuKey="activation-life"
      order={1}
      label={t.more(title)}
      actions={[
        ...(canSuspend
          ? [
              {
                key: "suspend",
                label: t.suspend,
                icon: IconPause,
                dialog: {
                  size: "compact" as const,
                  title: t.suspendTitle(title),
                  description: t.suspendEffect,
                  body: (close: () => void) => (
                    <ReasonForm
                      label={t.reason}
                      submitLabel={t.suspend}
                      doneMessage=""
                      run={(reason) =>
                        setActivationLife({ ...ids, action: "suspend", reason })
                      }
                      onDone={close}
                    />
                  ),
                },
              },
            ]
          : []),
        {
          key: "cancel",
          label: t.cancel,
          icon: IconXmark,
          dialog: {
            size: "compact" as const,
            title: t.cancelTitle(title),
            description: t.cancelEffect,
            body: (close: () => void) => (
              <ReasonForm
                label={t.reason}
                submitLabel={t.cancel}
                doneMessage=""
                run={(reason) =>
                  setActivationLife({ ...ids, action: "cancel", reason })
                }
                onDone={close}
              />
            ),
          },
        },
      ]}
    />
  );
}

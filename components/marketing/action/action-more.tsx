"use client";

import { useRouter } from "next/navigation";
import { IconTrash } from "nucleo-sharp-essential";
import { useTransition } from "react";

import { RowActions } from "@/components/ui/row-actions";
import { toast } from "@/components/ui/toast";
import { routes } from "@/lib/auth/redirects";
import { marketingPlanche } from "@/lib/i18n/fr/marketing-planche";
import {
  removeActionFromPlan,
  restoreRemovedAction,
} from "@/lib/marketing/actions/remove";

const t = marketingPlanche;

/**
 * The « ⋯ » of an action's page: « Retirer du plan », offered only while
 * nobody has worked on it. No confirmation, as « Supprimer » in the Brief:
 * the toast's « Annuler » adds it again, and it outlives the page left.
 */
export function ActionMore({
  projectId,
  actionId,
  name,
}: {
  projectId: string;
  actionId: string;
  name: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  // A transition of its own (not useWriteSubmit): its toast carries an undo.
  const remove = () => {
    if (pending) return;
    startTransition(async () => {
      const result = await removeActionFromPlan(projectId, actionId);
      if (!result.ok) return void toast.error(result.error);
      const { removed } = result;
      toast(t.head.removed(name), {
        action: {
          label: t.undo,
          onClick: () =>
            void restoreRemovedAction(projectId, removed).then(
              (res) => !res.ok && toast.error(res.error),
            ),
        },
      });
      router.replace(routes.projectMarketing(projectId));
    });
  };
  return (
    <RowActions
      label={t.sheet.menu}
      size="icon-lg"
      actions={[
        {
          key: "remove",
          label: t.head.remove,
          icon: IconTrash,
          onSelect: remove,
        },
      ]}
    />
  );
}

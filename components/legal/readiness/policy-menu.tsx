"use client";

import { IconSliders } from "nucleo-sharp-essential";

import { SacemPolicyToggle } from "@/components/legal/readiness/readiness-gestures";
import { RowActions } from "@/components/ui/row-actions";
import { legalReadiness } from "@/lib/i18n/fr/legal-readiness";

const fr = { legalReadiness };
const t = fr.legalReadiness;

/** The label's policy (« SACEM bloquante »), for the direction, in the
 * « ⋯ » beside the verdict (proto validé le 07/12/2026): it is set once,
 * never read at every visit. */
export function PolicyMenu({
  projectId,
  sacemBlocks,
}: {
  projectId: string;
  sacemBlocks: boolean;
}) {
  return (
    <RowActions
      label={t.menu}
      actions={[
        {
          key: "policy",
          label: `${t.policy.sacem} : ${sacemBlocks ? "oui" : "non"}`,
          icon: IconSliders,
          dialog: {
            title: t.policyDialog,
            description: t.policy.body(sacemBlocks),
            body: () => (
              <SacemPolicyToggle
                projectId={projectId}
                sacemBlocks={sacemBlocks}
              />
            ),
          },
        },
      ]}
    />
  );
}

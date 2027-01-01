"use client";

import { useState } from "react";

import { FormMessage } from "@/components/auth/form-message";
import { CreateContactDialog } from "@/components/network/create-contact-dialog";
import { holderGroups } from "@/components/production/teams/holder-groups";
import { Button } from "@/components/ui/button";
import { PickList } from "@/components/ui/pick-list";
import { usePickListDone } from "@/components/ui/pick-list-context";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import type { Member } from "@/lib/framing/related";
import { productionNeeds } from "@/lib/i18n/fr/production-needs";
import { NETWORK_ROLES } from "@/lib/network/types";
import {
  assignProductionNeed,
  changeProductionHolder,
  removeProductionAssignment,
} from "@/lib/production/needs-actions";
import { FAMILY_NETWORK_ROLES } from "@/lib/production/roles";
import type {
  NetworkOption,
  ProductionAssignment,
  ProductionNeed,
} from "@/lib/production/sheet";

const t = productionNeeds;

/**
 * The menu of a place on a position: who may hold it (holderGroups), saved
 * at once. Someone already there is replaced in one go, or leaves with
 * « Retirer du poste ». Nobody fits: « Ajouter « X » au Réseau » creates the
 * contact with the family's role, then chooses them.
 */
export function HolderPickList({
  projectId,
  need,
  assignment,
  members,
  contacts,
  canAddContact,
  onCreating,
}: {
  projectId: string;
  need: ProductionNeed;
  assignment: ProductionAssignment | null;
  members: Member[];
  contacts: NetworkOption[];
  canAddContact: boolean;
  // The contact's window opens or closes: the menu stays open under it.
  onCreating: (creating: boolean) => void;
}) {
  const closeHost = usePickListDone();
  const [creating, setCreating] = useState<string | null>(null);
  const { pending, error, run } = useWriteSubmit(closeHost, t.assign.done);
  const create = (name: string | null) => {
    setCreating(name);
    onCreating(name !== null);
  };
  const choose = (holder: string) =>
    assignment
      ? changeProductionHolder({
          projectId,
          assignmentId: assignment.id,
          holder,
        })
      : assignProductionNeed({
          projectId,
          needId: need.id,
          holder,
          availability: "to_confirm",
          note: "",
        });
  const role = NETWORK_ROLES.find(
    (r) => r === FAMILY_NETWORK_ROLES[need.family][0],
  );
  return (
    <>
      <PickList
        searchable
        openList
        searchLabel={t.holders.search}
        groups={holderGroups(need, members, contacts)}
        done={t.assign.done}
        onChoose={choose}
        footer={(query) =>
          !assignment && !(canAddContact && query.trim()) ? null : (
            <div className="flex flex-wrap gap-2">
              {canAddContact && query.trim() && (
                <Button
                  variant="outline"
                  size="sm"
                  disabled={pending}
                  onClick={() => create(query.trim())}
                >
                  {t.holders.create(query.trim())}
                </Button>
              )}
              {assignment && (
                <Button
                  variant="outline"
                  size="sm"
                  disabled={pending}
                  onClick={() =>
                    run(
                      () =>
                        removeProductionAssignment({
                          projectId,
                          assignmentId: assignment.id,
                        }),
                      t.assignment.removed,
                    )
                  }
                >
                  {t.assignment.remove}
                </Button>
              )}
              <FormMessage kind="error" className="w-full">
                {error}
              </FormMessage>
            </div>
          )
        }
      />
      <CreateContactDialog
        open={creating !== null}
        onOpenChange={(open) => !open && create(null)}
        name={creating ?? ""}
        roles={role ? [role] : []}
        title={t.holders.createTitle}
        onCreated={(id) => {
          create(null);
          run(() => choose(`contact:${id}`));
        }}
      />
    </>
  );
}

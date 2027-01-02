"use client";

import { useState } from "react";

import { FormMessage } from "@/components/auth/form-message";
import { CreateContactDialog } from "@/components/network/create-contact-dialog";
import { Button } from "@/components/ui/button";
import { PersonSelect } from "@/components/ui/person-select";
import { PickList, type PickOption } from "@/components/ui/pick-list";
import { usePickListDone } from "@/components/ui/pick-list-context";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { productionMontage } from "@/lib/i18n/fr/production-montage";
import { networkRolesOf, rolesText } from "@/lib/network/types";
import { saveEditor } from "@/lib/production/post/montage-actions";
import type { PostPeople } from "@/lib/production/post/types";
import type { Holder, NetworkOption } from "@/lib/production/sheet";

const t = productionMontage.send;

const avatar = { pictureUrl: null };

/** Who edits, in its selector: the Réseau's videographers first, PDS's
 * members, then the rest of the Réseau once a name is typed; a new one is
 * added there. Saved at the choice. */
export function EditorSelect({
  projectId,
  sheetId,
  holder,
  people,
  canAddContact,
  invalid,
  describedBy,
}: {
  projectId: string;
  sheetId: string;
  holder: Holder | null;
  people: PostPeople;
  canAddContact: boolean;
  invalid: boolean;
  describedBy?: string;
}) {
  return (
    <PersonSelect
      id="montage-editor"
      value={holder ? { name: holder.name, sub: "" } : null}
      label={t.editor}
      placeholder={t.choose}
      invalid={invalid}
      describedBy={describedBy}
    >
      {(hold) => (
        <EditorList
          people={people}
          holder={holder}
          canAddContact={canAddContact}
          onCreating={hold}
          choose={(value) => saveEditor({ projectId, sheetId, holder: value })}
        />
      )}
    </PersonSelect>
  );
}

function EditorList({
  people,
  holder,
  canAddContact,
  onCreating,
  choose,
}: {
  people: PostPeople;
  holder: Holder | null;
  canAddContact: boolean;
  onCreating: (creating: boolean) => void;
  choose: (value: string) => ReturnType<typeof saveEditor>;
}) {
  const closeHost = usePickListDone();
  const [creating, setCreating] = useState<string | null>(null);
  const { pending, error, run } = useWriteSubmit(closeHost, t.editorSaved);
  const create = (name: string | null) => {
    setCreating(name);
    onCreating(name !== null);
  };
  const known = (c: NetworkOption) => c.roles.includes("videographer");
  const option = (c: NetworkOption): PickOption => ({
    id: `contact:${c.id}`,
    label: c.name,
    detail: rolesText(networkRolesOf(c.roles)) || null,
    avatar,
  });
  return (
    <>
      <PickList
        searchable
        openList
        searchLabel={t.search}
        selectedId={
          holder
            ? `${holder.kind === "person" ? "person" : "contact"}:${holder.id}`
            : null
        }
        done={t.editorSaved}
        onChoose={choose}
        groups={[
          {
            label: t.known,
            options: people.contacts.filter(known).map(option),
          },
          {
            label: t.members,
            options: people.members.map((m) => ({
              id: `person:${m.personId}`,
              label: m.name,
              avatar,
            })),
          },
          {
            label: t.network,
            searchOnly: true,
            options: people.contacts.filter((c) => !known(c)).map(option),
          },
        ]}
        footer={(query) =>
          canAddContact && query.trim() ? (
            <div className="flex flex-col gap-2">
              <Button
                variant="outline"
                size="sm"
                className="self-start"
                disabled={pending}
                onClick={() => create(query.trim())}
              >
                {t.create(query.trim())}
              </Button>
              <FormMessage kind="error">{error}</FormMessage>
            </div>
          ) : null
        }
      />
      <CreateContactDialog
        open={creating !== null}
        onOpenChange={(open) => !open && create(null)}
        name={creating ?? ""}
        roles={["videographer"]}
        title={t.createTitle}
        onCreated={(id) => {
          create(null);
          run(() => choose(`contact:${id}`));
        }}
      />
    </>
  );
}

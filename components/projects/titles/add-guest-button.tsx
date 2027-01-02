"use client";

import dynamic from "next/dynamic";
import { useState } from "react";

import { SearchSelect } from "@/components/ui/search-select";
import { useWriteSubmit } from "@/components/ui/use-write-submit";
import { toast } from "@/components/ui/toast";
import { artistSelections } from "@/lib/i18n/fr/artist-selections";
import { projectTitles } from "@/lib/i18n/fr/project-titles";
import { addProjectGuest } from "@/lib/projects/guest-actions";

const fr = { artistSelections, projectTitles };

// The dialog of the other artist selectors, loaded when first asked.
const CreateArtistDialog = dynamic(() =>
  import("@/components/catalog/create-artist-dialog").then(
    (m) => m.CreateArtistDialog,
  ),
);

// `onDone`: asked from « ⋯ », the same choice is the field of its modal.
/** « Ajouter un invité » in two clicks: the button opens the artists, the
 * choice adds him (his title « à nommer » and his deal follow). An artist
 * missing from the Catalogue is created there, then invited at once. */
export function AddGuestButton({
  projectId,
  options,
  onDone,
}: {
  projectId: string;
  // The artists not invited yet: id → name.
  options: Record<string, string>;
  onDone?: () => void;
}) {
  const t = fr.projectTitles.guest;
  const { pending, run } = useWriteSubmit(onDone, t.done);
  const picker = fr.artistSelections.picker;
  const [dialogName, setDialogName] = useState<string | null>(null);
  const invite = (artistId: string) =>
    run(async () => {
      const result = await addProjectGuest({ projectId, artistId });
      if (!result.ok) toast.error(result.error);
      return result;
    });
  return (
    <>
      <SearchSelect
        id="add-project-guest"
        label={t.add}
        button={onDone ? undefined : t.add}
        fill={Boolean(onDone)}
        placeholder={t.search}
        options={options}
        value=""
        disabled={pending}
        onChange={invite}
        onCreate={setDialogName}
        createLabel={(name) =>
          name ? picker.createNamed(name) : picker.create
        }
        searchPlaceholder={t.search}
        emptyLabel={t.empty}
      />
      {dialogName !== null && (
        <CreateArtistDialog
          open
          onOpenChange={(open) => !open && setDialogName(null)}
          initialName={dialogName}
          onCreated={(artist) => invite(artist.id)}
        />
      )}
    </>
  );
}

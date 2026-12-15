"use client";

import { IconImage } from "nucleo-sharp-essential";
import { useRef, useState } from "react";

import {
  defaultNetworkListIcon,
  networkListIcons,
} from "@/components/network/lists/list-icons";
import { FieldFrame } from "@/components/ui/form-layout";
import { toast } from "@/components/ui/toast";
import { useObjectUrl } from "@/components/ui/use-object-url";
import { networkFolders } from "@/lib/i18n/fr/network-folders";
import {
  NETWORK_LIST_ICONS,
  type NetworkListIcon,
  type NetworkListLook,
} from "@/lib/network/list-look";
import { setNetworkListLook } from "@/lib/network/list-look-actions";
import { NETWORK_PICTURE_EXTENSIONS } from "@/lib/network/picture-rules";
import { squarePicture } from "@/lib/network/picture-resize";
import { cn } from "@/lib/utils";

const fr = { networkFolders };

/** What the field holds: an icon (null: the default), or a picture, chosen
 * (`file`) or the list's own (`kept`, until removed). */
export type ListLookValue = {
  icon: NetworkListIcon | null;
  file: File | null;
  kept: boolean;
};

export const lookValueOf = (look: NetworkListLook | null): ListLookValue => ({
  icon: look?.icon ?? null,
  file: null,
  kept: look?.imageUrl != null,
});

/** The form of `setNetworkListLook` for this value. */
export function lookFormData(listId: string, value: ListLookValue): FormData {
  const form = new FormData();
  form.set("listId", listId);
  form.set("icon", value.icon ?? "");
  if (value.file) form.set("image", value.file);
  if (!value.kept && !value.file) form.set("imageRemoved", "1");
  return form;
}

/** A new list's look, once it exists: a look that fails is said, the list
 * stays. */
export async function saveNewListLook(listId: string, value: ListLookValue) {
  if (!value.icon && !value.file) return;
  const result = await setNetworkListLook(lookFormData(listId, value));
  if (!result.ok) toast.error(result.error);
}

const tileClass = (active: boolean) =>
  cn(
    "flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-md border text-[color:var(--text-secondary)] outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
    active
      ? "border-primary bg-[var(--surface-sunken)] text-[color:var(--text-primary)]"
      : "border-[color:var(--border-hairline)] bg-[var(--surface-raised)] [@media(hover:hover)]:hover:border-[color:var(--border-hover)]",
  );

/**
 * The icon or picture of a list (Ibé, 09/12/2026): the default icon, a
 * small series, then one tile for a picture of its own, which opens the file
 * picker (cropped square in the browser). One choice: a picture replaces the
 * icon, an icon drops the picture.
 */
export function ListLookField({
  value,
  onChange,
  currentImageUrl,
}: {
  value: ListLookValue;
  onChange: (value: ListLookValue) => void;
  // The list's own picture, shown while it is kept.
  currentImageUrl: string | null;
}) {
  const t = fr.networkFolders.look;
  const chooser = useRef<HTMLInputElement>(null);
  const [unreadable, setUnreadable] = useState(false);
  const preview = useObjectUrl(value.file);
  const shown = preview ?? (value.kept ? currentImageUrl : null);
  const withIcon = (icon: NetworkListIcon | null) =>
    onChange({ icon, file: null, kept: false });

  async function choose(file: File | undefined) {
    if (chooser.current) chooser.current.value = "";
    if (!file) return;
    const square = await squarePicture(file);
    setUnreadable(!square);
    if (square) onChange({ icon: null, file: square, kept: false });
  }

  const Default = defaultNetworkListIcon;
  return (
    <FieldFrame label={t.iconsLabel} error={unreadable ? t.unreadable : null}>
      <div
        role="group"
        aria-label={t.iconsLabel}
        className="flex flex-wrap gap-2"
      >
        <button
          type="button"
          aria-pressed={!shown && value.icon === null}
          aria-label={t.defaultIcon}
          className={tileClass(!shown && value.icon === null)}
          onClick={() => withIcon(null)}
        >
          <Default aria-hidden className="size-5" />
        </button>
        {NETWORK_LIST_ICONS.map((key) => {
          const Icon = networkListIcons[key];
          const active = !shown && value.icon === key;
          return (
            <button
              key={key}
              type="button"
              aria-pressed={active}
              aria-label={t.icons[key]}
              className={tileClass(active)}
              onClick={() => withIcon(key)}
            >
              <Icon aria-hidden className="size-5" />
            </button>
          );
        })}
        <button
          type="button"
          aria-pressed={shown !== null}
          aria-label={t.image}
          className={tileClass(shown !== null)}
          onClick={() => chooser.current?.click()}
        >
          {shown ? (
            // A local or signed address, shown as it will be.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={shown} alt="" className="size-full object-cover" />
          ) : (
            <IconImage aria-hidden className="size-5" />
          )}
        </button>
      </div>
      <input
        ref={chooser}
        type="file"
        hidden
        accept={Object.keys(NETWORK_PICTURE_EXTENSIONS).join(",")}
        onChange={(event) => void choose(event.target.files?.[0])}
      />
    </FieldFrame>
  );
}

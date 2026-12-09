import {
  IconFilm,
  IconGridCirclePlus,
  IconImage,
  IconMicrophone,
  IconUnorderedList,
  IconUsersHeart,
  type IconProps,
} from "nucleo-sharp-essential";
import type { ComponentType } from "react";

import { IconMobile, IconNewspaper } from "@/components/icons";
import type { BoardKinds } from "@/components/ui/planche/model";
import { marketingPlanche } from "@/lib/i18n/fr/marketing-planche";
import { PLANCHE_TYPES, type PlancheType } from "@/lib/marketing/planche/types";

/** The icon of each type of action (Nucleo Sharp; no colour per type). On
 * the frieze in the large view only, on the type tiles everywhere. */
export const TYPE_ICONS: Record<PlancheType, ComponentType<IconProps>> = {
  clip: IconFilm,
  social: IconMobile,
  playlist: IconUnorderedList,
  press: IconNewspaper,
  influence: IconUsersHeart,
  visual: IconImage,
  event: IconMicrophone,
  other: IconGridCirclePlus,
};

/** A type's icon, by its key. */
export function TypeIcon({
  type,
  className,
}: {
  type: PlancheType;
  className?: string;
}) {
  const Icon = TYPE_ICONS[type];
  return <Icon aria-hidden className={className} />;
}

/** The eight types as the Planche's kinds (components/ui/planche). */
export const MARKETING_KINDS: BoardKinds = Object.fromEntries(
  PLANCHE_TYPES.map((type) => [
    type,
    { label: marketingPlanche.types[type].label, icon: TYPE_ICONS[type] },
  ]),
);

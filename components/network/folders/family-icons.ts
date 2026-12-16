import {
  IconCamera,
  IconFolderOpen,
  IconMicrophone,
  IconOffice,
} from "nucleo-sharp-essential";

import { IconBriefcase, IconDisc, IconNewspaper } from "@/components/icons";
import type { FolderIcon } from "@/components/ui/folder-tile";
import type { NetworkFamilyId } from "@/lib/network/families";

/** The icon of each family, drawn in its disc. */
export const familyIcons: Record<NetworkFamilyId, FolderIcon> = {
  artists: IconMicrophone,
  music: IconDisc,
  image: IconCamera,
  media: IconNewspaper,
  business: IconBriefcase,
  structures: IconOffice,
  other: IconFolderOpen,
};

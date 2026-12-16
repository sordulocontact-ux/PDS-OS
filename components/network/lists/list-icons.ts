import {
  IconBolt,
  IconBookmark,
  IconCamera,
  IconFilm,
  IconHandshake,
  IconHeart2,
  IconMicrophone,
  IconRocket,
  IconSparkle3,
  IconStar,
  IconTag,
  IconUnorderedList,
} from "nucleo-sharp-essential";

import type { FolderIcon } from "@/components/ui/folder-tile";
import type { NetworkListIcon } from "@/lib/network/list-look";

/** What each icon key of a list draws. */
export const networkListIcons: Record<NetworkListIcon, FolderIcon> = {
  star: IconStar,
  heart: IconHeart2,
  microphone: IconMicrophone,
  camera: IconCamera,
  film: IconFilm,
  rocket: IconRocket,
  bolt: IconBolt,
  handshake: IconHandshake,
  bookmark: IconBookmark,
  sparkle: IconSparkle3,
  tag: IconTag,
};

/** The icon of a list that chose none. */
export const defaultNetworkListIcon: FolderIcon = IconUnorderedList;

export const networkListIconOf = (icon: NetworkListIcon | null): FolderIcon =>
  icon ? networkListIcons[icon] : defaultNetworkListIcon;

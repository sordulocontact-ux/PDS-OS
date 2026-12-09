import {
  IconCalendarDays,
  IconEarth,
  IconFile,
  IconImage,
  IconLayers,
  IconShieldCheck,
  IconTag,
  IconUser,
  IconUsers2,
} from "nucleo-sharp-essential";
import type { ComponentType } from "react";

import { IconDisc } from "@/components/icons";

export type FieldIcon = ComponentType<{ className?: string; "aria-hidden"?: boolean }>;

/** The icon of a value of the delivery file, by its key (Nucleo, no fill,
 * no colour by type). Chosen where it is drawn: a client card cannot
 * receive a component from the server. */
export function fieldIcon(key: string): FieldIcon {
  if (key.startsWith("isrc-") || key === "upc" || key === "label" || key === "priceTier") return IconTag;
  if (key.startsWith("credits-") || key.startsWith("others-")) return IconUsers2;
  if (key === "artist" || key === "validator" || key.startsWith("platforms-")) return IconUser;
  if (
    key.startsWith("pline-") ||
    key === "legal" ||
    key.startsWith("constraint-") ||
    key.startsWith("clearance-") ||
    key === "contracts"
  )
    return IconShieldCheck;
  if (key === "releaseDate" || key === "preorder" || key === "prelisten") return IconCalendarDays;
  if (key === "format") return IconLayers;
  if (key === "cover") return IconImage;
  if (key === "territories") return IconEarth;
  if (key === "notes") return IconFile;
  return IconDisc;
}

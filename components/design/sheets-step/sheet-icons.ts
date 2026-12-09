import {
  IconAspectRatioSquare2,
  IconCalendarDays,
  IconClipboard,
  IconFeather,
  IconImage,
  IconLayers,
  IconLightbulb3,
  IconLink,
  IconMoneyBillCoin,
  IconMsgWriting,
  IconPenWriting4,
  IconStopwatch,
} from "nucleo-sharp-essential";

import { IconMobile } from "@/components/icons/mobile";
import type { SheetFieldKey } from "@/lib/design/sheet-model";

type Icon = React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;

/** The icon of each card of a Fiche (the Planche, Sacha 04/12/2026: a thin
 * sharp stroke, no fill, no colour by type). */
export const SHEET_ICONS: Record<SheetFieldKey, Icon> = {
  concept: IconLightbulb3,
  intention: IconFeather,
  duration: IconStopwatch,
  ratios: IconAspectRatioSquare2,
  platforms: IconMobile,
  subtitles: IconMsgWriting,
  variants: IconLayers,
  notes: IconPenWriting4,
  file_format: IconImage,
  shoot_date: IconCalendarDays,
  post_start: IconCalendarDays,
  post_deadline: IconCalendarDays,
  delivery_date: IconCalendarDays,
  budget: IconMoneyBillCoin,
  dependencies: IconLink,
  production_notes: IconClipboard,
};

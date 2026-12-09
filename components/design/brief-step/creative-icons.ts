import {
  IconFeather,
  IconImage,
  IconTarget,
  IconTriangleWarning,
} from "nucleo-sharp-essential";

import type { DesignTopic } from "@/lib/design/intentions";

type Icon = React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;

/** The icons of the Brief créatif's cards (thin sharp stroke, no fill). */
export const TOPIC_ICONS: Record<DesignTopic, Icon> = {
  story: IconTarget,
  tone: IconFeather,
  look: IconImage,
  musts: IconTriangleWarning,
};

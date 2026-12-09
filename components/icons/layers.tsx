import { Icon, type IconProps } from "nucleo-sharp-essential";

import { SharpStroke } from "./sharp-stroke";

export function IconLayers(props: IconProps) {
  return (
    <Icon {...props}>
      <SharpStroke>
        <path d="M12 3L21 8L12 13L3 8Z" />
        <path d="M3 12L12 17L21 12" />
        <path d="M3 16L12 21L21 16" />
      </SharpStroke>
    </Icon>
  );
}

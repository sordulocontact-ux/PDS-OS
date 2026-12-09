import { Icon, type IconProps } from "nucleo-sharp-essential";

import { SharpStroke } from "./sharp-stroke";

/** A phone screen: « contenus réseaux » (the Planche). */
export function IconMobile(props: IconProps) {
  return (
    <Icon {...props}>
      <SharpStroke>
        <path d="M17 2H7V22H17V2Z" />
        <path d="M11 18H13" />
      </SharpStroke>
    </Icon>
  );
}

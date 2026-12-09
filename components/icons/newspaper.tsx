import { Icon, type IconProps } from "nucleo-sharp-essential";

import { SharpStroke } from "./sharp-stroke";

/** A newspaper: « presse » (the Planche). */
export function IconNewspaper(props: IconProps) {
  return (
    <Icon {...props}>
      <SharpStroke>
        <path d="M3 4H17V20H3V4Z" />
        <path d="M17 8H21V20H17" />
        <path d="M7 8H13" />
        <path d="M7 12H13" />
        <path d="M7 16H10" />
      </SharpStroke>
    </Icon>
  );
}

import { Icon, type IconProps } from "nucleo-sharp-essential";

import { SharpStroke } from "./sharp-stroke";

/** A compass (« boussole »): the positioning of a release (the Planche). */
export function IconCompass(props: IconProps) {
  return (
    <Icon {...props}>
      <SharpStroke>
        <circle cx="12" cy="12" r="10" />
        <path d="M16 8L13.5 13.5L8 16L10.5 10.5L16 8Z" />
      </SharpStroke>
    </Icon>
  );
}

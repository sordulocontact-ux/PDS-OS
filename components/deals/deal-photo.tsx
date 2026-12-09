import { Avatar } from "@/components/ui/avatar";
import { dealName } from "@/lib/deals/names";
import type { Deal } from "@/lib/deals/types";
import { cn } from "@/lib/utils";

const SIZES = {
  sm: "size-8",
  md: "size-10",
  lg: "size-14",
} as const;

export type DealPhotoSize = keyof typeof SIZES;

type PhotoDeal = Pick<
  Deal,
  | "artistName"
  | "counterpartName"
  | "pictureUrl"
  | "titleLabel"
  | "titlePosition"
  | "projectTitle"
>;

/**
 * A deal's picture (Ibé 30/11/2026: « photo de l'artiste, logo de la
 * marque »): the artist's photo for a music deal, the logo of the label or
 * brand (a contact of the Réseau) beside it, else initials. Round for a
 * person, a rounded square for a structure, as the proto's `photo(..., "sq")`.
 * Sizes: `sm` 32 px (a list row), `md` 40 px, `lg` 56 px (beside a deal's
 * title).
 */
export function DealPhoto({
  deal,
  size = "sm",
  className,
}: {
  deal: PhotoDeal;
  size?: DealPhotoSize;
  className?: string;
}) {
  const structure = deal.counterpartName !== null;
  return (
    <Avatar
      name={
        structure ? deal.counterpartName! : (deal.artistName ?? dealName(deal))
      }
      pictureUrl={deal.pictureUrl}
      contain={structure}
      className={cn(
        SIZES[size],
        structure && "rounded-[var(--radius-xl)]",
        className,
      )}
    />
  );
}

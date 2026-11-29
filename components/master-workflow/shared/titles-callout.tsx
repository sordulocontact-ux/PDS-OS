import { buttonVariants } from "@/components/ui/button";
import { ToneCallout } from "@/components/ui/tone-callout";
import { ViewLink } from "@/components/ui/view-link";

/**
 * What other titles of a Master of several titles still wait for, said on
 * the page of the title shown: one line naming them, then a button per
 * title that opens its own page, where the gesture is (audit du 29/11/2026:
 * « chaque blocage dit quel titre et où le faire »). Never an alert nor a
 * gesture of theirs on this title's page.
 */
export function TitlesCallout({
  tone = "neutral",
  text,
  links,
}: {
  tone?: "neutral" | "info";
  text: string;
  links: { key: string; href: string; label: string }[];
}) {
  return (
    <ToneCallout tone={tone} as="div" contentClassName="flex flex-col gap-3">
      <span>{text}</span>
      <span className="flex flex-wrap gap-2">
        {links.map((link) => (
          <ViewLink
            key={link.key}
            href={link.href}
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            {link.label}
          </ViewLink>
        ))}
      </span>
    </ToneCallout>
  );
}

import { IconCalendarDays } from "nucleo-sharp-essential";

import { IconCircleCheck } from "@/components/icons";
import { titleOf } from "@/components/work/work-row";
import { CardLinks } from "@/components/ui/card-links";
import { MarkedText } from "@/components/ui/marked-text";
import { SentenceCard } from "@/components/ui/sentence-card";
import { routes } from "@/lib/auth/redirects";
import { formatSlot } from "@/lib/calls/format";
import type { CallListItem } from "@/lib/calls/queries";
import { shell } from "@/lib/i18n/fr/shell";
import type { WorkRow } from "@/lib/work/rows";

const fr = { shell };
const t = fr.shell.home.cards;

// « Aussi à vous » lists three moves; the rest are in Travail.
const LISTED = 3;

/** The reader's moves after « Maintenant », listed (each opens its
 * gesture, its project under it); the foot opens Travail. */
export function HomeAlsoCard({
  rows,
  className,
}: {
  rows: WorkRow[];
  className?: string;
}) {
  return (
    <SentenceCard
      icon={IconCircleCheck}
      title={t.also.title}
      href={routes.work}
      linkOn="foot"
      foot={t.also.open}
      className={className}
      visual={
        <CardLinks
          items={rows.slice(0, LISTED).map((row) => ({
            key: row.key,
            href: row.href,
            title: <MarkedText text={titleOf(row)} />,
            sub: row.projectTitle,
          }))}
        />
      }
    />
  );
}

/** « À venir » (Sacha 02/12/2026, the Calendrier's next calls), listed:
 * each opens its call, the foot opens the Calendrier. Nothing coming: no
 * card. */
export function HomeCallsCard({
  calls,
  className,
}: {
  calls: CallListItem[];
  className?: string;
}) {
  if (calls.length === 0) return null;
  return (
    <SentenceCard
      icon={IconCalendarDays}
      title={t.calls.title}
      href={routes.calendar}
      linkOn="foot"
      foot={t.calls.open}
      className={className}
      visual={
        <CardLinks
          items={calls.map((call) => ({
            key: call.id,
            href: call.href,
            title: call.title,
            sub: [formatSlot(call), call.projectTitle]
              .filter(Boolean)
              .join(" · "),
          }))}
        />
      }
    />
  );
}

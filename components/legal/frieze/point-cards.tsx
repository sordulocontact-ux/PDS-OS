import { IconChevronDown } from "nucleo-sharp-essential";

import { IconDisc } from "@/components/icons";
import { PersonCard } from "@/components/legal/sons/person-card";
import { CardTabs } from "@/components/ui/card-tabs";
import { CardTabDetail } from "@/components/ui/card-tabs-parts";
import { legalCollective } from "@/lib/i18n/fr/legal-collective";
import { legalDemarches } from "@/lib/i18n/fr/legal-demarches";
import type { CardTone, LegalCard } from "@/lib/legal/person-cards";
import { legalCardTone } from "@/lib/ui/state-tones";
import { cn } from "@/lib/utils";

const fr = { legalCollective, legalDemarches };

// The colour is the state's, never the kind's (PRINCIPES 9).
const TONE: Record<Exclude<CardTone, null>, string> = {
  me: "text-[color:var(--selection)]",
  late: "text-error",
  wait: "text-[color:var(--text-secondary)]",
  lock: "text-[color:var(--text-tertiary)]",
  done: "text-[color:var(--text-secondary)]",
};

/**
 * « Accords », one card per person (audit du Juridique du 04/12/2026, « Une
 * carte par personne »): at rest each card says one state (the gesture in
 * blue, whom it waits for, or what is done), the whole card a link to the
 * person's address. The card of the address (`open`) becomes the tab of
 * its detail: the row lines up in a column of compact cards beside it
 * (CardTabs, Sacha 09/12/2026), `children` the démarche as its page renders
 * it. The open card, its ×, Échap close it (`closeHref`, the point's
 * address); a point of one card keeps it open, under its card. The borrowings follow (« Œuvre reprise », same
 * principle), then the agreements that ask nothing, folded (« Sans accord ·
 * n »). `readOnly`: a locked point, its cards read only. `extra`: cards
 * after the people's (a main artist to add, « Ajouter une personne »).
 */
export function PointCards({
  cards,
  folded = [],
  open,
  closeHref,
  readOnly = false,
  extra,
  children,
}: {
  cards: LegalCard[];
  folded?: LegalCard[];
  open: string | null;
  closeHref: string | null;
  readOnly?: boolean;
  // After the people: a main artist without an agreement (LeadContractCard),
  // « Ajouter une personne » (AddPersonCard).
  extra?: React.ReactNode;
  children?: React.ReactNode;
}) {
  const t = fr.legalDemarches.cards;
  const isOpen = (c: LegalCard) => open !== null && c.steps.includes(open);
  const card = (c: LegalCard) => {
    const icon = c.kind === "clearance" ? <IconDisc /> : undefined;
    const on = isOpen(c);
    // Open: the card closes it (back to the point), unless it is alone.
    const href = readOnly ? undefined : on ? (closeHref ?? undefined) : c.href;
    return (
      <PersonCard
        key={c.key}
        name={c.name}
        sub={c.sub}
        icon={icon}
        href={href}
        actionLabel={on ? t.close(c.name) : t.open(c.name)}
        text={<span className={cn(c.tone && TONE[c.tone])}>{c.line}</span>}
        tab={{
          key: c.key,
          open: on,
          dot: c.tone
            ? { tone: legalCardTone[c.tone], label: t.dot[c.tone] }
            : undefined,
        }}
      />
    );
  };
  // The open card's detail, beside the row (CardTabs `detail`).
  const detail = (list: LegalCard[]) => {
    const c = list.find(isOpen);
    if (!c) return undefined;
    return (
      <CardTabDetail
        tabKey={c.key}
        label={c.name}
        close={
          closeHref && !readOnly
            ? { href: closeHref, label: t.close(c.name) }
            : null
        }
        className="px-6 pt-5 pb-6 max-sm:p-4"
      >
        {children}
      </CardTabDetail>
    );
  };
  const openKey = (list: LegalCard[]) => list.find(isOpen)?.key ?? null;
  const people = cards.filter((c) => c.kind === "person");
  const works = cards.filter((c) => c.kind === "clearance");
  return (
    <div className="flex min-w-0 flex-col gap-6">
      {(people.length > 0 || extra) && (
        <CardTabs
          id="accords:people"
          openKey={openKey(people)}
          closeHref={closeHref}
          detail={detail(people)}
        >
          {people.map(card)}
          {extra}
        </CardTabs>
      )}
      {works.length > 0 && (
        <section className="flex min-w-0 flex-col gap-3">
          <h2 className="text-body-md font-semibold">
            {works.length > 1 ? t.borrowings : t.borrowing}
          </h2>
          <CardTabs
            id="accords:works"
            openKey={openKey(works)}
            closeHref={closeHref}
            detail={detail(works)}
          >
            {works.map(card)}
          </CardTabs>
        </section>
      )}
      {folded.length > 0 && (
        <details
          open={folded.some(isOpen)}
          className="group/fold flex flex-col gap-3"
        >
          <summary className="flex cursor-pointer list-none items-center gap-1.5 self-start rounded-md py-1 text-body-sm text-[color:var(--text-secondary)] outline-none [transition:var(--transition-control)] hover:text-foreground focus-visible:outline-2 focus-visible:outline-[color:var(--focus-ring)] [&::-webkit-details-marker]:hidden">
            {fr.legalCollective.frieze.withoutAccord(folded.length)}
            <IconChevronDown
              aria-hidden
              className="size-3 transition-transform group-open/fold:rotate-180"
            />
          </summary>
          <div className="pt-3">
            <CardTabs
              id="accords:folded"
              openKey={openKey(folded)}
              closeHref={closeHref}
              detail={detail(folded)}
            >
              {folded.map(card)}
            </CardTabs>
          </div>
        </details>
      )}
    </div>
  );
}

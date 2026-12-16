import { ReleaseCover } from "@/components/catalog/artist-profile/release-cover";
import { legalCollective } from "@/lib/i18n/fr/legal-collective";
import { cn } from "@/lib/utils";

const fr = { legalCollective };

/** The grid of the Dossier's cards: two on a phone, then three and four
 * as the room grows. Denser than FactCards (a person's card is short: a
 * face, a name, a role), and shared by the rules so their columns align.
 * `roomy`: one on a phone, for cards with a large figure beside the name
 * (a split's shares), whose names would break mid-word in two columns. */
export function SonCardGrid({
  children,
  roomy = false,
}: {
  children: React.ReactNode;
  roomy?: boolean;
}) {
  return (
    <div className="@container">
      <div
        className={cn(
          "grid gap-3 @2xl:grid-cols-3 @4xl:grid-cols-4",
          roomy ? "grid-cols-1 @md:grid-cols-2" : "grid-cols-2",
        )}
      >
        {children}
      </div>
    </div>
  );
}

/** The block of a son's lines (« Questions sur les sons », the
 * Confirmation, the project's rules; Sacha 17/12/2026: one design): a
 * hairline between the lines. */
export function SonLines({ children }: { children: React.ReactNode }) {
  return (
    <div className="@container flex flex-col divide-y divide-[color:var(--border-hairline)] rounded-xl border border-[color:var(--border-hairline)] bg-card">
      {children}
    </div>
  );
}

/**
 * A son of the Juridique's Dossier (proto « Cartes », 04/12/2026): its cover
 * from the Catalogue, its title and its guests (« feat. … »), then a card
 * per person. Shared by « Questions sur les sons » and the Confirmation.
 * `coverUrl` undefined: no cover (« Projet », whom no son names).
 */
export function SonGroup({
  label,
  coverUrl,
  guests,
  lines = false,
  children,
}: {
  label: string;
  coverUrl?: string | null;
  guests?: string | null;
  // The son's questions as lines in one block (« Questions sur les sons »,
  // Sacha 17/12/2026), rather than a grid of cards.
  lines?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section aria-label={label} className="flex min-w-0 flex-col gap-3">
      <header className="flex min-w-0 items-center gap-3">
        {coverUrl !== undefined && (
          <ReleaseCover
            coverUrl={coverUrl}
            className="size-11 shrink-0 rounded-md"
          />
        )}
        <span className="flex min-w-0 flex-col">
          <h3 className="truncate text-body-md font-semibold">{label}</h3>
          {guests && (
            <span className="truncate text-body-sm text-[color:var(--text-secondary)]">
              {fr.legalCollective.list.feat(guests)}
            </span>
          )}
        </span>
      </header>
      {lines ? (
        <SonLines>{children}</SonLines>
      ) : (
        <SonCardGrid>{children}</SonCardGrid>
      )}
    </section>
  );
}

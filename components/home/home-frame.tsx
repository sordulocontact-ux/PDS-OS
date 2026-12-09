import { PageContainer } from "@/components/shell/page-container";
import { Skeleton } from "@/components/ui/skeleton";
import { shell } from "@/lib/i18n/fr/shell";

const fr = { shell };

// Frame of the home page (Ibé 30/11/2026: « épurer à fond »; Sacha 02/12, the
// greeting of Midday and of Finance's overview): « Bonjour » and the first
// name, quieter, on the left, what waits under it, then the cards. PO is no
// longer typed into here: his bubble, bottom right, opens him on every page.
// Shared by the page and its loading state.
export function HomeFrame({
  firstName,
  loading = false,
  subtitle,
  children,
}: {
  firstName?: string | null;
  // The viewer is not known yet: a placeholder line instead.
  loading?: boolean;
  // What waits for the viewer (HomeSummary); the app's line until then.
  subtitle?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <PageContainer className="gap-6">
      <header className="flex flex-col gap-1">
        {loading ? (
          <Skeleton className="h-13 w-72 max-w-full" />
        ) : (
          <h1 className="text-display-xl text-balance text-foreground">
            {fr.shell.home.hello}
            {firstName && (
              <span className="text-[color:var(--text-tertiary)]">
                {" "}
                {firstName}
              </span>
            )}
          </h1>
        )}
        <p className="text-body-md text-[color:var(--text-secondary)]">
          {subtitle ?? fr.shell.home.body}
        </p>
      </header>
      {children}
    </PageContainer>
  );
}

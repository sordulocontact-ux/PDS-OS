import { JourneyLoading } from "@/components/shell/journey/journey-loading";
import { release } from "@/lib/i18n/fr/release";

const fr = { release };

// Shaped as the frieze of the Distribution's seven steps (JourneyLayout
// `frieze`), under its facts (Master final, Sortie).
export default function Loading() {
  return <JourneyLoading points={7} facts label={fr.release.states.loading} />;
}

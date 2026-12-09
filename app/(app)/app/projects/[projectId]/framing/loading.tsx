import { JourneyLoading } from "@/components/shell/journey/journey-loading";

// Placeholder of every page below while it renders: without it, moving
// between two of them left the previous page frozen on screen (a router
// transition only shows the loading.tsx of the segment whose child changes).
// Shaped as the frieze of the Cadrage's three points (JourneyLayout
// `frieze`, 04/12/2026).
export default function Loading() {
  return <JourneyLoading points={3} />;
}

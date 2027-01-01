"use client";

import {
  createContext,
  useContext,
  useRef,
  useState,
  type RefObject,
} from "react";

// What still stops the sending of the dossier, said in red on its own card
// or line once a sending was tried, never before (CLAUDE.md, « Manques à
// la validation »). The map is computed on the server at each reading
// (dossier-step.tsx), so a gap fixed since disappears from it at once.
// Keys: `param:<key>`, `check:<key>`, `blocker:<readiness item key>`.
type DossierTry = {
  tried: boolean;
  setTried: (value: boolean) => void;
  missing: Record<string, string>;
  // What is being saved right now: on its way, not missing.
  saving: RefObject<Set<string>> | null;
};

const Context = createContext<DossierTry>({
  tried: false,
  setTried: () => {},
  missing: {},
  saving: null,
});

export function DossierTryProvider({
  missing,
  children,
}: {
  missing: Record<string, string>;
  children: React.ReactNode;
}) {
  const [tried, setTried] = useState(false);
  const saving = useRef(new Set<string>());
  return (
    <Context.Provider value={{ tried, setTried, missing, saving }}>
      {children}
    </Context.Provider>
  );
}

/** The reason in red for one element, once a sending was tried. */
export function useDossierError(key: string): string | null {
  const { tried, missing } = useContext(Context);
  return tried ? (missing[key] ?? null) : null;
}

export const useDossierTry = () => useContext(Context);

/** The DOM id of an element of the dossier, to give it the focus. */
export const dossierAnchor = (key: string) =>
  `dossier-${key.replace(/[^a-zA-Z0-9-]/g, "-")}`;

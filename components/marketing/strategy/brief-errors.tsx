"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

/** What is missing, said on its line once « Envoyer » was tried (rule 4 of
 * the forms: never before the first try, never a disabled button). */
export type BriefMissing = "positioning" | "audience" | "actions" | "proposals";

const Context = createContext<{
  shown: Set<BriefMissing>;
  show: (keys: BriefMissing[]) => void;
}>({ shown: new Set(), show: () => {} });

export function BriefErrorsProvider({ children }: { children: ReactNode }) {
  const [shown, setShown] = useState<Set<BriefMissing>>(new Set());
  return (
    <Context.Provider
      value={{ shown, show: (keys) => setShown(new Set(keys)) }}
    >
      {children}
    </Context.Provider>
  );
}

export const useBriefErrors = () => useContext(Context);

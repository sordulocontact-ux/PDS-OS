"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

import type { SheetFieldKey } from "@/lib/design/sheet-model";

/** The missing fields of a Fiche, said in red in their place once
 * « Envoyer » was tried (rule 4 of the forms: never before the first try,
 * never a disabled button). One provider per sheet. */
const Context = createContext<{
  shown: Set<SheetFieldKey>;
  show: (keys: SheetFieldKey[]) => void;
}>({ shown: new Set(), show: () => {} });

export function SheetErrorsProvider({ children }: { children: ReactNode }) {
  const [shown, setShown] = useState<Set<SheetFieldKey>>(new Set());
  return (
    <Context.Provider value={{ shown, show: (keys) => setShown(new Set(keys)) }}>
      {children}
    </Context.Provider>
  );
}

export const useSheetErrors = () => useContext(Context);

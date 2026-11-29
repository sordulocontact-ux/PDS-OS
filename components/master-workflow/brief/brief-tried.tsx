"use client";

import { createContext, useContext, useState } from "react";

type Tried = readonly [boolean, (tried: boolean) => void];

const BriefTriedContext = createContext<Tried>([false, () => undefined]);

/**
 * « Enregistrer le Brief » refused once: every field still missing turns
 * red with its reason (CLAUDE.md « Formulaires » 4), the rows living in
 * several sections of the step, the button below them.
 */
export function BriefTriedProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [tried, setTried] = useState(false);
  return (
    <BriefTriedContext.Provider value={[tried, setTried]}>
      {children}
    </BriefTriedContext.Provider>
  );
}

/** Whether « Enregistrer le Brief » was refused, and how to say it was. */
export const useBriefTried = () => useContext(BriefTriedContext);

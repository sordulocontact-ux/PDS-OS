"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

// « Préparer le pitch »: what is missing turns red only once « Lancer la
// campagne » was tried (PRINCIPES 7), in its place — the pitch's card, the
// platforms — so the cards and the button share that try.
const Tried = createContext<{ tried: boolean; setTried: (v: boolean) => void }>(
  { tried: false, setTried: () => {} },
);

export function PitchTriedProvider({ children }: { children: ReactNode }) {
  const [tried, setTried] = useState(false);
  return <Tried value={{ tried, setTried }}>{children}</Tried>;
}

export const usePitchTried = () => useContext(Tried);

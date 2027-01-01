"use client";

import {
  createContext,
  useContext,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";

// « Préparer le pitch »: what is missing turns red only once « Lancer la
// campagne » was tried (PRINCIPES 7), in its place — the pitch's text, the
// platforms — so the form and the button share that try. They also share
// what is being saved: a text left by the click on « Lancer » is not missing.
export type PitchField = "text" | "platforms";

const Tried = createContext<{
  tried: boolean;
  setTried: (v: boolean) => void;
  saving: RefObject<Set<PitchField>>;
} | null>(null);

export function PitchTriedProvider({ children }: { children: ReactNode }) {
  const [tried, setTried] = useState(false);
  const saving = useRef(new Set<PitchField>());
  return <Tried value={{ tried, setTried, saving }}>{children}</Tried>;
}

export function usePitchTried() {
  const state = useContext(Tried);
  if (!state) throw new Error("usePitchTried: PitchTriedProvider missing");
  return state;
}

export const PITCH_FIELD_IDS: Record<PitchField, string> = {
  text: "pitch-text",
  platforms: "pitch-platforms",
};

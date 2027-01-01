"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";

type TermsFormState = {
  // A sending was refused: what holds it is in red in its row.
  tried: boolean;
  setTried: (tried: boolean) => void;
  // The terms begun and not complete yet (a split short of 100 %): nothing
  // of them is written, so the sending asks to complete or empty them.
  incomplete: ReadonlySet<string>;
  markIncomplete: (key: string, on: boolean) => void;
  // The terms on their way to the database: decided, not missing.
  saving: RefObject<Set<string>>;
};

const Context = createContext<TermsFormState | null>(null);

/** What the rows of a deal's terms and its sending share. */
export function TermsFormProvider({ children }: { children: ReactNode }) {
  const [tried, setTried] = useState(false);
  const [incomplete, setIncomplete] = useState<ReadonlySet<string>>(new Set());
  const saving = useRef(new Set<string>());
  const markIncomplete = useCallback((key: string, on: boolean) => {
    setIncomplete((current) => {
      if (current.has(key) === on) return current;
      const next = new Set(current);
      if (on) next.add(key);
      else next.delete(key);
      return next;
    });
  }, []);
  const value = useMemo(
    () => ({ tried, setTried, incomplete, markIncomplete, saving }),
    [tried, incomplete, markIncomplete],
  );
  return <Context value={value}>{children}</Context>;
}

export function useTermsForm() {
  const state = useContext(Context);
  if (!state) throw new Error("useTermsForm: TermsFormProvider missing");
  return state;
}

/** A term's row: where a refused sending leads. */
export const termRowId = (key: string) => `terme-${key}`;

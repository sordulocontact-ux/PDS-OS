"use client";

import {
  createContext,
  use,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import type { TermProposal } from "@/lib/deals/term-groups";
import { cn } from "@/lib/utils";

/** The two ways through the terms of a negotiation: the terms PO read, one
 * card at a time in the page (`review`), the empty ones, one question at a
 * time in a frame at the right of the page (`define`). */
export type TermsFlowKind = "review" | "define";

/** A flow in progress: the terms it goes through, fixed when it started (the
 * page changes under it as each answer is written), and for a review PO's
 * readings as they were then. */
export type TermsFlow = {
  kind: TermsFlowKind;
  keys: string[];
  proposals: Record<string, TermProposal>;
};

type Start = { keys: string[]; proposals: Record<string, TermProposal> };

type TermsFlowValue = {
  flow: TermsFlow | null;
  // What the last flow did, said above the groups; its terms outlined for a
  // moment.
  banner: string | null;
  flash: string[];
  start: (kind: TermsFlowKind) => void;
  close: () => void;
  finish: (banner: string | null, changed: string[]) => void;
  // The terms section says which terms each flow goes through.
  register: (source: (kind: TermsFlowKind) => Start | null) => () => void;
};

const TermsFlowContext = createContext<TermsFlowValue | null>(null);

/**
 * Shared by « Maintenant » (which proposes to check or define the terms) and
 * the section « Négociation » (which does it): the page's two places never
 * talk through the address. Nothing outside it: the gestures then lead
 * nowhere and the section only reads (`useTermsFlow` is null).
 */
export function TermsFlowProvider({ children }: { children: ReactNode }) {
  const [flow, setFlow] = useState<TermsFlow | null>(null);
  const [banner, setBanner] = useState<string | null>(null);
  const [flash, setFlash] = useState<string[]>([]);
  const source = useRef<((kind: TermsFlowKind) => Start | null) | null>(null);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const start = useCallback((kind: TermsFlowKind) => {
    const from = source.current?.(kind);
    if (!from || from.keys.length === 0) return;
    setBanner(null);
    setFlash([]);
    setFlow({ kind, ...from });
  }, []);
  const close = useCallback(() => setFlow(null), []);
  const finish = useCallback((text: string | null, changed: string[]) => {
    setFlow(null);
    setBanner(text);
    setFlash(changed);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setFlash([]), 2600);
  }, []);
  const register = useCallback(
    (next: (kind: TermsFlowKind) => Start | null) => {
      source.current = next;
      return () => {
        source.current = null;
      };
    },
    [],
  );

  const value = useMemo(
    () => ({ flow, banner, flash, start, close, finish, register }),
    [flow, banner, flash, start, close, finish, register],
  );
  return <TermsFlowContext value={value}>{children}</TermsFlowContext>;
}

/** The flow shared by the page, or null outside a deal's negotiation. */
export const useTermsFlow = () => use(TermsFlowContext);

/**
 * What the page does not show while the review runs in place of the terms
 * (proto v2: the card is alone on the page). Hidden, never unmounted: a call
 * being recorded keeps going.
 */
export function HiddenInReview({ children }: { children: ReactNode }) {
  const review = useTermsFlow()?.flow?.kind === "review";
  return <div className={cn(review ? "hidden" : "contents")}>{children}</div>;
}

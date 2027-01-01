"use client";

import {
  createContext,
  useContext,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";

import { saveSheetField } from "@/lib/design/actions/sheet-step";
import type { FieldValue, SheetFieldKey } from "@/lib/design/sheet-model";

type SheetFormState = {
  tried: boolean;
  setTried: (tried: boolean) => void;
  // The fields being filled right now: their value is on its way.
  saving: RefObject<Set<SheetFieldKey>>;
};

/** The missing fields of a Fiche, said in red in their place once
 * « Envoyer » was tried (rule 4 of the forms: never before the first try,
 * never a disabled button), and the ones still being saved: a field left by
 * the click on « Envoyer » is not missing. One provider per sheet. */
const Context = createContext<SheetFormState | null>(null);

export function SheetErrorsProvider({ children }: { children: ReactNode }) {
  const [tried, setTried] = useState(false);
  const saving = useRef(new Set<SheetFieldKey>());
  return (
    <Context.Provider value={{ tried, setTried, saving }}>
      {children}
    </Context.Provider>
  );
}

export function useSheetErrors() {
  const state = useContext(Context);
  if (!state) throw new Error("useSheetErrors: SheetErrorsProvider missing");
  return state;
}

/** Saves one field at once, known to « Envoyer » until it is answered. */
export function useSaveSheetField(
  projectId: string,
  sheetId: string,
  key: SheetFieldKey,
) {
  const { saving } = useSheetErrors();
  return async (value: FieldValue) => {
    const blank =
      value === null || (Array.isArray(value) && value.length === 0);
    if (!blank) saving.current.add(key);
    try {
      return await saveSheetField({ projectId, sheetId, key, value });
    } finally {
      saving.current.delete(key);
    }
  };
}

/** The id of a field's control: its label's `htmlFor`, and where a refused
 * sending leads. */
export const sheetFieldId = (sheetId: string, key: SheetFieldKey) =>
  `sheet-field-${sheetId}-${key}`;

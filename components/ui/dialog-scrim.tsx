"use client";

import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { createContext, useContext } from "react";

/** Whether the component is drawn inside a modal of the app. */
const InModalContext = createContext(false);
const InModalProvider = InModalContext.Provider;

/**
 * The veil of every modal, nested ones too (demo with Ibé, 21/12/2026). Base
 * UI leaves a nested dialog without its backdrop (`forceRender`), and its own
 * one has no z-index: the modal underneath sits above it, so a click beside
 * the second window did not close it and pressed the button under it. A
 * nested veil is transparent: the first one already dims the page.
 */
function DialogScrim({ className }: { className: string }) {
  const nested = useContext(InModalContext);
  return (
    <DialogPrimitive.Backdrop
      forceRender
      data-slot="dialog-scrim"
      className={nested ? "fixed inset-0 z-50" : className}
    />
  );
}

export { DialogScrim, InModalProvider };

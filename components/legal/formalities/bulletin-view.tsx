"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

const Editing = createContext<{
  editing: boolean;
  setEditing: (on: boolean) => void;
} | null>(null);

/** Whether the generated bulletin is being modified; none while it is
 * filled for the first time. */
export const useBulletinEditing = () => useContext(Editing);

/** A generated bulletin: read, or its form in its place once « Modifier »
 * is confirmed. Nothing changes before a new version is generated: until
 * then « Annuler » comes back to what was read. */
export function BulletinView({
  read,
  form,
}: {
  read: ReactNode;
  form: ReactNode;
}) {
  const [editing, setEditing] = useState(false);
  return (
    <Editing.Provider value={{ editing, setEditing }}>
      {editing ? form : read}
    </Editing.Provider>
  );
}

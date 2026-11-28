"use client";

import {
  createContext,
  Suspense,
  use,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import type { ShortcutMap } from "@/lib/shortcuts/definitions";
import {
  DEFAULT_SETTINGS,
  type ShortcutSettings,
} from "@/lib/shortcuts/settings";
import type { ShortcutTarget } from "@/lib/shortcuts/targets";

type ShortcutsValue = {
  settings: ShortcutSettings;
  // The app's own (search, « + », PO, capture): `settings.shortcuts`.
  shortcuts: ShortcutMap;
  // What the reader may give a shortcut of their own (read by the layout).
  targets: readonly ShortcutTarget[];
  // Paramètres › Raccourcis clavier: the page takes the saved ones at once.
  setSettings: (settings: ShortcutSettings) => void;
};

const ShortcutsContext = createContext<ShortcutsValue>({
  settings: DEFAULT_SETTINGS,
  shortcuts: DEFAULT_SETTINGS.shortcuts,
  targets: [],
  setSettings: () => {},
});

/**
 * The reader's keyboard shortcuts (lib/shortcuts/), for every listener and
 * every hint on screen. Read by the layout without holding the page: the
 * defaults answer until the saved ones arrive.
 */
export function ShortcutsProvider({
  saved,
  targets,
  children,
}: {
  saved: Promise<ShortcutSettings> | null;
  targets: readonly ShortcutTarget[];
  children: React.ReactNode;
}) {
  const [settings, setSettings] = useState<ShortcutSettings>(DEFAULT_SETTINGS);
  const value = useMemo(
    () => ({
      settings,
      shortcuts: settings.shortcuts,
      targets,
      setSettings,
    }),
    [settings, targets],
  );
  return (
    <ShortcutsContext.Provider value={value}>
      {children}
      {saved && (
        <Suspense fallback={null}>
          <SavedShortcuts saved={saved} onLoad={setSettings} />
        </Suspense>
      )}
    </ShortcutsContext.Provider>
  );
}

function SavedShortcuts({
  saved,
  onLoad,
}: {
  saved: Promise<ShortcutSettings>;
  onLoad: (settings: ShortcutSettings) => void;
}) {
  const settings = use(saved);
  useEffect(() => onLoad(settings), [settings, onLoad]);
  return null;
}

export function useShortcuts(): ShortcutsValue {
  return useContext(ShortcutsContext);
}

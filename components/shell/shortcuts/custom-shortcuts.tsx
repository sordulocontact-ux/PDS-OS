"use client";

import { useRouter } from "next/navigation";

import { useQuickCreate } from "@/components/shell/quick-create/quick-create-provider";
import { useShortcuts } from "@/components/shell/shortcuts/shortcuts-provider";
import { useShortcutListener } from "@/components/shell/shortcuts/use-key-shortcut";
import type { Shortcut } from "@/lib/shortcuts/definitions";
import type { ShortcutTarget } from "@/lib/shortcuts/targets";

function CustomShortcut({
  shortcut,
  target,
}: {
  shortcut: Shortcut;
  target: ShortcutTarget;
}) {
  const router = useRouter();
  const { open } = useQuickCreate();
  useShortcutListener(shortcut, () => {
    if (target.action) open(target.action);
    else if (target.href) router.push(target.href);
  });
  return null;
}

/** Listens for every shortcut the reader made, from any page (one mount, in
 * the shell): a creation opens its window, a page opens. */
export function CustomShortcuts() {
  const { settings, targets } = useShortcuts();
  return (
    <>
      {Object.entries(settings.custom).map(([id, shortcut]) => {
        const target = targets.find((item) => item.id === id);
        return target ? (
          <CustomShortcut key={id} shortcut={shortcut} target={target} />
        ) : null;
      })}
    </>
  );
}

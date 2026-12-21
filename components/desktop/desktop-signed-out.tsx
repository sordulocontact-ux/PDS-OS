"use client";

import { useEffect, useState } from "react";

import { FloatingCard } from "@/components/desktop/floating-card";
import { Button } from "@/components/ui/button";
import {
  DESKTOP_EVENTS,
  inDesktopApp,
  invoke,
  listen,
} from "@/lib/desktop/bridge";
import { desktop } from "@/lib/i18n/fr/desktop";

const fr = { desktop };

/** A call is seen but nobody is signed in: say so, open PDS OS to sign in. */
export function DesktopSignedOut() {
  const t = fr.desktop.recorder;
  const [shown, setShown] = useState(false);

  useEffect(() => {
    // Opened in a browser, outside the Mac app: nothing to listen to.
    if (!inDesktopApp()) return;
    const offDetected = listen(DESKTOP_EVENTS.callDetected, () =>
      setShown(true),
    );
    const offRequested = listen(DESKTOP_EVENTS.recordRequested, () =>
      setShown(true),
    );
    return () => {
      offDetected();
      offRequested();
    };
  }, []);

  if (!shown) return null;
  const close = () => {
    setShown(false);
    void invoke("recorder_hide").catch(() => {});
  };

  return (
    <FloatingCard window="recorder" variant="card">
      <p className="text-sm">{t.signedOut}</p>
      <div className="flex justify-end gap-2">
        <Button size="sm" variant="outline" onClick={close}>
          {t.close}
        </Button>
        <Button
          size="sm"
          onClick={() => {
            void invoke("open_in_app", { path: "/login" }).catch(() => {});
            close();
          }}
        >
          {t.openApp}
        </Button>
      </div>
    </FloatingCard>
  );
}

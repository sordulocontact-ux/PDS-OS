"use client";

import dynamic from "next/dynamic";
import { IconPhone, IconPlus, IconSliders } from "nucleo-sharp-essential";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  NewMeetingButton,
  useMeetingComposer,
} from "@/components/calls/new-meeting-button";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { CreateKind, CreateSlot } from "@/lib/calendar/create";
import { DEFAULT_CALL_MINUTES } from "@/lib/calls/slot";
import { calendar } from "@/lib/i18n/fr/calendar";
import { clock } from "@/lib/utils/calendar-period";

const fr = { calendar };

// The session's form loads when one is first opened, never with the page.
const SessionDialog = dynamic(
  () => import("@/components/calendar/calendar-session-dialog"),
);

// A call made on a day of the month starts at 9:00 (Teams, as the Calls' month).
const MONTH_START = 9 * 60;

const KIND_ICONS: Record<CreateKind, typeof IconPhone> = {
  session: IconSliders,
  call: IconPhone,
};

type Creator = {
  // What the viewer may create, in the menu's order.
  kinds: readonly CreateKind[];
  // A click on a free day or slot: the choice, at the pointer. When there is
  // only one thing to create, its form opens at once.
  open: (slot: CreateSlot) => void;
  // The choice made: the form of `kind`, on `slot` (null: today, and for a
  // call the next round hour, as the Calendrier's button always did).
  start: (kind: CreateKind, slot: CreateSlot | null) => void;
};

const CreatorContext = createContext<Creator | null>(null);

/** The Calendrier's creation, used by its grids and its button. */
export function useCalendarCreator(): Creator {
  const creator = useContext(CreatorContext);
  if (!creator) throw new Error("useCalendarCreator outside its provider");
  return creator;
}

/** The choice's rows, the same in the page's button and under a click. */
function CreateChoices({
  kinds,
  onChoose,
}: {
  kinds: readonly CreateKind[];
  onChoose: (kind: CreateKind) => void;
}) {
  return kinds.map((kind) => {
    const Icon = KIND_ICONS[kind];
    return (
      <DropdownMenuItem key={kind} onClick={() => onChoose(kind)}>
        <Icon aria-hidden />
        {fr.calendar.create.kinds[kind]}
      </DropdownMenuItem>
    );
  });
}

type Point = { x: number; y: number };

/**
 * Creating from the Calendrier (Ibé, 30/11/2026: « caler un rendez-vous ou
 * une session studio, pas seulement un call »). A click on the free part of a
 * day (the month) or a slot (the week's hours) offers what the viewer may
 * create; the one picked opens its own form, the existing one, on that day
 * (and hour). The forms are mounted here, out of the menu, so they outlive
 * its closing. `today`: the day of the page's button, which has no slot.
 */
export function CalendarCreatorProvider({
  kinds,
  today,
  children,
}: {
  kinds: readonly CreateKind[];
  today: string;
  children: React.ReactNode;
}) {
  const meeting = useMeetingComposer();
  // Kept once closed, so the menu leaves from where it was (and the session
  // form's window plays its exit animation).
  const [menu, setMenu] = useState<{
    slot: CreateSlot;
    point: Point;
    open: boolean;
  } | null>(null);
  const [session, setSession] = useState<{
    slot: CreateSlot;
    open: boolean;
  } | null>(null);

  // Where the pointer was let go: the menu opens there, whichever grid asked
  // (a drawn slot ends on a window listener, which has no event to give).
  const pointer = useRef<Point>({ x: 0, y: 0 });
  useEffect(() => {
    const track = (event: PointerEvent) => {
      pointer.current = { x: event.clientX, y: event.clientY };
    };
    window.addEventListener("pointerup", track, true);
    return () => window.removeEventListener("pointerup", track, true);
  }, []);

  const creator = useMemo<Creator>(() => {
    function start(kind: CreateKind, slot: CreateSlot | null) {
      if (kind === "session") {
        setSession({
          slot: slot ?? { day: today, start: null, end: null },
          open: true,
        });
        return;
      }
      if (!slot) return meeting.open();
      const from = slot.start ?? MONTH_START;
      meeting.open({
        date: slot.day,
        start: clock(from),
        end: clock(slot.end ?? from + DEFAULT_CALL_MINUTES),
      });
    }
    return {
      kinds,
      start,
      open: (slot) => {
        if (kinds.length === 1) return start(kinds[0], slot);
        const point = pointer.current;
        // After the click that ends the gesture: it is not an outside press.
        setTimeout(() => setMenu({ slot, point, open: true }), 0);
      },
    };
  }, [kinds, today, meeting]);

  return (
    <CreatorContext.Provider value={creator}>
      {children}
      <DropdownMenu
        open={menu?.open ?? false}
        onOpenChange={(next) =>
          !next && setMenu((current) => current && { ...current, open: false })
        }
      >
        <DropdownMenuContent
          aria-label={fr.calendar.create.menu}
          side="bottom"
          align="start"
          sideOffset={6}
          anchor={
            menu
              ? {
                  getBoundingClientRect: () =>
                    DOMRect.fromRect({ x: menu.point.x, y: menu.point.y }),
                }
              : undefined
          }
        >
          <CreateChoices
            kinds={kinds}
            onChoose={(kind) => menu && creator.start(kind, menu.slot)}
          />
        </DropdownMenuContent>
      </DropdownMenu>
      {session && (
        <SessionDialog
          slot={session.slot}
          open={session.open}
          onClose={() => setSession({ ...session, open: false })}
        />
      )}
    </CreatorContext.Provider>
  );
}

/**
 * The page's button, first of the bar's right: « Nouveau » opening the same
 * choice, on today; the way in by keyboard and on a phone, where the grids
 * have no click. Only a call to create: « Nouveau call », as before.
 */
export function CalendarCreateButton() {
  const { kinds, start } = useCalendarCreator();
  if (kinds.length === 1)
    return <NewMeetingButton label={fr.calendar.side.newCall} />;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button size="lg" />}>
        <IconPlus aria-hidden data-icon="inline-start" />
        {fr.calendar.create.new}
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <CreateChoices kinds={kinds} onChoose={(kind) => start(kind, null)} />
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

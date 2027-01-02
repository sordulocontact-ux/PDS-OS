"use client";

import { IconPlus } from "nucleo-sharp-essential";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuGroupLabel,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { marketingPlanche } from "@/lib/i18n/fr/marketing-planche";
import type { ActionTitle } from "@/lib/marketing/actions/types";
import { PLANCHE_TYPES, type PlancheType } from "@/lib/marketing/planche/types";

const t = marketingPlanche.collective;

const PUSH_TYPES = Object.keys(t.pushTypes) as Array<keyof typeof t.pushTypes>;

/** « + » beside the show's row: a type of action for the whole project. */
export function AddActionMenu({
  pending,
  onPick,
}: {
  pending: boolean;
  onPick: (type: PlancheType) => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        disabled={pending}
        render={
          <Button variant="outline" size="icon-xs" aria-label={t.addCommon} />
        }
      >
        <IconPlus aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        {PLANCHE_TYPES.map((type) => (
          <DropdownMenuItem key={type} onClick={() => onPick(type)}>
            {marketingPlanche.types[type].label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** « Pousser un titre », under the rows: the title, then what it gets. */
export function PushTitleMenu({
  titles,
  pending,
  onPick,
}: {
  titles: ActionTitle[];
  pending: boolean;
  onPick: (type: keyof typeof t.pushTypes, title: ActionTitle) => void;
}) {
  const [title, setTitle] = useState<ActionTitle | null>(null);
  const full = (x: ActionTitle) =>
    x.artist ? `${x.name} · ${x.artist}` : x.name;
  return (
    <DropdownMenu onOpenChange={(open) => open && setTitle(null)}>
      <DropdownMenuTrigger
        disabled={pending}
        render={<Button variant="outline" size="sm" />}
      >
        <IconPlus aria-hidden data-icon="inline-start" />
        {t.push}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        <DropdownMenuGroup>
          <DropdownMenuGroupLabel>
            {title ? full(title) : t.push}
          </DropdownMenuGroupLabel>
          {title
            ? PUSH_TYPES.map((type) => (
                <DropdownMenuItem
                  key={type}
                  onClick={() => onPick(type, title)}
                >
                  {t.pushTypes[type]}
                </DropdownMenuItem>
              ))
            : titles.map((x) => (
                <DropdownMenuItem
                  key={x.id}
                  closeOnClick={false}
                  onClick={() => setTitle(x)}
                >
                  {full(x)}
                </DropdownMenuItem>
              ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

"use client";

import {
  IconAlarmClock,
  IconAtSign,
  IconCalendarDays,
  IconChartBarTrendUp,
  IconChevronRight,
  IconEnvelopeOpen,
  IconLink,
  IconPaperclip,
  IconPhone,
  IconPlus,
} from "nucleo-sharp-essential";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuGroupLabel,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { assistant } from "@/lib/i18n/fr/assistant";

const fr = { assistant };

export type ComposerPreset = (typeof assistant.composer.presets)[number];

const PRESET_ICONS: Record<ComposerPreset["key"], typeof IconPlus> = {
  today: IconCalendarDays,
  late: IconAlarmClock,
  call: IconPhone,
  mail: IconEnvelopeOpen,
  week: IconChartBarTrendUp,
};

/** A bare icon of PO's box toolbar (« + », « @ », the microphone): no
 * hairline, a tint on hover (Sacha 01/12/2026, after Accordee). */
export const composerIconClass =
  "inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[color:var(--text-secondary)] outline-none transition-colors hover:bg-[var(--control-bg-hover)] hover:text-[color:var(--text-primary)] focus-visible:ring-2 focus-visible:ring-ring aria-expanded:bg-[var(--control-bg-hover)] disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-4.5";

/**
 * The « + » of PO's box (after Accordee): add to the message (an image or
 * a table, a PDS OS record) or ask PO one of the usual things.
 */
export function ComposerAddMenu({
  onAttach,
  onLink,
  onPreset,
  disabled,
}: {
  onAttach: () => void;
  onLink: () => void;
  onPreset: (preset: ComposerPreset) => void;
  disabled?: boolean;
}) {
  const t = fr.assistant.composer;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        type="button"
        aria-label={t.add}
        title={t.add}
        disabled={disabled}
        className={composerIconClass}
      >
        <IconPlus aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        side="top"
        align="start"
        className="w-[min(23rem,calc(100vw-2rem))]"
      >
        <DropdownMenuGroup>
          <DropdownMenuGroupLabel>{t.addTo}</DropdownMenuGroupLabel>
          <DropdownMenuItem onClick={onAttach}>
            <IconPaperclip aria-hidden />
            <span className="flex-1 whitespace-nowrap">{t.image}</span>
            <span className="text-caption text-[color:var(--text-tertiary)]">
              {t.imageFormats}
            </span>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={onLink}>
            <IconLink aria-hidden />
            <span className="flex-1">{t.link}</span>
            <IconChevronRight
              aria-hidden
              className="text-[color:var(--text-tertiary)]"
            />
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuGroupLabel>{t.askTo}</DropdownMenuGroupLabel>
          {t.presets.map((preset) => {
            const Icon = PRESET_ICONS[preset.key];
            return (
              <DropdownMenuItem
                key={preset.key}
                onClick={() => onPreset(preset)}
              >
                <Icon aria-hidden />
                {preset.label}
              </DropdownMenuItem>
            );
          })}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** The « @ » of PO's box: links a PDS OS record at once. */
export function ComposerMentionButton({
  open,
  onClick,
}: {
  open: boolean;
  onClick: () => void;
}) {
  const label = fr.assistant.composer.mention;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      aria-expanded={open}
      className={composerIconClass}
    >
      <IconAtSign aria-hidden />
    </button>
  );
}

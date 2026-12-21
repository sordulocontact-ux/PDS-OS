"use client";

import { fieldLabelClass } from "@/components/ui/form-layout";
import {
  formFieldControlClassName,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { marketingPlanche } from "@/lib/i18n/fr/marketing-planche";
import { PLANCHE_TYPES, type PlancheType } from "@/lib/marketing/planche/types";
import { cn } from "@/lib/utils";

import { TypeIcon } from "./type-icons";

const t = marketingPlanche;
const iconClass = "size-4 text-[color:var(--text-secondary)]";
const labels = Object.fromEntries(
  PLANCHE_TYPES.map((type) => [type, t.types[type].label]),
) as Record<PlancheType, string>;

/**
 * The type of an action in its panel, once chosen in the tiles (Sacha
 * 17/12/2026: the eight tiles again in the form were too much): the chosen
 * type with its icon in a menu, changed from it.
 */
export function TypeSelect({
  value,
  onChange,
}: {
  value: PlancheType;
  onChange: (type: PlancheType) => void;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor="planche-type" className={fieldLabelClass}>
        {t.sheet.type}
      </label>
      <Select
        items={labels}
        value={value}
        onValueChange={(next) =>
          typeof next === "string" && onChange(next as PlancheType)
        }
      >
        <SelectTrigger
          id="planche-type"
          className={cn("w-full", formFieldControlClassName)}
        >
          <SelectValue>
            {() => (
              <span className="flex items-center gap-2">
                <TypeIcon type={value} className={iconClass} />
                {labels[value]}
              </span>
            )}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {PLANCHE_TYPES.map((type) => (
            <SelectItem key={type} value={type}>
              <TypeIcon type={type} className={iconClass} />
              {labels[type]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

import {
  IconBox2,
  IconCalendarDays,
  IconChartBarTrendUp,
  IconCheck,
  IconLock,
  IconMinus,
  IconMoneyBillCoin,
  IconMsgWriting,
  IconPenWriting2,
  IconPlus,
  IconStar,
} from "nucleo-sharp-essential";

import type { PanelRowModel } from "@/lib/brief-talk/panel";
import type { TalkOptionIcon, TalkQuestion } from "@/lib/brief-talk/types";

const optionIcons: Record<TalkOptionIcon, React.ReactNode> = {
  calendar: <IconCalendarDays />,
  money: <IconMoneyBillCoin />,
  star: <IconStar />,
};

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

/**
 * The icon of an answer's tile (proto brief-questions, version 10): what
 * the answer says (« Aucune » a minus, « Oui… » a plus, the answer kept a
 * check), else what the question is about (a date, money, a measure…), a
 * person's initials. The pencil opens one's own answer.
 */
export function tileIcon(
  q: TalkQuestion,
  row: PanelRowModel | "other",
  step = 0,
): React.ReactNode {
  if (row === "other") return <IconPenWriting2 />;
  if (row.key === "none") return <IconMinus />;
  if (row.key === "yes" || row.key === "add") return <IconPlus />;
  if (row.key === "current") return <IconCheck />;
  if (row.icon) return optionIcons[row.icon];
  switch (q.kind) {
    case "person":
      return (
        <span className="text-caption font-semibold">
          {initials(row.label)}
        </span>
      );
    case "date":
    case "deadline":
      return <IconCalendarDays />;
    case "money":
      return <IconMoneyBillCoin />;
    case "measure":
      return step === 2 ? <IconCalendarDays /> : <IconChartBarTrendUp />;
    case "choice":
      return <IconStar />;
    case "multi":
      return <IconBox2 />;
    case "list":
      return <IconLock />;
    default:
      return <IconMsgWriting />;
  }
}

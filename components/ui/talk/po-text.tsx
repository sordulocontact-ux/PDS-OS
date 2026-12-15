import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const text = cva("grid min-w-0 text-foreground", {
  variants: {
    size: {
      // PO's chat: its answers (AnswerText).
      sm: "gap-3 text-sm leading-relaxed",
      // A brief in conversation: PO in running text, no bubble (proto
      // brief-questions, version 13).
      md: "max-w-2xl gap-2 text-body-lg",
    },
    // A question PO asked, above its answer: in grey.
    tone: {
      default: "",
      asked: "text-[color:var(--text-secondary)]",
    },
  },
  defaultVariants: { size: "sm", tone: "default" },
});

/** What PO says in a conversation, in running text without a bubble: the
 * chat's answers and a brief's thread. */
export function PoText({
  children,
  size,
  tone,
  className,
}: VariantProps<typeof text> & {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={cn(text({ size, tone }), className)}>{children}</div>;
}

/** A short list inside PO's text or a bubble (the recap, several things
 * answered). Spans with list roles: a bubble may be a button, which only
 * holds phrasing content. */
export function PoList({ children }: { children: React.ReactNode }) {
  return (
    <span role="list" className="grid gap-1">
      {children}
    </span>
  );
}

export function PoItem({ children }: { children: React.ReactNode }) {
  return (
    <span
      role="listitem"
      className="relative block pl-4 before:absolute before:top-[0.6em] before:left-1 before:size-1 before:rounded-full before:bg-[var(--text-tertiary)]"
    >
      {children}
    </span>
  );
}

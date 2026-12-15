import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const bubble = cva(
  "max-w-full rounded-2xl px-4 py-2 text-left break-words text-foreground",
  {
    variants: {
      size: {
        // PO's chat (the launcher, the conversation page).
        sm: "bg-muted text-sm whitespace-pre-wrap",
        // A brief in conversation (proto brief-questions, version 13).
        md: "bg-[var(--surface-sunken)] text-body-lg",
      },
      // A bubble that opens its question again.
      action: {
        true: "cursor-pointer outline-none hover:bg-[var(--surface-pressed)] focus-visible:ring-2 focus-visible:ring-ring",
        false: "",
      },
    },
    defaultVariants: { size: "sm", action: false },
  },
);

/**
 * What the person said, in a bubble on the right of a conversation with PO:
 * the chat's message and a brief's answer. `onClick`: the bubble is a
 * button that opens its question again (`label` for a screen reader).
 */
export function UserBubble({
  children,
  size,
  onClick,
  label,
  className,
}: VariantProps<typeof bubble> & {
  children: React.ReactNode;
  onClick?: () => void;
  label?: string;
  className?: string;
}) {
  if (onClick)
    return (
      <button
        type="button"
        aria-label={label}
        onClick={onClick}
        className={cn(bubble({ size, action: true }), className)}
      >
        {children}
      </button>
    );
  return <div className={cn(bubble({ size }), className)}>{children}</div>;
}

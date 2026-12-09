"use client";

import { useRef, type ReactNode } from "react";

import { scrollFadeY, useScrollFade } from "@/components/ui/use-scroll-fade";
import { cn } from "@/lib/utils";

/**
 * A column that scrolls and fades at the edge with more to see, as the
 * sidebar (useScrollFade): a chat's answers fade under its top and above
 * its composer (Sacha, 07/12/2026). One child, the content, whose growth
 * moves the fade.
 */
export function FadeScroll({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useScrollFade(ref, "y");
  return (
    <div ref={ref} className={cn("min-h-0 flex-1", scrollFadeY, className)}>
      {children}
    </div>
  );
}

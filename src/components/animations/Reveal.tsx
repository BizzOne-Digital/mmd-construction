"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

type Dir = "up" | "left" | "right" | "none";

/**
 * Scroll-triggered entrance using IntersectionObserver + CSS (opacity/transform only).
 * Content is fully visible in the server HTML; the hidden starting state is applied only once
 * JavaScript is running (html.js) and never for users who prefer reduced motion.
 */
export function Reveal({
  children,
  from = "up",
  delay = 0,
  className,
  as: Tag = "div",
  id,
}: {
  children: React.ReactNode;
  from?: Dir;
  delay?: number;
  className?: string;
  as?: "div" | "li" | "section";
  id?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.classList.add("is-visible");
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <Tag
      id={id}
      ref={ref as never}
      data-reveal={from}
      className={cn("reveal", className)}
      style={delay ? { transitionDelay: `${delay}s` } : undefined}
    >
      {children}
    </Tag>
  );
}

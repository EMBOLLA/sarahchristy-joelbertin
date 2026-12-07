"use client";

import { useRef, type ElementType, type ReactNode } from "react";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";

type RevealTextProps = Readonly<{
  as?: ElementType;
  className?: string;
  children: ReactNode;
  /** Delay (s) once the block enters the viewport. */
  delay?: number;
}>;

/**
 * Lines rise from behind a mask, once, when the block enters the viewport.
 * SplitText's autoSplit re-splits after web fonts load and on resize, and the returned
 * animation is reverted/recreated with it — no orphan lines.
 */
export function RevealText({ as: Tag = "div", className, children, delay = 0 }: RevealTextProps): ReactNode {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        SplitText.create(el, {
          type: "lines",
          mask: "lines",
          autoSplit: true,
          onSplit: (self) =>
            gsap.from(self.lines, {
              yPercent: 110,
              autoAlpha: 0,
              duration: 1.1,
              ease: "power3.out",
              stagger: 0.09,
              delay,
              scrollTrigger: { trigger: el, start: "top 85%", once: true },
            }),
        });
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  );
}

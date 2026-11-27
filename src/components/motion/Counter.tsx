"use client";

import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "./gsap";
import { formatNumber } from "@/shared/format";
import type { Locale } from "@/shared/i18n";

/** Число «докручивается» до значения при появлении на экране. SSR отдаёт итоговое значение. */
export function Counter({
  value,
  locale,
  digits = 0,
  duration = 1.8,
  className,
}: {
  value: number;
  locale: Locale;
  digits?: number;
  duration?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const fmt = (n: number) => formatNumber(n, locale, digits);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || prefersReducedMotion()) return;
      const state = { n: 0 };
      el.textContent = fmt(0);
      gsap.to(state, {
        n: value,
        duration,
        ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 92%", once: true },
        onUpdate: () => {
          el.textContent = fmt(state.n);
        },
      });
    },
    { dependencies: [value] },
  );

  return (
    <span ref={ref} className={className}>
      {fmt(value)}
    </span>
  );
}

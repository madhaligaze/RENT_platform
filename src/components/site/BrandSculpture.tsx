"use client";

import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "../motion/gsap";

/** Финальная «скульптура» из названия бренда на всю ширину. Буквы поднимаются по одной при скролле. */
export function BrandSculpture({ name }: { name: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const letters = Array.from(name);
  // Кегль подбирается под длину слова, чтобы оно занимало всю ширину без переноса.
  const size = `min(${(118 / Math.max(letters.length, 3)).toFixed(2)}vw, 46vh)`;

  useGSAP(
    () => {
      if (!ref.current || prefersReducedMotion()) return;
      gsap.from(ref.current.querySelectorAll("[data-l]"), {
        yPercent: 100,
        ease: "expo.out",
        duration: 1.4,
        stagger: 0.06,
        scrollTrigger: { trigger: ref.current, start: "top 95%", once: true },
      });
    },
    { scope: ref },
  );

  return (
    <div ref={ref} aria-hidden className="flex select-none justify-between overflow-hidden leading-[0.78]">
      {letters.map((ch, i) => (
        <span
          key={i}
          data-l
          className="inline-block font-light tracking-[-0.08em]"
          style={{ fontSize: size }}
        >
          {ch}
        </span>
      ))}
    </div>
  );
}

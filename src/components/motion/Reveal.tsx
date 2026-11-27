"use client";

import { useRef, type ElementType, type ReactNode } from "react";
import { gsap, SplitText, useGSAP, prefersReducedMotion } from "./gsap";

type Props = {
  children: ReactNode;
  as?: ElementType;
  className?: string;
  delay?: number;
  /** true - анимация сразу при загрузке (первый экран), иначе - при появлении в зоне видимости. */
  immediate?: boolean;
  id?: string;
};

/** Текст выезжает построчно из-под маски. Строки пересчитываются при ресайзе и загрузке шрифтов. */
export function RevealText({ children, as: Tag = "div", className, delay = 0, immediate = false, id }: Props) {
  const ref = useRef<HTMLElement>(null);
  // SplitText переписывает DOM надписи: при смене текста (например, языка) элемент пересоздаётся.
  const textKey = typeof children === "string" ? children : undefined;

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      if (prefersReducedMotion()) {
        gsap.set(el, { visibility: "visible" });
        return;
      }
      const split = SplitText.create(el, {
        type: "lines",
        mask: "lines",
        autoSplit: true,
        onSplit(self) {
          gsap.set(el, { visibility: "visible" });
          return gsap.from(self.lines, {
            yPercent: 110,
            duration: 1.25,
            ease: "expo.out",
            stagger: 0.09,
            delay,
            scrollTrigger: immediate ? undefined : { trigger: el, start: "top 90%", once: true },
          });
        },
      });
      return () => split.revert();
    },
    { scope: ref, dependencies: [textKey] },
  );

  return (
    <Tag key={textKey} ref={ref} data-reveal className={className} id={id}>
      {children}
    </Tag>
  );
}

/** Блок мягко поднимается и проявляется. Дочерние [data-stagger] - по очереди. */
export function Reveal({
  children,
  as: Tag = "div",
  className,
  delay = 0,
  immediate = false,
  y = 36,
  id,
}: Props & { y?: number }) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      if (prefersReducedMotion()) {
        gsap.set(el, { visibility: "visible" });
        return;
      }
      const items = el.querySelectorAll("[data-stagger]");
      const targets = items.length ? items : [el];
      gsap.set(el, { visibility: "visible" });
      gsap.from(targets, {
        y,
        autoAlpha: 0,
        duration: 1.1,
        ease: "expo.out",
        stagger: 0.07,
        delay,
        scrollTrigger: immediate ? undefined : { trigger: el, start: "top 88%", once: true },
      });
    },
    { scope: ref },
  );

  return (
    <Tag ref={ref} data-reveal className={className} id={id}>
      {children}
    </Tag>
  );
}

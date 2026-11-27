"use client";

import { useRef } from "react";
import { gsap, useGSAP, SplitText, prefersReducedMotion } from "../motion/gsap";

/** Крупный текст: слова «зажигаются» по мере прокрутки. */
export function Manifesto({ title, text }: { title: string; text: string }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current!;
      const h = el.querySelector<HTMLElement>("[data-words]")!;
      gsap.set(el.querySelectorAll("[data-reveal]"), { visibility: "visible" });
      if (prefersReducedMotion()) return;
      const split = SplitText.create(h, { type: "words" });
      gsap.fromTo(
        split.words,
        { opacity: 0.12 },
        {
          opacity: 1,
          ease: "none",
          stagger: 0.1,
          scrollTrigger: { trigger: h, start: "top 80%", end: "bottom 45%", scrub: true },
        },
      );
      gsap.from(el.querySelector("[data-sub]"), {
        y: 30,
        autoAlpha: 0,
        duration: 1,
        ease: "expo.out",
        scrollTrigger: { trigger: el.querySelector("[data-sub]"), start: "top 90%", once: true },
      });
      return () => split.revert();
    },
    // текст под SplitText не обновляется на месте - при смене языка заголовок пересоздаётся (key ниже)
    { scope: root, dependencies: [title] },
  );

  return (
    <section ref={root} data-tone="concrete" className="gutter py-24 lg:py-44">
      <div className="grid gap-10 lg:grid-cols-12">
        <span className="t-label opacity-50 lg:col-span-2 lg:pt-4">ORYN / 01</span>
        <div className="lg:col-span-10">
          <h2 key={title} data-words data-reveal className="t-h1 text-balance">
            {title}
          </h2>
          <p data-sub data-reveal className="t-lead mt-10 max-w-[46ch] text-ink-2 lg:ml-[20%] lg:mt-16">
            {text}
          </p>
        </div>
      </div>
    </section>
  );
}

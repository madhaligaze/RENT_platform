"use client";

import Link from "next/link";
import { useRef } from "react";
import type { Locale } from "@/shared/i18n";
import type { CardView, TypeView } from "@/shared/contract";
import { cn } from "@/shared/cn";
import { PropertyCard, type CardDict } from "../site/PropertyCard";
import { Arrow } from "../site/bits";
import { gsap, useGSAP, isFinePointer, prefersReducedMotion } from "../motion/gsap";

/** Плёнка избранных объектов: на десктопе вертикальный скролл двигает ленту вбок, на телефоне — свайп. */
export function Featured({
  items,
  types,
  locale,
  dict,
  labels,
  catalogHref,
}: {
  items: CardView[];
  types: TypeView[];
  locale: Locale;
  dict: CardDict;
  labels: { title: string; all: string };
  catalogHref: string;
}) {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = root.current!;
      gsap.set(el.querySelectorAll("[data-reveal]"), { visibility: "visible" });
      if (prefersReducedMotion() || !isFinePointer() || !track.current) return;
      const distance = () => track.current!.scrollWidth - window.innerWidth;
      gsap.to(track.current, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 0.8,
          invalidateOnRefresh: true,
        },
      });
      // Карточки слегка «плывут» с разной скоростью — живая плёнка.
      el.querySelectorAll<HTMLElement>("[data-drift]").forEach((card, i) => {
        gsap.fromTo(
          card,
          { y: i % 2 ? 60 : -30 },
          {
            y: i % 2 ? -30 : 50,
            ease: "none",
            scrollTrigger: { trigger: el, start: "top top", end: () => `+=${distance()}`, scrub: true },
          },
        );
      });
    },
    { scope: root },
  );

  if (!items.length) return null;
  const typeOf = (id: number) => types.find((t) => t.id === id);
  const aspects = ["lg:w-[34vw]", "lg:w-[28vw]", "lg:w-[38vw]", "lg:w-[30vw]"];

  return (
    <section ref={root} data-tone="stage" className="on-stage relative overflow-hidden bg-stage py-20 text-white lg:flex lg:h-svh lg:flex-col lg:justify-center lg:py-0">
      <div className="gutter mb-10 flex items-end justify-between gap-6 lg:mb-12">
        <h2 className="t-h2" data-reveal>
          {labels.title}
          <sup className="t-label ml-2 align-top opacity-50">{String(items.length).padStart(2, "0")}</sup>
        </h2>
        <Link href={catalogHref} className="pill pill-line hidden sm:inline-flex">
          {labels.all} <Arrow />
        </Link>
      </div>
      <div
        ref={track}
        className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto px-[var(--gutter)] pb-2 lg:snap-none lg:gap-6 lg:overflow-visible lg:pb-0"
      >
        {items.map((p, i) => (
          <div key={p.id} data-drift className={cn("w-[82vw] shrink-0 snap-start sm:w-[46vw]", aspects[i % aspects.length])}>
            <PropertyCard p={p} type={typeOf(p.typeId)} locale={locale} dict={dict} variant="stage" sizes="(min-width: 1024px) 38vw, 82vw" />
          </div>
        ))}
        <Link
          href={catalogHref}
          className="group flex w-[60vw] shrink-0 snap-start flex-col justify-end border-l border-white/15 pl-6 sm:w-[30vw] lg:w-[22vw]"
        >
          <span className="t-h2">{labels.all}</span>
          <span className="mt-6 grid size-16 place-items-center rounded-full bg-white text-ink transition-transform duration-500 group-hover:scale-110">
            <Arrow className="size-6" />
          </span>
        </Link>
      </div>
    </section>
  );
}

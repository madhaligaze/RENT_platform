"use client";

import Link from "next/link";
import { useRef } from "react";
import type { MediaView } from "@/shared/contract";
import type { Locale } from "@/shared/i18n";
import { Picture } from "@/shared/ui/Picture";
import { Counter } from "../motion/Counter";
import { gsap, useGSAP, isFinePointer, prefersReducedMotion } from "../motion/gsap";
import { useLead } from "../site/LeadDialog";
import { Arrow } from "../site/bits";

type Props = {
  kicker: string;
  title: string;
  subtitle: string;
  desktop: MediaView | null;
  mobile: MediaView | null;
  freeArea: number;
  freeCount: number;
  locale: Locale;
  labels: { freeNow: string; objects: string; catalog: string; request: string; scroll: string; m2: string };
  catalogHref: string;
};

export function Hero(p: Props) {
  const root = useRef<HTMLElement>(null);
  const { open } = useLead();
  const lines = p.title.split("\n");

  useGSAP(
    () => {
      const el = root.current!;
      const q = gsap.utils.selector(el);
      gsap.set(q("[data-reveal]"), { visibility: "visible" });
      if (prefersReducedMotion()) return;

      const desktop = isFinePointer();
      const winFrom = desktop ? "inset(100% 5% 12% 56%)" : "inset(100% 0% 0% 0%)";
      const winTo = desktop ? "inset(20% 5% 12% 56%)" : "inset(0% 0% 0% 0%)";

      // Вступление: окно с фото поднимается, заголовок выезжает построчно.
      const intro = gsap.timeline({ defaults: { ease: "expo.out" } });
      intro
        .fromTo(q("[data-window]"), { clipPath: winFrom }, { clipPath: winTo, duration: 1.6, ease: "expo.inOut" }, 0)
        .from(q("[data-window] img"), { scale: 1.35, duration: 2.2 }, 0.1)
        .from(q("[data-line]"), { yPercent: 110, duration: 1.4, stagger: 0.1 }, 0.35)
        .from(q("[data-fade]"), { autoAlpha: 0, y: 24, duration: 1.1, stagger: 0.08 }, 0.8);

      if (!desktop) return;
      // Скролл: окно раскрывается на весь экран, заголовок уходит вверх.
      const tl = gsap.timeline({
        scrollTrigger: { trigger: q("[data-pin-wrap]")[0], start: "top top", end: "bottom bottom", scrub: 0.6 },
      });
      tl.to(q("[data-window]"), { clipPath: "inset(0% 0% 0% 0%)", ease: "none" }, 0)
        .to(q("[data-window] img"), { scale: 1, ease: "none" }, 0)
        .to(q("[data-shade]"), { opacity: 1, ease: "none" }, 0)
        .to(q("[data-title]"), { yPercent: -18, ease: "none" }, 0)
        .to(q("[data-bottom]"), { autoAlpha: 0, y: -30, ease: "none" }, 0)
        .fromTo(q("[data-caption]"), { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, ease: "none" }, 0.55);
    },
    { scope: root },
  );

  return (
    <section ref={root} data-tone="stage" className="on-stage relative bg-stage text-white">
      <div data-pin-wrap className="relative lg:h-[230vh]">
        <div className="relative flex h-svh min-h-[620px] flex-col overflow-hidden lg:sticky lg:top-0 lg:min-h-[720px]">
          {/* Окно с фото */}
          <div data-window className="absolute inset-0 [clip-path:inset(0%)] lg:[clip-path:inset(20%_5%_12%_56%)]">
            <Picture media={p.mobile ?? p.desktop} alt="" priority sizes="100vw" className="absolute inset-0 lg:hidden" imgClassName="scale-[1.12]" />
            <Picture media={p.desktop} alt="" priority sizes="100vw" className="absolute inset-0 max-lg:hidden" imgClassName="scale-[1.18]" />
            <div className="absolute inset-0 bg-gradient-to-t from-stage via-stage/55 to-stage/30 lg:from-stage/80 lg:via-transparent lg:to-transparent" />
            <div data-shade className="absolute inset-0 bg-stage/45 opacity-0 max-lg:hidden" />
          </div>

          <div className="gutter relative z-10 flex flex-1 flex-col justify-end pb-6 pt-[calc(var(--header-h)+1.5rem)] lg:pb-10">
            <div data-title>
              <p data-fade data-reveal className="t-label mb-6 flex items-center gap-2 opacity-80 lg:mb-8">
                <span className="relative inline-flex size-2">
                  <span className="absolute inset-0 animate-ping rounded-full bg-ok opacity-60" />
                  <span className="relative size-2 rounded-full bg-ok" />
                </span>
                {p.kicker}
              </p>

              <h1 className="t-display max-w-[14ch]">
                {lines.map((line, i) => (
                  <span key={i} className="line-mask">
                    <span data-line data-reveal className="line-inner">
                      {line}
                    </span>
                  </span>
                ))}
              </h1>
            </div>

            <div data-bottom className="mt-8 grid gap-8 lg:mt-12 lg:grid-cols-12 lg:items-end">
              <p data-fade data-reveal className="t-lead max-w-[34ch] text-white/80 lg:col-span-4">
                {p.subtitle}
              </p>
              <div data-fade data-reveal className="flex items-end gap-6 lg:col-span-4 lg:col-start-6">
                <div>
                  <p className="t-label mb-2 opacity-60">{p.labels.freeNow}</p>
                  <p className="t-num text-5xl font-light leading-none tracking-[-0.05em] lg:text-6xl">
                    <Counter value={p.freeArea} locale={p.locale} />
                    <span className="ml-1 text-2xl">{p.labels.m2}</span>
                  </p>
                </div>
                <p className="t-num pb-1 opacity-60">
                  {p.freeCount} {p.labels.objects}
                </p>
              </div>
              <div data-fade data-reveal className="flex gap-3 lg:col-span-3 lg:col-start-10 lg:justify-end">
                <Link href={p.catalogHref} className="pill pill-light flex-1 lg:flex-none">
                  {p.labels.catalog} <Arrow />
                </Link>
                <button type="button" onClick={() => open()} className="pill pill-line flex-1 lg:flex-none">
                  {p.labels.request}
                </button>
              </div>
            </div>
          </div>

          <p data-caption className="t-label gutter absolute bottom-10 right-0 z-10 hidden opacity-0 lg:block">
            ↓ {p.labels.scroll}
          </p>
        </div>
      </div>
    </section>
  );
}

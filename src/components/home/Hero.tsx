"use client";

import Link from "next/link";
import { useRef } from "react";
import type { MediaView } from "@/shared/contract";
import { Picture } from "@/shared/ui/Picture";
import { gsap, useGSAP, prefersReducedMotion } from "../motion/gsap";
import { useLead } from "../site/LeadDialog";
import { Arrow } from "../site/bits";

type Props = {
  kicker: string;
  title: string;
  subtitle: string;
  desktop: MediaView | null;
  mobile: MediaView | null;
  facts: { label: string; value: string }[];
  labels: { catalog: string; request: string };
  catalogHref: string;
};

/**
 * Первый экран. Заголовок называет, что здесь сдаётся, а не продаёт настроение: слоган
 * на весь экран при каждом визите превращается в обои, а факт «что есть и сколько свободно»
 * нужен и на десятый раз. Под текстом панорама на всю ширину (Freitag: фото во весь край,
 * цвет на странице только в фотографии), текст на фото не кладём.
 */
export function Hero(p: Props) {
  const root = useRef<HTMLElement>(null);
  const { open } = useLead();

  useGSAP(
    () => {
      const el = root.current!;
      const q = gsap.utils.selector(el);
      gsap.set(q("[data-reveal]"), { visibility: "visible" });
      if (prefersReducedMotion()) return;
      // Один раз при загрузке: текст поднимается, фото открывается снизу. Скролл не перехватываем.
      gsap
        .timeline({ defaults: { ease: "expo.out" } })
        .from(q("[data-rise]"), { y: 28, autoAlpha: 0, duration: 1.1, stagger: 0.07 }, 0)
        .fromTo(q("[data-photo]"), { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, ease: "expo.inOut" }, 0.1)
        // масштаб фото целиком у GSAP, в CSS его нет (CLAUDE.md, «GSAP: кому принадлежит свойство»)
        .fromTo(q("[data-photo] img"), { scale: 1.08 }, { scale: 1, duration: 2 }, 0.1);
    },
    { scope: root },
  );

  return (
    <section ref={root} data-tone="concrete" className="pt-[var(--header-h)]">
      <div className="gutter grid gap-y-8 pb-8 pt-8 lg:grid-cols-12 lg:gap-x-8 lg:pb-12 lg:pt-14">
        <div className="lg:col-span-8">
          {p.kicker && (
            <p data-rise data-reveal className="t-label mb-5 text-ink-3">
              {p.kicker}
            </p>
          )}
          <h1 data-rise data-reveal className="t-h1 max-w-[18ch] text-balance">
            {p.title}
          </h1>
          {p.subtitle && (
            <p data-rise data-reveal className="t-lead mt-5 max-w-[44ch] text-ink-2">
              {p.subtitle}
            </p>
          )}
        </div>

        <div data-rise data-reveal className="flex flex-col justify-end gap-6 lg:col-span-4">
          <dl className="grid grid-cols-2 border-t border-line">
            {p.facts.map((f) => (
              <div key={f.label} className="pt-3">
                <dt className="t-label text-ink-3">{f.label}</dt>
                <dd className="t-figure mt-2">{f.value}</dd>
              </div>
            ))}
          </dl>
          <div className="grid grid-cols-2 gap-2">
            <Link href={p.catalogHref} className="pill pill-ink">
              {p.labels.catalog} <Arrow />
            </Link>
            <button type="button" onClick={() => open()} className="pill pill-line">
              {p.labels.request}
            </button>
          </div>
        </div>
      </div>

      <div data-photo data-reveal className="relative aspect-[4/5] overflow-hidden sm:aspect-[16/9] lg:aspect-auto lg:h-[min(62svh,46vw)]">
        <Picture media={p.mobile ?? p.desktop} alt="" priority sizes="100vw" className="absolute inset-0 sm:hidden" />
        <Picture media={p.desktop ?? p.mobile} alt="" priority sizes="100vw" className="absolute inset-0 max-sm:hidden" />
      </div>
    </section>
  );
}

"use client";

import Link from "next/link";
import { useRef } from "react";
import type { MediaView } from "@/shared/contract";
import { Picture } from "@/shared/ui/Picture";
import { Arrow } from "../site/bits";
import { gsap, useGSAP, isFinePointer, prefersReducedMotion } from "../motion/gsap";

export type Chapter = {
  slug: string;
  title: string;
  color: string;
  ink: string;
  cover: MediaView | null;
  count: number;
  stat: string;
  href: string;
};

/**
 * Главы категорий: цветные полноэкранные блоки «наезжают» друг на друга (sticky),
 * предыдущая глава при этом отступает вглубь.
 */
export function Chapters({ items, labels }: { items: Chapter[]; labels: { title: string; available: string; open: string } }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current!;
      gsap.set(el.querySelectorAll("[data-reveal]"), { visibility: "visible" });
      if (prefersReducedMotion()) return;
      const chapters = gsap.utils.toArray<HTMLElement>("[data-chapter]", el);
      chapters.forEach((ch, i) => {
        const inner = ch.querySelector("[data-chapter-inner]");
        const img = ch.querySelector("[data-chapter-img] img");
        if (img) {
          gsap.fromTo(img, { scale: 1.25, yPercent: -6 }, {
            scale: 1,
            yPercent: 6,
            ease: "none",
            scrollTrigger: { trigger: ch, start: "top bottom", end: "bottom top", scrub: true },
          });
        }
        if (i < chapters.length - 1 && inner && isFinePointer()) {
          gsap.to(inner, {
            scale: 0.9,
            filter: "brightness(0.55)",
            ease: "none",
            scrollTrigger: { trigger: chapters[i + 1], start: "top bottom", end: "top top", scrub: true },
          });
        }
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="types" data-tone="concrete" className="relative scroll-mt-[var(--header-h)]">
      <div className="gutter pb-10 pt-20 lg:pb-16 lg:pt-32">
        <h2 className="t-h1 max-w-[12ch]" data-reveal>
          {labels.title}
        </h2>
      </div>
      {items.map((c, i) => (
        <div key={c.slug} data-chapter className="sticky top-0 h-svh min-h-[560px] overflow-hidden">
          <div
            data-chapter-inner
            className="relative flex h-full origin-top flex-col"
            style={{ background: c.color, color: c.ink }}
            data-tone={c.ink === "#ffffff" ? "stage" : "concrete"}
          >
            <div className="gutter flex items-center justify-between pt-[calc(var(--header-h)+1rem)]">
              <span className="t-label">{String(i + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}</span>
              <span className="t-label">
                {c.count} {labels.available}
              </span>
            </div>

            <div className="gutter grid flex-1 grid-rows-[auto_1fr] gap-6 pb-[var(--gutter)] pt-6 lg:grid-cols-12 lg:grid-rows-1 lg:items-end lg:gap-8">
              <div className="lg:col-span-6 lg:pb-4">
                <h3 className="text-[clamp(3rem,10vw,10rem)] font-light leading-[0.85] tracking-[-0.06em]">{c.title}</h3>
                <p className="t-lead mt-5 opacity-80">{c.stat}</p>
                <Link
                  href={c.href}
                  className="pill mt-8 border border-current hover:bg-[var(--chapter-ink)] hover:text-[var(--chapter-bg)]"
                  style={{ ["--chapter-ink" as string]: c.ink, ["--chapter-bg" as string]: c.color }}
                >
                  {labels.open} <Arrow />
                </Link>
              </div>
              <Link
                href={c.href}
                data-chapter-img
                className="relative min-h-0 overflow-hidden lg:col-span-6 lg:col-start-7 lg:h-[68vh]"
                aria-label={c.title}
              >
                <Picture media={c.cover} alt={c.title} sizes="(min-width: 1024px) 50vw, 100vw" className="absolute inset-0" />
              </Link>
            </div>
          </div>
        </div>
      ))}
    </section>
  );
}

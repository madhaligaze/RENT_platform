"use client";

import Link from "next/link";
import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "../motion/gsap";
import { Arrow } from "../site/bits";

export type BoardRow = {
  slug: string;
  name: string;
  color: string;
  ink: string;
  count: number;
  area: string;
  price: string;
  href: string;
};

/**
 * Табло доступности в духе вокзального: цифры «перещёлкиваются» при появлении,
 * строка заливается цветом категории при наведении.
 */
export function Board({
  rows,
  labels,
}: {
  rows: BoardRow[];
  labels: { title: string; hint: string; type: string; count: string; area: string; price: string };
}) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = root.current!;
      gsap.set(el.querySelectorAll("[data-reveal]"), { visibility: "visible" });
      if (prefersReducedMotion()) return;
      gsap.from(el.querySelectorAll("[data-row]"), {
        y: 40,
        autoAlpha: 0,
        duration: 1,
        ease: "expo.out",
        stagger: 0.08,
        scrollTrigger: { trigger: el, start: "top 80%", once: true },
      });
      // «Перещёлкивание» цифр: случайные символы, затем итоговое значение.
      el.querySelectorAll<HTMLElement>("[data-flap]").forEach((node, i) => {
        // Итог берём из атрибута: textContent мог остаться «перемешанным» после прошлого запуска эффекта.
        const final = node.dataset.flap ?? "";
        const state = { p: 0 };
        gsap.to(state, {
          p: 1,
          duration: 1.1,
          delay: 0.15 + i * 0.05,
          ease: "power2.out",
          scrollTrigger: { trigger: el, start: "top 80%", once: true },
          onUpdate: () => {
            const keep = Math.floor(final.length * state.p);
            node.textContent =
              final.slice(0, keep) +
              final
                .slice(keep)
                .replace(/\d/g, () => String(Math.floor(Math.random() * 10)));
          },
          onComplete: () => {
            node.textContent = final;
          },
        });
      });
    },
    { scope: root },
  );

  return (
    <section data-tone="concrete" className="gutter py-20 lg:py-32">
      <div ref={root}>
        <div className="mb-10 flex flex-col gap-3 lg:mb-14 lg:flex-row lg:items-end lg:justify-between">
          <h2 className="t-h2" data-reveal>
            {labels.title}
          </h2>
          <p className="t-label max-w-xs opacity-60" data-reveal>
            {labels.hint}
          </p>
        </div>
        <div className="t-label hidden grid-cols-12 gap-4 border-b border-line pb-3 opacity-50 md:grid">
          <span className="col-span-5">{labels.type}</span>
          <span className="col-span-2">{labels.count}</span>
          <span className="col-span-2">{labels.area}</span>
          <span className="col-span-3">{labels.price}</span>
        </div>
        <ul>
          {rows.map((r) => (
            <li key={r.slug} data-row data-reveal>
              <Link
                href={r.href}
                className="group relative grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 overflow-hidden border-b border-line py-5 md:grid-cols-12 md:gap-4 md:py-7"
                style={{ ["--cat" as string]: r.color, ["--cat-ink" as string]: r.ink }}
              >
                <span className="absolute inset-0 origin-bottom scale-y-0 bg-[var(--cat)] transition-transform duration-500 ease-[var(--ease-out-quint)] group-hover:scale-y-100" />
                <span className="relative flex items-center gap-4 transition-colors duration-500 group-hover:text-[var(--cat-ink)] md:col-span-5">
                  <span className="size-3 rounded-full bg-[var(--cat)] ring-1 ring-ink/10 transition-colors group-hover:bg-[var(--cat-ink)]" />
                  <span className="text-[1.7rem] font-light leading-none tracking-[-0.045em] md:text-[2.6rem]">{r.name}</span>
                </span>
                <span className="t-num relative row-span-2 justify-self-end text-right transition-colors duration-500 group-hover:text-[var(--cat-ink)] md:col-span-2 md:row-span-1 md:justify-self-start md:text-left">
                  <span data-flap={String(r.count).padStart(2, "0")} className="text-3xl font-light tracking-[-0.04em] md:text-4xl">
                    {String(r.count).padStart(2, "0")}
                  </span>
                </span>
                <span data-flap={r.area} className="t-num relative text-sm opacity-70 transition-colors duration-500 group-hover:text-[var(--cat-ink)] md:col-span-2 md:text-xl md:opacity-100">
                  {r.area}
                </span>
                <span className="t-num relative hidden items-center justify-between transition-colors duration-500 group-hover:text-[var(--cat-ink)] md:col-span-3 md:flex md:text-xl">
                  <span data-flap={r.price}>{r.price}</span>
                  <Arrow className="size-6 -translate-x-3 opacity-0 transition-all duration-500 group-hover:translate-x-0 group-hover:opacity-100" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

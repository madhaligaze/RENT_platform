"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { MediaView } from "@/shared/contract";
import { cn } from "@/shared/cn";
import { Picture } from "@/shared/ui/Picture";
import { gsap, prefersReducedMotion, useGSAP } from "../motion/gsap";

/** Галерея: мозаика на десктопе, свайп-лента на телефоне, полноэкранный просмотр по нажатию. */
export function Gallery({
  photos,
  title,
  labels,
}: {
  photos: MediaView[];
  title: string;
  labels: { all: string; close: string; prev: string; next: string };
}) {
  const [open, setOpen] = useState<number | null>(null);
  const [slide, setSlide] = useState(0);
  const strip = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion() || !root.current) return;
      gsap.fromTo(
        root.current.querySelectorAll("[data-tile]"),
        { clipPath: "inset(100% 0 0 0)" },
        { clipPath: "inset(0% 0 0 0)", duration: 1.3, ease: "expo.inOut", stagger: 0.08, delay: 0.15 },
      );
    },
    { scope: root },
  );

  const onScroll = () => {
    const el = strip.current;
    if (!el) return;
    setSlide(Math.round(el.scrollLeft / el.clientWidth));
  };

  if (!photos.length) return null;
  const rest = photos.length - 3;

  return (
    <div ref={root}>
      {/* Телефон: свайп */}
      <div className="relative lg:hidden">
        <div ref={strip} onScroll={onScroll} className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto">
          {photos.map((m, i) => (
            <button key={m.id} type="button" onClick={() => setOpen(i)} className="relative aspect-[4/3] w-full shrink-0 snap-center" data-tile>
              <Picture media={m} alt={`${title} — ${i + 1}`} priority={i === 0} sizes="100vw" className="absolute inset-0" />
            </button>
          ))}
        </div>
        <span className="t-label t-num absolute bottom-3 right-3 rounded-full bg-stage/70 px-3 py-1.5 text-white backdrop-blur">
          {slide + 1} / {photos.length}
        </span>
      </div>

      {/* Десктоп: мозаика */}
      <div className="hidden h-[72vh] max-h-[760px] grid-cols-12 grid-rows-2 gap-2 lg:grid">
        {photos.slice(0, 3).map((m, i) => (
          <button
            key={m.id}
            type="button"
            data-tile
            onClick={() => setOpen(i)}
            className={cn("group relative overflow-hidden", i === 0 ? "col-span-8 row-span-2" : "col-span-4")}
          >
            <Picture
              media={m}
              alt={`${title} — ${i + 1}`}
              priority={i === 0}
              sizes={i === 0 ? "66vw" : "33vw"}
              className="absolute inset-0"
              imgClassName="transition-transform duration-[1.4s] ease-[var(--ease-out-quint)] group-hover:scale-[1.04]"
            />
            {i === 2 && rest > 0 && (
              <span className="t-label absolute bottom-4 right-4 rounded-full bg-paper px-4 py-2.5 text-ink">
                {labels.all} · {photos.length}
              </span>
            )}
          </button>
        ))}
      </div>

      {open !== null && <Lightbox photos={photos} start={open} title={title} labels={labels} onClose={() => setOpen(null)} />}
    </div>
  );
}

function Lightbox({
  photos,
  start,
  title,
  labels,
  onClose,
}: {
  photos: MediaView[];
  start: number;
  title: string;
  labels: { close: string; prev: string; next: string };
  onClose: () => void;
}) {
  const [i, setI] = useState(start);
  const box = useRef<HTMLDivElement>(null);
  const img = useRef<HTMLDivElement>(null);
  const touch = useRef<number | null>(null);

  const go = useCallback(
    (dir: 1 | -1) => {
      const next = (i + dir + photos.length) % photos.length;
      if (img.current && !prefersReducedMotion()) {
        gsap.fromTo(img.current, { xPercent: dir * 8, autoAlpha: 0 }, { xPercent: 0, autoAlpha: 1, duration: 0.6, ease: "expo.out" });
      }
      setI(next);
    },
    [i, photos.length],
  );

  useEffect(() => {
    window.__lenis?.stop();
    document.documentElement.style.overflow = "hidden";
    if (box.current && !prefersReducedMotion()) gsap.fromTo(box.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4 });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.__lenis?.start();
      document.documentElement.style.overflow = "";
    };
  }, [go, onClose]);

  const m = photos[i];
  return (
    <div
      ref={box}
      className="fixed inset-0 z-[95] flex flex-col bg-stage text-white"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touch.current == null) return;
        const dx = e.changedTouches[0].clientX - touch.current;
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
        touch.current = null;
      }}
    >
      <div className="gutter flex h-16 items-center justify-between">
        <span className="t-label t-num opacity-70">
          {i + 1} / {photos.length}
        </span>
        <button type="button" onClick={onClose} className="pill pill-line" aria-label={labels.close}>
          {labels.close}
        </button>
      </div>
      <div className="relative flex-1">
        <div ref={img} className="absolute inset-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={m.src}
            srcSet={m.srcSet}
            sizes="100vw"
            alt={`${title} — ${i + 1}`}
            className="absolute inset-0 h-full w-full object-contain"
          />
        </div>
        <button type="button" onClick={() => go(-1)} className="absolute inset-y-0 left-0 w-1/4 cursor-w-resize" aria-label={labels.prev} />
        <button type="button" onClick={() => go(1)} className="absolute inset-y-0 right-0 w-1/4 cursor-e-resize" aria-label={labels.next} />
      </div>
      <div className="no-scrollbar gutter flex gap-2 overflow-x-auto py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        {photos.map((p, k) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setI(k)}
            className={cn("relative h-14 w-20 shrink-0 overflow-hidden transition-opacity", k === i ? "opacity-100 ring-1 ring-white" : "opacity-40")}
          >
            <Picture media={p} alt="" sizes="80px" className="absolute inset-0" />
          </button>
        ))}
      </div>
    </div>
  );
}

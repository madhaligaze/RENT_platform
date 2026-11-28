"use client";

import { useEffect, useRef, useState } from "react";
import type { MediaView } from "@/shared/contract";
import { Picture } from "@/shared/ui/Picture";
import { lockScroll } from "../site/scroll-lock";

/** Планировки: превью, по нажатию - во весь экран с прокруткой (крупные чертежи на телефоне). */
export function PlanViewer({ plans, title, closeLabel }: { plans: MediaView[]; title: string; closeLabel: string }) {
  const [open, setOpen] = useState<MediaView | null>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const last = document.activeElement as HTMLElement | null;
    const unlock = lockScroll();
    closeBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      unlock();
      last?.focus?.();
    };
  }, [open]);

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        {plans.map((p, i) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setOpen(p)}
            className="group relative overflow-hidden border border-line bg-paper"
            style={{ aspectRatio: `${p.w} / ${p.h}` }}
          >
            <Picture media={p} alt={`${title} ${i + 1}`} sizes="(min-width: 1024px) 30vw, 100vw" className="absolute inset-0" imgClassName="object-contain! transition-transform duration-700 group-hover:scale-[1.03]" />
          </button>
        ))}
      </div>
      {open && (
        <div className="fixed inset-0 z-[95] flex flex-col bg-paper" role="dialog" aria-modal="true" aria-label={title}>
          <div className="gutter flex h-16 items-center justify-end">
            <button ref={closeBtn} type="button" onClick={() => setOpen(null)} className="pill pill-ink">
              {closeLabel}
            </button>
          </div>
          <div className="flex-1 overflow-auto">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={open.src} srcSet={open.srcSet} sizes="200vw" alt={title} className="mx-auto max-w-none min-w-full lg:min-w-0 lg:max-w-full" style={{ width: "max(100%, 900px)" }} />
          </div>
        </div>
      )}
    </>
  );
}

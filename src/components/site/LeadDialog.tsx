"use client";

import { createContext, use, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import type { Dictionary } from "@/i18n/dictionaries/ru";
import type { Locale } from "@/shared/i18n";
import { telHref, whatsappHref } from "@/shared/contact";
import { gsap, prefersReducedMotion } from "../motion/gsap";
import { LeadForm } from "./LeadForm";
import { lockScroll } from "./scroll-lock";

type Target = { propertyId?: string; label?: string; whatsappText?: string } | null;
type Ctx = { open: (target?: Target) => void };

const LeadContext = createContext<Ctx>({ open: () => {} });
export const useLead = () => use(LeadContext);

export function LeadProvider({
  children,
  dict,
  locale,
  phone,
  whatsapp,
}: {
  children: ReactNode;
  dict: Dictionary["lead"] & { close: string };
  locale: Locale;
  phone: string;
  whatsapp: string;
}) {
  const [target, setTarget] = useState<Target>(null);
  const [isOpen, setOpen] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const backdrop = useRef<HTMLDivElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);

  const open = useCallback((t: Target = null) => {
    lastFocus.current = document.activeElement as HTMLElement;
    setTarget(t);
    setOpen(true);
  }, []);

  const close = useCallback(() => {
    const done = () => {
      setOpen(false);
      lastFocus.current?.focus?.();
    };
    if (prefersReducedMotion() || !panel.current) return done();
    // телефон: шторка уходит вниз; компьютер: окно по центру гаснет и чуть опускается
    if (window.innerWidth < 768) gsap.to(panel.current, { yPercent: 100, duration: 0.5, ease: "power3.in" });
    else gsap.to(panel.current, { y: 16, autoAlpha: 0, duration: 0.3, ease: "power2.in" });
    gsap.to(backdrop.current, { autoAlpha: 0, duration: 0.4, onComplete: done });
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const unlock = lockScroll();
    if (!prefersReducedMotion() && panel.current) {
      if (window.innerWidth < 768) {
        gsap.fromTo(panel.current, { yPercent: 100 }, { yPercent: 0, duration: 0.8, ease: "expo.out" });
      } else {
        // только opacity, не autoAlpha: из visibility:hidden поле «Имя» не принимает фокус
        gsap.fromTo(panel.current, { y: 28, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: "expo.out" });
      }
      gsap.fromTo(backdrop.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5 });
    }
    panel.current?.querySelector<HTMLInputElement>("input[name=name]")?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      unlock();
    };
  }, [isOpen, close]);

  return (
    <LeadContext value={{ open }}>
      {children}
      {isOpen && (
        // Телефон: шторка снизу (скругление разрешено только ей, CLAUDE.md). Компьютер: окно по центру.
        // Центрирует flex-контейнер, а не translate: transform панели целиком у GSAP.
        <div className="fixed inset-0 z-[90] flex items-end md:items-center md:justify-center md:p-8" role="dialog" aria-modal="true" aria-labelledby="lead-title">
          <div ref={backdrop} className="absolute inset-0 bg-stage/60 backdrop-blur-sm" onClick={close} />
          <div
            ref={panel}
            className="on-stage relative max-h-[92svh] w-full overflow-y-auto rounded-t-3xl bg-stage px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-5 text-white md:max-h-full md:w-[min(640px,100%)] md:rounded-none md:px-10 md:py-9"
          >
            <div className="mx-auto mb-4 h-1 w-10 bg-white/25 md:hidden" />
            <div className="flex items-start justify-between gap-6">
              <div>
                {target?.label && <p className="t-label mb-3 opacity-60">{target.label}</p>}
                <h2 id="lead-title" className="t-h2">
                  {target?.propertyId ? dict.title : dict.titleGeneral}
                </h2>
                <p className="mt-3 opacity-60">{dict.lead}</p>
              </div>
              <button type="button" onClick={close} className="pill pill-line size-12! shrink-0 px-0!" aria-label={dict.close}>
                <svg viewBox="0 0 24 24" className="size-5" fill="none" aria-hidden>
                  <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.5" />
                </svg>
              </button>
            </div>
            <div className="mt-8 md:mt-6">
              {/* в две колонки от 640 px: окно по центру не должно быть выше экрана */}
              <LeadForm dict={dict} locale={locale} propertyId={target?.propertyId} />
            </div>
            <div className="mt-10 grid grid-cols-2 gap-3 border-t border-white/15 pt-6 md:mt-8 md:pt-5">
              <a href={whatsappHref(whatsapp, target?.whatsappText)} target="_blank" rel="noopener" className="pill pill-line">
                {dict.whatsapp}
              </a>
              <a href={telHref(phone)} className="pill pill-line t-num">
                {phone}
              </a>
            </div>
          </div>
        </div>
      )}
    </LeadContext>
  );
}

/** Кнопка, открывающая форму заявки. */
export function LeadButton({
  children,
  className,
  target,
}: {
  children: ReactNode;
  className?: string;
  target?: Target;
}) {
  const { open } = useLead();
  return (
    <button type="button" className={className} onClick={() => open(target)}>
      {children}
    </button>
  );
}

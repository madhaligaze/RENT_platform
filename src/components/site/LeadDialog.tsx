"use client";

import { createContext, use, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import type { Dictionary } from "@/i18n/dictionaries/ru";
import type { Locale } from "@/shared/i18n";
import { telHref, whatsappHref } from "@/shared/contact";
import { gsap, prefersReducedMotion } from "../motion/gsap";
import { LeadForm } from "./LeadForm";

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
    const mobile = window.innerWidth < 768;
    gsap.to(panel.current, { [mobile ? "yPercent" : "xPercent"]: 100, duration: 0.5, ease: "power3.in" });
    gsap.to(backdrop.current, { autoAlpha: 0, duration: 0.4, onComplete: done });
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    window.__lenis?.stop();
    document.documentElement.style.overflow = "hidden";
    const mobile = window.innerWidth < 768;
    if (!prefersReducedMotion() && panel.current) {
      gsap.fromTo(panel.current, { [mobile ? "yPercent" : "xPercent"]: 100 }, { [mobile ? "yPercent" : "xPercent"]: 0, duration: 0.8, ease: "expo.out" });
      gsap.fromTo(backdrop.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5 });
    }
    panel.current?.querySelector<HTMLInputElement>("input[name=name]")?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.__lenis?.start();
      document.documentElement.style.overflow = "";
    };
  }, [isOpen, close]);

  return (
    <LeadContext value={{ open }}>
      {children}
      {isOpen && (
        <div className="fixed inset-0 z-[90]" role="dialog" aria-modal="true" aria-labelledby="lead-title">
          <div ref={backdrop} className="absolute inset-0 bg-stage/60 backdrop-blur-sm" onClick={close} />
          <div
            ref={panel}
            data-lenis-prevent
            className="on-stage absolute inset-x-0 bottom-0 max-h-[92svh] overflow-y-auto rounded-t-3xl bg-stage px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-5 text-white md:inset-y-0 md:left-auto md:right-0 md:max-h-none md:w-[min(560px,100vw)] md:rounded-none md:px-10 md:pt-8"
          >
            <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-white/25 md:hidden" />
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
            <div className="mt-8">
              <LeadForm dict={dict} locale={locale} propertyId={target?.propertyId} compact />
            </div>
            <div className="mt-10 grid grid-cols-2 gap-3 border-t border-white/15 pt-6">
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

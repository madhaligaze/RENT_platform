"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { gsap, ScrollTrigger, isFinePointer, prefersReducedMotion } from "./gsap";

declare global {
  interface Window {
    __motion?: boolean;
    __lenis?: Lenis;
  }
}

/** Скрипт в <head>: прячет анимируемые элементы до старта JS и страхует, если JS не загрузился. */
export const motionBootScript = `(function(){var d=document.documentElement;d.classList.add('js');
if(matchMedia('(prefers-reduced-motion: reduce)').matches)d.classList.add('reduced');
setTimeout(function(){if(!window.__motion)d.classList.add('no-anim')},2500)})();`;

export function MotionProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    window.__motion = true;
    if (prefersReducedMotion() || !isFinePointer()) return;
    const lenis = new Lenis({ lerp: 0.12, wheelMultiplier: 1 });
    window.__lenis = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      window.__lenis = undefined;
    };
  }, []);

  return children;
}

/**
 * Реакция на смену страницы. Отдельный компонент: путь - данные запроса,
 * поэтому он рендерится внутри Suspense (в SiteFrame), а не в корне.
 */
export function RouteEffects() {
  const pathname = usePathname();
  useEffect(() => {
    if (!window.location.hash) window.__lenis?.scrollTo(0, { immediate: true });
    // Новая страница - пересчитываем позиции триггеров после отрисовки.
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, [pathname]);
  return null;
}

/** Плавный переход к якорю с учётом Lenis. */
export function scrollToTarget(selector: string) {
  const el = document.querySelector(selector);
  if (!el) return;
  const offset = -(parseInt(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) || 64);
  if (window.__lenis) window.__lenis.scrollTo(el as HTMLElement, { offset, duration: 1.4 });
  else window.scrollTo({ top: (el as HTMLElement).getBoundingClientRect().top + window.scrollY + offset, behavior: "smooth" });
}

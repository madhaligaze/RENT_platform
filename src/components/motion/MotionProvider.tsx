"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { ScrollTrigger } from "./gsap";

declare global {
  interface Window {
    __motion?: boolean;
  }
}

/** Скрипт в <head>: прячет анимируемые элементы до старта JS и страхует, если JS не загрузился. */
export const motionBootScript = `(function(){var d=document.documentElement;d.classList.add('js');
if(matchMedia('(prefers-reduced-motion: reduce)').matches)d.classList.add('reduced');
setTimeout(function(){if(!window.__motion)d.classList.add('no-anim')},2500)})();`;

/**
 * Прокрутка нативная. Плавного скролла (Lenis) и закреплённых секций больше нет:
 * движение объясняет изменение на экране, но не перехватывает колесо и не держит страницу.
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    window.__motion = true;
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
    // Новая страница - пересчитываем позиции триггеров после отрисовки.
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, [pathname]);
  return null;
}

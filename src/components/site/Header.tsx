"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { locales, localeLabel, type Locale } from "@/shared/i18n";
import type { Dictionary } from "@/i18n/dictionaries/ru";
import { telHref, whatsappHref } from "@/shared/contact";
import { cn } from "@/shared/cn";
import { gsap, prefersReducedMotion } from "../motion/gsap";
import { useLead } from "./LeadDialog";
import { lockScroll } from "./scroll-lock";

type Props = {
  locale: Locale;
  brand: string;
  phone: string;
  whatsapp: string;
  dict: Dictionary["nav"];
};

/** Путь на другом языке: меняем первый сегмент. */
function swapLocale(pathname: string, to: Locale) {
  const parts = pathname.split("/");
  parts[1] = to;
  return parts.join("/") || `/${to}`;
}

export function Header({ locale, brand, phone, whatsapp, dict }: Props) {
  const pathname = usePathname();
  const { open: openLead } = useLead();
  const [tone, setTone] = useState<"stage" | "concrete">("concrete");
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  // Меню «привязано» к странице, на которой его открыли: при переходе закрывается само.
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const menu = menuPath === pathname;
  const setMenu = (open: boolean | ((v: boolean) => boolean)) =>
    setMenuPath((cur) => ((typeof open === "function" ? open(cur === pathname) : open) ? pathname : null));
  const menuRef = useRef<HTMLDivElement>(null);

  // Тон шапки = тон секции, которая сейчас под ней.
  useEffect(() => {
    const probe = () => {
      const y = (parseInt(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) || 64) / 2;
      const sections = document.querySelectorAll<HTMLElement>("[data-tone]");
      let current: "stage" | "concrete" = "concrete";
      sections.forEach((s) => {
        const r = s.getBoundingClientRect();
        if (r.top <= y && r.bottom > y) current = s.dataset.tone === "stage" ? "stage" : "concrete";
      });
      setTone(current);
    };
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      if (Math.abs(y - last) > 6) {
        setHidden(y > last && y > 240);
        last = y;
      }
      probe();
    };
    probe();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", probe);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", probe);
    };
  }, [pathname]);

  useEffect(() => {
    document.documentElement.dataset.header = hidden && !menu ? "hidden" : "shown";
  }, [hidden, menu]);

  useEffect(() => {
    const el = menuRef.current;
    if (!menu || !el) return;
    const unlock = lockScroll();
    if (!prefersReducedMotion()) {
      const tl = gsap.timeline();
      tl.fromTo(el, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 0.7, ease: "expo.inOut" });
      tl.from(el.querySelectorAll("[data-menu-item]"), { yPercent: 110, duration: 0.9, ease: "expo.out", stagger: 0.06 }, "-=0.25");
      tl.from(el.querySelectorAll("[data-menu-fade]"), { autoAlpha: 0, y: 16, duration: 0.6, stagger: 0.05 }, "-=0.6");
    }
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuPath(null);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      unlock();
    };
  }, [menu]);

  const onStage = tone === "stage" && !menu;
  const links = [
    { href: `/${locale}/objects`, label: dict.catalog },
    { href: `/${locale}#types`, label: dict.types },
    { href: `/${locale}#how`, label: dict.how },
    { href: `/${locale}#contacts`, label: dict.contacts },
  ];

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-[70] transition-[transform,color] duration-500 ease-[var(--ease-out-quint)]",
          hidden && !menu ? "-translate-y-full" : "translate-y-0",
          onStage || menu ? "text-white" : "text-ink",
        )}
      >
        <div
          className={cn(
            "gutter flex h-[var(--header-h)] items-center gap-4 transition-colors duration-500",
            scrolled && !menu && (onStage ? "bg-stage/70 backdrop-blur-md" : "bg-concrete/75 backdrop-blur-md"),
          )}
        >
          <Link href={`/${locale}`} className="text-[1.3rem] font-medium tracking-[-0.03em]">
            {brand}
          </Link>

          <nav className="ml-10 hidden items-center gap-7 text-[0.92rem] lg:flex" aria-label="Main">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                // текущий раздел отмечен весом подписи (CLAUDE.md: выбранное весом, а не заливкой)
                aria-current={!l.href.includes("#") && pathname.startsWith(l.href) ? "page" : undefined}
                className="group relative py-1 aria-[current=page]:font-semibold"
              >
                {l.label}
                <span className="absolute inset-x-0 -bottom-0.5 h-px origin-right scale-x-0 bg-current transition-transform duration-500 group-hover:origin-left group-hover:scale-x-100" />
              </Link>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-2 lg:gap-5">
            <div className="t-label hidden items-center gap-1 sm:flex" aria-label="Language">
              {locales.map((l) => (
                <Link
                  key={l}
                  href={swapLocale(pathname, l)}
                  hrefLang={l === "kz" ? "kk" : l}
                  className={cn("px-2 py-1.5 transition-opacity", l === locale ? "font-semibold opacity-100" : "opacity-45 hover:opacity-100")}
                >
                  {localeLabel[l]}
                </Link>
              ))}
            </div>
            <a href={telHref(phone)} className="t-num hidden text-[0.92rem] xl:block">
              {phone}
            </a>
            <button
              type="button"
              onClick={() => openLead()}
              className={cn("pill hidden md:inline-flex", onStage || menu ? "pill-light" : "pill-ink")}
            >
              {dict.request}
            </button>
            <button
              type="button"
              onClick={() => setMenu((v) => !v)}
              className="relative grid size-12 place-items-center lg:hidden"
              aria-expanded={menu}
              aria-label={menu ? dict.close : dict.menu}
            >
              <span className={cn("absolute h-px w-6 bg-current transition-transform duration-500", menu ? "rotate-45" : "-translate-y-1")} />
              <span className={cn("absolute h-px w-6 bg-current transition-transform duration-500", menu ? "-rotate-45" : "translate-y-1")} />
            </button>
          </div>
        </div>
      </header>

      {menu && (
        <div
          ref={menuRef}
          className="on-stage fixed inset-0 z-[65] flex flex-col bg-stage pt-[var(--header-h)] text-white lg:hidden"
        >
          <nav className="gutter mt-6 flex flex-col" aria-label="Mobile">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setMenu(false)}
                className="block border-b border-white/10 py-3.5"
              >
                <span className="line-mask">
                  <span data-menu-item className="line-inner text-[2.25rem] leading-none tracking-[-0.03em]">
                    {l.label}
                  </span>
                </span>
              </Link>
            ))}
          </nav>
          <div className="gutter mt-auto pb-[max(1.5rem,env(safe-area-inset-bottom))]">
            <div data-menu-fade className="t-label mb-6 flex gap-2">
              {locales.map((l) => (
                <Link
                  key={l}
                  href={swapLocale(pathname, l)}
                  className={cn("border px-4 py-2.5", l === locale ? "border-white font-semibold" : "border-white/25 opacity-60")}
                >
                  {localeLabel[l]}
                </Link>
              ))}
            </div>
            <div data-menu-fade className="grid grid-cols-2 gap-3">
              <a href={telHref(phone)} className="pill pill-line h-14!">
                {dict.call}
              </a>
              <a href={whatsappHref(whatsapp)} target="_blank" rel="noopener" className="pill pill-line h-14!">
                WhatsApp
              </a>
              <button
                type="button"
                onClick={() => {
                  setMenu(false);
                  openLead();
                }}
                className="pill pill-light col-span-2 h-14!"
              >
                {dict.request}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

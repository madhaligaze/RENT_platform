"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { Dictionary } from "@/i18n/dictionaries/ru";
import { tr, type Locale } from "@/shared/i18n";
import { monthlyTotal, type CardView, type DistrictView, type TypeView } from "@/shared/contract";
import { cn } from "@/shared/cn";
import { PropertyCard, type CardDict } from "../site/PropertyCard";
import { MapView, type MapPoint } from "../site/MapView";
import { useLead } from "../site/LeadDialog";
import { Flip, gsap, prefersReducedMotion } from "../motion/gsap";
import { lockScroll, markBottomBar } from "../site/scroll-lock";

export type Filters = {
  type: string;
  district: string;
  min: string;
  max: string;
  avail: boolean;
  sort: "default" | "area_asc" | "area_desc" | "price_asc" | "price_desc";
  view: "list" | "map";
};

export const emptyFilters: Filters = { type: "", district: "", min: "", max: "", avail: false, sort: "default", view: "list" };

const statusRank = { available: 0, reserved: 1, rented: 2, hidden: 3 } as const;

function toQuery(f: Filters): string {
  const q = new URLSearchParams();
  if (f.type) q.set("type", f.type);
  if (f.district) q.set("district", f.district);
  if (f.min) q.set("min", f.min);
  if (f.max) q.set("max", f.max);
  if (f.avail) q.set("avail", "1");
  if (f.sort !== "default") q.set("sort", f.sort);
  if (f.view !== "list") q.set("view", f.view);
  const s = q.toString();
  return s ? `?${s}` : "";
}

export function CatalogClient({
  items,
  types,
  districts,
  initial,
  locale,
  dict,
}: {
  items: CardView[];
  types: TypeView[];
  districts: DistrictView[];
  initial: Filters;
  locale: Locale;
  dict: Pick<Dictionary, "catalog" | "status" | "price" | "units" | "property" | "nav">;
}) {
  const [f, setF] = useState<Filters>(initial);
  const [sheet, setSheet] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const grid = useRef<HTMLDivElement>(null);
  const flipState = useRef<Flip.FlipState | null>(null);
  const { open: openLead } = useLead();
  useEffect(() => markBottomBar(), []);

  const update = useCallback((patch: Partial<Filters>) => {
    if (grid.current && !prefersReducedMotion()) {
      flipState.current = Flip.getState(grid.current.querySelectorAll("[data-card]"));
    }
    setF((prev) => ({ ...prev, ...patch }));
  }, []);

  // Состояние фильтров - в адресе: ссылкой можно поделиться, «назад» работает.
  useEffect(() => {
    const url = `${window.location.pathname}${toQuery(f)}`;
    window.history.replaceState(null, "", url);
  }, [f]);

  const list = useMemo(() => {
    const min = parseFloat(f.min);
    const max = parseFloat(f.max);
    const typeId = types.find((t) => t.slug === f.type)?.id;
    const out = items.filter((p) => {
      if (typeId && p.typeId !== typeId) return false;
      if (f.district && String(p.district?.id ?? "") !== f.district) return false;
      if (!Number.isNaN(min) && p.area < min) return false;
      if (!Number.isNaN(max) && (p.areaMin ?? p.area) > max) return false;
      if (f.avail && p.status !== "available") return false;
      return true;
    });
    const price = (p: CardView) => monthlyTotal(p) ?? Number.POSITIVE_INFINITY;
    const sorters: Record<Filters["sort"], (a: CardView, b: CardView) => number> = {
      default: (a, b) => statusRank[a.status] - statusRank[b.status],
      area_asc: (a, b) => a.area - b.area,
      area_desc: (a, b) => b.area - a.area,
      price_asc: (a, b) => price(a) - price(b),
      price_desc: (a, b) => price(b) - price(a),
    };
    return out.sort(sorters[f.sort]);
  }, [items, types, f]);

  useLayoutEffect(() => {
    const state = flipState.current;
    flipState.current = null;
    if (!state || !grid.current) return;
    Flip.from(state, {
      targets: grid.current.querySelectorAll("[data-card]"),
      duration: 0.75,
      ease: "expo.out",
      absolute: true,
      stagger: 0.02,
      onEnter: (els) => gsap.fromTo(els, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.7, ease: "expo.out", stagger: 0.04 }),
    });
  }, [list]);

  const activeCount =
    (f.type ? 1 : 0) + (f.district ? 1 : 0) + (f.min || f.max ? 1 : 0) + (f.avail ? 1 : 0);
  const typeOf = (id: number) => types.find((t) => t.id === id);
  const cardDict: CardDict = { status: dict.status, price: dict.price, units: dict.units, property: dict.property };

  const points: MapPoint[] = useMemo(
    () =>
      list
        .filter((p) => p.lat != null && p.lng != null)
        .map((p) => ({
          id: p.id,
          lat: p.lat!,
          lng: p.lng!,
          label: p.code,
          title: tr(p.title, locale),
          muted: p.status === "rented",
        })),
    [list, locale],
  );

  const onSelect = useCallback((id: string) => {
    setActive(id);
    document.getElementById(`card-${id}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, []);

  const typeChips = (
    <div className="no-scrollbar -mx-[var(--gutter)] flex gap-2 overflow-x-auto px-[var(--gutter)] lg:mx-0 lg:flex-wrap lg:px-0">
      <Chip on={!f.type} onClick={() => update({ type: "" })}>
        {dict.catalog.all}
      </Chip>
      {types.map((t) => (
        <Chip key={t.slug} on={f.type === t.slug} onClick={() => update({ type: f.type === t.slug ? "" : t.slug })}>
          {tr(t.plural, locale)}
        </Chip>
      ))}
    </div>
  );

  const field = "h-12 w-full border border-line bg-paper/60 px-4 text-[0.95rem] outline-none transition-colors focus:border-ink lg:h-10";
  const controls = (
    <>
      <label className="block">
        <span className="t-label mb-2 block opacity-60">{dict.catalog.district}</span>
        <select value={f.district} onChange={(e) => update({ district: e.target.value })} className={cn(field, "field-select")}>
          <option value="">{dict.catalog.anyDistrict}</option>
          {districts.map((d) => (
            <option key={d.id} value={d.id}>
              {tr(d.name, locale)}
            </option>
          ))}
        </select>
      </label>
      <div>
        <span className="t-label mb-2 block opacity-60">{dict.catalog.area}</span>
        <div className="flex gap-2">
          <input inputMode="numeric" placeholder={dict.catalog.from} value={f.min} onChange={(e) => update({ min: e.target.value.replace(/\D/g, "") })} className={cn(field, "t-num")} aria-label={`${dict.catalog.area} ${dict.catalog.from}`} />
          <input inputMode="numeric" placeholder={dict.catalog.to} value={f.max} onChange={(e) => update({ max: e.target.value.replace(/\D/g, "") })} className={cn(field, "t-num")} aria-label={`${dict.catalog.area} ${dict.catalog.to}`} />
        </div>
      </div>
      <label className="block">
        <span className="t-label mb-2 block opacity-60">{dict.catalog.sort}</span>
        <select value={f.sort} onChange={(e) => update({ sort: e.target.value as Filters["sort"] })} className={cn(field, "field-select")}>
          <option value="default">{dict.catalog.sortDefault}</option>
          <option value="area_asc">{dict.catalog.sortAreaAsc}</option>
          <option value="area_desc">{dict.catalog.sortAreaDesc}</option>
          <option value="price_asc">{dict.catalog.sortPriceAsc}</option>
          <option value="price_desc">{dict.catalog.sortPriceDesc}</option>
        </select>
      </label>
      <label className="flex h-12 cursor-pointer items-center gap-3 self-end lg:h-10">
        {/* поле перед переключателем: фокус с клавиатуры виден на самом переключателе */}
        <input type="checkbox" className="peer sr-only" checked={f.avail} onChange={(e) => update({ avail: e.target.checked })} />
        <span className={cn("relative h-6 w-11 shrink-0 transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink", f.avail ? "bg-ink" : "bg-ink/20")}>
          <span className={cn("absolute top-0.5 size-5 bg-white transition-transform", f.avail ? "translate-x-[22px]" : "translate-x-0.5")} />
        </span>
        <span>{dict.catalog.onlyAvailable}</span>
      </label>
    </>
  );

  return (
    <div>
      {/* Панель фильтров */}
      <div className="sticky-under-header sticky z-30 border-b border-line bg-concrete/85 backdrop-blur-md">
        <div className="gutter flex flex-col gap-4 py-4 lg:py-5">
          {typeChips}
          <div className="hidden grid-cols-[1.2fr_1.2fr_1fr_auto_auto] items-end gap-4 lg:grid">
            {controls}
            <ViewToggle view={f.view} onChange={(view) => update({ view })} dict={dict.catalog} />
          </div>
        </div>
      </div>

      <div className="gutter flex items-center justify-between py-5">
        <p className="t-label opacity-60">
          {dict.catalog.found} <span className="t-num">{list.length}</span>
          {activeCount > 0 && (
            <button type="button" onClick={() => update({ ...emptyFilters, view: f.view })} className="ml-4 underline underline-offset-4">
              {dict.catalog.reset}
            </button>
          )}
        </p>
        <div className="lg:hidden">
          <ViewToggle view={f.view} onChange={(view) => update({ view })} dict={dict.catalog} />
        </div>
      </div>

      {list.length === 0 ? (
        <div className="gutter pb-24 pt-10">
          <p className="t-h2 max-w-[18ch]">{dict.catalog.nothing}</p>
          <p className="t-lead mt-4 max-w-[48ch] text-ink-2">{dict.catalog.nothingHint}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button type="button" onClick={() => update({ ...emptyFilters })} className="pill pill-line">
              {dict.catalog.reset}
            </button>
            <button type="button" onClick={() => openLead()} className="pill pill-ink">
              {dict.nav.request}
            </button>
          </div>
        </div>
      ) : f.view === "map" ? (
        <div className="gutter grid gap-6 pb-24 lg:grid-cols-12">
          <div className="lg:col-span-7 lg:order-2">
            <div className="sticky top-[calc(var(--header-h)+6rem)]">
              <MapView points={points} activeId={active} onSelect={onSelect} className="h-[60svh] w-full lg:h-[calc(100svh-var(--header-h)-8rem)]" />
            </div>
          </div>
          <div ref={grid} className="grid gap-x-5 gap-y-12 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1 xl:grid-cols-2">
            {list.map((p) => (
              <div
                key={p.id}
                id={`card-${p.id}`}
                data-card
                data-flip-id={p.id}
                onMouseEnter={() => setActive(p.id)}
                className={cn("transition-opacity", active && active !== p.id && "opacity-70")}
              >
                <PropertyCard p={p} type={typeOf(p.typeId)} locale={locale} dict={cardDict} sizes="(min-width: 1280px) 20vw, (min-width: 1024px) 40vw, 100vw" />
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div ref={grid} className="gutter grid gap-x-5 gap-y-14 pb-28 sm:grid-cols-2 lg:grid-cols-3 lg:gap-y-20">
          {list.map((p, i) => (
            <div key={p.id} data-card data-flip-id={p.id}>
              <PropertyCard p={p} type={typeOf(p.typeId)} locale={locale} dict={cardDict} priority={i < 3} />
            </div>
          ))}
        </div>
      )}

      {/* Мобильные фильтры: кнопка внизу + шторка */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex justify-center pb-[max(1rem,env(safe-area-inset-bottom))] lg:hidden">
        <button type="button" onClick={() => setSheet(true)} className="pill pill-ink h-14! px-7!">
          {dict.catalog.filters}
          {activeCount > 0 && <span className="t-num grid size-6 place-items-center bg-concrete text-sm text-ink">{activeCount}</span>}
        </button>
      </div>
      {sheet && (
        <FilterSheet onClose={() => setSheet(false)} title={dict.catalog.filters} closeLabel={dict.nav.close}>
          <div className="grid gap-5">{controls}</div>
          <div className="mt-8 grid grid-cols-2 gap-3">
            <button type="button" onClick={() => update({ ...emptyFilters, view: f.view })} className="pill pill-line h-14!">
              {dict.catalog.reset}
            </button>
            <button type="button" onClick={() => setSheet(false)} className="pill pill-ink h-14!">
              {dict.catalog.show} <span className="t-num">{list.length}</span>
            </button>
          </div>
        </FilterSheet>
      )}
    </div>
  );
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={cn(
        "inline-flex h-10 shrink-0 items-center gap-2 border px-4 text-[0.92rem] transition-colors duration-300",
        // выбранное - рамкой и весом, без залитой капсулы
        on ? "border-ink font-semibold" : "border-line text-ink-2 hover:border-ink",
      )}
    >
      {children}
    </button>
  );
}

function ViewToggle({ view, onChange, dict }: { view: Filters["view"]; onChange: (v: Filters["view"]) => void; dict: Dictionary["catalog"] }) {
  return (
    <div className="t-label flex h-10 gap-4">
      {(["list", "map"] as const).map((v) => (
        <button
          key={v}
          type="button"
          onClick={() => onChange(v)}
          aria-pressed={view === v}
          className={cn("border-b-2 transition-colors", view === v ? "border-ink font-semibold" : "border-transparent opacity-60 hover:opacity-100")}
        >
          {v === "list" ? dict.list : dict.map}
        </button>
      ))}
    </div>
  );
}

function FilterSheet({ children, onClose, title, closeLabel }: { children: React.ReactNode; onClose: () => void; title: string; closeLabel: string }) {
  const panel = useRef<HTMLDivElement>(null);
  // onClose приходит новой функцией на каждый рендер; держим её в ref, чтобы шторка
  // не выезжала заново при каждом изменении фильтра внутри неё
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  });
  useEffect(() => {
    const unlock = lockScroll();
    if (panel.current && !prefersReducedMotion()) {
      gsap.fromTo(panel.current, { yPercent: 100 }, { yPercent: 0, duration: 0.6, ease: "expo.out" });
    }
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeRef.current();
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      unlock();
    };
  }, []);
  return (
    <div className="fixed inset-0 z-[80] lg:hidden" role="dialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0 bg-stage/50" onClick={onClose} />
      <div ref={panel} className="absolute inset-x-0 bottom-0 max-h-[88svh] overflow-y-auto rounded-t-3xl bg-concrete px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4">
        <div className="mx-auto mb-5 h-1 w-10 bg-ink/20" />
        <div className="mb-6 flex items-center justify-between">
          <p className="t-h3">{title}</p>
          <button type="button" onClick={onClose} className="t-label underline underline-offset-4">
            {closeLabel}
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}


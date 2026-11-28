import Link from "next/link";
import type { Dictionary } from "@/i18n/dictionaries/ru";
import { tr, type Locale } from "@/shared/i18n";
import { formatArea, formatNumber } from "@/shared/format";
import type { CardView, TypeView } from "@/shared/contract";
import { cn } from "@/shared/cn";
import { Picture } from "@/shared/ui/Picture";
import { PriceBlock, StatusBadge } from "./bits";

export type CardDict = Pick<Dictionary, "status" | "price" | "units" | "property">;

/** Значения характеристик, отмеченных в шаблоне типа как «показывать в карточке». */
export function highlightValues(p: CardView, type: TypeView | undefined, locale: Locale, dict: CardDict) {
  if (!type) return [];
  return type.specTemplate
    .filter((f) => f.highlight && p.specs[f.key] !== undefined && p.specs[f.key] !== "")
    .map((f) => {
      const raw = p.specs[f.key];
      let value: string;
      if (f.kind === "bool") value = raw ? dict.property.yes : dict.property.no;
      else if (f.kind === "select") value = tr(f.options?.find((o) => o.value === raw)?.label, locale) || String(raw);
      else if (f.kind === "number") value = `${formatNumber(Number(raw), locale, 1)}${f.unit ? ` ${f.unit}` : ""}`;
      else value = String(raw);
      return { label: tr(f.label, locale), value };
    });
}

export function PropertyCard({
  p,
  type,
  locale,
  dict,
  priority,
  variant = "light",
  className,
  sizes = "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw",
}: {
  p: CardView;
  type: TypeView | undefined;
  locale: Locale;
  dict: CardDict;
  priority?: boolean;
  variant?: "light" | "stage";
  className?: string;
  sizes?: string;
}) {
  const title = tr(p.title, locale);
  const hl = highlightValues(p, type, locale, dict).slice(0, 2);
  const muted = p.status === "rented";
  const meta = [tr(type?.name, locale), p.district ? tr(p.district.name, locale) : ""].filter(Boolean).join(", ");
  return (
    // Фото без плашек: код, статус и тип стоят в подписи под ним (Freitag, Bang & Olufsen:
    // ячейку товара не загромождают метками, фото идёт во весь край).
    <Link href={`/${locale}/objects/${p.slug}`} prefetch className={cn("group block", className)}>
      <div className="relative aspect-[4/3] overflow-hidden">
        <Picture
          media={p.photos[0]}
          alt={title}
          sizes={sizes}
          priority={priority}
          className="absolute inset-0"
          imgClassName={cn(
            "transition-transform duration-[1.2s] ease-[var(--ease-out-quint)] group-hover:scale-[1.04]",
            muted && "grayscale-[0.7]",
          )}
        />
        {p.photos[1] && (
          <Picture
            media={p.photos[1]}
            alt=""
            sizes={sizes}
            className="absolute inset-0 opacity-0 transition-opacity duration-700 group-hover:opacity-100 max-lg:hidden"
          />
        )}
      </div>

      <div className={cn("pt-3", variant === "stage" ? "text-white" : "text-ink")}>
        <div className="t-label flex justify-between gap-4 opacity-60">
          <span className="truncate">{meta}</span>
          <span className="t-num shrink-0">{p.code}</span>
        </div>
        <h3 className="t-h3 mt-1.5 text-balance">{title}</h3>
        <div
          className={cn(
            "mt-3 grid grid-cols-[auto_1fr] items-end gap-x-6 border-t pt-3",
            variant === "stage" ? "border-line-inv" : "border-line",
          )}
        >
          <span className="t-figure">{formatArea(p.area, locale)}</span>
          {/* сданное помещение: цена зачёркнута, статус читается без цвета */}
          <span className={cn("justify-self-end text-right text-[0.95rem]", muted && "line-through decoration-1 opacity-50")}>
            <PriceBlock p={p} dict={dict} locale={locale} />
          </span>
        </div>
        <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-sm">
          <StatusBadge status={p.status} dict={dict.status} availableFrom={p.availableFrom} locale={locale} className="text-sm" />
          {hl.map((h) => (
            <span key={h.label} className="opacity-60">
              {h.label}: {h.value}
            </span>
          ))}
        </div>
      </div>
    </Link>
  );
}

import type { Dictionary } from "@/i18n/dictionaries/ru";
import type { Locale } from "@/shared/i18n";
import { formatDate, formatMoney, formatNumber } from "@/shared/format";
import { monthlyTotal, pricePerM2, type CardView, type PropertyStatus } from "@/shared/contract";
import { cn } from "@/shared/cn";

/**
 * Статус - словом, без цветной точки (правило в CLAUDE.md): «Свободно» жирнее,
 * бронь - обычным весом с датой, «Сдано» - приглушённо.
 */
const statusTone: Record<PropertyStatus, string> = {
  available: "font-semibold",
  reserved: "font-normal",
  rented: "font-normal opacity-50",
  hidden: "font-normal opacity-50",
};

export function StatusBadge({
  status,
  dict,
  availableFrom,
  locale,
  className,
}: {
  status: PropertyStatus;
  dict: Dictionary["status"];
  availableFrom?: string | null;
  locale: Locale;
  className?: string;
}) {
  const label =
    status === "reserved" && availableFrom ? `${dict.from} ${formatDate(availableFrom, locale)}` : dict[status];
  return (
    <span className={cn("t-label inline-flex items-center", statusTone[status], className)}>{label}</span>
  );
}

export function CategoryDot({ color, className }: { color: string; className?: string }) {
  return <span className={cn("inline-block size-2.5 shrink-0", className)} style={{ background: color }} />;
}

/** Цена: главная строка + пояснение. Для «за м²» показываем и итог в месяц. */
export function PriceBlock({
  p,
  dict,
  locale,
  size = "md",
}: {
  p: Pick<CardView, "priceMode" | "price" | "area" | "vatIncluded">;
  dict: Pick<Dictionary, "price" | "units">;
  locale: Locale;
  size?: "md" | "lg";
}) {
  if (p.priceMode === "on_request" || p.price == null) {
    return <span className={size === "lg" ? "t-h3" : ""}>{dict.price.onRequest}</span>;
  }
  const perM2 = pricePerM2(p)!;
  const total = monthlyTotal(p)!;
  const main =
    p.priceMode === "per_m2"
      ? `${formatNumber(perM2, locale)} ${dict.units.perM2}`
      : `${formatNumber(total, locale)} ${dict.units.perMonth}`;
  const sub =
    p.priceMode === "per_m2"
      ? `${dict.price.total}: ${formatMoney(total, locale)}`
      : `≈ ${formatNumber(perM2, locale)} ${dict.units.perM2}`;
  return (
    <span className="flex flex-col">
      <span className={cn("t-num", size === "lg" ? "t-h3" : "font-medium")}>{main}</span>
      <span className="t-num text-sm opacity-60">{sub}</span>
    </span>
  );
}

export function Arrow({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={cn("size-4", className)} aria-hidden>
      <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
    </svg>
  );
}

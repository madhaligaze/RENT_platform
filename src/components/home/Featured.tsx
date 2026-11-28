import Link from "next/link";
import type { Locale } from "@/shared/i18n";
import type { CardView, TypeView } from "@/shared/contract";
import { PropertyCard, type CardDict } from "../site/PropertyCard";
import { Reveal, RevealText } from "../motion/Reveal";
import { Arrow } from "../site/bits";

/**
 * Избранные объекты: обычная сетка. Раньше это была закреплённая лента, которая забирала
 * вертикальную прокрутку и двигала карточки вбок: несколько экранов колесо не листало страницу.
 * На телефоне лента листается пальцем вбок, на компьютере сетка видна сразу целиком.
 * Тёмная полоса - «витрина» между светлыми главами (teenage engineering).
 */
export function Featured({
  items,
  types,
  locale,
  dict,
  labels,
  catalogHref,
}: {
  items: CardView[];
  types: TypeView[];
  locale: Locale;
  dict: CardDict;
  labels: { title: string; all: string };
  catalogHref: string;
}) {
  if (!items.length) return null;
  const typeOf = (id: number) => types.find((t) => t.id === id);

  return (
    <section data-tone="stage" className="on-stage bg-stage py-16 text-white lg:py-24">
      <div className="gutter mb-8 flex items-end justify-between gap-6 lg:mb-12">
        <RevealText as="h2" className="t-h2">
          {labels.title}
        </RevealText>
        <Link href={catalogHref} className="t-link shrink-0 text-[0.95rem]">
          {labels.all} <Arrow />
        </Link>
      </div>
      <Reveal className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto px-[var(--gutter)] sm:grid sm:grid-cols-2 sm:gap-x-5 sm:gap-y-12 sm:overflow-visible lg:grid-cols-4">
        {items.map((p) => (
          <div key={p.id} data-stagger className="w-[78vw] shrink-0 snap-start sm:w-auto">
            <PropertyCard p={p} type={typeOf(p.typeId)} locale={locale} dict={dict} variant="stage" sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 78vw" />
          </div>
        ))}
      </Reveal>
    </section>
  );
}

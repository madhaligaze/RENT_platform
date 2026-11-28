import Link from "next/link";
import type { MediaView } from "@/shared/contract";
import { Picture } from "@/shared/ui/Picture";
import { Reveal, RevealText } from "../motion/Reveal";
import { Arrow } from "../site/bits";

export type TypeRow = {
  slug: string;
  name: string;
  cover: MediaView | null;
  count: number;
  /** «3 свободно» или «Свободных нет» - готовая строка с правильным склонением. */
  countText: string;
  range: string | null;
  price: string | null;
  href: string;
};

/**
 * Типы помещений с живой доступностью. Заменяет прежние «табло» и цветные главы категорий:
 * оба блока повторяли один и тот же список, второй ещё и кодировал тип цветом.
 * Тип здесь называет слово, а узнаётся он по фотографии (Freitag: сетка из волосяных линий,
 * фото во весь край ячейки, без плашек и цвета в интерфейсе).
 */
export function Types({ rows, labels }: { rows: TypeRow[]; labels: { title: string; open: string } }) {
  return (
    <section id="types" data-tone="concrete" className="gutter py-16 lg:py-24">
      <RevealText as="h2" className="t-h2 mb-8 lg:mb-12">
        {labels.title}
      </RevealText>
      <Reveal as="ul" className="grid gap-px border-y border-line bg-line sm:grid-cols-2 sm:border lg:grid-cols-4">
        {rows.map((r) => (
          <li key={r.slug} data-stagger className="bg-concrete">
            <Link
              href={r.href}
              className="group grid h-full grid-cols-[6.5rem_1fr] gap-4 py-3 sm:flex sm:flex-col sm:gap-0 sm:py-0"
            >
              <span className="relative block aspect-square overflow-hidden sm:aspect-[4/5]">
                <Picture
                  media={r.cover}
                  alt=""
                  sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 104px"
                  className="absolute inset-0"
                  imgClassName="transition-transform duration-[1.2s] ease-[var(--ease-out-quint)] group-hover:scale-[1.04]"
                />
              </span>
              <span className="flex flex-1 flex-col sm:p-5 lg:p-6">
                <span className="t-h3">{r.name}</span>
                <span className={r.count > 0 ? "mt-2 font-semibold" : "mt-2 text-ink-3"}>{r.countText}</span>
                {r.range && <span className="t-num mt-1 text-ink-2">{r.range}</span>}
                {r.price && <span className="t-num text-ink-2">{r.price}</span>}
                <span className="mt-auto hidden items-center gap-2 pt-6 text-[0.95rem] sm:flex">
                  {labels.open}
                  <Arrow className="transition-transform duration-500 group-hover:translate-x-1" />
                </span>
              </span>
            </Link>
          </li>
        ))}
      </Reveal>
    </section>
  );
}

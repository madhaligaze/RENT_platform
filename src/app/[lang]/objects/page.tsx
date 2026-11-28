import type { Metadata } from "next";
import { Suspense } from "react";
import { getCatalog, getTaxonomy } from "@/lib/data";
import { getDictionary, getLocale } from "@/i18n/server";
import { CatalogClient, emptyFilters, type Filters } from "@/components/catalog/CatalogClient";
import { RevealText, Reveal } from "@/components/motion/Reveal";

export async function generateMetadata(): Promise<Metadata> {
  const [dict, locale] = await Promise.all([getDictionary(), getLocale()]);
  return {
    title: dict.catalog.title,
    description: dict.catalog.lead,
    alternates: { canonical: `/${locale}/objects`, languages: { ru: "/ru/objects", kk: "/kz/objects", en: "/en/objects" } },
  };
}

function parseFilters(sp: Record<string, string | string[] | undefined>): Filters {
  const one = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : "");
  const sort = one("sort");
  return {
    ...emptyFilters,
    type: one("type"),
    district: one("district").replace(/\D/g, ""),
    min: one("min").replace(/\D/g, ""),
    max: one("max").replace(/\D/g, ""),
    avail: one("avail") === "1",
    sort: (["area_asc", "area_desc", "price_asc", "price_desc"].includes(sort) ? sort : "default") as Filters["sort"],
    view: one("view") === "map" ? "map" : "list",
  };
}

async function Catalog({ searchParams }: Pick<PageProps<"/[lang]/objects">, "searchParams">) {
  const [sp, locale, dict, items, { types, districts }] = await Promise.all([
    searchParams,
    getLocale(),
    getDictionary(),
    getCatalog(),
    getTaxonomy(),
  ]);
  return (
    <CatalogClient
      items={items}
      types={types}
      districts={districts}
      initial={parseFilters(sp)}
      locale={locale}
      dict={{ catalog: dict.catalog, status: dict.status, price: dict.price, units: dict.units, property: dict.property, nav: dict.nav }}
    />
  );
}

export default async function CatalogPage({ searchParams }: PageProps<"/[lang]/objects">) {
  const [dict, items] = await Promise.all([getDictionary(), getCatalog()]);
  const available = items.filter((p) => p.status === "available").length;
  return (
    <div data-tone="concrete" className="min-h-svh pt-[var(--header-h)]">
      <header className="gutter grid gap-6 pb-10 pt-12 lg:grid-cols-12 lg:pb-14 lg:pt-20">
        <RevealText as="h1" immediate className="t-h1 lg:col-span-8">
          {dict.catalog.title}
        </RevealText>
        <Reveal immediate delay={0.2} className="lg:col-span-4 lg:self-end">
          <p className="t-label mb-3 text-ink-3">
            {dict.status.available} <span className="t-num">{available}</span> {dict.units.of} <span className="t-num">{items.length}</span>
          </p>
          <p className="max-w-[40ch] text-ink-2">{dict.catalog.lead}</p>
        </Reveal>
      </header>
      <Suspense fallback={<div className="gutter h-[60svh] animate-pulse bg-concrete-deep/40" />}>
        <Catalog searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

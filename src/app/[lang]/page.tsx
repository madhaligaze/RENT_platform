import { getCatalog, getSite, getTaxonomy } from "@/lib/data";
import { getDictionary, getLocale } from "@/i18n/server";
import { countOf } from "@/i18n/plural";
import { tr } from "@/shared/i18n";
import { formatArea, formatNumber } from "@/shared/format";
import { pricePerM2 } from "@/shared/contract";
import { Hero } from "@/components/home/Hero";
import { Types, type TypeRow } from "@/components/home/Types";
import { Featured } from "@/components/home/Featured";
import { How } from "@/components/home/How";
import { Contact } from "@/components/home/Contact";
import { MapView, type MapPoint } from "@/components/site/MapView";
import { RevealText } from "@/components/motion/Reveal";

export default async function HomePage() {
  const [locale, dict, site, catalog, { types }] = await Promise.all([
    getLocale(),
    getDictionary(),
    getSite(),
    getCatalog(),
    getTaxonomy(),
  ]);

  const available = catalog.filter((p) => p.status === "available");
  const freeArea = available.reduce((s, p) => s + p.area, 0);
  const base = `/${locale}/objects`;

  const rows: TypeRow[] = types.map((t) => {
    const items = available.filter((p) => p.typeId === t.id);
    const prices = items.map(pricePerM2).filter((x): x is number => x != null);
    const lo = Math.min(...items.map((p) => p.areaMin ?? p.area));
    const hi = Math.max(...items.map((p) => p.area));
    return {
      slug: t.slug,
      name: tr(t.plural, locale),
      cover: t.cover,
      count: items.length,
      countText: items.length ? countOf(items.length, dict.home.freeCount, locale) : dict.home.noneFree,
      range: !items.length
        ? null
        : lo === hi
          ? formatArea(hi, locale)
          : `${dict.catalog.from} ${formatNumber(lo, locale, 1)} ${dict.catalog.to} ${formatArea(hi, locale)}`,
      price: prices.length ? `${dict.catalog.from} ${formatNumber(Math.min(...prices), locale)} ${dict.units.perM2}` : null,
      href: `${base}?type=${t.slug}`,
    };
  });

  const featured = catalog.filter((p) => p.featured && p.status !== "rented");
  const points: MapPoint[] = catalog
    .filter((p) => p.lat != null && p.lng != null)
    .map((p) => ({
      id: p.id,
      lat: p.lat!,
      lng: p.lng!,
      label: p.code,
      title: tr(p.title, locale),
      sub: `${formatArea(p.area, locale)}, ${dict.status[p.status].toLowerCase()}`,
      href: `${base}/${p.slug}`,
      muted: p.status === "rented",
    }));

  const cardDict = { status: dict.status, price: dict.price, units: dict.units, property: dict.property };

  return (
    <>
      <Hero
        kicker={tr(site.hero.kicker, locale)}
        // перенос строки из старого слогана не навязываем: заголовок переносится по ширине
        title={tr(site.hero.title, locale).replace(/\s*\n\s*/g, " ")}
        subtitle={tr(site.hero.subtitle, locale)}
        desktop={site.heroMedia.desktop}
        mobile={site.heroMedia.mobile}
        facts={[
          { label: dict.home.freeNow, value: countOf(available.length, dict.home.objects, locale) },
          { label: dict.home.freeArea, value: formatArea(Math.round(freeArea), locale) },
        ]}
        catalogHref={base}
        labels={{ catalog: dict.nav.catalog, request: dict.nav.request }}
      />
      <Types rows={rows} labels={{ title: dict.home.typesTitle, open: dict.home.typesOpen }} />
      <Featured
        items={featured}
        types={types}
        locale={locale}
        dict={cardDict}
        catalogHref={base}
        labels={{ title: dict.home.featured, all: dict.home.allObjects }}
      />
      <How
        title={tr(site.home.manifestoTitle, locale)}
        text={tr(site.home.manifestoText, locale)}
        stepsTitle={dict.home.howTitle}
        steps={site.home.steps.map((s) => ({ title: tr(s.title, locale), text: tr(s.text, locale) }))}
      />
      {points.length > 0 && (
        <section data-tone="concrete" className="gutter py-16 lg:py-24">
          <RevealText as="h2" className="t-h2 mb-8 lg:mb-12">
            {dict.home.mapTitle}
          </RevealText>
          <MapView points={points} className="h-[62svh] min-h-[420px] w-full lg:h-[72vh]" />
        </section>
      )}
      <Contact site={site} dict={dict} locale={locale} />
    </>
  );
}

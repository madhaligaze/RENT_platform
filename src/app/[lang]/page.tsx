import { getCatalog, getSite, getTaxonomy } from "@/lib/data";
import { getDictionary, getLocale } from "@/i18n/server";
import { tr } from "@/shared/i18n";
import { formatArea, formatNumber } from "@/shared/format";
import { pricePerM2 } from "@/shared/contract";
import { Hero } from "@/components/home/Hero";
import { Board, type BoardRow } from "@/components/home/Board";
import { Featured } from "@/components/home/Featured";
import { Chapters, type Chapter } from "@/components/home/Chapters";
import { Manifesto } from "@/components/home/Manifesto";
import { Steps } from "@/components/home/Steps";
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

  const rows: BoardRow[] = types.map((t) => {
    const items = available.filter((p) => p.typeId === t.id);
    const prices = items.map(pricePerM2).filter((x): x is number => x != null);
    return {
      slug: t.slug,
      name: tr(t.plural, locale),
      color: t.color,
      ink: t.ink,
      count: items.length,
      area: formatArea(items.reduce((s, p) => s + p.area, 0), locale),
      price: prices.length ? `${dict.catalog.from} ${formatNumber(Math.min(...prices), locale)} ${dict.units.perM2}` : "-",
      href: `${base}?type=${t.slug}`,
    };
  });

  const chapters: Chapter[] = types.map((t) => {
    const items = available.filter((p) => p.typeId === t.id);
    const areas = items.map((p) => p.areaMin ?? p.area);
    return {
      slug: t.slug,
      title: tr(t.plural, locale),
      color: t.color,
      ink: t.ink,
      cover: t.cover,
      count: items.length,
      stat: areas.length
        ? `${dict.catalog.from} ${formatArea(Math.min(...areas), locale)} ${dict.catalog.to} ${formatArea(Math.max(...items.map((p) => p.area)), locale)}`
        : dict.catalog.nothing,
      href: `${base}?type=${t.slug}`,
    };
  });

  const featured = catalog.filter((p) => p.featured && p.status !== "rented");
  const points: MapPoint[] = catalog
    .filter((p) => p.lat != null && p.lng != null)
    .map((p) => {
      const t = types.find((x) => x.id === p.typeId);
      return {
        id: p.id,
        lat: p.lat!,
        lng: p.lng!,
        label: p.code,
        color: t?.color ?? "#141413",
        ink: t?.ink ?? "#fff",
        title: tr(p.title, locale),
        sub: `${formatArea(p.area, locale)}, ${dict.status[p.status].toLowerCase()}`,
        href: `${base}/${p.slug}`,
        muted: p.status === "rented",
      };
    });

  const cardDict = { status: dict.status, price: dict.price, units: dict.units, property: dict.property };

  return (
    <>
      <Hero
        kicker={tr(site.hero.kicker, locale)}
        title={tr(site.hero.title, locale)}
        subtitle={tr(site.hero.subtitle, locale)}
        desktop={site.heroMedia.desktop}
        mobile={site.heroMedia.mobile}
        freeArea={Math.round(freeArea)}
        freeCount={available.length}
        locale={locale}
        catalogHref={base}
        labels={{
          freeNow: dict.home.freeNow,
          objects: dict.home.objects,
          catalog: dict.nav.catalog,
          request: dict.nav.request,
          scroll: dict.home.scroll,
          m2: dict.units.m2,
        }}
      />
      <Board
        rows={rows}
        labels={{
          title: dict.home.board,
          hint: dict.home.boardHint,
          type: dict.catalog.type,
          count: dict.status.available,
          area: dict.catalog.area,
          price: dict.price.perM2,
        }}
      />
      <Featured
        items={featured}
        types={types}
        locale={locale}
        dict={cardDict}
        catalogHref={base}
        labels={{ title: dict.home.featured, all: dict.home.allObjects }}
      />
      <Chapters items={chapters} labels={{ title: dict.home.categoriesTitle, available: dict.home.categoryCount, open: dict.nav.catalog }} />
      <Manifesto title={tr(site.home.manifestoTitle, locale)} text={tr(site.home.manifestoText, locale)} />
      <Steps
        title={dict.home.howTitle}
        steps={site.home.steps.map((s) => ({ title: tr(s.title, locale), text: tr(s.text, locale) }))}
      />
      <section data-tone="concrete" className="gutter py-20 lg:py-32">
        <RevealText as="h2" className="t-h2 mb-10">
          {dict.home.mapTitle}
        </RevealText>
        <MapView points={points} className="h-[62svh] min-h-[420px] w-full lg:h-[78vh]" />
      </section>
      <Contact site={site} dict={dict} locale={locale} />
    </>
  );
}

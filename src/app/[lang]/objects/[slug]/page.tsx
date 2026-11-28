import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getCatalog, getProperty, getSite, getTaxonomy } from "@/lib/data";
import { getDictionary, getLocale } from "@/i18n/server";
import { htmlLang, tr, type Locale } from "@/shared/i18n";
import type { Dictionary } from "@/i18n/dictionaries/ru";
import { formatArea, formatDate, formatNumber } from "@/shared/format";
import { fillTemplate } from "@/shared/contact";
import { monthlyTotal, type PropertyView, type TypeView } from "@/shared/contract";
import { PriceBlock, StatusBadge } from "@/components/site/bits";
import { PropertyCard, highlightValues } from "@/components/site/PropertyCard";
import { MapView } from "@/components/site/MapView";
import { Gallery } from "@/components/property/Gallery";
import { PlanViewer } from "@/components/property/PlanViewer";
import { ActionButtons, MobileBar } from "@/components/property/Actions";
import { Reveal, RevealText } from "@/components/motion/Reveal";

export async function generateMetadata({ params }: PageProps<"/[lang]/objects/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const [p, locale] = await Promise.all([getProperty(slug), getLocale()]);
  if (!p) return { title: "404", robots: { index: false } };
  // Вкладка называет помещение и ничего больше: без бренда и разделителей.
  const title = tr(p.seoTitle, locale) || tr(p.title, locale);
  const description = tr(p.seoDescription, locale) || tr(p.summary, locale);
  return {
    title,
    description,
    alternates: {
      canonical: `/${locale}/objects/${slug}`,
      languages: { ru: `/ru/objects/${slug}`, kk: `/kz/objects/${slug}`, en: `/en/objects/${slug}` },
    },
    openGraph: { title, description, images: p.photos[0] ? [{ url: p.photos[0].src, width: p.photos[0].w, height: p.photos[0].h }] : undefined },
  };
}

function SpecRows({ p, type, locale, dict }: { p: PropertyView; type: TypeView | undefined; locale: Locale; dict: Dictionary }) {
  const rows: { label: string; value: string }[] = [
    { label: dict.property.area, value: formatArea(p.area, locale) },
  ];
  if (p.areaMin) rows.push({ label: dict.property.divisible, value: formatArea(p.areaMin, locale) });
  if (p.floor != null) rows.push({ label: dict.property.floor, value: p.floorsTotal ? `${p.floor} ${dict.units.of} ${p.floorsTotal}` : String(p.floor) });
  if (p.ceilingHeight) rows.push({ label: dict.property.ceiling, value: `${formatNumber(p.ceilingHeight, locale, 1)} ${dict.units.m}` });
  if (p.district) rows.push({ label: dict.property.district, value: tr(p.district.name, locale) });
  if (p.availableFrom) rows.push({ label: dict.property.availableFrom, value: formatDate(p.availableFrom, locale) });
  // Характеристики из шаблона типа (настраиваются в админке), затем свободные строки объекта.
  if (type) {
    for (const f of type.specTemplate) {
      const raw = p.specs[f.key];
      if (raw === undefined || raw === "") continue;
      const hv = highlightValues({ ...p, specs: { [f.key]: raw } }, { ...type, specTemplate: [{ ...f, highlight: true }] }, locale, dict)[0];
      if (hv) rows.push(hv);
    }
  }
  for (const e of p.extraSpecs) rows.push({ label: tr(e.label, locale), value: tr(e.value, locale) });
  return (
    <dl className="grid sm:grid-cols-2 sm:gap-x-10">
      {rows.map((r) => (
        <div key={r.label} className="flex items-baseline justify-between gap-6 border-b border-line py-3.5">
          <dt className="t-label opacity-60">{r.label}</dt>
          <dd className="t-num text-right">{r.value}</dd>
        </div>
      ))}
    </dl>
  );
}

async function PropertyContent({ params }: Pick<PageProps<"/[lang]/objects/[slug]">, "params">) {
  const { slug } = await params;
  const [p, locale, dict, site, { types }, catalog] = await Promise.all([
    getProperty(slug),
    getLocale(),
    getDictionary(),
    getSite(),
    getTaxonomy(),
    getCatalog(),
  ]);
  if (!p) notFound();

  const type = types.find((t) => t.id === p.typeId);
  const title = tr(p.title, locale);
  const description = tr(p.description, locale);
  const siteUrl = (process.env.SITE_URL ?? "").replace(/\/$/, "");
  const pageUrl = `${siteUrl}/${locale}/objects/${p.slug}`;
  const waText = fillTemplate(tr(site.notify.whatsappTemplate, locale), { code: p.code, title, url: pageUrl });
  const similar = catalog.filter((x) => x.typeId === p.typeId && x.id !== p.id && x.status !== "rented").slice(0, 3);
  const cardDict = { status: dict.status, price: dict.price, units: dict.units, property: dict.property };
  const total = monthlyTotal(p);

  const figures = [
    { label: dict.property.area, value: formatArea(p.area, locale) },
    p.floor != null ? { label: dict.property.floor, value: p.floorsTotal ? `${p.floor}/${p.floorsTotal}` : String(p.floor) } : null,
    p.ceilingHeight ? { label: dict.property.ceiling, value: `${formatNumber(p.ceilingHeight, locale, 1)} ${dict.units.m}` } : null,
    ...highlightValues(p, type, locale, dict).slice(0, 1),
  ].filter(Boolean) as { label: string; value: string }[];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Offer",
    name: title,
    description: tr(p.summary, locale),
    url: pageUrl,
    image: p.photos.slice(0, 5).map((m) => m.src),
    availability: p.status === "available" ? "https://schema.org/InStock" : "https://schema.org/SoldOut",
    priceCurrency: "KZT",
    price: total ?? undefined,
    inLanguage: htmlLang[locale],
    itemOffered: {
      "@type": "Place",
      name: title,
      address: { "@type": "PostalAddress", streetAddress: tr(p.address, locale), addressLocality: tr(p.district?.city, locale), addressCountry: "KZ" },
      geo: p.lat != null ? { "@type": "GeoCoordinates", latitude: p.lat, longitude: p.lng } : undefined,
    },
  };

  const actionProps = {
    propertyId: p.id,
    label: `${title} (${p.code})`,
    phone: site.contacts.phone,
    whatsapp: site.contacts.whatsapp,
    whatsappText: waText,
    labels: { request: dict.nav.request, call: dict.nav.call, whatsapp: dict.lead.whatsapp },
  };

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />

      <header className="gutter pb-8 pt-8 lg:pb-12 lg:pt-14">
        <div className="t-label mb-8 flex flex-wrap items-center justify-between gap-3">
          <nav className="flex items-center gap-2 opacity-70" aria-label="Breadcrumbs">
            <Link href={`/${locale}/objects`} className="hover:opacity-60">
              {dict.property.back}
            </Link>
            <span>/</span>
            <Link href={`/${locale}/objects?type=${type?.slug ?? ""}`} className="hover:opacity-60">
              {tr(type?.plural, locale)}
            </Link>
            <span>/</span>
            <span>{p.code}</span>
          </nav>
          <StatusBadge status={p.status} dict={dict.status} availableFrom={p.availableFrom} locale={locale} />
        </div>
        <RevealText as="h1" immediate className="t-h1 max-w-[16ch] text-balance">
          {title}
        </RevealText>
        <Reveal immediate delay={0.2} className="mt-6 grid gap-8 lg:grid-cols-12">
          <p className="t-lead text-ink-2 lg:col-span-6">{tr(p.summary, locale)}</p>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-6 sm:grid-cols-4 lg:col-span-6">
            {figures.map((f) => (
              <div key={f.label} data-stagger className="border-t border-ink pt-3">
                <dt className="t-label opacity-60">{f.label}</dt>
                <dd className="t-figure mt-2">{f.value}</dd>
              </div>
            ))}
          </dl>
          {/* На телефоне цена была только в самом низу, после карты. Цена - главный вопрос арендатора,
              поэтому здесь она сразу под цифрами; на компьютере её держит липкая колонка справа. */}
          <div data-stagger className="border-t border-line pt-3 lg:hidden">
            <PriceBlock p={p} dict={dict} locale={locale} size="lg" />
            <p className="t-label mt-2 text-ink-3">
              {p.vatIncluded ? dict.price.vat : dict.price.noVat}, {p.utilitiesIncluded ? dict.price.utilities : dict.price.noUtilities}
            </p>
          </div>
        </Reveal>
      </header>

      <div className="lg:px-[var(--gutter)]">
        <Gallery photos={p.photos} title={title} labels={{ all: dict.property.gallery, close: dict.nav.close, prev: "←", next: "→" }} />
      </div>

      <div className="gutter grid gap-14 py-14 lg:grid-cols-12 lg:gap-10 lg:py-20">
        <div className="space-y-16 lg:col-span-7">
          {p.status === "rented" && (
            <p className="border-l-2 border-ink py-1 pl-4 text-ink-2">{dict.property.rentedNote}</p>
          )}
          {description && (
            <Reveal as="section">
              <h2 className="t-label mb-5 opacity-60">{dict.property.description}</h2>
              <div className="t-lead space-y-5 text-pretty">
                {description.split(/\n{2,}/).map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
            </Reveal>
          )}
          <Reveal as="section">
            <h2 className="t-label mb-3 opacity-60">{dict.property.specs}</h2>
            <SpecRows p={p} type={type} locale={locale} dict={dict} />
          </Reveal>
          {p.amenities.length > 0 && (
            <Reveal as="section">
              <h2 className="t-label mb-5 opacity-60">{dict.property.amenities}</h2>
              <ul className="flex flex-wrap gap-2">
                {p.amenities.map((a) => (
                  <li key={a.ru} data-stagger className="border border-line px-4 py-2">
                    {tr(a, locale)}
                  </li>
                ))}
              </ul>
            </Reveal>
          )}
          {p.plans.length > 0 && (
            <section>
              <h2 className="t-label mb-5 opacity-60">{dict.property.plan}</h2>
              <PlanViewer plans={p.plans} title={`${dict.property.plan} ${p.code}`} closeLabel={dict.nav.close} />
            </section>
          )}
          {(p.tourUrl || p.videoUrl) && (
            <section className="flex flex-wrap gap-3">
              {p.tourUrl && (
                <a href={p.tourUrl} target="_blank" rel="noopener" className="pill pill-line">
                  {dict.property.tour} ↗
                </a>
              )}
              {p.videoUrl && (
                <a href={p.videoUrl} target="_blank" rel="noopener" className="pill pill-line">
                  {dict.property.video} ↗
                </a>
              )}
            </section>
          )}
          {p.lat != null && p.lng != null && (
            <section>
              <div className="mb-5 flex flex-wrap items-baseline justify-between gap-3">
                <h2 className="t-label opacity-60">{dict.property.location}</h2>
                <a
                  href={`https://2gis.kz/geo/${p.lng},${p.lat}`}
                  target="_blank"
                  rel="noopener"
                  className="t-label underline underline-offset-4"
                >
                  {dict.property.openMap} ↗
                </a>
              </div>
              <p className="mb-4">{tr(p.address, locale)}</p>
              <MapView
                points={[{ id: p.id, lat: p.lat, lng: p.lng, label: p.code }]}
                zoom={14}
                className="h-[360px] w-full lg:h-[440px]"
              />
            </section>
          )}
        </div>

        {/* на телефоне цена уже в шапке страницы, а связь в нижней панели */}
        <aside className="max-lg:hidden lg:col-span-4 lg:col-start-9">
          <div className="sticky-under-header sticky space-y-6 border border-line bg-paper p-6 lg:mt-0 lg:p-8" style={{ top: "calc(var(--header-h) + 1.5rem)" }}>
            <PriceBlock p={p} dict={dict} locale={locale} size="lg" />
            <ul className="t-label space-y-1.5 opacity-60">
              <li>{p.vatIncluded ? dict.price.vat : dict.price.noVat}</li>
              <li>{p.utilitiesIncluded ? dict.price.utilities : dict.price.noUtilities}</li>
            </ul>
            <div className="hidden lg:block">
              <ActionButtons {...actionProps} />
            </div>
            <p className="t-label flex justify-between border-t border-line pt-4 opacity-60">
              <span>{dict.property.code}</span>
              <span>{p.code}</span>
            </p>
          </div>
        </aside>
      </div>

      {similar.length > 0 && (
        <section data-tone="stage" className="on-stage gutter bg-stage py-20 text-white lg:py-28">
          <h2 className="t-h2 mb-10">{dict.property.similar}</h2>
          <div className="grid gap-x-5 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {similar.map((s) => (
              <PropertyCard key={s.id} p={s} type={types.find((t) => t.id === s.typeId)} locale={locale} dict={cardDict} variant="stage" />
            ))}
          </div>
        </section>
      )}

      <MobileBar {...actionProps} />
    </article>
  );
}

export default function PropertyPage({ params }: PageProps<"/[lang]/objects/[slug]">) {
  return (
    <div data-tone="concrete" className="min-h-svh pt-[var(--header-h)]">
      <Suspense fallback={<div className="gutter h-svh animate-pulse bg-concrete-deep/40" />}>
        <PropertyContent params={params} />
      </Suspense>
    </div>
  );
}

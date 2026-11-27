import "../globals.css";
import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { fontVars } from "../fonts";
import { htmlLang, locales, tr } from "@/shared/i18n";
import { getDictionary, getLocale } from "@/i18n/server";
import { getSite } from "@/lib/data";
import { MotionProvider, RouteEffects, motionBootScript } from "@/components/motion/MotionProvider";
import { LeadProvider } from "@/components/site/LeadDialog";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";

export async function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export const viewport: Viewport = {
  themeColor: "#0d0d0c",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const site = await getSite();
  const title = tr(site.seo.title, locale);
  return {
    metadataBase: new URL(process.env.SITE_URL ?? "http://localhost:3000"),
    // Вкладка без разделителей: главная - описанием, остальные страницы - своим названием.
    title: { default: title, template: "%s" },
    description: tr(site.seo.description, locale),
    alternates: {
      canonical: `/${locale}`,
      languages: { ru: "/ru", kk: "/kz", en: "/en", "x-default": "/ru" },
    },
    openGraph: {
      type: "website",
      siteName: site.brand.name,
      locale: htmlLang[locale],
      images: site.heroMedia.desktop ? [{ url: site.heroMedia.desktop.src }] : undefined,
    },
  };
}

/** Шапка, футер и форма заявки зависят от настроек из БД - поэтому внутри Suspense. */
async function SiteFrame({ children }: { children: React.ReactNode }) {
  const [site, dict, locale] = await Promise.all([getSite(), getDictionary(), getLocale()]);
  return (
    <LeadProvider
      dict={{ ...dict.lead, close: dict.nav.close }}
      locale={locale}
      phone={site.contacts.phone}
      whatsapp={site.contacts.whatsapp}
    >
      <RouteEffects />
      <Header locale={locale} brand={site.brand.name} phone={site.contacts.phone} whatsapp={site.contacts.whatsapp} dict={dict.nav} />
      <main>{children}</main>
      <Footer site={site} dict={dict} locale={locale} />
    </LeadProvider>
  );
}

export default async function StorefrontLayout({ children }: LayoutProps<"/[lang]">) {
  const locale = await getLocale();
  return (
    // boot-скрипт добавляет классы js/reduced на <html> до гидрации
    <html lang={htmlLang[locale]} className={fontVars} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: motionBootScript }} />
      </head>
      <body>
        <MotionProvider>
          <Suspense fallback={<div className="min-h-svh bg-stage" />}>
            <SiteFrame>{children}</SiteFrame>
          </Suspense>
        </MotionProvider>
      </body>
    </html>
  );
}

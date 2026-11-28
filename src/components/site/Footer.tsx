import Link from "next/link";
import { locales, localeLabel, tr, type Locale } from "@/shared/i18n";
import type { Dictionary } from "@/i18n/dictionaries/ru";
import type { SiteSettings } from "@/shared/contract";
import { telHref, whatsappHref } from "@/shared/contact";

export function Footer({ site, dict, locale }: { site: SiteSettings; dict: Dictionary; locale: Locale }) {
  const c = site.contacts;
  const year = 2026;
  return (
    <footer className="on-stage bg-stage pt-16 text-white lg:pt-20" data-tone="stage">
      <div className="gutter grid gap-10 sm:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <p className="text-xl font-medium">{site.brand.name}</p>
          <p className="mt-2 max-w-xs text-balance opacity-60">{tr(site.brand.tagline, locale)}</p>
        </div>
        <div>
          <p className="t-label mb-4 opacity-50">{dict.nav.contacts}</p>
          <ul className="space-y-2">
            <li>
              <a href={telHref(c.phone)} className="t-num hover:opacity-60">
                {c.phone}
              </a>
            </li>
            <li>
              <a href={whatsappHref(c.whatsapp)} target="_blank" rel="noopener" className="hover:opacity-60">
                WhatsApp
              </a>
            </li>
            <li>
              <a href={`mailto:${c.email}`} className="hover:opacity-60">
                {c.email}
              </a>
            </li>
            {c.telegram && (
              <li>
                <a href={`https://t.me/${c.telegram.replace(/^@/, "")}`} target="_blank" rel="noopener" className="hover:opacity-60">
                  Telegram
                </a>
              </li>
            )}
            {c.instagram && (
              <li>
                <a href={`https://instagram.com/${c.instagram.replace(/^@/, "")}`} target="_blank" rel="noopener" className="hover:opacity-60">
                  Instagram
                </a>
              </li>
            )}
          </ul>
        </div>
        <div>
          <p className="t-label mb-4 opacity-50">{dict.footer.hours}</p>
          <p>{tr(c.hours, locale)}</p>
          <p className="mt-2 opacity-70">{tr(c.address, locale)}</p>
        </div>
        <div>
          <p className="t-label mb-4 opacity-50">{dict.nav.menu}</p>
          <ul className="space-y-2">
            <li>
              <Link href={`/${locale}/objects`} className="hover:opacity-60">
                {dict.nav.catalog}
              </Link>
            </li>
            <li>
              <Link href={`/${locale}#types`} className="hover:opacity-60">
                {dict.nav.types}
              </Link>
            </li>
            <li>
              <Link href={`/${locale}#how`} className="hover:opacity-60">
                {dict.nav.how}
              </Link>
            </li>
          </ul>
          <div className="t-label mt-6 flex gap-1">
            {locales.map((l) => (
              <Link
                key={l}
                href={`/${l}`}
                className={l === locale ? "border-b border-white px-1 py-1.5 font-semibold" : "px-1 py-1.5 opacity-50 hover:opacity-100"}
              >
                {localeLabel[l]}
              </Link>
            ))}
          </div>
        </div>
      </div>

      <div className="gutter t-label mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 py-5 opacity-50 lg:mt-24">
        <span>
          © {year} {site.brand.name}. {dict.footer.rights}
        </span>
      </div>
    </footer>
  );
}

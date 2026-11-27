import type { Dictionary } from "@/i18n/dictionaries/ru";
import { tr, type Locale } from "@/shared/i18n";
import type { SiteSettings } from "@/shared/contract";
import { telHref, whatsappHref } from "@/shared/contact";
import { LeadForm } from "../site/LeadForm";
import { Reveal, RevealText } from "../motion/Reveal";

export function Contact({ site, dict, locale }: { site: SiteSettings; dict: Dictionary; locale: Locale }) {
  const c = site.contacts;
  return (
    <section id="contacts" data-tone="stage" className="on-stage gutter scroll-mt-[var(--header-h)] bg-stage-2 py-20 text-white lg:py-32">
      <div className="grid gap-14 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-5">
          <RevealText as="h2" className="t-h1">
            {tr(site.home.ctaTitle, locale)}
          </RevealText>
          <Reveal as="p" className="t-lead mt-6 max-w-[36ch] text-white/70">
            {tr(site.home.ctaText, locale)}
          </Reveal>
          <Reveal className="mt-12 space-y-6">
            <a data-stagger href={telHref(c.phone)} className="t-num block text-[clamp(2rem,4vw,3.25rem)] font-light leading-none tracking-[-0.04em] hover:opacity-70">
              {c.phone}
            </a>
            <div data-stagger className="flex flex-wrap gap-3">
              <a href={whatsappHref(c.whatsapp)} target="_blank" rel="noopener" className="pill pill-line">
                WhatsApp
              </a>
              <a href={`mailto:${c.email}`} className="pill pill-line">
                {c.email}
              </a>
            </div>
            <p data-stagger className="t-label flex flex-col gap-1 opacity-50">
              <span>{tr(c.hours, locale)}</span>
              <span>{tr(c.address, locale)}</span>
            </p>
          </Reveal>
        </div>
        <Reveal className="relative lg:col-span-6 lg:col-start-7">
          <p className="t-label mb-2 opacity-50">{dict.lead.titleGeneral}</p>
          <LeadForm dict={dict.lead} locale={locale} />
        </Reveal>
      </div>
    </section>
  );
}

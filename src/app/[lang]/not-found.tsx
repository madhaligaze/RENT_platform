import Link from "next/link";
import { getDictionary, getLocale } from "@/i18n/server";

export default async function NotFound() {
  const [dict, locale] = await Promise.all([getDictionary(), getLocale()]);
  return (
    <section data-tone="stage" className="on-stage gutter flex min-h-svh flex-col justify-end bg-stage pb-16 pt-[var(--header-h)] text-white">
      <p className="t-label mb-6 opacity-50">404</p>
      <h1 className="t-display max-w-[12ch]">{dict.notFound.title}</h1>
      <p className="t-lead mt-8 max-w-[40ch] opacity-70">{dict.notFound.text}</p>
      <Link href={`/${locale}/objects`} className="pill pill-light mt-10 self-start">
        {dict.notFound.cta}
      </Link>
    </section>
  );
}

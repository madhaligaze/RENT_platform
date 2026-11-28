import "./globals.css";
import type { Metadata } from "next";
import Link from "next/link";
import { fontVars } from "./fonts";

export const metadata: Metadata = {
  title: "Нет такой страницы",
  robots: { index: false },
};

export default function GlobalNotFound() {
  return (
    <html lang="ru" className={fontVars}>
      <body>
        <main className="on-stage gutter flex min-h-svh flex-col justify-between bg-stage py-8 text-white">
          <Link href="/" className="text-xl font-medium tracking-[-0.06em]">
            ORYN
          </Link>
          <div>
            <p className="t-label mb-6 opacity-50">404</p>
            <h1 className="t-h1">Нет такой страницы</h1>
            <p className="t-lead mt-8 max-w-[40ch] opacity-70">
              Возможно, объект сняли с публикации. Page not found. Мұндай бет жоқ.
            </p>
          </div>
          <div className="flex gap-3">
            <Link href="/ru/objects" className="pill pill-light">
              Каталог
            </Link>
            <Link href="/en/objects" className="pill pill-line">
              Properties
            </Link>
          </div>
        </main>
      </body>
    </html>
  );
}

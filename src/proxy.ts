import { NextResponse, type NextRequest } from "next/server";

const LOCALES = ["ru", "kz", "en"];

/** Язык по умолчанию: из прошлого визита, иначе из Accept-Language (kk → kz), иначе русский. */
function pickLocale(req: NextRequest): string {
  const saved = req.cookies.get("locale")?.value;
  if (saved && LOCALES.includes(saved)) return saved;
  const accept = (req.headers.get("accept-language") ?? "").toLowerCase();
  const first = accept.split(",")[0]?.trim() ?? "";
  if (first.startsWith("kk")) return "kz";
  if (first.startsWith("en")) return "en";
  return "ru";
}

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  const first = pathname.split("/")[1];
  if (LOCALES.includes(first)) {
    const res = NextResponse.next();
    if (req.cookies.get("locale")?.value !== first) {
      res.cookies.set("locale", first, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
    }
    return res;
  }

  const url = req.nextUrl.clone();
  url.pathname = `/${pickLocale(req)}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!_next|api|media|favicon.ico|icon|apple-icon|robots.txt|sitemap.xml|.*\\.[a-z0-9]+$).*)"],
};

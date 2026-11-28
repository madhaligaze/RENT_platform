import type { Locale } from "@/shared/i18n";
import { formatNumber } from "@/shared/format";

/** Формы слова для числа: «1 объект», «3 объекта», «5 объектов». */
export type PluralForms = { one: string; few?: string; many?: string; other: string };

/*
  Правила без Intl.PluralRules по той же причине, что и в shared/format.ts: ICU в Node и в браузере
  расходятся, а строка рендерится на обеих сторонах. Казахский после числа ставит слово в единственном
  числе («6 нысан»), английский различает только one/other.
*/
function rule(n: number, locale: Locale): keyof PluralForms {
  if (!Number.isInteger(n)) return "other";
  if (locale === "ru") {
    const d = n % 10;
    const dd = n % 100;
    if (d === 1 && dd !== 11) return "one";
    if (d >= 2 && d <= 4 && (dd < 12 || dd > 14)) return "few";
    return "many";
  }
  return n === 1 ? "one" : "other";
}

export function plural(n: number, forms: PluralForms, locale: Locale): string {
  return forms[rule(n, locale)] ?? forms.other;
}

/** Число и слово вместе: «6 объектов», «21 свободное». */
export function countOf(n: number, forms: PluralForms, locale: Locale): string {
  return `${formatNumber(n, locale)} ${plural(n, forms, locale)}`;
}

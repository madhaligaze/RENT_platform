import { lang } from "next/root-params";
import { notFound } from "next/navigation";
import { defaultLocale, isLocale, type Locale } from "@/shared/i18n";
import ru from "./dictionaries/ru";
import kz from "./dictionaries/kz";
import en from "./dictionaries/en";

const dictionaries = { ru, kz, en };

/** Язык текущей страницы витрины (корневой параметр [lang]). */
export async function getLocale(): Promise<Locale> {
  const value = await lang();
  if (value === undefined) return defaultLocale; // корневой layout админки - без [lang]
  if (!isLocale(value)) notFound();
  return value;
}

export async function getDictionary() {
  return dictionaries[await getLocale()];
}

export function dictionaryFor(locale: Locale) {
  return dictionaries[locale];
}

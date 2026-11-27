import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { connection } from "next/server";
import { TAGS } from "@/shared/tags";
import type { CardView, PropertyView, PublicSite, PublicTaxonomy } from "@/shared/contract";
import { api, ApiError } from "./api";

export { TAGS };

/**
 * Данные витрины приходят из API бэкенда и кэшируются по тегам.
 * Бэкенд после изменений в админке вызывает /api/revalidate - кэш сбрасывается сразу.
 * Страховка, если вебхук не дошёл: данные обновятся сами в течение 5 минут.
 */
const LIFE = { stale: 60, revalidate: 300, expire: 3600 } as const;

/** Во время `next build` бэкенда нет - откладываем загрузку до запроса. */
async function runtimeOnly() {
  if (process.env.NEXT_PHASE === "phase-production-build") await connection();
}

async function loadSite(): Promise<PublicSite> {
  "use cache";
  cacheLife(LIFE);
  cacheTag(TAGS.site);
  return api<PublicSite>("/public/site");
}

export async function getSite() {
  await runtimeOnly();
  return loadSite();
}

async function loadTaxonomy(): Promise<PublicTaxonomy> {
  "use cache";
  cacheLife(LIFE);
  cacheTag(TAGS.taxonomy);
  return api<PublicTaxonomy>("/public/taxonomy");
}

export async function getTaxonomy() {
  await runtimeOnly();
  return loadTaxonomy();
}

async function loadCatalog(): Promise<CardView[]> {
  "use cache";
  cacheLife(LIFE);
  cacheTag(TAGS.catalog, TAGS.taxonomy);
  return api<CardView[]>("/public/catalog");
}

export async function getCatalog() {
  await runtimeOnly();
  return loadCatalog();
}

async function loadProperty(slug: string): Promise<PropertyView | null> {
  "use cache";
  cacheLife(LIFE);
  cacheTag(TAGS.catalog, TAGS.taxonomy);
  try {
    return await api<PropertyView>(`/public/properties/${encodeURIComponent(slug)}`);
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  }
}

export async function getProperty(slug: string) {
  await runtimeOnly();
  return loadProperty(slug);
}

import { revalidateTag } from "next/cache";
import { TAGS } from "@/shared/tags";

const allowed = new Set<string>(Object.values(TAGS));

/**
 * Вебхук для админки: после сохранения она просит сбросить кэш витрины по тегам.
 * Защищён общим секретом REVALIDATE_SECRET.
 */
export async function POST(req: Request) {
  const secret = process.env.REVALIDATE_SECRET ?? (process.env.NODE_ENV === "production" ? "" : "dev-revalidate-secret");
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }
  const body = (await req.json().catch(() => ({}))) as { tags?: unknown };
  const tags = Array.isArray(body.tags) ? body.tags.filter((t): t is string => typeof t === "string" && allowed.has(t)) : [];
  for (const tag of tags) revalidateTag(tag, { expire: 0 });
  return Response.json({ revalidated: tags });
}

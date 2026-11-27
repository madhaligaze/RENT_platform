import "server-only";

/**
 * Клиент API бэкенда. Витрина ходит в него со своего сервера (браузер бэкенд не видит):
 * на Railway - по внутренней сети, локально - на http://localhost:4000.
 */
const base = () => (process.env.BACKEND_URL ?? "http://localhost:4000").replace(/\/$/, "");

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public body: Record<string, unknown> = {},
  ) {
    super(message);
  }
}

export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`${base()}${path}`, {
    ...init,
    headers: {
      "content-type": "application/json",
      "x-api-key": process.env.PUBLIC_API_KEY ?? "",
      ...init.headers,
    },
    signal: init.signal ?? AbortSignal.timeout(10_000),
  });
  const body = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok) throw new ApiError(res.status, String(body.error ?? `HTTP ${res.status}`), body);
  return body as T;
}

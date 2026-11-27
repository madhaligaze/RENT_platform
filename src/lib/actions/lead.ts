"use server";

import { headers } from "next/headers";
import { api, ApiError } from "../api";
import type { LeadInput } from "@/shared/contract";

export type LeadState = { status: "idle" | "ok" | "error"; fieldErrors?: Partial<Record<"name" | "phone", string>> };

const str = (form: FormData, k: string) => String(form.get(k) ?? "").trim();

/**
 * Заявка с витрины → бэкенд. Бэкенд проверяет поля, ограничивает частоту по IP посетителя,
 * сохраняет заявку и рассылает уведомления (Telegram, почта).
 */
export async function submitLead(_prev: LeadState, form: FormData): Promise<LeadState> {
  // Ловушка для ботов: поле скрыто от людей.
  if (str(form, "website")) return { status: "ok" };

  // Быстрая проверка, чтобы подсветить поля без запроса к серверу.
  const fieldErrors: LeadState["fieldErrors"] = {};
  if (str(form, "name").length < 2) fieldErrors.name = "required";
  const phone = str(form, "phone");
  if (!phone) fieldErrors.phone = "required";
  else if (phone.replace(/\D/g, "").length < 10) fieldErrors.phone = "phone";
  if (Object.keys(fieldErrors).length) return { status: "error", fieldErrors };

  const body: LeadInput = {
    name: str(form, "name"),
    phone,
    email: str(form, "email") || undefined,
    company: str(form, "company") || undefined,
    message: str(form, "message") || undefined,
    propertyId: str(form, "propertyId") || undefined,
    locale: str(form, "locale") || "ru",
    page: str(form, "page") || undefined,
  };

  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0].trim() || h.get("x-real-ip") || "";
  try {
    await api("/public/leads", {
      method: "POST",
      body: JSON.stringify(body),
      headers: { "x-client-ip": ip, "x-client-ua": (h.get("user-agent") ?? "").slice(0, 200) },
    });
    return { status: "ok" };
  } catch (e) {
    if (e instanceof ApiError && e.status === 400 && e.body.fields) {
      return { status: "error", fieldErrors: e.body.fields as LeadState["fieldErrors"] };
    }
    console.error("[lead]", e instanceof Error ? e.message : e);
    return { status: "error" };
  }
}

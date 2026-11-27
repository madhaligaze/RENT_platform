"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { submitLead, type LeadState } from "@/lib/actions/lead";
import type { Dictionary } from "@/i18n/dictionaries/ru";
import type { Locale } from "@/shared/i18n";
import { cn } from "@/shared/cn";
import { gsap } from "../motion/gsap";

/** Маска казахстанского номера: +7 700 123 45 67. Чужие форматы не ломаем. */
function formatPhone(raw: string): string {
  let d = raw.replace(/\D/g, "");
  if (!d) return raw.startsWith("+") ? "+" : "";
  if (d[0] === "8") d = "7" + d.slice(1);
  if (d[0] !== "7") return "+" + d.slice(0, 15);
  const p = [d.slice(0, 1), d.slice(1, 4), d.slice(4, 7), d.slice(7, 9), d.slice(9, 11)].filter(Boolean);
  return "+" + p.join(" ");
}

export function LeadForm({
  dict,
  locale,
  propertyId,
  tone = "stage",
  compact = false,
}: {
  dict: Dictionary["lead"];
  locale: Locale;
  propertyId?: string;
  tone?: "stage" | "concrete";
  compact?: boolean;
}) {
  const [state, action, pending] = useActionState<LeadState, FormData>(submitLead, { status: "idle" });
  const [phone, setPhone] = useState("");
  // Успешный результат, который пользователь уже закрыл кнопкой «Отправить ещё одну».
  const [dismissed, setDismissed] = useState<LeadState | null>(null);
  const sent = state.status === "ok" && state !== dismissed;
  const pathname = usePathname();
  const okRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (sent && okRef.current) {
      gsap.from(okRef.current.children, { y: 24, autoAlpha: 0, stagger: 0.08, duration: 0.9, ease: "expo.out" });
    }
  }, [sent]);

  const field = cn(
    "peer w-full border-b bg-transparent pb-3 pt-6 text-lg outline-none transition-colors placeholder:text-transparent",
    tone === "stage" ? "border-white/25 text-white focus:border-white" : "border-ink/25 text-ink focus:border-ink",
  );
  const label = "t-label pointer-events-none absolute left-0 top-6 origin-left opacity-60 transition-all duration-300 peer-focus:top-0 peer-focus:scale-90 peer-[:not(:placeholder-shown)]:top-0 peer-[:not(:placeholder-shown)]:scale-90";
  const err = (k: "name" | "phone") => state.status === "error" && state.fieldErrors?.[k];

  if (sent) {
    return (
      <div ref={okRef} className={cn("flex flex-col items-start gap-4", tone === "stage" ? "text-white" : "text-ink")} role="status">
        <span className="grid size-14 place-items-center rounded-full bg-ok text-ink">
          <svg viewBox="0 0 24 24" className="size-6" fill="none" aria-hidden>
            <path d="M5 12.5l4.5 4.5L19 7.5" stroke="currentColor" strokeWidth="2" />
          </svg>
        </span>
        <p className="t-h2">{dict.success}</p>
        <p className="opacity-70">{dict.successText}</p>
        <button type="button" onClick={() => setDismissed(state)} className="pill pill-line mt-2">
          {dict.another}
        </button>
      </div>
    );
  }

  return (
    <form action={action} className={cn("grid gap-x-8 gap-y-2", !compact && "sm:grid-cols-2")} noValidate>
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="page" value={pathname} />
      {propertyId && <input type="hidden" name="propertyId" value={propertyId} />}
      <div aria-hidden className="absolute -left-[9999px] h-0 overflow-hidden">
        <label>
          Website <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="relative">
        <input id="lead-name" name="name" required autoComplete="name" placeholder=" " className={field} aria-invalid={!!err("name")} />
        <label htmlFor="lead-name" className={label}>
          {dict.name} *
        </label>
        {err("name") && <p className="mt-1 text-sm text-danger">{dict.required}</p>}
      </div>
      <div className="relative">
        <input
          id="lead-phone"
          name="phone"
          required
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder=" "
          value={phone}
          onChange={(e) => setPhone(formatPhone(e.target.value))}
          className={cn(field, "t-num")}
          aria-invalid={!!err("phone")}
        />
        <label htmlFor="lead-phone" className={label}>
          {dict.phone} *
        </label>
        {err("phone") && <p className="mt-1 text-sm text-danger">{err("phone") === "phone" ? dict.phoneInvalid : dict.required}</p>}
      </div>
      <div className="relative">
        <input id="lead-company" name="company" autoComplete="organization" placeholder=" " className={field} />
        <label htmlFor="lead-company" className={label}>
          {dict.company}
        </label>
      </div>
      <div className="relative">
        <input id="lead-email" name="email" type="email" autoComplete="email" placeholder=" " className={field} />
        <label htmlFor="lead-email" className={label}>
          {dict.email}
        </label>
      </div>
      <div className={cn("relative", !compact && "sm:col-span-2")}>
        <textarea id="lead-message" name="message" rows={compact ? 2 : 3} placeholder=" " className={cn(field, "resize-none")} />
        <label htmlFor="lead-message" className={label}>
          {dict.message}
        </label>
      </div>

      <div className={cn("mt-6 flex flex-col gap-4", !compact && "sm:col-span-2 sm:flex-row sm:items-center sm:justify-between")}>
        <p className={cn("max-w-sm text-xs opacity-50", tone === "stage" ? "text-white" : "text-ink")}>{dict.consent}</p>
        <button
          type="submit"
          disabled={pending}
          className={cn("pill h-14! px-8! text-base!", tone === "stage" ? "pill-light" : "pill-ink", pending && "opacity-60")}
        >
          {pending ? dict.sending : dict.submit}
        </button>
      </div>
      {state.status === "error" && !state.fieldErrors && (
        <p className={cn("text-sm text-danger", !compact && "sm:col-span-2")} role="alert">
          {dict.error}
        </p>
      )}
    </form>
  );
}

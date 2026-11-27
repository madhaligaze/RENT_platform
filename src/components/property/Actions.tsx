"use client";

import { telHref, whatsappHref } from "@/shared/contact";
import { useLead } from "../site/LeadDialog";

type Props = {
  propertyId: string;
  label: string;
  phone: string;
  whatsapp: string;
  whatsappText: string;
  labels: { request: string; call: string; whatsapp: string };
};

/** Кнопки связи в карточке цены (десктоп). */
export function ActionButtons(p: Props) {
  const { open } = useLead();
  return (
    <div className="grid gap-2">
      <button
        type="button"
        onClick={() => open({ propertyId: p.propertyId, label: p.label, whatsappText: p.whatsappText })}
        className="pill pill-ink h-14! text-base!"
      >
        {p.labels.request}
      </button>
      <div className="grid grid-cols-2 gap-2">
        <a href={whatsappHref(p.whatsapp, p.whatsappText)} target="_blank" rel="noopener" className="pill pill-line">
          {p.labels.whatsapp}
        </a>
        <a href={telHref(p.phone)} className="pill pill-line">
          {p.labels.call}
        </a>
      </div>
    </div>
  );
}

/** Нижняя панель на телефоне: связь всегда под пальцем. */
export function MobileBar(p: Props) {
  const { open } = useLead();
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-concrete/90 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-md lg:hidden">
      <div className="grid grid-cols-[auto_auto_1fr] gap-2">
        <a href={telHref(p.phone)} className="pill pill-line size-14! px-0!" aria-label={p.labels.call}>
          <svg viewBox="0 0 24 24" className="size-5" fill="none" aria-hidden>
            <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </a>
        <a href={whatsappHref(p.whatsapp, p.whatsappText)} target="_blank" rel="noopener" className="pill pill-line size-14! px-0!" aria-label={p.labels.whatsapp}>
          <svg viewBox="0 0 24 24" className="size-5" fill="none" aria-hidden>
            <path d="M4 20l1.3-4A8 8 0 1 1 8 19.2L4 20Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
          </svg>
        </a>
        <button
          type="button"
          onClick={() => open({ propertyId: p.propertyId, label: p.label, whatsappText: p.whatsappText })}
          className="pill pill-ink h-14! text-base!"
        >
          {p.labels.request}
        </button>
      </div>
    </div>
  );
}

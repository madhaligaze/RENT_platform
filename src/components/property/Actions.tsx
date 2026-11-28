"use client";

import { telHref, whatsappHref } from "@/shared/contact";
import { useEffect } from "react";
import { useLead } from "../site/LeadDialog";
import { markBottomBar } from "../site/scroll-lock";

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

/**
 * Нижняя панель на телефоне: связь всегда под пальцем. Подписи словами: самодельный
 * пузырь вместо логотипа WhatsApp не узнавался, а значок трубки без подписи читался хуже слова.
 */
export function MobileBar(p: Props) {
  const { open } = useLead();
  // панель фиксированная: странице нужен отступ снизу, иначе она закрывает подвал
  useEffect(() => markBottomBar(), []);
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-concrete/95 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-md lg:hidden">
      <div className="grid grid-cols-[1fr_1fr_1.35fr] gap-2">
        <a href={telHref(p.phone)} className="pill pill-line h-14! px-2!">
          {p.labels.call}
        </a>
        <a href={whatsappHref(p.whatsapp, p.whatsappText)} target="_blank" rel="noopener" className="pill pill-line h-14! px-2!">
          {p.labels.whatsapp}
        </a>
        <button
          type="button"
          onClick={() => open({ propertyId: p.propertyId, label: p.label, whatsappText: p.whatsappText })}
          className="pill pill-ink h-14! px-2!"
        >
          {p.labels.request}
        </button>
      </div>
    </div>
  );
}

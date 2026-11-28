"use client";

import { useEffect, useRef, useState } from "react";
import type { Map as MLMap, Marker } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { cn } from "@/shared/cn";

export type MapPoint = {
  id: string;
  lat: number;
  lng: number;
  label: string;
  title?: string;
  sub?: string;
  href?: string;
  muted?: boolean;
};

const STYLE = "https://tiles.openfreemap.org/styles/positron";
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const ALMATY: [number, number] = [76.93, 43.25];

/**
 * Карта MapLibre на бесплатных тайлах OpenFreeMap (без ключей).
 * Грузится только когда блок попадает в зону видимости - не тормозит первый экран на телефоне.
 */
export function MapView({
  points,
  className,
  zoom = 11,
  activeId,
  onSelect,
  interactive = true,
}: {
  points: MapPoint[];
  className?: string;
  zoom?: number;
  activeId?: string | null;
  onSelect?: (id: string) => void;
  interactive?: boolean;
}) {
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<MLMap | null>(null);
  const markers = useRef<Map<string, { marker: Marker; el: HTMLElement }>>(new Map());
  const [visible, setVisible] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setVisible(true), { rootMargin: "300px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!visible || !box.current || map.current) return;
    let cancelled = false;
    (async () => {
      const ml = await import("maplibre-gl");
      if (cancelled || !box.current) return;
      ml.setWorkerUrl("/vendor/maplibre-gl-worker.mjs");
      const m = new ml.Map({
        container: box.current,
        style: STYLE,
        center: points.length === 1 ? [points[0].lng, points[0].lat] : ALMATY,
        zoom,
        attributionControl: { compact: true },
        cooperativeGestures: points.length > 1,
        interactive,
      });
      if (interactive) m.addControl(new ml.NavigationControl({ showCompass: false }), "bottom-right");
      map.current = m;
      m.on("load", () => {
        if (points.length > 1) {
          const b = new ml.LngLatBounds();
          points.forEach((p) => b.extend([p.lng, p.lat]));
          m.fitBounds(b, { padding: 70, maxZoom: 13, duration: 0 });
        }
        setReady(true);
      });
    })();
    return () => {
      cancelled = true;
    };
  }, [visible, points, zoom, interactive]);

  useEffect(() => {
    return () => {
      map.current?.remove();
      map.current = null;
    };
  }, []);

  // Маркеры: прямоугольник с кодом объекта, чёрный для всех категорий (категория цветом не кодируется).
  useEffect(() => {
    const m = map.current;
    if (!ready || !m) return;
    let cancelled = false;
    (async () => {
      const ml = await import("maplibre-gl");
      if (cancelled) return;
      markers.current.forEach(({ marker }) => marker.remove());
      markers.current.clear();
      for (const p of points) {
        const el = document.createElement(p.href && !onSelect ? "a" : "button");
        if (el instanceof HTMLAnchorElement && p.href) el.href = p.href;
        // сданное помещение - светлая метка с приглушённым кодом: состояние без цвета
        el.className = [
          "t-num whitespace-nowrap border px-2 py-1 text-[12px] font-medium leading-none transition-transform duration-300 hover:scale-110",
          p.muted ? "border-ink/25 bg-paper text-ink-3" : "border-ink bg-ink text-white",
        ].join(" ");
        el.textContent = p.label;
        el.setAttribute("aria-label", p.title ? `${p.label} ${p.title}` : p.label);
        if (onSelect) el.addEventListener("click", () => onSelect(p.id));
        const marker = new ml.Marker({ element: el }).setLngLat([p.lng, p.lat]).addTo(m);
        if (p.title && !onSelect) {
          marker.setPopup(
            new ml.Popup({ offset: 18, closeButton: false, maxWidth: "260px" }).setHTML(
              `<div style="font-family:var(--font-sans);padding:4px 2px"><div style="font-size:15px;line-height:1.2;letter-spacing:-.02em">${esc(p.title)}</div>${p.sub ? `<div style="opacity:.6;margin-top:4px;font-size:13px">${esc(p.sub)}</div>` : ""}</div>`,
            ),
          );
          el.addEventListener("mouseenter", () => marker.togglePopup());
          el.addEventListener("mouseleave", () => marker.togglePopup());
        }
        markers.current.set(p.id, { marker, el });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [ready, points, onSelect]);

  useEffect(() => {
    markers.current.forEach(({ el }, id) => {
      el.style.transform = id === activeId ? "scale(1.25)" : "";
      el.style.zIndex = id === activeId ? "10" : "";
    });
    const p = points.find((x) => x.id === activeId);
    if (p && map.current) map.current.easeTo({ center: [p.lng, p.lat], duration: 800 });
  }, [activeId, points]);

  return <div ref={box} className={cn("bg-concrete-deep", className)} />;
}

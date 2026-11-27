"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { Flip } from "gsap/Flip";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, SplitText, Flip, useGSAP);

export { gsap, ScrollTrigger, SplitText, Flip, useGSAP };

export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Десктоп с мышью: там включаем пиннинг и плавный скролл. На тач-устройствах - нативный скролл. */
export function isFinePointer(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(pointer: fine) and (min-width: 1024px)").matches;
}

"use client";
import Lenis from "lenis";
import { useEffect } from "react";

let lenis: Lenis | null = null;
export const scrollLock = {
  stop: () => lenis?.stop(),
  start: () => lenis?.start(),
};

/** Buttery smooth scrolling (disabled for reduced-motion users). */
export default function SmoothScroll({ enabled }: { enabled: boolean }) {
  useEffect(() => {
    if (!enabled) return;
    lenis = new Lenis({ autoRaf: true, lerp: 0.085, smoothWheel: true, touchMultiplier: 1.2 });
    return () => {
      lenis?.destroy();
      lenis = null;
    };
  }, [enabled]);
  return null;
}

"use client";
import { useEffect, useState } from "react";

export type Quality = {
  tier: "low" | "mid" | "high";
  mobile: boolean;
  reducedMotion: boolean;
  webgl: boolean;
};

function detect(): Quality {
  const mobile = window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 768;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let webgl = false;
  try {
    const c = document.createElement("canvas");
    webgl = !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    webgl = false;
  }
  const cores = navigator.hardwareConcurrency || 4;
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  let tier: Quality["tier"] = "high";
  if (mobile || cores <= 4 || mem <= 4) tier = "mid";
  if (mobile && (cores <= 4 || mem <= 3)) tier = "low";
  return { tier, mobile, reducedMotion, webgl };
}

const fallback: Quality = { tier: "mid", mobile: false, reducedMotion: false, webgl: true };

export function useQuality(): Quality | null {
  const [q, setQ] = useState<Quality | null>(null);
  useEffect(() => {
    setQ(detect());
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setQ(detect());
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return q;
}

export { fallback as defaultQuality };

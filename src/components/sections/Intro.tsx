"use client";
import gsap from "gsap";
import { useEffect, useRef, useState } from "react";
import { loveStory } from "@/content/loveStory";
import { music } from "@/lib/audio";
import { experience, useExperience } from "@/lib/store";

const c = loveStory.intro;

export default function Intro() {
  const entered = useExperience((s) => s.entered);
  const [gone, setGone] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const leaving = useRef(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ delay: 0.4 });
      tl.from("[data-i='veil']", { opacity: 1, duration: reduce ? 0.01 : 2.2, ease: "power2.out" })
        .from("[data-i='to']", { opacity: 0, y: 20, filter: "blur(10px)", duration: 1.6, ease: "power3.out" }, "-=1.4")
        .from("[data-i='rule']", { scaleX: 0, duration: 1.2, ease: "power3.inOut" }, "-=0.8")
        .from("[data-i='line']", { opacity: 0, y: 16, duration: 1.4, ease: "power2.out" }, "-=0.6")
        .from("[data-i='cta']", { opacity: 0, y: 14, scale: 0.96, duration: 1.1, ease: "power3.out" }, "-=0.5")
        .from("[data-i='skip']", { opacity: 0, duration: 0.8 }, "-=0.6");
      if (reduce) tl.progress(1);
    }, root);
    return () => ctx.revert();
  }, []);

  const enter = (cinematic: boolean) => {
    if (leaving.current) return;
    leaving.current = true;
    music.play(); // only works because this runs inside a click
    experience.gust();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!cinematic || reduce) {
      experience.set({ entered: true });
      setGone(true);
      return;
    }
    const tl = gsap.timeline({ onComplete: () => setGone(true) });
    tl.to("[data-i='content'] > *", { opacity: 0, y: -24, filter: "blur(8px)", stagger: 0.08, duration: 0.8, ease: "power2.in" }, 0)
      .to("[data-i='flash']", { opacity: 0.55, duration: 0.9, ease: "power2.out" }, 0.3)
      .add(() => experience.set({ entered: true }), 0.6)
      .to("[data-i='flash']", { opacity: 0, duration: 1.6, ease: "power2.inOut" }, 1.2)
      .to(root.current, { backgroundColor: "rgba(7,2,4,0)", duration: 1.4 }, 0.6)
      .to(root.current, { opacity: 0, duration: 0.6 }, 2.2);
  };

  if (gone && entered) return null;

  return (
    <div
      ref={root}
      className="fixed inset-0 z-40 flex items-center justify-center bg-[rgba(7,2,4,0.25)] px-6"
      role="dialog"
      aria-label="Welcome"
    >
      <div data-i="veil" className="pointer-events-none absolute inset-0 bg-ink opacity-0" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_50%,transparent,rgba(7,2,4,.7))]" />
      <div
        data-i="flash"
        className="pointer-events-none absolute inset-0 opacity-0 bg-[radial-gradient(50%_50%_at_50%_50%,rgba(255,214,160,.9),rgba(196,30,58,.35)_45%,transparent_75%)]"
      />
      <div data-i="content" className="relative flex max-w-3xl flex-col items-center text-center">
        <h1 data-i="to" className="font-script text-6xl leading-tight text-gold-gradient sm:text-7xl md:text-8xl">
          {c.greeting}
        </h1>
        <span data-i="rule" className="my-7 block h-px w-40 bg-gradient-to-r from-transparent via-champagne to-transparent" />
        <p data-i="line" className="font-display text-2xl italic leading-relaxed text-cream/90 sm:text-3xl">
          {c.line}
        </p>
        <div data-i="cta" className="mt-12">
          <button
            onClick={() => enter(true)}
            className="btn-glow rounded-full px-10 py-4 font-display text-xl tracking-wide text-cream sm:text-2xl"
          >
            {c.button}
          </button>
        </div>
      </div>
      <button
        data-i="skip"
        onClick={() => enter(false)}
        className="absolute bottom-[max(1.5rem,env(safe-area-inset-bottom))] right-6 text-xs uppercase tracking-[0.35em] text-cream/55 transition hover:text-champagne"
      >
        {c.skip}
      </button>
    </div>
  );
}

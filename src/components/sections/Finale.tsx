"use client";
import { AnimatePresence, motion } from "framer-motion";
import gsap from "gsap";
import Image from "next/image";
import { RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { loveStory } from "@/content/loveStory";
import { music, sfx } from "@/lib/audio";
import { experience } from "@/lib/store";

const f = loveStory.finale;

export default function Finale() {
  const [revealed, setRevealed] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  const go = () => {
    setRevealed(true);
    experience.set((s) => ({ finale: true, finaleKey: s.finaleKey + 1 }));
    experience.gust();
    if (!experience.get().musicOn) music.play();
    sfx(loveStory.music.sfx.chime, 0.5);
  };

  useEffect(() => {
    if (!revealed || !root.current) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ delay: 0.6 });
      tl.from("[data-f='glow']", { opacity: 0, scale: 0.4, duration: 2.4, ease: "power2.out" })
        .from("[data-f='word']", { opacity: 0, y: 40, rotateX: -80, filter: "blur(12px)", duration: 1.4, stagger: 0.12, ease: "power3.out" }, "-=1.8")
        .from("[data-f='line']", { opacity: 0, y: 18, filter: "blur(6px)", duration: 1.3, stagger: 0.7, ease: "power2.out" }, "-=0.4")
        .from("[data-f='photo']", { opacity: 0, y: 60, scale: 0.9, rotate: -3, duration: 1.8, ease: "power3.out" }, "-=0.6")
        .from("[data-f='end']", { opacity: 0, duration: 1.2 }, "-=0.4");
      if (reduce) tl.progress(1);
    }, root);
    return () => ctx.revert();
  }, [revealed]);

  return (
    <section data-zone="finale" className="relative flex min-h-[100svh] flex-col items-center justify-center px-5 pb-28 pt-24 text-center">
      <AnimatePresence mode="wait">
        {!revealed ? (
          <motion.div key="ask" exit={{ opacity: 0, scale: 1.1, filter: "blur(14px)" }} transition={{ duration: 1 }} className="scrim px-4 py-16">
            <motion.h2
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-20%" }}
              transition={{ duration: 1.4 }}
              className="font-display text-[clamp(2.4rem,6.5vw,5.2rem)] font-medium leading-[1.05] text-cream"
            >
              {f.question}
            </motion.h2>
            <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: 1, duration: 1 }} className="mt-12">
              <button onClick={go} className="btn-glow rounded-full px-12 py-5 font-display text-2xl text-cream">
                {f.button}
              </button>
            </motion.div>
          </motion.div>
        ) : (
          <motion.div key="final" ref={root} className="relative w-full max-w-4xl">
            <div data-f="glow" aria-hidden className="pointer-events-none absolute left-1/2 top-24 -z-10 h-[34rem] w-[34rem] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,200,140,.28),rgba(196,30,58,.18)_45%,transparent_70%)] blur-2xl" />
            <h2 className="font-display text-[clamp(2.6rem,7.5vw,6rem)] font-medium leading-[1.02]" style={{ perspective: 800 }}>
              {f.heading.split(" ").map((w, i) => (
                <span key={i} data-f="word" className="mr-[0.22em] inline-block text-gold-gradient">
                  {w}
                </span>
              ))}
            </h2>
            <div className="mx-auto mt-10 max-w-2xl space-y-4 rounded-3xl bg-ink/35 px-5 py-6 backdrop-blur-[2px]">
              {f.message.split(/\n\s*\n/).map((line, i) => (
                <p key={i} data-f="line" className="font-display text-xl italic leading-relaxed text-cream/95 sm:text-2xl">
                  {line}
                </p>
              ))}
            </div>
            <figure data-f="photo" className="mx-auto mt-14 w-full max-w-xl rotate-[-1.5deg] bg-[#f6efe4] p-3 pb-16 shadow-[0_50px_120px_-20px_rgba(0,0,0,1),0_0_90px_-10px_rgba(255,190,130,.55)]">
              <Image src={f.photo.src} alt={f.photo.alt} width={f.photo.width} height={f.photo.height} sizes="(max-width: 640px) 92vw, 576px" className="h-auto w-full" />
              <figcaption className="mt-4 font-script text-4xl text-[#7a1424]">
                {loveStory.names.me} &amp; {loveStory.names.wife} · 2027
              </figcaption>
            </figure>
            <div data-f="end" className="mt-14 flex flex-col items-center gap-6">
              <p className="font-script text-5xl text-blush">Forever, us.</p>
              <button
                onClick={() => {
                  experience.set((s) => ({ finaleKey: s.finaleKey + 1 }));
                  experience.gust();
                }}
                className="glass inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs uppercase tracking-[0.3em] text-cream/80 hover:text-champagne"
              >
                <RotateCcw className="h-4 w-4" aria-hidden /> {f.replay}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

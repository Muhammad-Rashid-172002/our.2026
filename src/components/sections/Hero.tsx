"use client";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { loveStory } from "@/content/loveStory";
import { useExperience } from "@/lib/store";

const h = loveStory.hero;
const ease = [0.2, 0.8, 0.2, 1] as const;

export default function Hero() {
  const entered = useExperience((s) => s.entered);
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [0, -140]);
  const o = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  return (
    <section ref={ref} data-zone="hero" className="relative flex min-h-[100svh] items-end justify-center px-6 pb-[13svh]">
      <motion.div style={{ y, opacity: o }} className="scrim relative mx-auto max-w-4xl px-4 py-10 text-center">
        <motion.p
          initial={{ opacity: 0, letterSpacing: "0.9em" }}
          animate={entered ? { opacity: 1, letterSpacing: "0.5em" } : {}}
          transition={{ duration: 2, delay: 1.2, ease }}
          className="mb-6 text-[11px] uppercase text-champagne/80"
        >
          {loveStory.names.me} &nbsp;♥&nbsp; {loveStory.names.wife}
        </motion.p>
        <h1 className="font-display text-[clamp(4.5rem,16vw,11rem)] font-medium leading-[0.9] tracking-tight">
          {h.heading.split("").map((ch, i) => (
            <motion.span
              key={i}
              className="inline-block text-gold-gradient"
              initial={{ opacity: 0, y: 60, rotateX: -70, filter: "blur(12px)" }}
              animate={entered ? { opacity: 1, y: 0, rotateX: 0, filter: "blur(0px)" } : {}}
              transition={{ duration: 1.6, delay: 1.3 + i * 0.09, ease }}
            >
              {ch === " " ? "\u00a0" : ch}
            </motion.span>
          ))}
        </h1>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={entered ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 1.4, delay: 2.2, ease }}
          className="mt-2 font-script text-5xl text-blush sm:text-6xl"
        >
          {h.subtitle}
        </motion.p>
        <motion.p
          initial={{ opacity: 0 }}
          animate={entered ? { opacity: 1 } : {}}
          transition={{ duration: 1.6, delay: 2.8 }}
          className="mx-auto mt-8 max-w-xl font-display text-xl italic leading-relaxed text-cream/85 sm:text-2xl"
        >
          {h.text}
        </motion.p>
      </motion.div>
      <motion.div
        initial={{ opacity: 0 }}
        animate={entered ? { opacity: 1 } : {}}
        transition={{ delay: 3.6, duration: 1.2 }}
        className="absolute bottom-6 left-1/2 flex -translate-x-1/2 flex-col items-center gap-3"
        aria-hidden
      >
        <span className="text-[10px] uppercase tracking-[0.4em] text-cream/50">{h.scrollHint}</span>
        <span className="relative h-12 w-[1px] overflow-hidden bg-cream/15">
          <motion.span
            className="absolute left-0 top-0 h-5 w-full bg-champagne"
            animate={{ y: [-20, 48] }}
            transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
          />
        </span>
      </motion.div>
    </section>
  );
}

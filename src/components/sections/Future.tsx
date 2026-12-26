"use client";
import { motion } from "framer-motion";
import { loveStory } from "@/content/loveStory";

const f = loveStory.future;
const ease = [0.2, 0.8, 0.2, 1] as const;

export default function Future() {
  return (
    <section data-zone="future" className="relative flex min-h-[130svh] flex-col items-center justify-center px-6 py-32 text-center">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_45%_at_50%_45%,rgba(7,2,4,.45),transparent_80%)]" aria-hidden />
      <motion.p initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ duration: 1.4 }} className="relative mb-6 text-[11px] uppercase tracking-[0.45em] text-cream/90">
        {f.eyebrow}
      </motion.p>
      <motion.h2
        initial={{ opacity: 0, y: 40, filter: "blur(14px)" }}
        whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        viewport={{ once: true, margin: "-15%" }}
        transition={{ duration: 1.6, ease }}
        className="relative max-w-4xl font-display text-[clamp(3rem,8vw,6.5rem)] font-medium leading-[1] text-cream drop-shadow-[0_4px_30px_rgba(60,10,20,.6)]"
      >
        {f.heading}
      </motion.h2>
      <motion.p
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 1.4, delay: 0.5, ease }}
        className="relative mt-8 max-w-2xl font-display text-2xl italic leading-relaxed text-cream/95 drop-shadow-[0_2px_16px_rgba(60,10,20,.8)] sm:text-3xl"
      >
        {f.text}
      </motion.p>
      <ul className="relative mt-16 flex max-w-5xl flex-wrap justify-center gap-4">
        {f.promises.map((p, i) => (
          <motion.li
            key={p}
            initial={{ opacity: 0, y: 40, scale: 0.9 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, margin: "-10%" }}
            transition={{ duration: 1, delay: 0.8 + i * 0.15, ease }}
            whileHover={{ y: -6 }}
            className="rounded-2xl border border-champagne/40 bg-[linear-gradient(160deg,rgba(255,236,210,.22),rgba(120,30,40,.35))] px-7 py-5 font-display text-xl text-cream shadow-[0_20px_60px_-20px_rgba(80,10,20,.9),0_0_40px_-12px_rgba(255,200,140,.6)] backdrop-blur-md"
          >
            <span className="mr-3 text-champagne">✦</span>
            {p}
          </motion.li>
        ))}
      </ul>
    </section>
  );
}

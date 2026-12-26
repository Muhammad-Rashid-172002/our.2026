"use client";
import { motion } from "framer-motion";

export default function SectionHeading({ eyebrow, heading, intro }: { eyebrow?: string; heading: string; intro?: string }) {
  return (
    <motion.header
      initial={{ opacity: 0, y: 30, filter: "blur(8px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-15%" }}
      transition={{ duration: 1.2, ease: [0.2, 0.8, 0.2, 1] }}
      className="mx-auto mb-14 max-w-2xl text-center"
    >
      {eyebrow && <p className="mb-4 text-[11px] uppercase tracking-[0.45em] text-champagne/80">{eyebrow}</p>}
      <h2 className="font-display text-5xl font-medium leading-[1.05] text-cream sm:text-6xl md:text-7xl">{heading}</h2>
      <div className="mx-auto my-6 flex items-center justify-center gap-3" aria-hidden>
        <span className="h-px w-12 bg-gradient-to-r from-transparent to-champagne/70" />
        <span className="h-1.5 w-1.5 rotate-45 bg-champagne/80" />
        <span className="h-px w-12 bg-gradient-to-l from-transparent to-champagne/70" />
      </div>
      {intro && <p className="font-display text-xl italic text-blush/85 sm:text-2xl">{intro}</p>}
    </motion.header>
  );
}

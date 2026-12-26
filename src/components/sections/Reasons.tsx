"use client";
import { motion } from "framer-motion";
import Image from "next/image";
import { useState } from "react";
import { loveStory, type Reason } from "@/content/loveStory";
import SectionHeading from "../ui/SectionHeading";

const r = loveStory.reasons;
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];

function Card({ item, i }: { item: Reason; i: number }) {
  const [flipped, setFlipped] = useState(false);
  return (
    <motion.li
      initial={{ opacity: 0, y: 60, rotateX: 25 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
      viewport={{ once: true, margin: "-10%" }}
      transition={{ duration: 1.2, delay: (i % 3) * 0.12, ease: [0.2, 0.8, 0.2, 1] }}
      style={{ perspective: 1400 }}
      className="h-[19rem] sm:h-[21rem]"
    >
      <button
        onClick={() => setFlipped((f) => !f)}
        aria-pressed={flipped}
        aria-label={`${item.title} — ${flipped ? "show title" : "read message"}`}
        className="relative h-full w-full text-left [transform-style:preserve-3d] transition-transform duration-[1.1s] [transition-timing-function:cubic-bezier(.2,.8,.2,1)]"
        style={{ transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)" }}
      >
        {/* front */}
        <div className="glass absolute inset-0 flex flex-col justify-between overflow-hidden rounded-3xl p-8 [backface-visibility:hidden]">
          <div aria-hidden className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-crimson/30 blur-3xl" />
          <span className="font-display text-5xl text-champagne/40">{ROMAN[i] ?? i + 1}</span>
          <div>
            <h3 className="font-display text-3xl leading-tight text-cream sm:text-[2.1rem]">{item.title}</h3>
            <span className="mt-4 block h-px w-16 bg-gradient-to-r from-champagne to-transparent" />
            <p className="mt-4 text-[10px] uppercase tracking-[0.35em] text-cream/50">Tap to read</p>
          </div>
        </div>
        {/* back */}
        <div className="absolute inset-0 flex flex-col items-center justify-center overflow-hidden rounded-3xl border border-champagne/40 bg-[radial-gradient(120%_100%_at_50%_0%,#5a0f1f,#1a0409)] p-8 text-center [backface-visibility:hidden] [transform:rotateY(180deg)]">
          {item.photo && (
            <Image src={item.photo.src} alt={item.photo.alt} width={item.photo.width} height={item.photo.height} sizes="300px" className="mb-4 h-24 w-24 rounded-full object-cover ring-1 ring-champagne/60" />
          )}
          <p className="font-script text-[2rem] leading-snug text-blush">{item.message}</p>
        </div>
      </button>
    </motion.li>
  );
}

export default function Reasons() {
  return (
    <section data-zone="reasons" className="relative px-5 py-32 sm:px-8">
      <SectionHeading eyebrow={r.eyebrow} heading={r.heading} intro={r.intro} />
      <ul className="mx-auto grid max-w-6xl gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {r.items.map((it, i) => (
          <Card key={i} item={it} i={i} />
        ))}
      </ul>
    </section>
  );
}

"use client";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import Image from "next/image";
import { X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { loveStory, type Memory } from "@/content/loveStory";
import SectionHeading from "../ui/SectionHeading";
import { scrollLock } from "../ui/SmoothScroll";

const t = loveStory.timeline;
const ease = [0.2, 0.8, 0.2, 1] as const;

function MemoryCard({ m, i, onOpen }: { m: Memory; i: number; onOpen: () => void }) {
  const left = i % 2 === 0;
  return (
    <motion.li
      initial={{ opacity: 0, y: 70, rotateY: left ? 14 : -14, filter: "blur(6px)" }}
      whileInView={{ opacity: 1, y: 0, rotateY: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-12%" }}
      transition={{ duration: 1.3, ease }}
      style={{ perspective: 1200 }}
      className={`relative md:w-1/2 ${left ? "md:pr-14 md:self-start" : "md:pl-14 md:self-end"}`}
    >
      {/* dot on the golden line */}
      <span
        aria-hidden
        className={`absolute top-10 hidden h-3 w-3 rotate-45 border border-champagne bg-crimson shadow-[0_0_18px_rgba(232,121,138,.8)] md:block ${left ? "-right-[6.5px]" : "-left-[6.5px]"}`}
      />
      <button onClick={onOpen} className="group glass block w-full overflow-hidden rounded-2xl text-left transition duration-500 hover:-translate-y-1 hover:border-champagne/50">
        <motion.div layoutId={`mem-img-${m.id}`} className="relative overflow-hidden">
          <Image
            src={m.photo.src}
            alt={m.photo.alt}
            width={m.photo.width}
            height={m.photo.height}
            sizes="(max-width: 768px) 92vw, 40vw"
            className="h-auto max-h-[72svh] w-full bg-ink object-contain transition duration-[1.6s] ease-out group-hover:scale-[1.03]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent to-transparent" />
          <span className="absolute bottom-4 left-5 text-[11px] uppercase tracking-[0.3em] text-champagne">{m.date}</span>
        </motion.div>
        <div className="p-6 sm:p-7">
          <h3 className="font-display text-3xl leading-tight text-cream">{m.title}</h3>
          <p className="mt-2 font-display text-lg italic text-blush/80">{m.caption}</p>
          <span className="mt-4 inline-block text-[11px] uppercase tracking-[0.3em] text-champagne/70 transition group-hover:text-champagne">
            Open memory →
          </span>
        </div>
      </button>
    </motion.li>
  );
}

export function MemoryView({ m, onClose }: { m: Memory; onClose: () => void }) {
  useEffect(() => {
    scrollLock.stop();
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => {
      scrollLock.start();
      window.removeEventListener("keydown", k);
    };
  }, [onClose]);
  return (
    <motion.div
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 sm:p-10"
      initial={{ backgroundColor: "rgba(7,2,4,0)" }}
      animate={{ backgroundColor: "rgba(7,2,4,0.9)" }}
      exit={{ backgroundColor: "rgba(7,2,4,0)" }}
      onClick={onClose}
      role="dialog"
      aria-modal
      aria-label={m.title}
    >
      <div
        className="glass relative grid max-h-[92svh] w-full max-w-5xl overflow-y-auto rounded-3xl md:grid-cols-[1.1fr_1fr] md:overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <motion.div layoutId={`mem-img-${m.id}`} className="relative flex items-center justify-center bg-ink/60">
          <Image
            src={m.photo.src}
            alt={m.photo.alt}
            width={m.photo.width}
            height={m.photo.height}
            sizes="(max-width: 768px) 100vw, 55vw"
            className="h-auto max-h-[60svh] w-full object-contain md:max-h-[88svh]"
            priority
          />
        </motion.div>
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0, transition: { delay: 0.35, duration: 0.9, ease } }}
          exit={{ opacity: 0 }}
          className="flex flex-col justify-center p-7 sm:p-10 md:overflow-y-auto"
        >
          <p className="text-[11px] uppercase tracking-[0.35em] text-champagne">{m.date}</p>
          <h3 className="mt-3 font-display text-4xl leading-tight text-cream sm:text-5xl">{m.title}</h3>
          <p className="mt-3 font-display text-xl italic text-blush/90">{m.caption}</p>
          {m.story && <p className="mt-6 whitespace-pre-line font-display text-lg leading-relaxed text-cream/80">{m.story}</p>}
        </motion.div>
        <button onClick={onClose} aria-label="Close memory" className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full bg-ink/70 text-cream transition hover:text-champagne">
          <X className="h-5 w-5" />
        </button>
      </div>
    </motion.div>
  );
}

export default function Timeline() {
  const [open, setOpen] = useState<Memory | null>(null);
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 70%", "end 60%"] });
  const line = useSpring(scrollYProgress, { stiffness: 80, damping: 25 });

  return (
    <section data-zone="timeline" className="relative px-5 py-32 sm:px-8">
      <SectionHeading eyebrow={t.eyebrow} heading={t.heading} intro={t.intro} />
      <ol ref={ref} className="relative mx-auto flex max-w-5xl flex-col gap-16 md:gap-6">
        <div aria-hidden className="absolute bottom-0 left-1/2 top-0 hidden w-px -translate-x-1/2 bg-cream/10 md:block">
          <motion.div style={{ scaleY: line }} className="h-full w-full origin-top bg-gradient-to-b from-champagne via-rose to-crimson shadow-[0_0_14px_rgba(231,197,143,.7)]" />
        </div>
        {t.memories.map((m, i) => (
          <MemoryCard key={m.id} m={m} i={i} onOpen={() => setOpen(m)} />
        ))}
      </ol>
      <AnimatePresence>{open && <MemoryView m={open} onClose={() => setOpen(null)} />}</AnimatePresence>
    </section>
  );
}

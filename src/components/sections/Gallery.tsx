"use client";
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { loveStory, type GalleryItem } from "@/content/loveStory";
import SectionHeading from "../ui/SectionHeading";
import { scrollLock } from "../ui/SmoothScroll";

const g = loveStory.gallery;
const ease = [0.2, 0.8, 0.2, 1] as const;

function Polaroid({ p, i, onOpen }: { p: GalleryItem; i: number; onOpen: () => void }) {
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [8, -8]), { stiffness: 150, damping: 15 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-10, 10]), { stiffness: 150, damping: 15 });
  const tilt = ((i * 37) % 7) - 3; // a gentle hand-placed look
  return (
    <motion.figure
      layout
      initial={{ opacity: 0, y: 50, rotate: tilt * 2 }}
      whileInView={{ opacity: 1, y: 0, rotate: tilt * 0.6 }}
      exit={{ opacity: 0, scale: 0.9 }}
      viewport={{ once: true, margin: "-8%" }}
      transition={{ duration: 1.1, ease, delay: (i % 3) * 0.08 }}
      className="mb-6 break-inside-avoid sm:mb-8"
      style={{ perspective: 900 }}
    >
      <motion.button
        onClick={onOpen}
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          mx.set((e.clientX - r.left) / r.width - 0.5);
          my.set((e.clientY - r.top) / r.height - 0.5);
        }}
        onPointerLeave={() => (mx.set(0), my.set(0))}
        style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }}
        className="group relative block w-full rounded-[4px] bg-[#f6efe4] p-3 pb-14 text-left shadow-[0_30px_60px_-20px_rgba(0,0,0,.85),0_0_0_1px_rgba(231,197,143,.25)] transition-shadow hover:shadow-[0_40px_80px_-20px_rgba(0,0,0,.9),0_0_50px_-10px_rgba(232,121,138,.5)]"
      >
        <div className="relative overflow-hidden rounded-[2px] bg-ink">
          <Image
            src={p.src}
            alt={p.alt}
            width={p.width}
            height={p.height}
            sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 30vw"
            loading="lazy"
            className="h-auto w-full transition duration-[1.4s] group-hover:scale-[1.03]"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/0 to-white/15 opacity-0 transition group-hover:opacity-100" />
        </div>
        <figcaption className="absolute inset-x-4 bottom-3 flex items-end justify-between gap-2" style={{ transform: "translateZ(20px)" }}>
          <span className="font-script text-2xl leading-none text-[#6b1424]">{p.caption}</span>
          {p.date && <span className="shrink-0 text-[10px] uppercase tracking-[0.2em] text-[#8a6a52]">{p.date}</span>}
        </figcaption>
      </motion.button>
    </motion.figure>
  );
}

function Lightbox({ items, index, setIndex, onClose }: { items: GalleryItem[]; index: number; setIndex: (i: number) => void; onClose: () => void }) {
  const p = items[index];
  const [dir, setDir] = useState(0);
  const go = useCallback(
    (d: number) => {
      setDir(d);
      setIndex((index + d + items.length) % items.length);
    },
    [index, items.length, setIndex],
  );
  useEffect(() => {
    scrollLock.stop();
    return () => scrollLock.start();
  }, []);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [go, onClose]);

  return (
    <motion.div
      className="fixed inset-0 z-[70] flex flex-col items-center justify-center bg-ink/95 px-3 py-16 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      role="dialog"
      aria-modal
      aria-label="Photo viewer"
    >
      <div className="relative flex h-full w-full max-w-6xl items-center justify-center" onClick={(e) => e.stopPropagation()}>
        <AnimatePresence initial={false} custom={dir} mode="popLayout">
          <motion.div
            key={p.id}
            custom={dir}
            initial={{ opacity: 0, x: dir * 120, scale: dir === 0 ? 0.82 : 0.96, filter: "blur(10px)" }}
            animate={{ opacity: 1, x: 0, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, x: dir * -120, scale: 0.96 }}
            transition={{ duration: 0.7, ease }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.6}
            onDragEnd={(_, info) => {
              if (info.offset.x < -70) go(1);
              else if (info.offset.x > 70) go(-1);
            }}
            className="relative flex h-full w-full touch-pan-y items-center justify-center"
          >
            <Image
              src={p.src}
              alt={p.alt}
              width={p.width}
              height={p.height}
              sizes="100vw"
              priority
              draggable={false}
              className="h-auto max-h-[78svh] w-auto max-w-full rounded-md object-contain shadow-[0_40px_120px_-20px_rgba(0,0,0,1)]"
            />
          </motion.div>
        </AnimatePresence>
        <button onClick={() => go(-1)} aria-label="Previous photo" className="glass absolute left-1 grid h-12 w-12 place-items-center rounded-full text-cream sm:left-4">
          <ChevronLeft />
        </button>
        <button onClick={() => go(1)} aria-label="Next photo" className="glass absolute right-1 grid h-12 w-12 place-items-center rounded-full text-cream sm:right-4">
          <ChevronRight />
        </button>
      </div>
      <motion.div key={`cap-${p.id}`} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0, transition: { delay: 0.3, duration: 0.8 } }} className="mt-4 text-center" onClick={(e) => e.stopPropagation()}>
        <p className="font-script text-4xl text-blush">{p.caption}</p>
        <p className="mt-1 text-[11px] uppercase tracking-[0.3em] text-champagne/70">
          {[p.date, p.category, `${index + 1} / ${items.length}`].filter(Boolean).join("  ·  ")}
        </p>
      </motion.div>
      <button onClick={onClose} aria-label="Close" className="glass absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full text-cream">
        <X className="h-5 w-5" />
      </button>
    </motion.div>
  );
}

export default function Gallery() {
  const [cat, setCat] = useState("All");
  const [index, setIndex] = useState<number | null>(null);
  const items = useMemo(() => (cat === "All" ? g.photos : g.photos.filter((p) => p.category === cat)), [cat]);
  const close = useCallback(() => setIndex(null), []);
  const setIdx = useCallback((i: number) => setIndex(i), []);

  return (
    <section data-zone="gallery" className="relative px-5 py-32 sm:px-8">
      <SectionHeading eyebrow={g.eyebrow} heading={g.heading} intro={g.intro} />
      <div className="mb-12 flex flex-wrap justify-center gap-2" role="tablist" aria-label="Photo categories">
        {["All", ...g.categories].map((c) => (
          <button
            key={c}
            role="tab"
            aria-selected={cat === c}
            onClick={() => setCat(c)}
            className={`relative rounded-full px-5 py-2 text-xs uppercase tracking-[0.25em] transition ${cat === c ? "text-ink" : "text-cream/70 hover:text-cream"}`}
          >
            {cat === c && <motion.span layoutId="cat-pill" className="absolute inset-0 rounded-full bg-champagne" transition={{ type: "spring", stiffness: 300, damping: 30 }} />}
            <span className="relative">{c}</span>
          </button>
        ))}
      </div>
      <motion.div layout className="mx-auto max-w-6xl columns-1 gap-6 sm:columns-2 sm:gap-8 lg:columns-3">
        <AnimatePresence mode="popLayout">
          {items.map((p, i) => (
            <Polaroid key={p.id} p={p} i={i} onOpen={() => setIndex(i)} />
          ))}
        </AnimatePresence>
      </motion.div>
      <AnimatePresence>{index !== null && <Lightbox items={items} index={index} setIndex={setIdx} onClose={close} />}</AnimatePresence>
    </section>
  );
}

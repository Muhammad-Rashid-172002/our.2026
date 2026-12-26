"use client";
import { AnimatePresence, motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { useState } from "react";
import { loveStory } from "@/content/loveStory";
import { sfx } from "@/lib/audio";
import { experience } from "@/lib/store";

const r = loveStory.roseGarden;
const ease = [0.2, 0.8, 0.2, 1] as const;

export default function RoseGardenSection() {
  const [n, setN] = useState(-1);
  const words = r.message.split(" ");
  return (
    <section data-zone="roses" className="relative flex min-h-[140svh] items-center justify-center px-6 py-32">
      <div className="scrim mx-auto max-w-4xl px-2 py-12 text-center">
        <p className="mb-8 text-[11px] uppercase tracking-[0.45em] text-champagne/80">{r.eyebrow}</p>
        <p className="font-display text-[clamp(2.1rem,5.5vw,4.4rem)] font-medium leading-[1.15] text-cream">
          {words.map((w, i) => (
            <motion.span
              key={i}
              className="mr-[0.25em] inline-block"
              initial={{ opacity: 0, y: 24, filter: "blur(10px)" }}
              whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              viewport={{ once: true, margin: "-20%" }}
              transition={{ duration: 1.1, delay: i * 0.07, ease }}
            >
              {/beautiful/i.test(w) ? <em className="text-gold-gradient not-italic">{w}</em> : w}
            </motion.span>
          ))}
        </p>
        <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: 1.6, duration: 1 }} className="mt-14">
          <button
            onClick={() => {
              setN((v) => v + 1);
              experience.set((s) => ({ roseBloom: s.roseBloom + 1 }));
              experience.gust();
              sfx(loveStory.music.sfx.chime, 0.35);
            }}
            className="btn-glow inline-flex items-center gap-3 rounded-full px-8 py-4 font-display text-xl text-cream"
          >
            <Sparkles className="h-5 w-5 text-champagne" aria-hidden />
            {r.button}
          </button>
        </motion.div>
        <div className="relative mt-10 min-h-[8rem]" aria-live="polite">
          <AnimatePresence mode="wait">
            {n >= 0 && (
              <motion.div
                key={n}
                initial={{ opacity: 0, scale: 0.85, rotate: -2, filter: "blur(12px)" }}
                animate={{ opacity: 1, scale: 1, rotate: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -20, filter: "blur(8px)" }}
                transition={{ duration: 1.1, ease }}
                className="glass mx-auto max-w-xl rounded-2xl px-8 py-7"
              >
                <svg viewBox="0 0 24 24" className="mx-auto mb-3 h-6 w-6 text-rose" aria-hidden>
                  <path fill="currentColor" d="M12 21s-7.5-4.6-9.6-9.1C.9 8.6 3 5 6.5 5c2 0 3.4 1.1 4.2 2.4h2.6C14.1 6.1 15.5 5 17.5 5 21 5 23.1 8.6 21.6 11.9 19.5 16.4 12 21 12 21z" />
                </svg>
                <p className="font-script text-3xl leading-snug text-blush sm:text-4xl">{r.revealMessages[n % r.revealMessages.length]}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

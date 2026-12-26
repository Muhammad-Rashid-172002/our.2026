"use client";
import { AnimatePresence, motion } from "framer-motion";
import { Music2, Pause, Volume2 } from "lucide-react";
import { useState } from "react";
import { music } from "@/lib/audio";
import { useExperience } from "@/lib/store";
import { loveStory } from "@/content/loveStory";

export default function MusicControl() {
  const on = useExperience((s) => s.musicOn);
  const entered = useExperience((s) => s.entered);
  const [open, setOpen] = useState(false);
  const [vol, setVol] = useState<number>(loveStory.music.volume);
  if (!entered) return null;
  return (
    <div
      className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-50 flex items-center gap-2"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <AnimatePresence>
        {open && (
          <motion.label
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 12 }}
            className="glass flex items-center gap-2 rounded-full px-3 py-2"
          >
            <Volume2 className="h-4 w-4 text-champagne" aria-hidden />
            <span className="sr-only">Volume</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={vol}
              onChange={(e) => {
                const v = Number(e.target.value);
                setVol(v);
                music.setVolume(v);
              }}
              className="w-24 accent-[#d4a75f]"
            />
          </motion.label>
        )}
      </AnimatePresence>
      <button
        onClick={() => {
          music.toggle();
          setOpen((o) => !o);
        }}
        aria-label={on ? "Pause music" : "Play music"}
        className="glass relative grid h-12 w-12 place-items-center rounded-full text-champagne transition hover:scale-105"
      >
        {!on && <span className="absolute inset-0 animate-ping rounded-full border border-champagne/40" />}
        {on ? <Pause className="h-5 w-5" /> : <Music2 className="h-5 w-5" />}
        {on && (
          <span aria-hidden className="absolute -top-1 -right-1 flex gap-[2px]">
            {[0, 1, 2].map((i) => (
              <motion.span
                key={i}
                className="w-[2px] rounded bg-rose"
                animate={{ height: [4, 10, 5, 8, 4] }}
                transition={{ repeat: Infinity, duration: 1.1 + i * 0.2 }}
              />
            ))}
          </span>
        )}
      </button>
      <AnimatePresence>
        {!on && !open && (
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="pointer-events-none absolute -top-8 right-0 whitespace-nowrap font-display text-sm italic text-champagne/80"
          >
            Tap for music
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  );
}

"use client";
import { AnimatePresence, motion } from "framer-motion";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { loveStory } from "@/content/loveStory";
import { Pause, Volume2 } from "lucide-react";
import { music, sfx } from "@/lib/audio";
import { LetterReader, unlockSpeech, voiceSupported } from "@/lib/voice";
import SectionHeading from "../ui/SectionHeading";

const Envelope3D = dynamic(() => import("../three/Envelope3D"), { ssr: false });
const l = loveStory.letter;

function Parchment({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const paras = l.body.split(/\n\s*\n/);
  const spoken = [...paras, `${l.signature} — ${loveStory.names.me}`];
  const reader = useRef<LetterReader | null>(null);
  const [voice, setVoice] = useState<"idle" | "playing" | "paused">("idle");
  const [active, setActive] = useState(-2);
  const canSpeak = !!l.voice.src || voiceSupported();

  const play = useCallback(() => {
    reader.current?.stop();
    reader.current = new LetterReader(spoken, l.voice.src, {
      onParagraph: (i) => {
        setActive(i);
        ref.current?.querySelector(`[data-idx="${i}"]`)?.scrollIntoView({ behavior: "smooth", block: "center" });
      },
      onEnd: () => {
        setVoice("idle");
        setActive(-2);
        music.duck(false);
      },
    });
    setVoice("playing");
    music.duck(true);
    reader.current.start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [revealed, setRevealed] = useState(false);
  const [reduce, setReduce] = useState(false);

  useEffect(() => {
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setReduce(rm);
    const timer = l.voice.autoplay && canSpeak ? setTimeout(play, rm ? 300 : 1400) : undefined;
    const done = setTimeout(() => setRevealed(true), rm ? 0 : 1000 + spoken.length * 550 + 1600);
    return () => {
      clearTimeout(timer);
      clearTimeout(done);
      reader.current?.stop();
      music.duck(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // each paragraph fades in once; while reading, the others dim softly
  const pAnim = (i: number) => ({
    initial: reduce ? false : { opacity: 0, y: 14, filter: "blur(6px)" },
    animate: { opacity: active >= 0 && active !== i ? 0.55 : 1, y: 0, filter: "blur(0px)" },
    transition: { duration: revealed ? 0.7 : 1.4, delay: revealed || reduce ? 0 : 0.5 + i * 0.55, ease: "easeOut" as const },
  });

  const toggle = () => {
    if (voice === "idle") play();
    else if (voice === "playing") {
      reader.current?.pause();
      setVoice("paused");
    } else {
      reader.current?.resume();
      setVoice("playing");
    }
  };

  const glow = (i: number) =>
    active === i ? "bg-[rgba(196,30,58,0.07)] shadow-[0_0_0_10px_rgba(196,30,58,0.07)] rounded-md" : "";

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.7, y: 80, rotateX: 30 }}
      animate={{ opacity: 1, scale: 1, y: 0, rotateX: 0 }}
      exit={{ opacity: 0, scale: 0.85, y: 60 }}
      transition={{ duration: 1.2, ease: [0.2, 0.8, 0.2, 1] }}
      className="absolute inset-0 z-10 flex items-center justify-center px-3 sm:px-8"
      style={{ perspective: 1200 }}
    >
      <div className="relative w-full max-w-2xl">
          {canSpeak && (
          <div className="absolute -top-5 right-3 z-20 sm:right-6">
            <button
              onClick={toggle}
              className="inline-flex items-center gap-2 rounded-full border border-[#7a1424]/30 bg-[#fff8ec] px-4 py-2 text-[11px] uppercase tracking-[0.25em] text-[#7a1424] shadow-[0_8px_24px_-8px_rgba(0,0,0,.6)] backdrop-blur transition hover:bg-[#7a1424] hover:text-[#fff8ec]"
            >
              {voice === "playing" ? <Pause className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
              {voice === "playing" ? l.voice.pause : voice === "paused" ? l.voice.resume : l.voice.listen}
              {voice === "playing" && (
                <span aria-hidden className="ml-1 flex items-end gap-[2px]">
                  {[0, 1, 2].map((i) => (
                    <motion.span key={i} className="w-[2px] rounded bg-current" animate={{ height: [3, 9, 4, 7, 3] }} transition={{ repeat: Infinity, duration: 0.9 + i * 0.2 }} />
                  ))}
                </span>
              )}
            </button>
          </div>
        )}
      <div
        ref={ref}
        data-lenis-prevent
        className="relative max-h-[74svh] w-full max-w-2xl overflow-y-auto rounded-sm px-7 py-10 text-[#3b0d16] shadow-[0_50px_120px_-30px_rgba(0,0,0,.95),0_0_80px_-20px_rgba(255,170,90,.45)] sm:px-14 sm:py-14"
        style={{
          background:
            "radial-gradient(120% 80% at 50% 0%, #fffaf0 0%, #f6ead6 55%, #ead8bb 100%), repeating-linear-gradient(0deg, transparent 0 31px, rgba(150,40,50,.08) 31px 32px)",
          backgroundBlendMode: "multiply",
        }}
      >
        {paras.map((p, i) => (
          <motion.p
            key={i}
            data-idx={i}
            {...pAnim(i)}
            className={`whitespace-pre-line transition-[background-color,box-shadow] duration-700 ${glow(i)} ${i === 0 ? "mb-6 font-script text-5xl text-[#7a1424]" : "mb-5 font-display text-xl leading-[1.7] sm:text-[1.35rem]"}`}
          >
            {p}
          </motion.p>
        ))}
        <motion.p
          data-idx={paras.length}
          {...pAnim(paras.length)}
          className={`mt-8 text-right font-script text-4xl text-[#7a1424] transition-[background-color,box-shadow] duration-700 ${glow(paras.length)}`}
        >
          {l.signature}
          <span className="mt-1 block font-display text-base italic text-[#7a1424]/70">— {loveStory.names.me}</span>
        </motion.p>
        <button onClick={onClose} className="mx-auto mt-10 block text-[11px] uppercase tracking-[0.35em] text-[#7a1424]/70 underline-offset-4 hover:underline">
          Fold the letter
        </button>
      </div>
      </div>
    </motion.div>
  );
}

/** CSS envelope shown only if WebGL is unavailable. */
function FlatEnvelope({ onOpen }: { onOpen: () => void }) {
  return (
    <button onClick={onOpen} aria-label="Open the envelope" className="absolute left-1/2 top-1/2 h-48 w-72 -translate-x-1/2 -translate-y-1/2 rounded-md bg-[#efe2cc] shadow-[0_40px_80px_-20px_rgba(0,0,0,.9)]">
      <span className="absolute inset-x-0 top-0 h-1/2 origin-top bg-[#e6d4b6] [clip-path:polygon(0_0,100%_0,50%_100%)]" />
      <span className="absolute left-1/2 top-[45%] grid h-12 w-12 -translate-x-1/2 place-items-center rounded-full bg-crimson text-champagne">♥</span>
    </button>
  );
}

export default function LoveLetter({ lowPower, webgl }: { lowPower: boolean; webgl: boolean }) {
  const stage = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [open, setOpen] = useState(false);
  const [reading, setReading] = useState(false);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    // mount the WebGL scene only near the viewport, unmount when far away (frees GPU memory)
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: "60% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const doOpen = useCallback(() => {
    unlockSpeech(); // iPhone: speech must begin from a tap
    if (open) return setReading(true);
    setOpen(true);
    sfx(loveStory.music.sfx.envelope, 0.6);
    if (!webgl) setReading(true);
  }, [open, webgl]);
  const opened = useCallback(() => setReading(true), []);

  return (
    <section data-zone="letter" className="relative px-4 py-32 sm:px-8">
      <SectionHeading eyebrow={l.eyebrow} heading={l.heading} />
      <div ref={stage} className="relative mx-auto h-[78svh] max-w-6xl overflow-hidden rounded-[2rem] border border-champagne/15 shadow-[0_60px_140px_-40px_rgba(0,0,0,1)]">
        {webgl ? inView && <Envelope3D open={open} onOpen={doOpen} onOpened={opened} lowPower={lowPower} /> : <FlatEnvelope onOpen={doOpen} />}
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_60%_at_50%_45%,transparent,rgba(7,2,4,.65))]" />
        <AnimatePresence>
          {!open && (
            <motion.p
              exit={{ opacity: 0 }}
              className="pointer-events-none absolute bottom-8 left-0 right-0 text-center font-display text-lg italic text-champagne/85"
            >
              <motion.span animate={{ opacity: [0.5, 1, 0.5] }} transition={{ repeat: Infinity, duration: 2.4 }}>
                {l.hint}
              </motion.span>
            </motion.p>
          )}
        </AnimatePresence>
        <AnimatePresence>{reading && <Parchment onClose={() => setReading(false)} />}</AnimatePresence>
        {open && !reading && (
          <button onClick={() => (unlockSpeech(), setReading(true))} className="glass absolute bottom-6 left-1/2 -translate-x-1/2 rounded-full px-6 py-3 font-display text-lg text-cream">
            Read the letter again
          </button>
        )}
      </div>
    </section>
  );
}

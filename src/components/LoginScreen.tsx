"use client";
import { AnimatePresence, motion, useAnimationControls } from "framer-motion";
import { Eye, EyeOff, Heart, Lock, User } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { loveStory } from "@/content/loveStory";

const c = loveStory.login;
const ease = [0.2, 0.8, 0.2, 1] as const;

/** Petals + golden sparks drifting behind the card (pure CSS, very light). */
function Atmosphere() {
  const petals = useMemo(
    () =>
      Array.from({ length: 26 }, (_, i) => ({
        left: (i * 37) % 100,
        delay: -((i * 1.7) % 14),
        dur: 11 + ((i * 3) % 9),
        size: 10 + ((i * 7) % 14),
        drift: ((i % 5) - 2) * 40,
        spark: i % 3 === 0,
      })),
    [],
  );
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(80%_60%_at_50%_35%,#5a0d1e_0%,#200409_55%,#070204_100%)]" />
      <motion.div
        className="absolute left-1/2 top-[38%] h-[46rem] w-[46rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(232,121,138,.22),rgba(212,167,95,.08)_45%,transparent_70%)] blur-2xl"
        animate={{ scale: [1, 1.08, 1], opacity: [0.8, 1, 0.8] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
      />
      {petals.map((p, i) =>
        p.spark ? (
          <span
            key={i}
            className="login-fall absolute top-[-5%] rounded-full bg-champagne shadow-[0_0_10px_3px_rgba(231,197,143,.7)]"
            style={{ left: `${p.left}%`, width: 3, height: 3, animationDelay: `${p.delay}s`, animationDuration: `${p.dur + 4}s`, ["--drift" as string]: `${p.drift}px` }}
          />
        ) : (
          <span
            key={i}
            className="login-fall absolute top-[-5%] rounded-[60%_0_60%_0] bg-gradient-to-br from-[#d21f3f] to-[#6d0a1c] opacity-80"
            style={{ left: `${p.left}%`, width: p.size, height: p.size * 0.8, animationDelay: `${p.delay}s`, animationDuration: `${p.dur}s`, ["--drift" as string]: `${p.drift}px` }}
          />
        ),
      )}
    </div>
  );
}

export default function LoginScreen() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [state, setState] = useState<"idle" | "loading" | "error" | "ok">("idle");
  const [tries, setTries] = useState(0);
  const card = useAnimationControls();

  useEffect(() => {
    document.body.classList.remove("locked");
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (state === "loading" || state === "ok") return;
    setState("loading");
    try {
      const r = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      if (!r.ok) throw new Error("wrong");
      setState("ok");
      setTimeout(() => window.location.replace("/"), 3300);
    } catch {
      setState("error");
      setTries((t) => t + 1);
      card.start({ x: [0, -14, 12, -9, 7, -3, 0], transition: { duration: 0.6 } });
    }
  };

  return (
    <main className="relative flex min-h-[100svh] items-center justify-center px-5 py-12">
      <Atmosphere />
      <AnimatePresence mode="wait">
        {state !== "ok" ? (
          <motion.div
            key="card"
            initial={{ opacity: 0, y: 40, scale: 0.96, filter: "blur(10px)" }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, scale: 1.08, filter: "blur(16px)" }}
            transition={{ duration: 1.3, ease }}
            className="relative w-full max-w-md"
          >
            <motion.div animate={card} className="glass relative overflow-hidden rounded-[2rem] px-7 pb-9 pt-12 sm:px-10">
              <div aria-hidden className="absolute -top-24 left-1/2 h-48 w-48 -translate-x-1/2 rounded-full bg-crimson/40 blur-3xl" />
              <motion.div
                className="relative mx-auto mb-6 grid h-16 w-16 place-items-center rounded-full border border-champagne/40 bg-[radial-gradient(circle_at_30%_30%,#e0334f,#6d0a1c)] shadow-[0_0_40px_rgba(232,121,138,.6)]"
                animate={{ scale: [1, 1.12, 1, 1.08, 1] }}
                transition={{ duration: 1.6, repeat: Infinity, repeatDelay: 0.6 }}
              >
                <Heart className="h-7 w-7 fill-cream text-cream" />
              </motion.div>
              <p className="relative text-center text-[10px] uppercase tracking-[0.45em] text-champagne/80">{c.eyebrow}</p>
              <h1 className="relative mt-3 text-center font-script text-6xl leading-tight text-gold-gradient">{c.title}</h1>
              <p className="relative mx-auto mt-3 max-w-xs text-center font-display text-lg italic leading-snug text-blush/85">{c.subtitle}</p>

              <form onSubmit={submit} className="relative mt-8 space-y-4">
                <label className="block">
                  <span className="mb-1.5 block text-[10px] uppercase tracking-[0.35em] text-cream/60">{c.usernameLabel}</span>
                  <span className="flex items-center gap-3 rounded-2xl border border-champagne/25 bg-ink/50 px-4 py-3.5 transition focus-within:border-champagne/70 focus-within:shadow-[0_0_24px_-6px_rgba(231,197,143,.6)]">
                    <User className="h-4 w-4 shrink-0 text-champagne/70" aria-hidden />
                    <input
                      value={username}
                      onChange={(e) => (setUsername(e.target.value), state === "error" && setState("idle"))}
                      autoComplete="username"
                      autoCapitalize="none"
                      spellCheck={false}
                      required
                      className="w-full bg-transparent font-display text-xl text-cream outline-none placeholder:text-cream/30"
                      placeholder="…"
                    />
                  </span>
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-[10px] uppercase tracking-[0.35em] text-cream/60">{c.passwordLabel}</span>
                  <span className="flex items-center gap-3 rounded-2xl border border-champagne/25 bg-ink/50 px-4 py-3.5 transition focus-within:border-champagne/70 focus-within:shadow-[0_0_24px_-6px_rgba(231,197,143,.6)]">
                    <Lock className="h-4 w-4 shrink-0 text-champagne/70" aria-hidden />
                    <input
                      type={show ? "text" : "password"}
                      value={password}
                      onChange={(e) => (setPassword(e.target.value), state === "error" && setState("idle"))}
                      autoComplete="current-password"
                      autoCapitalize="none"
                      required
                      className="w-full bg-transparent font-display text-xl text-cream outline-none placeholder:text-cream/30"
                      placeholder="♥ ♥ ♥"
                    />
                    <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Hide password" : "Show password"} className="text-cream/50 hover:text-champagne">
                      {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </span>
                </label>

                <div className="min-h-[1.5rem] text-center" aria-live="polite">
                  <AnimatePresence>
                    {state === "error" && (
                      <motion.p initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="font-display text-base italic text-rose">
                        {c.error}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>

                <button type="submit" disabled={state === "loading"} className="btn-glow w-full rounded-full py-4 font-display text-xl text-cream disabled:opacity-70">
                  {state === "loading" ? "…" : c.button}
                </button>
                <AnimatePresence>
                  {tries >= 2 && c.hint && (
                    <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center font-display text-sm italic text-champagne/70">
                      {c.hint}
                    </motion.p>
                  )}
                </AnimatePresence>
              </form>
            </motion.div>
            <p className="mt-6 text-center font-script text-2xl text-cream/50">
              {loveStory.names.me} ♥ {loveStory.names.wife}
            </p>
          </motion.div>
        ) : (
          <motion.div key="welcome" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.2, ease }} className="relative text-center">
            <motion.div animate={{ scale: [1, 1.25, 1] }} transition={{ duration: 1.1, repeat: Infinity }} className="mx-auto mb-6 w-fit">
              <Heart className="h-16 w-16 fill-crimson text-crimson drop-shadow-[0_0_30px_rgba(232,121,138,.9)]" />
            </motion.div>
            <p className="font-script text-5xl text-gold-gradient sm:text-6xl">{c.welcome}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}

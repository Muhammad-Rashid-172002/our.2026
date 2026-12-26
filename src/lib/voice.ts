"use client";
/**
 * Reads the love letter aloud.
 * 1) If loveStory.letter.voice.src is set → plays that recording (e.g. your own voice).
 * 2) Otherwise → the browser's speech engine with the most natural voice available
 *    (Siri / Google / Microsoft "Natural" voices are picked first).
 */

const PREFERRED = [
  /natural/i, // Microsoft Edge neural voices (Aria, Jenny, Sonia…)
  /premium|enhanced/i, // Apple high-quality voices
  /samantha|ava|allison|serena|karen|moira|tessa|kate/i, // Apple female voices
  /google uk english female|google us english/i,
  /female|woman|zira|hazel|susan|libby|sonia|aria|jenny/i,
];

let cachedVoice: SpeechSynthesisVoice | null = null;

function loadVoices(): Promise<SpeechSynthesisVoice[]> {
  return new Promise((resolve) => {
    const s = window.speechSynthesis;
    const v = s.getVoices();
    if (v.length) return resolve(v);
    const t = setTimeout(() => resolve(s.getVoices()), 1500);
    s.addEventListener("voiceschanged", () => (clearTimeout(t), resolve(s.getVoices())), { once: true });
  });
}

async function bestVoice() {
  if (cachedVoice) return cachedVoice;
  const voices = (await loadVoices()).filter((v) => v.lang.toLowerCase().startsWith("en"));
  for (const re of PREFERRED) {
    const v = voices.find((x) => re.test(x.name));
    if (v) return (cachedVoice = v);
  }
  return (cachedVoice = voices.find((v) => v.lang.startsWith("en-GB")) ?? voices[0] ?? null);
}

export const voiceSupported = () => typeof window !== "undefined" && "speechSynthesis" in window;

/** Call inside a click (iPhone only allows speech that starts from a tap). */
export function unlockSpeech() {
  if (!voiceSupported()) return;
  const u = new SpeechSynthesisUtterance(" ");
  u.volume = 0;
  window.speechSynthesis.speak(u);
}

type Handlers = { onParagraph: (i: number) => void; onEnd: () => void };

export class LetterReader {
  private audio: HTMLAudioElement | null = null;
  private stopped = false;
  private paused = false;
  constructor(private paragraphs: string[], private src: string, private h: Handlers) {}

  async start() {
    this.stopped = false;
    this.paused = false;
    if (this.src) {
      this.audio = new Audio(this.src);
      this.audio.onended = () => this.h.onEnd();
      this.h.onParagraph(-1);
      await this.audio.play().catch(() => this.h.onEnd());
      return;
    }
    if (!voiceSupported()) return this.h.onEnd();
    const synth = window.speechSynthesis;
    synth.cancel();
    const voice = await bestVoice();
    this.paragraphs.forEach((text, i) => {
      // speak paragraph by paragraph so the current one can glow on the page
      const u = new SpeechSynthesisUtterance(text.replace(/[❤️♥]/g, ""));
      if (voice) u.voice = voice;
      u.lang = voice?.lang ?? "en-GB";
      u.rate = 0.86;
      u.pitch = 1.05;
      u.onstart = () => !this.stopped && this.h.onParagraph(i);
      if (i === this.paragraphs.length - 1) u.onend = () => !this.stopped && this.h.onEnd();
      synth.speak(u);
    });
    // Chrome stops long speech after ~15s unless nudged
    const desktopChrome = /Chrome/.test(navigator.userAgent) && !/Android|iPhone|iPad|Edg\//.test(navigator.userAgent);
    if (!desktopChrome) return;
    const keepAlive = setInterval(() => {
      if (this.stopped || !synth.speaking) return clearInterval(keepAlive);
      if (!this.paused) {
        synth.pause();
        synth.resume();
      }
    }, 10000);
  }

  pause() {
    this.paused = true;
    if (this.audio) this.audio.pause();
    else window.speechSynthesis?.pause();
  }

  resume() {
    this.paused = false;
    if (this.audio) this.audio.play().catch(() => {});
    else window.speechSynthesis?.resume();
  }

  stop() {
    this.stopped = true;
    if (this.audio) {
      this.audio.pause();
      this.audio = null;
    } else if (voiceSupported()) window.speechSynthesis.cancel();
  }
}

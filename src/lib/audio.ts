"use client";
import { loveStory } from "@/content/loveStory";
import { experience } from "./store";

/** Background music with smooth fades. Never assumes autoplay works. */
class MusicEngine {
  private el: HTMLAudioElement | null = null;
  private target: number = loveStory.music.volume;
  private raf = 0;

  private ensure() {
    if (typeof window === "undefined") return null;
    if (!this.el) {
      this.el = new Audio(loveStory.music.src);
      this.el.loop = true;
      this.el.preload = "none";
      this.el.volume = 0;
    }
    return this.el;
  }

  private fadeTo(v: number, ms: number, done?: () => void) {
    const el = this.el;
    if (!el) return;
    cancelAnimationFrame(this.raf);
    const from = el.volume;
    const start = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / ms);
      el.volume = Math.min(1, Math.max(0, from + (v - from) * t));
      if (t < 1) this.raf = requestAnimationFrame(step);
      else done?.();
    };
    this.raf = requestAnimationFrame(step);
  }

  async play() {
    const el = this.ensure();
    if (!el) return false;
    try {
      await el.play();
      this.fadeTo(this.target, 2500);
      experience.set({ musicOn: true });
      return true;
    } catch {
      experience.set({ musicOn: false });
      return false;
    }
  }

  pause() {
    if (!this.el) return;
    experience.set({ musicOn: false });
    this.fadeTo(0, 900, () => this.el?.pause());
  }

  toggle() {
    return experience.get().musicOn ? (this.pause(), false) : this.play();
  }

  /** Lower the music softly while the letter is being read. */
  duck(on: boolean) {
    if (!this.el || !experience.get().musicOn) return;
    this.fadeTo(on ? this.target * 0.22 : this.target, 1200);
  }

  setVolume(v: number) {
    this.target = v;
    if (this.el && experience.get().musicOn) this.fadeTo(v, 200);
  }

  get volume() {
    return this.target;
  }
}

export const music = new MusicEngine();

export function sfx(src: string, volume = 0.5) {
  if (typeof window === "undefined" || !experience.get().musicOn) return;
  const a = new Audio(src);
  a.volume = volume;
  a.play().catch(() => {});
}

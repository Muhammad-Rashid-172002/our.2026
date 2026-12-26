"use client";
import { useSyncExternalStore } from "react";

/** Tiny global store shared by the 3D world and the HTML sections. */
export type ExperienceState = {
  entered: boolean; // intro finished
  gust: number; // increments to trigger a petal gust
  finale: boolean; // fireworks / grand finale on
  finaleKey: number; // increments to replay fireworks
  roseBloom: number; // increments on "One More Beautiful Memory"
  musicOn: boolean;
};

let state: ExperienceState = {
  entered: false,
  gust: 0,
  finale: false,
  finaleKey: 0,
  roseBloom: 0,
  musicOn: false,
};
const listeners = new Set<() => void>();

export const experience = {
  get: () => state,
  set(patch: Partial<ExperienceState> | ((s: ExperienceState) => Partial<ExperienceState>)) {
    const p = typeof patch === "function" ? patch(state) : patch;
    state = { ...state, ...p };
    listeners.forEach((l) => l());
  },
  subscribe(l: () => void) {
    listeners.add(l);
    return () => listeners.delete(l);
  },
  gust: () => experience.set((s) => ({ gust: s.gust + 1 })),
};

export function useExperience<T>(selector: (s: ExperienceState) => T): T {
  return useSyncExternalStore(
    experience.subscribe,
    () => selector(state),
    () => selector(state),
  );
}

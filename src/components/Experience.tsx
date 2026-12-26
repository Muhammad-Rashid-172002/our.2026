"use client";
import dynamic from "next/dynamic";
import { Component, type ReactNode, useEffect, useState } from "react";
import { useQuality } from "@/lib/quality";
import { useExperience } from "@/lib/store";
import Intro from "./sections/Intro";
import Hero from "./sections/Hero";
import Timeline from "./sections/Timeline";
import Gallery from "./sections/Gallery";
import RoseGardenSection from "./sections/RoseGardenSection";
import Reasons from "./sections/Reasons";
import LoveLetter from "./sections/LoveLetter";
import Future from "./sections/Future";
import Finale from "./sections/Finale";
import MusicControl from "./ui/MusicControl";
import SmoothScroll from "./ui/SmoothScroll";
import ScrollProgress from "./ui/ScrollProgress";

// The 3D world is code-split and only loaded in the browser.
const World = dynamic(() => import("./three/World"), { ssr: false });

class WorldBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(e: unknown) {
    console.warn("3D world disabled, using fallback:", e);
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

/** Painted background used when WebGL is unavailable (or while 3D loads). */
function StaticBackdrop() {
  return (
    <div aria-hidden className="fixed inset-0 -z-0">
      <div className="absolute inset-0 bg-[radial-gradient(90%_70%_at_50%_30%,#4a0b18_0%,#1a0408_55%,#070204_100%)]" />
      <div className="absolute inset-0 opacity-50 bg-[radial-gradient(40%_30%_at_20%_80%,rgba(212,167,95,.25),transparent),radial-gradient(35%_25%_at_80%_20%,rgba(232,121,138,.25),transparent)]" />
    </div>
  );
}

export default function Experience() {
  const quality = useQuality();
  const entered = useExperience((s) => s.entered);
  const [worldReady, setWorldReady] = useState(false);

  useEffect(() => {
    // let the intro text paint first, then spin up WebGL
    const id = setTimeout(() => setWorldReady(true), 60);
    return () => clearTimeout(id);
  }, []);

  useEffect(() => {
    document.body.classList.toggle("locked", !entered);
  }, [entered]);

  return (
    <>
      <StaticBackdrop />
      {quality && quality.webgl && worldReady && (
        <WorldBoundary fallback={null}>
          <World quality={quality} />
        </WorldBoundary>
      )}
      <SmoothScroll enabled={entered && !quality?.reducedMotion} />
      <Intro />
      <main className="relative z-10">
        <Hero />
        <Timeline />
        <Gallery />
        <RoseGardenSection />
        <Reasons />
        <LoveLetter lowPower={quality?.tier === "low"} webgl={quality?.webgl ?? true} />
        <Future />
        <Finale />
      </main>
      {entered && <ScrollProgress />}
      <MusicControl />
    </>
  );
}

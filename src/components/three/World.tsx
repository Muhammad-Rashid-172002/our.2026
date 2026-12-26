"use client";
import { Canvas } from "@react-three/fiber";
import { AdaptiveDpr, Environment, Lightformer, PerformanceMonitor, Preload } from "@react-three/drei";
import { Bloom, EffectComposer, Noise, Vignette } from "@react-three/postprocessing";
import { Suspense, useState } from "react";
import * as THREE from "three";
import type { Quality } from "@/lib/quality";
import { FloatingPetals, GoldDust } from "./Atmosphere";
import { CameraRig } from "./CameraRig";
import { Fireworks } from "./Fireworks";
import { RoseGarden3D } from "./RoseGarden3D";
import { Candles, DreamSky, Ground, HeartSculpture, MemoryCorridor, MemoryWall } from "./Sculptures";
import { INTRO_SHOT, ZONE } from "./zones";

const BUDGET = {
  high: { roses: 190, petals: 140, dust: 700, clouds: 26, dpr: [1, 1.75] as [number, number], post: true, shadows: true, detail: "high" as const, fw: 260 },
  mid: { roses: 120, petals: 80, dust: 420, clouds: 18, dpr: [1, 1.5] as [number, number], post: true, shadows: false, detail: "high" as const, fw: 200 },
  low: { roses: 70, petals: 45, dust: 220, clouds: 12, dpr: [0.75, 1.25] as [number, number], post: false, shadows: false, detail: "low" as const, fw: 140 },
};

export default function World({ quality }: { quality: Quality }) {
  const [tier, setTier] = useState(quality.tier);
  const b = BUDGET[tier];
  const rm = quality.reducedMotion;

  return (
    <Canvas
      className="!fixed inset-0 !h-[100lvh] !w-screen"
      style={{ pointerEvents: "none" }}
      dpr={b.dpr}
      shadows={b.shadows}
      gl={{ antialias: !b.post, powerPreference: "high-performance", alpha: false }}
      camera={{ fov: 42, near: 0.1, far: 140, position: INTRO_SHOT.pos }}
      onCreated={({ gl, scene }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
        scene.background = new THREE.Color(INTRO_SHOT.fog);
        scene.fog = new THREE.FogExp2(INTRO_SHOT.fog, INTRO_SHOT.fogDensity);
      }}
    >
      <PerformanceMonitor
        onDecline={() => setTier((t) => (t === "high" ? "mid" : "low"))}
        flipflops={2}
        onFallback={() => setTier("low")}
      />
      <AdaptiveDpr pixelated={false} />

      {/* lighting: soft fill, warm key that follows the camera, cool rim */}
      <hemisphereLight args={["#ffd6c2", "#1a0207", 0.35]} />
      <ambientLight intensity={0.12} color="#ff9fae" />
      <directionalLight
        name="keyLight"
        intensity={2}
        color="#ffb98a"
        castShadow={b.shadows}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
        shadow-bias={-0.0004}
      />
      {/* studio-style reflections without downloading any HDR file */}
      <Environment resolution={64} frames={1}>
        <Lightformer form="rect" intensity={2} color="#ffcfa8" position={[0, 5, -6]} scale={[10, 3, 1]} />
        <Lightformer form="ring" intensity={3} color="#ff6a7d" position={[-5, 2, 3]} scale={3} />
        <Lightformer form="rect" intensity={1.2} color="#ffe6c8" position={[5, 1, 2]} scale={[2, 6, 1]} />
      </Environment>

      <Suspense fallback={null}>
        <Ground />
        <RoseGarden3D count={b.roses} detail={b.detail} shadows={b.shadows} />
        <HeartSculpture position={ZONE.heart} scale={1.05} />
        <MemoryCorridor />
        <MemoryWall />
        <Candles position={ZONE.candles} />
        <DreamSky count={b.clouds} />
        <HeartSculpture position={ZONE.finaleHeart} scale={2.2} halo={420} />
        <Fireworks perBurst={b.fw} />
        <FloatingPetals count={rm ? Math.floor(b.petals / 3) : b.petals} />
        <GoldDust count={rm ? Math.floor(b.dust / 2) : b.dust} />
        <Preload all />
      </Suspense>

      <CameraRig reducedMotion={rm} mobile={quality.mobile} />

      {b.post && (
        <EffectComposer multisampling={0}>
          <Bloom mipmapBlur intensity={0.85} luminanceThreshold={0.62} luminanceSmoothing={0.25} radius={0.75} />
          <Noise opacity={0.035} premultiply />
          <Vignette offset={0.25} darkness={0.75} />
        </EffectComposer>
      )}
    </Canvas>
  );
}

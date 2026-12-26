"use client";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { experience } from "@/lib/store";
import { INTRO_SHOT, SHOTS, type Shot } from "./zones";

const smooth = (x: number) => x * x * (3 - 2 * x);

/**
 * Drives the camera through the world from the page scroll position.
 * Each [data-zone] section is anchored to a shot; between anchors the camera
 * glides with eased interpolation, then is damped for a filmic feel.
 */
export function CameraRig({ reducedMotion, mobile }: { reducedMotion: boolean; mobile: boolean }) {
  const { camera, scene, size } = useThree();
  const anchors = useRef<number[]>([]);
  const pointer = useRef(new THREE.Vector2());
  const tmp = useMemo(
    () => ({
      pos: new THREE.Vector3(),
      look: new THREE.Vector3(),
      curLook: new THREE.Vector3(...INTRO_SHOT.look),
      a: new THREE.Vector3(),
      b: new THREE.Vector3(),
      fog: new THREE.Color(),
      fa: new THREE.Color(),
      fb: new THREE.Color(),
      key: new THREE.Color(),
    }),
    [],
  );

  useEffect(() => {
    const measure = () => {
      const vh = window.innerHeight;
      anchors.current = Array.from(document.querySelectorAll<HTMLElement>("[data-zone]")).map((el) => {
        const r = el.getBoundingClientRect();
        const top = r.top + window.scrollY;
        // a shot is "reached" when the section top is a little above the fold
        return Math.max(0, top + Math.min(r.height, vh) * 0.5 - vh * 0.5);
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    window.addEventListener("resize", measure);
    const onMove = (e: PointerEvent) => {
      pointer.current.set((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    camera.position.set(...INTRO_SHOT.pos);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("pointermove", onMove);
    };
  }, [camera]);

  const blend = (a: Shot, b: Shot, f: number) => {
    tmp.pos.set(...a.pos).lerp(tmp.b.set(...b.pos), f);
    tmp.look.set(...a.look).lerp(tmp.b.set(...b.look), f);
    tmp.fog.set(a.fog).lerp(tmp.fb.set(b.fog), f);
    tmp.key.set(a.key).lerp(tmp.fb.set(b.key), f);
    return { density: a.fogDensity + (b.fogDensity - a.fogDensity) * f, intensity: a.keyIntensity + (b.keyIntensity - a.keyIntensity) * f };
  };

  useFrame((state, dt) => {
    dt = Math.min(dt, 0.05);
    const t = state.clock.elapsedTime;
    const s = experience.get();
    let extra: { density: number; intensity: number };

    if (!s.entered) {
      // slow dreamy dolly through the garden during the intro
      const drift = reducedMotion ? 0 : Math.min(1, t / 40);
      tmp.pos.set(INTRO_SHOT.pos[0] + Math.sin(t * 0.1) * 0.6, INTRO_SHOT.pos[1] + drift * 0.3, INTRO_SHOT.pos[2] - drift * 4);
      tmp.look.set(...INTRO_SHOT.look);
      tmp.fog.set(INTRO_SHOT.fog);
      tmp.key.set(INTRO_SHOT.key);
      extra = { density: INTRO_SHOT.fogDensity, intensity: INTRO_SHOT.keyIntensity };
    } else {
      const y = window.scrollY;
      const A = anchors.current;
      let i = 0;
      while (i < A.length - 1 && y > A[i + 1]) i++;
      const span = (A[i + 1] ?? A[i] + 1) - A[i];
      const f = i >= A.length - 1 ? 0 : smooth(THREE.MathUtils.clamp((y - A[i]) / Math.max(1, span), 0, 1));
      const a = SHOTS[Math.min(i, SHOTS.length - 1)];
      const b = SHOTS[Math.min(i + 1, SHOTS.length - 1)];
      extra = blend(a, b, f);
    }

    // portrait screens: step back so the scene still frames nicely
    const aspect = size.width / size.height;
    if (aspect < 1) {
      tmp.a.subVectors(tmp.pos, tmp.look).multiplyScalar(1 + (1 - aspect) * 0.55);
      tmp.pos.copy(tmp.look).add(tmp.a);
    }
    if (!reducedMotion) {
      // breathing hand-held drift + subtle pointer parallax
      tmp.pos.x += Math.sin(t * 0.21) * 0.06 + (mobile ? 0 : pointer.current.x * 0.35);
      tmp.pos.y += Math.sin(t * 0.17) * 0.05 - (mobile ? 0 : pointer.current.y * 0.18);
    }
    const k = reducedMotion ? 1 : 1 - Math.exp(-dt * (s.entered ? 2.6 : 1.2));
    camera.position.lerp(tmp.pos, k);
    tmp.curLook.lerp(tmp.look, k);
    camera.lookAt(tmp.curLook);

    const fog = scene.fog as THREE.FogExp2 | null;
    if (fog) {
      fog.color.lerp(tmp.fog, k);
      fog.density += (extra.density - fog.density) * k;
      (scene.background as THREE.Color | null)?.copy(fog.color);
    }
    const key = scene.getObjectByName("keyLight") as THREE.DirectionalLight | undefined;
    if (key) {
      key.color.lerp(tmp.key, k);
      const boost = s.finale ? 1.5 : 1;
      key.intensity += (extra.intensity * boost - key.intensity) * k;
      key.position.set(camera.position.x + 4, camera.position.y + 7, camera.position.z + 3);
      key.target.position.copy(tmp.curLook);
      key.target.updateMatrixWorld();
    }
  });

  return null;
}

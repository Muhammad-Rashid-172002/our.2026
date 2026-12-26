"use client";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { experience } from "@/lib/store";
import { ZONE } from "./zones";

const PALETTE = ["#ffd38a", "#ff5a6e", "#ffe9c9", "#ff9fb0", "#f7b955", "#ffffff"];

/**
 * GPU fireworks: every particle's path is computed in the vertex shader
 * (origin + velocity with drag + gravity), so CPU only writes a burst once.
 */
export function Fireworks({ bursts = 8, perBurst = 260 }: { bursts?: number; perBurst?: number }) {
  const total = bursts * perBurst;
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(total * 3), 3));
    g.setAttribute("aVel", new THREE.BufferAttribute(new Float32Array(total * 3), 3));
    g.setAttribute("aColor", new THREE.BufferAttribute(new Float32Array(total * 3), 3));
    g.setAttribute("aStart", new THREE.BufferAttribute(new Float32Array(total).fill(-100), 1));
    g.setAttribute("aRand", new THREE.BufferAttribute(Float32Array.from({ length: total }, Math.random), 1));
    return g;
  }, [total]);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: { uTime: { value: 0 }, uPixel: { value: 1 } },
        vertexShader: /* glsl */ `
          attribute vec3 aVel; attribute vec3 aColor; attribute float aStart; attribute float aRand;
          uniform float uTime; uniform float uPixel;
          varying vec3 vColor; varying float vAlpha;
          void main(){
            float t = uTime - aStart;
            float life = 2.4 + aRand*0.8;
            float k = 1.1;
            vec3 p = position + aVel * (1.0 - exp(-k*t))/k + vec3(0.0,-1.4,0.0)*t*t*0.5;
            vec4 mv = modelViewMatrix * vec4(p,1.0);
            gl_Position = projectionMatrix * mv;
            float fade = clamp(1.0 - t/life, 0.0, 1.0);
            float flick = 0.65 + 0.35*sin(t*30.0 + aRand*60.0);
            vAlpha = (t < 0.0 ? 0.0 : fade*fade) * mix(1.0, flick, step(0.5, t/life));
            vColor = aColor;
            gl_PointSize = uPixel * (520.0 + aRand*380.0) * (0.35+fade*0.65) / -mv.z;
          }`,
        fragmentShader: /* glsl */ `
          varying vec3 vColor; varying float vAlpha;
          void main(){
            float d = length(gl_PointCoord-0.5);
            float a = smoothstep(0.5,0.0,d);
            gl_FragColor = vec4(vColor*2.2, a*a*vAlpha);
          }`,
      }),
    [],
  );
  useEffect(() => () => (geo.dispose(), mat.dispose()), [geo, mat]);

  const slot = useRef(0);
  const next = useRef(0);
  const finaleKey = useRef(experience.get().finaleKey);
  const intensity = useRef(0); // ramps fireworks up after "Yes, My Love"

  function burst(time: number) {
    const s = slot.current++ % bursts;
    const o = new THREE.Vector3(
      ZONE.finale.x + (Math.random() - 0.5) * 34,
      ZONE.finale.y + 2 + Math.random() * 10,
      ZONE.finale.z - Math.random() * 14,
    );
    const c1 = new THREE.Color(PALETTE[Math.floor(Math.random() * PALETTE.length)]);
    const c2 = new THREE.Color(PALETTE[Math.floor(Math.random() * PALETTE.length)]);
    const speed = 5 + Math.random() * 4;
    const heart = Math.random() < 0.25;
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const vel = geo.attributes.aVel as THREE.BufferAttribute;
    const col = geo.attributes.aColor as THREE.BufferAttribute;
    const st = geo.attributes.aStart as THREE.BufferAttribute;
    for (let i = 0; i < perBurst; i++) {
      const idx = s * perBurst + i;
      let vx: number, vy: number, vz: number;
      if (heart) {
        const a = (i / perBurst) * Math.PI * 2;
        vx = (16 * Math.pow(Math.sin(a), 3)) / 16;
        vy = (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16;
        vz = (Math.random() - 0.5) * 0.15;
      } else {
        const u = Math.random() * 2 - 1;
        const th = Math.random() * Math.PI * 2;
        const r = Math.sqrt(1 - u * u);
        vx = r * Math.cos(th);
        vy = u;
        vz = r * Math.sin(th);
      }
      const sp = speed * (heart ? 1 : 0.85 + Math.random() * 0.3);
      pos.setXYZ(idx, o.x, o.y, o.z);
      vel.setXYZ(idx, vx * sp, vy * sp, vz * sp);
      const c = i % 3 === 0 ? c2 : c1;
      col.setXYZ(idx, c.r, c.g, c.b);
      st.setX(idx, time + Math.random() * 0.05);
    }
    for (const a of [pos, vel, col, st]) {
      a.addUpdateRange(s * perBurst * a.itemSize, perBurst * a.itemSize);
      a.needsUpdate = true;
    }
  }

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    mat.uniforms.uTime.value = t;
    mat.uniforms.uPixel.value = state.gl.getPixelRatio();
    const s = experience.get();
    if (s.finaleKey !== finaleKey.current) {
      finaleKey.current = s.finaleKey;
      intensity.current = 1;
      next.current = t + 0.4;
    }
    if (!s.finale) return;
    // after the big opening, keep a calm celebration going
    intensity.current = Math.max(0.35, intensity.current - 0.0012);
    if (t > next.current) {
      burst(t);
      next.current = t + (0.25 + Math.random() * 0.6) / intensity.current;
    }
  });

  return <points geometry={geo} material={mat} frustumCulled={false} />;
}

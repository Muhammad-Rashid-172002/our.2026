"use client";
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { cloudTexture, heartPoint, heartShape, radialTexture } from "./geometry";
import { ZONE } from "./zones";
import { loveStory } from "@/content/loveStory";

/** A glossy crimson heart wrapped in a halo of golden light. */
export function HeartSculpture({ position, scale = 1, halo = 260 }: { position: THREE.Vector3; scale?: number; halo?: number }) {
  const group = useRef<THREE.Group>(null);
  const ring = useRef<THREE.Points>(null);
  const geo = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(heartShape(1), {
      depth: 0.32,
      bevelEnabled: true,
      bevelThickness: 0.22,
      bevelSize: 0.16,
      bevelSegments: 10,
      curveSegments: 40,
    });
    g.center();
    g.computeVertexNormals();
    return g;
  }, []);
  const ringGeo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const pts = new Float32Array(halo * 3);
    const v = new THREE.Vector3();
    for (let i = 0; i < halo; i++) {
      heartPoint((i / halo) * Math.PI * 2, v);
      const j = 1.45 + Math.random() * 0.25;
      pts[i * 3] = v.x * j;
      pts[i * 3 + 1] = v.y * j + 0.05;
      pts[i * 3 + 2] = (Math.random() - 0.5) * 0.4;
    }
    g.setAttribute("position", new THREE.BufferAttribute(pts, 3));
    return g;
  }, [halo]);
  const sprite = useMemo(() => radialTexture("rgba(255,214,150,1)", "rgba(255,160,90,0)", 64), []);
  useEffect(() => () => (geo.dispose(), ringGeo.dispose(), sprite.dispose()), [geo, ringGeo, sprite]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (group.current) {
      group.current.rotation.y = Math.sin(t * 0.35) * 0.45;
      group.current.position.y = position.y + Math.sin(t * 0.7) * 0.08;
      const beat = 1 + Math.pow(Math.max(0, Math.sin(t * 2.4)), 12) * 0.035;
      group.current.scale.setScalar(scale * beat);
    }
    if (ring.current) ring.current.rotation.z = Math.sin(t * 0.2) * 0.05;
  });

  return (
    <group ref={group} position={position}>
      <mesh geometry={geo} rotation={[0, 0, 0]}>
        <meshPhysicalMaterial
          color="#9e0b22"
          roughness={0.18}
          metalness={0.15}
          clearcoat={1}
          clearcoatRoughness={0.08}
          sheen={0.6}
          sheenColor="#ff8fa3"
          emissive="#3d0009"
          emissiveIntensity={0.5}
        />
      </mesh>
      <points ref={ring} geometry={ringGeo}>
        <pointsMaterial
          map={sprite}
          size={0.12}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          color="#ffd59a"
          sizeAttenuation
        />
      </points>
      <pointLight color="#ff6f7d" intensity={4} distance={6} decay={1.8} position={[0, 0, 1.4]} />
    </group>
  );
}

function Frame({ src, w, h, position, rotation, float = 0 }: { src: string; w: number; h: number; position: [number, number, number]; rotation?: [number, number, number]; float?: number }) {
  const tex = useTexture(src);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const ref = useRef<THREE.Group>(null);
  const aspect = w / h;
  const H = aspect >= 1 ? 1.35 : 1.7;
  const W = H * aspect;
  useFrame((state) => {
    if (!ref.current || !float) return;
    const t = state.clock.elapsedTime;
    ref.current.position.y = position[1] + Math.sin(t * 0.6 + float) * 0.06;
    ref.current.rotation.y = (rotation?.[1] ?? 0) + Math.sin(t * 0.4 + float) * 0.04;
  });
  return (
    <group ref={ref} position={position} rotation={rotation}>
      {/* gold frame */}
      <mesh position={[0, 0, -0.03]}>
        <boxGeometry args={[W + 0.14, H + 0.14, 0.05]} />
        <meshStandardMaterial color="#c8a063" metalness={0.85} roughness={0.28} />
      </mesh>
      {/* passe-partout */}
      <mesh position={[0, 0, 0.0]}>
        <planeGeometry args={[W + 0.06, H + 0.06]} />
        <meshStandardMaterial color="#f3e7d8" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0, 0.004]}>
        <planeGeometry args={[W, H]} />
        <meshStandardMaterial map={tex} emissiveMap={tex} emissive="#ffffff" emissiveIntensity={0.55} roughness={0.55} />
      </mesh>
    </group>
  );
}

/** Floating memory frames along a corridor (timeline zone). */
export function MemoryCorridor() {
  const mems = loveStory.timeline.memories;
  const span = ZONE.corridorEnd - ZONE.corridorStart;
  return (
    <group>
      {mems.map((m, i) => {
        const z = ZONE.corridorStart + (span * (i + 0.5)) / mems.length;
        const side = i % 2 === 0 ? -1 : 1;
        return (
          <Frame
            key={m.id}
            src={m.photo.src}
            w={m.photo.width}
            h={m.photo.height}
            position={[side * 2.7, 2.1, z]}
            rotation={[0, -side * 0.55, 0]}
            float={i * 1.7}
          />
        );
      })}
    </group>
  );
}

/** A gently curved wall of framed photos (gallery zone). */
export function MemoryWall() {
  const photos = loveStory.gallery.photos.slice(0, 12);
  const cols = 6;
  return (
    <group position={[0, 0, ZONE.galleryZ]}>
      {photos.map((p, i) => {
        const c = i % cols;
        const r = Math.floor(i / cols);
        const ang = ((c - (cols - 1) / 2) / cols) * 1.25;
        const R = 9;
        return (
          <Frame
            key={p.id}
            src={p.src}
            w={p.width}
            h={p.height}
            position={[Math.sin(ang) * R, 1.3 + r * 2.1, R - Math.cos(ang) * R - 1]}
            rotation={[0, -ang, 0]}
            float={i}
          />
        );
      })}
    </group>
  );
}

/** Warm candles with flickering flames and light. */
export function Candles({ position }: { position: THREE.Vector3 }) {
  const light = useRef<THREE.PointLight>(null);
  const flames = useRef<THREE.Group>(null);
  const glowTex = useMemo(() => radialTexture("rgba(255,200,120,1)", "rgba(255,120,40,0)", 64), []);
  useEffect(() => () => glowTex.dispose(), [glowTex]);
  const candles: [number, number, number, number][] = [
    [-1.6, 0, -0.6, 0.9],
    [-1.1, 0, -1.2, 0.6],
    [1.5, 0, -0.8, 1.1],
    [1.0, 0, -1.4, 0.7],
    [2.1, 0, -1.6, 0.5],
    [-2.2, 0, -1.7, 0.75],
  ];
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (light.current) light.current.intensity = 9 + Math.sin(t * 13) * 0.8 + Math.sin(t * 7.3) * 0.6;
    flames.current?.children.forEach((f, i) => {
      f.scale.y = 1 + Math.sin(t * (9 + i) + i) * 0.12;
      f.position.x = candles[i][0] + Math.sin(t * 5 + i) * 0.006;
    });
  });
  return (
    <group position={position}>
      {/* table */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, -0.5]} receiveShadow>
        <circleGeometry args={[4.2, 48]} />
        <meshStandardMaterial color="#1d0d08" roughness={0.45} metalness={0.1} />
      </mesh>
      {candles.map(([x, y, z, h], i) => (
        <mesh key={i} position={[x, y + h / 2, z]}>
          <cylinderGeometry args={[0.11, 0.12, h, 24]} />
          <meshStandardMaterial color="#f1e4cf" roughness={0.6} emissive="#ffb070" emissiveIntensity={0.12} />
        </mesh>
      ))}
      <group ref={flames}>
        {candles.map(([x, y, z, h], i) => (
          <sprite key={i} position={[x, y + h + 0.1, z]} scale={[0.18, 0.34, 1]}>
            <spriteMaterial map={glowTex} color="#ffcf8a" blending={THREE.AdditiveBlending} depthWrite={false} transparent />
          </sprite>
        ))}
      </group>
      <pointLight ref={light} position={[0, 1.6, -0.9]} color="#ffa04a" intensity={9} distance={9} decay={1.5} />
    </group>
  );
}

/** Golden-hour sky: sun glow + drifting cloud banks (future zone). */
export function DreamSky({ count }: { count: number }) {
  const tex = useMemo(() => cloudTexture(256), []);
  const sun = useMemo(() => radialTexture("rgba(255,226,170,1)", "rgba(255,150,90,0)", 128), []);
  useEffect(() => () => (tex.dispose(), sun.dispose()), [tex, sun]);
  const clouds = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        x: (Math.random() - 0.5) * 60,
        y: ZONE.sky.y - 6 + Math.random() * 14,
        z: ZONE.sky.z + 12 - Math.random() * 40,
        s: 8 + Math.random() * 12,
        speed: 0.15 + Math.random() * 0.3,
        tint: i % 3 === 0 ? "#ffc6b0" : i % 3 === 1 ? "#ffe2c4" : "#e8a3a8",
      })),
    [count],
  );
  const group = useRef<THREE.Group>(null);
  const root = useRef<THREE.Group>(null);
  const sunMat = useRef<THREE.SpriteMaterial>(null);
  useFrame((state, dt) => {
    // fade the whole sky in only as the camera rises into it
    const cy = state.camera.position.y;
    const fade = THREE.MathUtils.smoothstep(cy, 6.5, 12);
    if (root.current) root.current.visible = fade > 0.01;
    if (sunMat.current) sunMat.current.opacity = 0.9 * fade;
    group.current?.children.forEach((c, i) => {
      c.position.x += clouds[i].speed * dt;
      if (c.position.x > 32) c.position.x = -32;
      ((c as THREE.Sprite).material as THREE.SpriteMaterial).opacity = 0.75 * fade;
    });
  });
  return (
    <group ref={root}>
      <sprite position={[0, ZONE.sky.y + 4, ZONE.sky.z - 30]} scale={[40, 40, 1]}>
        <spriteMaterial ref={sunMat} map={sun} blending={THREE.AdditiveBlending} depthWrite={false} transparent opacity={0.9} />
      </sprite>
      <group ref={group}>
        {clouds.map((c, i) => (
          <sprite key={i} position={[c.x, c.y, c.z]} scale={[c.s * 1.8, c.s, 1]}>
            <spriteMaterial map={tex} color={c.tint} transparent depthWrite={false} opacity={0.75} fog={false} />
          </sprite>
        ))}
      </group>
      <pointLight position={[0, ZONE.sky.y + 2, ZONE.sky.z]} color="#ffcf90" intensity={30} distance={60} decay={1.2} />
    </group>
  );
}

/** Ground plane with a soft warm pool of light. */
export function Ground() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -45]} receiveShadow>
      <planeGeometry args={[120, 170]} />
      <meshStandardMaterial color="#120306" roughness={0.95} />
    </mesh>
  );
}


"use client";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { createLeafGeometry, createRoseHeadGeometry } from "./geometry";
import { ZONE } from "./zones";
import { experience } from "@/lib/store";

type Spot = { x: number; z: number; h: number; s: number; ry: number; tilt: number };

function seeded(seed: number) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}

function layout(count: number, seed: number) {
  const rnd = seeded(seed);
  const spots: Spot[] = [];
  // Garden A — around the hero heart, leaving a path down the middle
  const a = Math.floor(count * 0.55);
  for (let i = 0; i < a; i++) {
    let x = (rnd() - 0.5) * 22;
    if (Math.abs(x) < 1.4) x += Math.sign(x || 1) * 1.6;
    const z = 8 - rnd() * 26;
    spots.push({ x, z, h: 0.7 + rnd() * 0.9, s: 0.28 + rnd() * 0.18, ry: rnd() * 6.28, tilt: (rnd() - 0.5) * 0.5 });
  }
  // Garden B — a dense ring around the bouquet
  for (let i = a; i < count; i++) {
    const ang = rnd() * Math.PI * 2;
    const r = 1.6 + Math.pow(rnd(), 0.7) * 9;
    const x = ZONE.bouquet.x + Math.cos(ang) * r;
    const z = ZONE.bouquet.z + Math.sin(ang) * r * 0.8;
    if (z > ZONE.bouquet.z + 4 && Math.abs(x) < 1.6) continue;
    spots.push({ x, z, h: 0.6 + rnd() * 1.1, s: 0.3 + rnd() * 0.2, ry: rnd() * 6.28, tilt: (rnd() - 0.5) * 0.5 });
  }
  return spots;
}

export function RoseGarden3D({ count, detail, shadows }: { count: number; detail: "low" | "high"; shadows: boolean }) {
  const heads = useRef<THREE.InstancedMesh>(null);
  const stems = useRef<THREE.InstancedMesh>(null);
  const leaves = useRef<THREE.InstancedMesh>(null);
  const bouquet = useRef<THREE.Group>(null);
  const glow = useRef<THREE.PointLight>(null);

  const headGeo = useMemo(() => createRoseHeadGeometry(detail), [detail]);
  const leafGeo = useMemo(() => createLeafGeometry(), []);
  const stemGeo = useMemo(() => new THREE.CylinderGeometry(0.012, 0.018, 1, 5).translate(0, 0.5, 0), []);
  const petalMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        vertexColors: true,
        roughness: 0.5,
        sheen: 1,
        sheenRoughness: 0.45,
        sheenColor: new THREE.Color("#ff6b81"),
        side: THREE.DoubleSide,
        emissive: new THREE.Color("#3a0008"),
        emissiveIntensity: 0.35,
      }),
    [],
  );
  const greenMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: "#16301b", roughness: 0.75, side: THREE.DoubleSide }),
    [],
  );
  const spots = useMemo(() => layout(count, 11), [count]);

  useEffect(() => {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    const tint = new THREE.Color();
    spots.forEach((p, i) => {
      e.set(p.tilt * 0.4, p.ry, p.tilt);
      q.setFromEuler(e);
      m.compose(new THREE.Vector3(p.x, p.h, p.z), q, new THREE.Vector3(p.s, p.s, p.s));
      heads.current!.setMatrixAt(i, m);
      tint.setHSL(0.98 + (i % 7) * 0.004, 0.9, 0.5 + (i % 5) * 0.03);
      heads.current!.setColorAt(i, tint.multiplyScalar(1.6));
      m.compose(new THREE.Vector3(p.x, 0, p.z), q.identity(), new THREE.Vector3(1, p.h, 1));
      stems.current!.setMatrixAt(i, m);
      for (let k = 0; k < 2; k++) {
        e.set(0.9, p.ry + k * Math.PI, 0);
        q.setFromEuler(e);
        const ls = 0.35 + (i % 3) * 0.08;
        m.compose(new THREE.Vector3(p.x, p.h * (0.35 + k * 0.25), p.z), q, new THREE.Vector3(ls, ls, ls));
        leaves.current!.setMatrixAt(i * 2 + k, m);
      }
    });
    heads.current!.instanceMatrix.needsUpdate = true;
    if (heads.current!.instanceColor) heads.current!.instanceColor.needsUpdate = true;
    stems.current!.instanceMatrix.needsUpdate = true;
    leaves.current!.instanceMatrix.needsUpdate = true;
    heads.current!.computeBoundingSphere();
    stems.current!.computeBoundingSphere();
    leaves.current!.computeBoundingSphere();
  }, [spots]);

  useEffect(
    () => () => {
      headGeo.dispose();
      leafGeo.dispose();
      stemGeo.dispose();
      petalMat.dispose();
      greenMat.dispose();
    },
    [headGeo, leafGeo, stemGeo, petalMat, greenMat],
  );

  // bouquet "breathes", and blooms brighter on each click of the button
  const bloomRef = useRef({ last: 0, pulse: 0 });
  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    const s = experience.get();
    if (s.roseBloom !== bloomRef.current.last) {
      bloomRef.current.last = s.roseBloom;
      bloomRef.current.pulse = 1;
    }
    bloomRef.current.pulse = Math.max(0, bloomRef.current.pulse - dt * 0.6);
    const p = bloomRef.current.pulse;
    if (bouquet.current) {
      bouquet.current.rotation.y = Math.sin(t * 0.15) * 0.25;
      const sc = 1 + Math.sin(t * 0.8) * 0.01 + p * 0.08;
      bouquet.current.scale.setScalar(sc);
    }
    if (glow.current) glow.current.intensity = 6 + Math.sin(t * 2) * 0.6 + p * 30;
  });

  return (
    <group>
      <instancedMesh ref={heads} args={[headGeo, petalMat, spots.length]} castShadow={shadows} frustumCulled />
      <instancedMesh ref={stems} args={[stemGeo, greenMat, spots.length]} />
      <instancedMesh ref={leaves} args={[leafGeo, greenMat, spots.length * 2]} />

      {/* the hero bouquet */}
      <group ref={bouquet} position={[ZONE.bouquet.x, 0, ZONE.bouquet.z]}>
        {[
          [0, 1.35, 0, 1.0],
          [-0.55, 1.05, 0.2, 0.75],
          [0.55, 1.1, 0.15, 0.78],
          [-0.25, 0.85, 0.5, 0.65],
          [0.3, 0.8, 0.55, 0.62],
          [0, 1.0, -0.45, 0.7],
          [-0.6, 0.7, -0.3, 0.6],
          [0.65, 0.72, -0.25, 0.6],
        ].map(([x, y, z, s], i) => (
          <group key={i} position={[x, y, z]} rotation={[x * 0.6 + 0.1, i * 1.3, -x * 0.5]} scale={s}>
            <mesh geometry={headGeo} material={petalMat} castShadow={shadows} />
            <mesh geometry={stemGeo} material={greenMat} position={[0, -y / s, 0]} scale={[1.6, y / s, 1.6]} />
          </group>
        ))}
        <pointLight ref={glow} position={[0, 2.2, 1.6]} color="#ff7a6a" intensity={6} distance={9} decay={1.6} />
      </group>
    </group>
  );
}

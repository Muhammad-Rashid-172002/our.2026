"use client";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { createPetalGeometry } from "./geometry";
import { experience } from "@/lib/store";

const BOX = new THREE.Vector3(14, 9, 16);

/** Rose petals drifting through the air around the camera, with wind gusts. */
export function FloatingPetals({ count }: { count: number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const { camera } = useThree();
  const geo = useMemo(() => createPetalGeometry(), []);
  const mat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#b3122e",
        roughness: 0.55,
        side: THREE.DoubleSide,
        emissive: "#4a0010",
        emissiveIntensity: 0.6,
      }),
    [],
  );
  const data = useMemo(
    () =>
      Array.from({ length: count }, () => ({
        p: new THREE.Vector3((Math.random() - 0.5) * BOX.x, (Math.random() - 0.5) * BOX.y, (Math.random() - 0.5) * BOX.z),
        v: new THREE.Vector3((Math.random() - 0.5) * 0.15, -0.12 - Math.random() * 0.2, (Math.random() - 0.5) * 0.1),
        r: new THREE.Euler(Math.random() * 6, Math.random() * 6, Math.random() * 6),
        spin: new THREE.Vector3(Math.random(), Math.random(), Math.random()).multiplyScalar(1.2),
        phase: Math.random() * 10,
        s: 0.7 + Math.random() * 0.9,
      })),
    [count],
  );
  const gust = useRef({ last: experience.get().gust, power: 0 });
  const tmp = useMemo(() => ({ m: new THREE.Matrix4(), q: new THREE.Quaternion(), s: new THREE.Vector3(), w: new THREE.Vector3() }), []);

  useEffect(() => () => (geo.dispose(), mat.dispose()), [geo, mat]);

  useFrame((state, dt) => {
    const mesh = ref.current;
    if (!mesh) return;
    dt = Math.min(dt, 0.05);
    const s = experience.get();
    if (s.gust !== gust.current.last) {
      gust.current.last = s.gust;
      gust.current.power = 1;
    }
    gust.current.power = Math.max(0, gust.current.power - dt * 0.45);
    const gp = gust.current.power;
    const t = state.clock.elapsedTime;
    const c = camera.position;
    data.forEach((d, i) => {
      d.p.x += (d.v.x + Math.sin(t * 0.7 + d.phase) * 0.12 + gp * 4.5) * dt;
      d.p.y += (d.v.y + gp * 0.6 * Math.sin(d.phase)) * dt;
      d.p.z += (d.v.z + gp * -2.2) * dt;
      // wrap around a box that follows the camera, so petals are always nearby
      for (const k of ["x", "y", "z"] as const) {
        const half = BOX[k] / 2;
        const rel = d.p[k] - (c[k] - (k === "z" ? 6 : 0));
        if (rel > half) d.p[k] -= BOX[k];
        if (rel < -half) d.p[k] += BOX[k];
      }
      d.r.x += d.spin.x * dt * (1 + gp * 4);
      d.r.y += d.spin.y * dt;
      d.r.z += d.spin.z * dt * (1 + gp * 4);
      tmp.q.setFromEuler(d.r);
      // hide petals that drift right in front of the lens
      const near = d.p.distanceTo(c);
      tmp.s.setScalar(near < 1.6 ? 0 : d.s * Math.min(1, (near - 1.6) / 1.2));
      tmp.m.compose(d.p, tmp.q, tmp.s);
      mesh.setMatrixAt(i, tmp.m);
    });
    mesh.instanceMatrix.needsUpdate = true;
  });

  return <instancedMesh ref={ref} args={[geo, mat, count]} frustumCulled={false} />;
}

/** Soft twinkling golden dust (custom shader, additive). */
export function GoldDust({ count, size = 1 }: { count: number; size?: number }) {
  const ref = useRef<THREE.Points>(null);
  const { camera } = useThree();
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const p = new Float32Array(count * 3);
    const r = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      p[i * 3] = (Math.random() - 0.5) * 30;
      p[i * 3 + 1] = (Math.random() - 0.5) * 16;
      p[i * 3 + 2] = (Math.random() - 0.5) * 30;
      r[i] = Math.random();
    }
    g.setAttribute("position", new THREE.BufferAttribute(p, 3));
    g.setAttribute("aRand", new THREE.BufferAttribute(r, 1));
    return g;
  }, [count]);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uCam: { value: new THREE.Vector3() },
          uSize: { value: size },
          uPixel: { value: 1 },
          uBoost: { value: 1 },
        },
        vertexShader: /* glsl */ `
          attribute float aRand;
          uniform float uTime; uniform vec3 uCam; uniform float uSize; uniform float uPixel;
          varying float vAlpha;
          void main(){
            vec3 box = vec3(30.0,16.0,30.0);
            vec3 p = position;
            p.y += sin(uTime*0.3 + aRand*20.0)*0.6 + uTime*0.08;
            p.x += cos(uTime*0.2 + aRand*12.0)*0.5;
            vec3 rel = mod(p - uCam + box*0.5, box) - box*0.5;
            vec3 wp = uCam + rel;
            vec4 mv = viewMatrix * vec4(wp,1.0);
            gl_Position = projectionMatrix * mv;
            float tw = 0.5 + 0.5*sin(uTime*(1.0+aRand*2.0) + aRand*40.0);
            vAlpha = tw * smoothstep(15.0, 4.0, length(rel));
            gl_PointSize = uSize * uPixel * (14.0 + aRand*22.0) / -mv.z;
          }`,
        fragmentShader: /* glsl */ `
          uniform float uBoost;
          varying float vAlpha;
          void main(){
            float d = length(gl_PointCoord-0.5);
            float a = smoothstep(0.5,0.0,d);
            a = a*a;
            gl_FragColor = vec4(vec3(1.0,0.78,0.45)*1.6*uBoost, a*vAlpha);
          }`,
      }),
    [size],
  );
  useEffect(() => () => (geo.dispose(), mat.dispose()), [geo, mat]);
  useFrame((state, dt) => {
    mat.uniforms.uTime.value = state.clock.elapsedTime;
    mat.uniforms.uCam.value.copy(camera.position);
    mat.uniforms.uPixel.value = state.gl.getPixelRatio();
    const target = experience.get().finale ? 2.2 : 1;
    mat.uniforms.uBoost.value += (target - mat.uniforms.uBoost.value) * Math.min(1, dt * 1.5);
  });
  return <points ref={ref} geometry={geo} material={mat} frustumCulled={false} />;
}

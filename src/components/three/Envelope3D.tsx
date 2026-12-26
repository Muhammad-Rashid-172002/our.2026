"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import gsap from "gsap";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { createRoseHeadGeometry, heartShape, radialTexture } from "./geometry";

const W = 3.2;
const H = 2.1;

function paperTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#efe2cc";
  ctx.fillRect(0, 0, 256, 256);
  const img = ctx.getImageData(0, 0, 256, 256);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (Math.random() - 0.5) * 14;
    img.data[i] += n;
    img.data[i + 1] += n;
    img.data[i + 2] += n;
  }
  ctx.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

function letterTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 340;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#fbf4e7";
  ctx.fillRect(0, 0, 512, 340);
  ctx.strokeStyle = "rgba(150,40,50,0.18)";
  for (let y = 70; y < 320; y += 26) {
    ctx.beginPath();
    ctx.moveTo(40, y);
    ctx.lineTo(472, y);
    ctx.stroke();
  }
  ctx.fillStyle = "#7a1424";
  ctx.font = "italic 34px serif";
  ctx.fillText("My Love,", 44, 52);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function triangle(a: [number, number], b: [number, number], c: [number, number]) {
  const s = new THREE.Shape();
  s.moveTo(...a);
  s.lineTo(...b);
  s.lineTo(...c);
  s.closePath();
  return new THREE.ShapeGeometry(s);
}

function Scene({ open, onOpened }: { open: boolean; onOpened: () => void }) {
  const flap = useRef<THREE.Group>(null);
  const letter = useRef<THREE.Mesh>(null);
  const env = useRef<THREE.Group>(null);
  const seal = useRef<THREE.Group>(null);
  const light = useRef<THREE.PointLight>(null);
  const { camera, size } = useThree();
  // portrait phones: pull the camera back so the whole envelope fits
  const aspect = size.width / size.height;
  const k = aspect < 1.2 ? 1 + (1.2 - aspect) * 1.5 : 1;
  const paper = useMemo(paperTexture, []);
  const letterTex = useMemo(letterTexture, []);
  const glow = useMemo(() => radialTexture("rgba(255,200,120,1)", "rgba(255,120,40,0)", 64), []);
  const rose = useMemo(() => createRoseHeadGeometry("high"), []);
  const geos = useMemo(
    () => ({
      flap: triangle([-W / 2, 0], [W / 2, 0], [0, -H * 0.58]),
      left: triangle([-W / 2, H / 2], [-W / 2, -H / 2], [0, -0.05]),
      right: triangle([W / 2, H / 2], [W / 2, -H / 2], [0, -0.05]),
      bottom: triangle([-W / 2, -H / 2], [W / 2, -H / 2], [0, 0.12]),
      heart: new THREE.ExtrudeGeometry(heartShape(0.11), { depth: 0.02, bevelEnabled: false }),
    }),
    [],
  );
  useEffect(
    () => () => {
      paper.dispose();
      letterTex.dispose();
      glow.dispose();
      rose.dispose();
      Object.values(geos).forEach((g) => g.dispose());
    },
    [paper, letterTex, glow, rose, geos],
  );

  useEffect(() => {
    camera.position.set(0, 3.4 * k, 5.4 * k);
    camera.lookAt(0, 0.2, 0);
  }, [camera, k]);

  useEffect(() => {
    if (!open || !flap.current || !letter.current || !seal.current) return;
    const look = { y: 0.2 };
    const tl = gsap.timeline({ onComplete: onOpened });
    tl.to(seal.current.scale, { x: 0, y: 0, z: 0, duration: 0.45, ease: "back.in(2)" })
      .to(flap.current.rotation, { x: -Math.PI * 0.96, duration: 1.1, ease: "power2.inOut" }, "-=0.1")
      .add(() => {
        if (flap.current) flap.current.position.z = -0.03; // tuck behind the letter once open
      })
      .to(letter.current.position, { y: 1.55, duration: 1.3, ease: "power3.out" }, "-=0.25")
      .to(letter.current.position, { z: 0.35, duration: 0.6, ease: "power2.out" }, "-=0.4")
      .to(camera.position, { x: 0, y: 2.3 * k, z: 3.6 * k, duration: 1.6, ease: "power2.inOut", onUpdate: () => camera.lookAt(0, look.y, 0) }, 0.6)
      .to(look, { y: 0.9, duration: 1.6, ease: "power2.inOut" }, 0.6);
    return () => {
      tl.kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, camera, onOpened]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (env.current && !open) env.current.position.y = 0.35 + Math.sin(t * 1.2) * 0.04;
    if (light.current) light.current.intensity = 7 + Math.sin(t * 11) * 0.6 + Math.sin(t * 6.1) * 0.4;
  });

  const paperMat = <meshStandardMaterial map={paper} roughness={0.85} side={THREE.DoubleSide} />;

  return (
    <>
      <color attach="background" args={["#0b0304"]} />
      <fog attach="fog" args={["#0b0304", 6, 14]} />
      <ambientLight intensity={0.15} />
      <spotLight position={[2.5, 5, 3]} angle={0.5} penumbra={0.8} intensity={30} color="#ffd2a0" castShadow />
      <pointLight ref={light} position={[-1.8, 1.1, -0.4]} color="#ff9a40" intensity={7} distance={7} decay={1.6} />
      <Environment resolution={32} frames={1}>
        <Lightformer form="rect" intensity={1.5} color="#ffd8b0" position={[0, 4, 2]} scale={[6, 2, 1]} />
      </Environment>

      {/* table */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[6, 48]} />
        <meshStandardMaterial color="#2a120b" roughness={0.4} metalness={0.05} />
      </mesh>

      {/* candles */}
      {[
        [-1.9, 0.9, -0.6],
        [-2.3, 0.6, 0.3],
        [2.2, 0.75, -0.4],
      ].map(([x, h, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position={[0, h / 2, 0]} castShadow>
            <cylinderGeometry args={[0.14, 0.15, h, 24]} />
            <meshStandardMaterial color="#f2e6d2" roughness={0.6} emissive="#ffb070" emissiveIntensity={0.1} />
          </mesh>
          <sprite position={[0, h + 0.13, 0]} scale={[0.2, 0.38, 1]}>
            <spriteMaterial map={glow} color="#ffcf8a" blending={THREE.AdditiveBlending} depthWrite={false} transparent />
          </sprite>
        </group>
      ))}

      {/* a single rose resting by the envelope */}
      <group position={[1.7, 0.18, 1.1]} rotation={[Math.PI / 2.3, 0, -0.6]} scale={0.32}>
        <mesh geometry={rose}>
          <meshPhysicalMaterial vertexColors roughness={0.5} sheen={1} sheenColor="#ff7a8c" side={THREE.DoubleSide} emissive="#3a0008" emissiveIntensity={0.3} />
        </mesh>
      </group>

      {/* envelope, lying slightly raised toward the camera */}
      <group ref={env} position={[0, 0.35, 0]} rotation={[-0.95, 0, 0]}>
        {/* back */}
        <mesh castShadow position={[0, 0, -0.02]}>
          <boxGeometry args={[W, H, 0.02]} />
          {paperMat}
        </mesh>
        {/* letter inside */}
        <mesh ref={letter} position={[0, 0, -0.005]}>
          <planeGeometry args={[W * 0.92, H * 0.9]} />
          <meshStandardMaterial map={letterTex} roughness={0.9} side={THREE.DoubleSide} />
        </mesh>
        {/* front pockets */}
        <mesh geometry={geos.left} position={[0, 0, 0.01]}>
          {paperMat}
        </mesh>
        <mesh geometry={geos.right} position={[0, 0, 0.011]}>
          {paperMat}
        </mesh>
        <mesh geometry={geos.bottom} position={[0, 0, 0.012]}>
          {paperMat}
        </mesh>
        {/* flap hinged on the top edge */}
        <group ref={flap} position={[0, H / 2, 0.016]}>
          <mesh geometry={geos.flap}>
            <meshStandardMaterial map={paper} color="#f3e6cf" roughness={0.85} side={THREE.DoubleSide} />
          </mesh>
          <group ref={seal} position={[0, -H * 0.5, 0.02]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.26, 0.28, 0.05, 40]} />
              <meshPhysicalMaterial color="#8d0d20" roughness={0.35} clearcoat={0.8} />
            </mesh>
            <mesh geometry={geos.heart} position={[0, 0.02, 0.025]}>
              <meshStandardMaterial color="#d8b06a" metalness={0.9} roughness={0.25} />
            </mesh>
          </group>
        </group>
      </group>
    </>
  );
}

export default function Envelope3D({ open, onOpen, onOpened, lowPower }: { open: boolean; onOpen: () => void; onOpened: () => void; lowPower: boolean }) {
  const [hover, setHover] = useState(false);
  return (
    <div
      role="button"
      tabIndex={0}
      aria-label="Open the envelope"
      onClick={onOpen}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onOpen()}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
      className="absolute inset-0 cursor-pointer outline-none"
      style={{ filter: hover && !open ? "brightness(1.08)" : undefined, transition: "filter .4s" }}
    >
      <Canvas shadows={!lowPower} dpr={lowPower ? [1, 1.25] : [1, 1.75]} camera={{ fov: 38, position: [0, 3.4, 5.4] }} gl={{ antialias: true }}>
        <Scene open={open} onOpened={onOpened} />
      </Canvas>
    </div>
  );
}

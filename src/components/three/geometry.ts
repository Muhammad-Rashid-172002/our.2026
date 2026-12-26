import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/**
 * Procedural, physically-shaded rose head.
 * Petals are cupped, curled planes arranged on a golden-angle spiral,
 * opening wider layer by layer — like a real garden rose.
 */
function petal(seg: number, cup: number, curl: number, inner: number, bulge: number) {
  const g = new THREE.PlaneGeometry(0.85, 1.15, seg, Math.round(seg * 1.4));
  g.translate(0, 0.575, 0);
  const pos = g.attributes.position as THREE.BufferAttribute;
  const colors: number[] = [];
  const base = new THREE.Color("#2a0207");
  const mid = new THREE.Color("#8a0a1c");
  const tip = new THREE.Color("#c41e3a");
  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    const y = pos.getY(i);
    const v = y / 1.15;
    // petal outline: narrow base, wide rounded top
    const w = 0.3 + 0.62 * Math.pow(Math.sin(Math.PI * Math.min(1, v * 0.8 + 0.12)), 0.7);
    x *= w;
    // cup towards the centre, curl the tip outward, small wave on the rim
    let z = -x * x * cup * 0.95 + curl * Math.pow(v, 2.6) + Math.sin(x * 9 + v * 4) * 0.012 * v;
    z += Math.sin(v * Math.PI * 0.9) * bulge;
    pos.setXYZ(i, x, y, z);
    c.copy(base).lerp(mid, Math.min(1, v * 1.6));
    if (v > 0.55) c.lerp(tip, (v - 0.55) * 1.6);
    c.multiplyScalar(0.65 + 0.35 * inner);
    colors.push(c.r, c.g, c.b);
  }
  g.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  g.computeVertexNormals();
  return g;
}

export function createRoseHeadGeometry(detail: "low" | "high" = "high") {
  const seg = detail === "high" ? 7 : 4;
  const layers = detail === "high" ? [3, 3, 4, 5, 6, 7] : [3, 4, 5, 6];
  const parts: THREE.BufferGeometry[] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  let k = 0;
  layers.forEach((count, L) => {
    const t = L / (layers.length - 1);
    for (let i = 0; i < count; i++, k++) {
      const g = petal(seg, 1.35 - t * 0.6, 0.02 + t * 0.3, 0.55 + t * 0.45, 0.04 + t * 0.32);
      const s = 0.3 + t * 0.36;
      const m = new THREE.Matrix4()
        .makeRotationY(k * golden + L * 0.4)
        .multiply(new THREE.Matrix4().makeTranslation(0, -t * 0.12, 0.02 + t * 0.12))
        .multiply(new THREE.Matrix4().makeRotationX(-0.18 + Math.pow(t, 1.5) * 0.42))
        .multiply(new THREE.Matrix4().makeScale(s * (0.9 + 0.2 * Math.random()), s, s));
      g.applyMatrix4(m);
      parts.push(g);
    }
  });
  const merged = mergeGeometries(parts)!;
  parts.forEach((p) => p.dispose());
  merged.computeBoundingSphere();
  return merged;
}

export function createLeafGeometry() {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.bezierCurveTo(0.18, 0.12, 0.2, 0.42, 0, 0.62);
  s.bezierCurveTo(-0.2, 0.42, -0.18, 0.12, 0, 0);
  const g = new THREE.ShapeGeometry(s, 8);
  const pos = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    pos.setZ(i, -x * x * 1.6 + y * y * 0.25);
  }
  g.computeVertexNormals();
  return g;
}

export function createPetalGeometry() {
  const g = new THREE.PlaneGeometry(0.1, 0.12, 3, 3);
  const pos = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    pos.setZ(i, -x * x * 9 + y * y * 4);
  }
  g.computeVertexNormals();
  return g;
}

export function heartShape(scale = 1) {
  const s = new THREE.Shape();
  const x = 0;
  const y = 0;
  s.moveTo(x, y + 0.35 * scale);
  s.bezierCurveTo(x, y + 0.35 * scale, x - 0.05 * scale, y + 0.6 * scale, x - 0.35 * scale, y + 0.6 * scale);
  s.bezierCurveTo(x - 0.8 * scale, y + 0.6 * scale, x - 0.8 * scale, y + 0.05 * scale, x - 0.8 * scale, y + 0.05 * scale);
  s.bezierCurveTo(x - 0.8 * scale, y - 0.25 * scale, x - 0.5 * scale, y - 0.55 * scale, x, y - 0.85 * scale);
  s.bezierCurveTo(x + 0.5 * scale, y - 0.55 * scale, x + 0.8 * scale, y - 0.25 * scale, x + 0.8 * scale, y + 0.05 * scale);
  s.bezierCurveTo(x + 0.8 * scale, y + 0.05 * scale, x + 0.8 * scale, y + 0.6 * scale, x + 0.35 * scale, y + 0.6 * scale);
  s.bezierCurveTo(x + 0.1 * scale, y + 0.6 * scale, x, y + 0.35 * scale, x, y + 0.35 * scale);
  return s;
}

/** Parametric heart curve (for particle outlines). */
export function heartPoint(t: number, out = new THREE.Vector3()) {
  const x = 16 * Math.pow(Math.sin(t), 3);
  const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
  return out.set(x / 16, y / 16, 0);
}

/** Soft radial sprite texture generated on a canvas (no network). */
export function radialTexture(inner: string, outer: string, size = 128) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, inner);
  g.addColorStop(1, outer);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Fluffy cloud puff texture generated on a canvas. */
export function cloudTexture(size = 256) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d")!;
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 26; i++) {
    const r = size * (0.12 + rnd() * 0.18);
    const x = size / 2 + (rnd() - 0.5) * size * 0.45;
    const y = size / 2 + (rnd() - 0.5) * size * 0.25;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, "rgba(255,255,255,0.35)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

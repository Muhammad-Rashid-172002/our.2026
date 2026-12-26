import * as THREE from "three";

/**
 * The whole site is ONE continuous 3D world. Each page section has a camera
 * "shot". As she scrolls, the camera glides from one shot to the next.
 * Order must match the order of [data-zone] sections in page.tsx.
 */
export type Shot = {
  pos: [number, number, number];
  look: [number, number, number];
  fog: string;
  fogDensity: number;
  key: string; // key light colour
  keyIntensity: number;
};

export const INTRO_SHOT: Shot = {
  pos: [0, 0.9, 16],
  look: [0, 0.8, 4],
  fog: "#0a0205",
  fogDensity: 0.075,
  key: "#ffb37a",
  keyIntensity: 1.6,
};

export const SHOTS: Shot[] = [
  // 0 hero — heart above the rose garden
  { pos: [0, 1.9, 5.5], look: [0, 2.1, -6], fog: "#0b0206", fogDensity: 0.05, key: "#ffb98a", keyIntensity: 2.2 },
  // 1 timeline — corridor of floating memory frames
  { pos: [0, 2.0, -28], look: [0, 2.0, -42], fog: "#0d0307", fogDensity: 0.045, key: "#ffd3a8", keyIntensity: 2 },
  // 2 gallery — wall of memories
  { pos: [0, 2.2, -53], look: [0, 2.3, -64], fog: "#0c0306", fogDensity: 0.04, key: "#ffcfa0", keyIntensity: 2.2 },
  // 3 rose garden — the bouquet
  { pos: [0, 2.3, -72.5], look: [0, 1.3, -80], fog: "#140308", fogDensity: 0.05, key: "#ff9c7a", keyIntensity: 2.6 },
  // 4 reasons — rising above the garden among petals
  { pos: [2.5, 6, -86], look: [0, 4.2, -98], fog: "#12040a", fogDensity: 0.04, key: "#ffb0a0", keyIntensity: 2 },
  // 5 letter — candlelit table
  { pos: [0, 2.6, -103.5], look: [0, 1.0, -110], fog: "#0d0403", fogDensity: 0.06, key: "#ffa860", keyIntensity: 1.8 },
  // 6 future — golden sky of clouds
  { pos: [0, 15, -122], look: [0, 18, -140], fog: "#3b1a1d", fogDensity: 0.018, key: "#ffd9a0", keyIntensity: 3 },
  // 7 finale — night sky, fireworks
  { pos: [0, 3.2, -150], look: [0, 7.5, -175], fog: "#06020a", fogDensity: 0.012, key: "#ffc890", keyIntensity: 2.4 },
];

export const ZONE = {
  heart: new THREE.Vector3(0, 2.2, -6),
  corridorStart: -24,
  corridorEnd: -50,
  galleryZ: -64,
  bouquet: new THREE.Vector3(0, 0, -80),
  candles: new THREE.Vector3(0, 0, -110),
  sky: new THREE.Vector3(0, 18, -142),
  finale: new THREE.Vector3(0, 9, -178),
  finaleHeart: new THREE.Vector3(0, 14.5, -182),
};

// R2S-V6 Round 1 Upgraded 3D World for "Target Fixation — The Lone Tree"
// Matched directly to Reference video_1.mp4:
//  - Lush green rural farmland highway (double yellow centerlines, white edges, dark charcoal asphalt)
//  - Wooden roadside fence posts + golden wheat fields + 3D grass tufts
//  - Massive gnarled oak tree (ridged bark texture + 36 layered multi-tone leaf clusters casting long road shadows)
//  - Giant curved C-shaped red marquee arrow ("DON'T HIT THIS TREE") with 20 glowing bulbs
//  - "DAYS SINCE LAST CRASH: 7" roadside sign
//  - Red & White "TREE TOWING - CASH ONLY $" tow truck
//  - Dramatic rainy night storm streaks + glowing marquee light + wet asphalt for Target Fixation
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon, LOOK_SKY, type Tod} from '../../engine/look/look';
import {drawAsphalt, drawSign} from '../../engine/look/draw';
import {SmokePuff3D} from '../../engine/kits/v3_architecture/builders';

type V3 = [number, number, number];

const boxGeo = new THREE.BoxGeometry(1, 1, 1);
const cylGeo = new THREE.CylinderGeometry(1, 1, 1, 16);
const taperGeo = new THREE.CylinderGeometry(0.58, 1, 1, 14);
const sphGeo = new THREE.SphereGeometry(1, 14, 12);
const coneGeo = new THREE.ConeGeometry(1, 1, 12);

const mkCanvas = (w: number, h: number) => {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return [c, c.getContext('2d')!] as const;
};
const mkTex = (c: HTMLCanvasElement, rx = 1, ry = 1) => {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  return t;
};

/** Procedural ridged oak bark texture */
const paintBark = () => {
  const [c, g] = mkCanvas(256, 256);
  g.fillStyle = '#5c4230';
  g.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 8) {
    g.fillStyle = x % 16 === 0 ? '#3f2b1e' : '#72543e';
    g.fillRect(x, 0, 4, 256);
    g.fillStyle = 'rgba(24,16,12,0.45)';
    g.fillRect(x + 4, 0, 2, 256);
  }
  for (let i = 0; i < 60; i++) {
    const x = (i * 47) % 256, y = (i * 73) % 256;
    g.fillStyle = 'rgba(28,18,12,0.5)';
    g.fillRect(x, y, 3, 22);
  }
  return mkTex(c, 2, 3);
};

/** Lush green grass verge texture */
const paintGrass = () => {
  const [c, g] = mkCanvas(256, 256);
  g.fillStyle = '#4c6e32';
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) {
    const x = (i * 67) % 256, y = (i * 113) % 256;
    g.fillStyle = i % 3 === 0 ? '#5d823b' : i % 3 === 1 ? '#3b5924' : '#6a8e44';
    g.fillRect(x, y, 2, 9);
  }
  return mkTex(c, 45, 3);
};

/** Golden farmland / wheat field texture with crisp plowed rows */
const paintWheat = () => {
  const [c, g] = mkCanvas(256, 256);
  g.fillStyle = '#b4a264';
  g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 10) {
    g.fillStyle = y % 20 === 0 ? '#a39154' : '#c2b172';
    g.fillRect(0, y, 256, 5);
  }
  return mkTex(c, 24, 24);
};

/** Sky dome for crisp blue day vs dark stormy rainy night */
const paintSky = (night: boolean) => {
  const [c, g] = mkCanvas(1024, 512);
  const gr = g.createLinearGradient(0, 0, 0, 512);
  if (night) {
    gr.addColorStop(0, '#0c1220');
    gr.addColorStop(0.55, '#192234');
    gr.addColorStop(0.85, '#253147');
    gr.addColorStop(1, '#1e2738');
  } else {
    LOOK_SKY.day.stops.forEach(([k, col]) => gr.addColorStop(k, col));
  }
  g.fillStyle = gr;
  g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 12; i++) {
    const cx = (i * 97 + 30) % 1024;
    const cy = 70 + (i % 3) * 46;
    g.fillStyle = night ? 'rgba(55,68,92,0.35)' : 'rgba(255,255,255,0.92)';
    for (let k = 0; k < 4; k++) {
      g.beginPath();
      g.ellipse(cx + k * 28, cy - Math.sin((k / 3) * Math.PI) * 10, 38, 16, 0, 0, Math.PI * 2);
      g.fill();
    }
  }
  return mkTex(c, 2, 1);
};

/** Layered 36-cluster realistic oak canopy (replaces round broccoli balls) */
const LEAF_CLUSTERS: [number, number, number, number, number][] = [
  // [x, y, z, radius, tone(0=dark, 1=mid, 2=bright)]
  [0.0, 4.4, 0.0, 1.35, 1], [-1.3, 4.1, 0.35, 1.05, 1], [1.35, 4.2, -0.2, 1.1, 0],
  [-0.7, 5.1, 0.2, 1.0, 2], [0.75, 5.0, 0.3, 1.05, 2], [0.0, 5.5, -0.1, 0.95, 2],
  [-1.95, 3.6, 0.1, 0.85, 0], [1.95, 3.7, 0.25, 0.9, 1], [-0.9, 3.5, 1.15, 0.95, 2],
  [0.85, 3.6, 1.1, 0.9, 1], [0.0, 3.7, 1.35, 0.88, 2], [-1.5, 4.7, -0.65, 0.92, 0],
  [1.45, 4.8, -0.6, 0.9, 0], [0.0, 4.6, -1.25, 1.0, 0], [-0.85, 3.4, -1.0, 0.85, 0],
  [0.9, 3.4, -0.95, 0.85, 0], [-2.15, 4.25, -0.35, 0.72, 1], [2.1, 4.35, -0.35, 0.75, 0],
  [-0.35, 5.75, 0.55, 0.68, 2], [0.45, 5.65, -0.5, 0.7, 2], [-1.3, 5.15, 0.65, 0.72, 2],
  [1.3, 5.2, 0.55, 0.75, 2], [-1.8, 3.2, 0.85, 0.68, 1], [1.75, 3.25, 0.85, 0.68, 0],
  [-0.4, 3.15, 0.6, 0.65, 0], [0.5, 3.15, 0.55, 0.65, 0], [-1.1, 4.3, 1.35, 0.62, 2],
  [1.15, 4.4, 1.25, 0.64, 2],
];

export type WorldState = {
  f: number;
  tod: Tod;
  isNight: boolean;
  showArrow: boolean;
  arrowFlash: boolean;
  showDaysSign: boolean;
  showTowTruck: boolean;
  showLawnChair: boolean;
  chopAngle: number;
  treeGone: boolean;
  crashSmoke: V3 | null;
  showAxe: boolean;
  axeSwing: number;
  axePos: V3;
  sheriffSiren: boolean;
  sheriffPos: V3 | null;
  eyeLockTarget: V3 | null;
};

export const LoneTreeWorld: React.FC<WorldState> = ({
  f, isNight, showArrow, arrowFlash, showDaysSign, showTowTruck, showLawnChair,
  chopAngle, treeGone, crashSmoke, showAxe, axeSwing, axePos,
  sheriffSiren, sheriffPos, eyeLockTarget
}) => {
  const mats = useMemo(() => {
    const asph = drawAsphalt('#343840');
    asph.wrapS = asph.wrapT = THREE.RepeatWrapping;
    asph.repeat.set(42, 3);

    const dontHitTex = drawSign(["DON'T", 'HIT', 'THIS', 'TREE'], {
      w: 384, h: 512, bg: '#f6ecd4', fg: '#c83424', border: '#c83424'
    });
    const daysTex = drawSign(['DAYS SINCE', 'LAST CRASH', '7'], {
      w: 384, h: 512, bg: '#f8f5ec', fg: '#1e1c22', border: '#c83424'
    });
    const towRoofTex = drawSign(['TREE TOWING', 'CASH ONLY $'], {
      w: 512, h: 256, bg: '#f8efd4', fg: '#c83424', border: '#241726'
    });
    const towSideTex = drawSign(['TOWING', '24 HR'], {
      w: 512, h: 256, bg: '#d8342a', fg: '#ffeb6b', border: '#f8f5ec'
    });

    return {
      asphalt: lookToon({map: asph}),
      grass: lookToon({map: paintGrass()}),
      wheat: lookToon({map: paintWheat()}),
      stripeY: lookToon({color: '#cca33a'}),
      stripeW: lookToon({color: '#e8e4da'}),
      bark: lookToon({map: paintBark()}),
      stumpInner: lookToon({color: '#e2c590'}),
      leafDark: lookToon({color: '#1e381c'}),
      leafMid: lookToon({color: '#325926'}),
      leafBright: lookToon({color: '#527834'}),
      tuft: lookToon({color: '#46692b'}),
      fencePost: lookToon({color: '#5a4332'}),
      fenceWire: lookToon({color: '#2b2830'}),
      arrowRed: lookToon({color: '#d23228'}, 0.5),
      arrowBoard: lookToon({map: dontHitTex}),
      daysSign: lookToon({map: daysTex}),
      bulbOn: new THREE.MeshBasicMaterial({color: new THREE.Color(2.4, 2.0, 0.75)}),
      bulbOff: lookToon({color: '#7a3a26'}),
      towRed: lookToon({color: '#d8342a'}, 0.8),
      towWhite: lookToon({color: '#f2efe6'}, 0.6),
      towRoof: lookToon({map: towRoofTex}),
      towSide: lookToon({map: towSideTex}),
      steel: lookToon({color: '#9aa4b0'}, 1.2),
      tire: lookToon({color: '#222026'}),
      chairStripe: lookToon({color: '#2b7a82'}),
      chairFrame: lookToon({color: '#d4dae2'}, 1.0),
      cooler: lookToon({color: '#d8342a'}, 0.6),
      cash: lookToon({color: '#4a964e'}),
      axeHead: lookToon({color: '#cfd6df'}, 1.3),
      sirenRed: new THREE.MeshBasicMaterial({color: new THREE.Color(2.4, 0.25, 0.2)}),
      sirenBlue: new THREE.MeshBasicMaterial({color: new THREE.Color(0.2, 0.7, 2.4)}),
      rain: new THREE.MeshBasicMaterial({color: '#b8d0f2', transparent: true, opacity: 0.42}),
      eyeBeam: new THREE.MeshBasicMaterial({color: new THREE.Color(2.2, 0.22, 0.16), transparent: true, opacity: 0.7}),
      skyDay: new THREE.MeshBasicMaterial({map: paintSky(false), side: THREE.BackSide, fog: false}),
      skyNight: new THREE.MeshBasicMaterial({map: paintSky(true), side: THREE.BackSide, fog: false}),
    };
  }, []);

  const flashPhase = Math.floor(f / 5) % 2 === 0;
  const sirenPhase = Math.floor(f / 5) % 2 === 0;
  const leafMats = [mats.leafDark, mats.leafMid, mats.leafBright];

  // Build C-shaped marquee arc coordinates (11 curved segments around left side of tree)
  const arcAngles = Array.from({length: 11}, (_, i) => -Math.PI * 0.48 + (i / 10) * Math.PI * 0.96);

  return (
    <group>
      {/* Sky Dome */}
      <mesh position={[0, 38, 0]} material={isNight ? mats.skyNight : mats.skyDay}>
        <cylinderGeometry args={[175, 175, 130, 40, 1, true]} />
      </mesh>

      {/* Endless Golden Farmland Fields stretching flat to horizon (Zero ugly mesas!) */}
      <mesh position={[0, -0.07, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={mats.wheat}>
        <planeGeometry args={[360, 360]} />
      </mesh>

      {/* Lush Green Grass Verges flanking both sides of the highway */}
      <mesh position={[0, -0.035, -3.4]} receiveShadow material={mats.grass}>
        <boxGeometry args={[300, 0.06, 6.2]} />
      </mesh>
      <mesh position={[0, -0.035, 9.4]} receiveShadow material={mats.grass}>
        <boxGeometry args={[300, 0.06, 6.2]} />
      </mesh>

      {/* Dead-Straight Dark Charcoal Asphalt Road (centered z = 3.0) */}
      <mesh position={[0, -0.01, 3.0]} receiveShadow material={mats.asphalt}>
        <boxGeometry args={[300, 0.04, 7.2]} />
      </mesh>

      {/* Crisp White Road Edge Lines */}
      {[-0.25, 6.25].map((z, i) => (
        <mesh key={`edge-${i}`} position={[0, 0.015, z]} receiveShadow material={mats.stripeW}>
          <boxGeometry args={[300, 0.008, 0.14]} />
        </mesh>
      ))}

      {/* DOUBLE SOLID YELLOW CENTERLINES (Matches Reference 00:04 & 00:44!) */}
      {[2.86, 3.14].map((z, i) => (
        <mesh key={`dy-${i}`} position={[0, 0.016, z]} receiveShadow material={mats.stripeY}>
          <boxGeometry args={[300, 0.008, 0.11]} />
        </mesh>
      ))}

      {/* Wooden Roadside Fence Posts & Rails receding to horizon (Both Sides) */}
      {[-5.9, 11.9].map((fz, sideIdx) => (
        <group key={`fence-${sideIdx}`}>
          {Array.from({length: 25}, (_, i) => {
            const x = -84 + i * 7.0;
            return (
              <mesh
                key={`fp-${i}`}
                position={[x, 0.55, fz]}
                castShadow
                material={mats.fencePost}
                geometry={taperGeo}
                scale={[0.075, 1.15, 0.075]}
              />
            );
          })}
          <mesh position={[0, 0.82, fz]} material={mats.fenceWire} geometry={boxGeo} scale={[175, 0.035, 0.035]} />
          <mesh position={[0, 0.42, fz]} material={mats.fenceWire} geometry={boxGeo} scale={[175, 0.035, 0.035]} />
        </group>
      ))}

      {/* Roadside 3D Grass Tufts (Foreground & Midground detail) */}
      {Array.from({length: 26}, (_, i) => {
        const x = -38 + i * 3.1;
        const z = i % 2 === 0 ? -0.95 - (i % 3) * 0.45 : 7.0 + (i % 3) * 0.45;
        return (
          <mesh
            key={`tuft-${i}`}
            position={[x, 0.14, z]}
            rotation={[0, i * 0.7, 0]}
            castShadow
            material={mats.tuft}
            geometry={coneGeo}
            scale={[0.24, 0.34, 0.24]}
          />
        );
      })}

      {/* ==================== "DAYS SINCE LAST CRASH: 7" SIGN at [-3.1, 0, -1.2] ==================== */}
      {showDaysSign && (
        <group position={[-3.1, 0, -1.2]}>
          <mesh position={[-0.36, 0.78, 0]} castShadow material={mats.steel} geometry={cylGeo} scale={[0.03, 1.56, 0.03]} />
          <mesh position={[0.36, 0.78, 0]} castShadow material={mats.steel} geometry={cylGeo} scale={[0.03, 1.56, 0.03]} />
          <mesh position={[0, 1.52, 0]} castShadow material={mats.daysSign} geometry={boxGeo} scale={[0.92, 1.24, 0.06]} />
        </group>
      )}

      {/* Crisp Dark Canopy Shadow Across Highway (Matches Reference 00:04 long shadow) */}
      {!treeGone && (
        <mesh position={[1.4, 0.022, 1.4]} rotation={[-Math.PI / 2, 0, -0.35]}>
          <circleGeometry args={[3.4, 24]} />
          <meshBasicMaterial color="#0b1018" transparent opacity={isNight ? 0.15 : 0.36} depthWrite={false} />
        </mesh>
      )}

      {/* ==================== HERO GNARLED OAK TREE & STUMP at [0, 0, -1.75] ==================== */}
      <group position={[0, 0, -1.75]}>
        {/* Permanent 3D Tree Stump Base + Gnarled Root Flares */}
        <mesh position={[0, 0.42, 0]} castShadow receiveShadow material={mats.bark} geometry={taperGeo} scale={[0.54, 0.84, 0.54]} />
        <mesh position={[0, 0.845, 0]} receiveShadow material={mats.stumpInner} geometry={cylGeo} scale={[0.34, 0.03, 0.34]} />
        {[0, 1.05, 2.1, 3.15, 4.2, 5.25].map((ang, i) => (
          <mesh
            key={`root-${i}`}
            position={[Math.cos(ang) * 0.46, 0.16, Math.sin(ang) * 0.46]}
            rotation={[0, -ang, 0.68]}
            castShadow
            material={mats.bark}
            geometry={taperGeo}
            scale={[0.16, 0.56, 0.16]}
          />
        ))}

        {/* Upper Oak Trunk + Forked Limbs + 28-Cluster Textured Leaf Canopy */}
        {!treeGone && (
          <group position={[0, 0.8, 0]} rotation={[-chopAngle, 0, 0]}>
            <mesh position={[0, 1.65, 0]} castShadow receiveShadow material={mats.bark} geometry={taperGeo} scale={[0.42, 3.3, 0.42]} />
            {/* 4 Gnarled Main Branches */}
            <mesh position={[-0.85, 2.75, 0.15]} rotation={[0, 0, 0.68]} castShadow material={mats.bark} geometry={taperGeo} scale={[0.18, 1.7, 0.18]} />
            <mesh position={[0.9, 2.9, -0.1]} rotation={[0, 0, -0.62]} castShadow material={mats.bark} geometry={taperGeo} scale={[0.17, 1.65, 0.17]} />
            <mesh position={[-0.2, 3.1, 0.65]} rotation={[0.55, 0, 0.15]} castShadow material={mats.bark} geometry={taperGeo} scale={[0.14, 1.35, 0.14]} />
            <mesh position={[0.25, 3.15, -0.6]} rotation={[-0.5, 0, -0.2]} castShadow material={mats.bark} geometry={taperGeo} scale={[0.14, 1.35, 0.14]} />

            {/* Lush Multi-Tone Leaf Canopy */}
            {LEAF_CLUSTERS.map(([lx, ly, lz, lr, tone], i) => (
              <mesh
                key={`leaf-${i}`}
                position={[lx, ly, lz]}
                castShadow
                receiveShadow
                material={leafMats[tone]}
                geometry={sphGeo}
                scale={[lr * 1.08, lr * 0.88, lr]}
              />
            ))}
          </group>
        )}

        {/* ==================== GIANT CURVED C-SHAPED MARQUEE ARROW ("DON'T HIT THIS TREE") ==================== */}
        {/* Mounted on posts beside the tree so it even remains next to the stump like Reference 00:40 & 00:56! */}
        {showArrow && (
          <group position={[-1.35, 2.25, 0.35]}>
            {/* Curved C-Shaped Red Marquee Arc */}
            {arcAngles.map((ang, i) => {
              const r = 1.25;
              const px = -Math.cos(ang) * r + 0.55;
              const py = Math.sin(ang) * r;
              const lit = arrowFlash && ((i % 2 === 0) === flashPhase);
              return (
                <group key={`arc-${i}`} position={[px, py, 0]} rotation={[0, 0, -ang]}>
                  <mesh castShadow material={mats.arrowRed} geometry={boxGeo} scale={[0.42, 0.44, 0.22]} />
                  {/* Glowing Marquee Bulbs */}
                  <mesh position={[0, 0, 0.14]} material={lit ? mats.bulbOn : mats.bulbOff} geometry={sphGeo} scale={[0.075, 0.075, 0.075]} />
                </group>
              );
            })}
            {/* Giant Pointed Arrowhead pointing straight at the tree trunk/stump */}
            <mesh position={[0.85, -1.25, 0]} rotation={[0, 0, -Math.PI / 2 - 0.18]} castShadow material={mats.arrowRed} geometry={coneGeo} scale={[0.56, 0.78, 0.24]} />
            {/* Center "DON'T HIT THIS TREE" Board */}
            <mesh position={[0.18, 0.02, 0.04]} castShadow material={mats.arrowBoard} geometry={boxGeo} scale={[1.15, 1.48, 0.14]} />
            {/* Nighttime warm neon glow light from the marquee arrow onto the tree/stump & wet road */}
            {isNight && (
              <pointLight position={[0.4, -0.2, 1.6]} color="#ff9d47" intensity={8.5} distance={13} decay={1.7} />
            )}
          </group>
        )}
      </group>

      {/* ==================== RED & WHITE "TREE TOWING - CASH ONLY $" TOW TRUCK ==================== */}
      {showTowTruck && (
        <group position={[6.2, 0, -3.2]} rotation={[0, -0.28, 0]}>
          {/* White Flatbed & Back Box */}
          <mesh position={[0.55, 0.85, 0]} castShadow receiveShadow material={mats.towWhite} geometry={boxGeo} scale={[3.2, 0.95, 1.85]} />
          {/* Red Cab */}
          <mesh position={[-1.45, 1.32, 0]} castShadow receiveShadow material={mats.towRed} geometry={boxGeo} scale={[1.65, 1.25, 1.8]} />
          {/* Red Hood */}
          <mesh position={[-2.45, 0.92, 0]} castShadow receiveShadow material={mats.towRed} geometry={boxGeo} scale={[0.85, 0.65, 1.68]} />
          {/* Roof Billboard: "TREE TOWING - CASH ONLY $" */}
          <mesh position={[-1.25, 2.38, 0]} castShadow material={mats.towRoof} geometry={boxGeo} scale={[1.65, 0.82, 0.14]} />
          {/* Side "TOWING 24 HR" Door Panel */}
          <mesh position={[-1.45, 0.85, 0.92]} material={mats.towSide} geometry={boxGeo} scale={[1.25, 0.52, 0.04]} />
          {/* Crane Boom + Hook */}
          <mesh position={[1.55, 1.75, 0]} rotation={[0, 0, -0.58]} castShadow material={mats.steel} geometry={boxGeo} scale={[0.18, 2.2, 0.22]} />
          <mesh position={[2.35, 1.7, 0]} material={mats.fenceWire} geometry={cylGeo} scale={[0.025, 1.1, 0.025]} />
          {/* 4 Wheels */}
          {[[-1.75, 0.92], [-1.75, -0.92], [1.35, 0.92], [1.35, -0.92]].map(([wx, wz], i) => (
            <mesh key={`tw-${i}`} position={[wx, 0.42, wz]} rotation={[Math.PI / 2, 0, 0]} castShadow material={mats.tire} geometry={cylGeo} scale={[0.42, 0.26, 0.42]} />
          ))}
        </group>
      )}

      {/* ==================== 3D LAWN CHAIR + COOLER + CASH (NO CLIPPING!) ==================== */}
      {showLawnChair && (
        <group position={[3.65, 0, -2.35]} rotation={[0, -0.35, 0]}>
          <mesh position={[0, 0.36, 0]} castShadow receiveShadow material={mats.chairStripe} geometry={boxGeo} scale={[0.68, 0.07, 0.58]} />
          <mesh position={[0, 0.76, -0.26]} rotation={[-0.18, 0, 0]} castShadow receiveShadow material={mats.chairStripe} geometry={boxGeo} scale={[0.68, 0.72, 0.07]} />
          {[[-0.3, -0.24], [0.3, -0.24], [-0.3, 0.24], [0.3, 0.24]].map(([lx, lz], i) => (
            <mesh key={`cl-${i}`} position={[lx, 0.18, lz]} material={mats.chairFrame} geometry={cylGeo} scale={[0.026, 0.36, 0.026]} />
          ))}
          <mesh position={[0.78, 0.24, 0.08]} castShadow receiveShadow material={mats.cooler} geometry={boxGeo} scale={[0.56, 0.46, 0.38]} />
          <mesh position={[0.78, 0.54, 0.08]} castShadow material={mats.cash} geometry={boxGeo} scale={[0.32, 0.16, 0.2]} />
        </group>
      )}

      {/* ==================== SHERIFF ROOF SIREN BEACON + HEADLIGHTS ==================== */}
      {sheriffSiren && sheriffPos && (
        <group position={[sheriffPos[0], 1.76, sheriffPos[2]]}>
          <mesh position={[0, 0, -0.22]} material={sirenPhase ? mats.sirenRed : mats.sirenBlue} geometry={cylGeo} scale={[0.11, 0.18, 0.11]} />
          <mesh position={[0, 0, 0.22]} material={sirenPhase ? mats.sirenBlue : mats.sirenRed} geometry={cylGeo} scale={[0.11, 0.18, 0.11]} />
          {isNight && (
            <>
              <pointLight position={[2.8, -0.8, 0]} color="#fff2cc" intensity={12} distance={16} decay={1.5} />
              <pointLight position={[-2.4, -0.8, 0]} color="#ff2a22" intensity={6} distance={8} decay={1.6} />
            </>
          )}
        </group>
      )}

      {/* ==================== 3D AXE PROP (Sheriff Chopping Beat) ==================== */}
      {showAxe && (
        <group position={axePos} rotation={[0, 0, axeSwing]}>
          <mesh position={[0, 0.42, 0]} castShadow material={mats.bark} geometry={cylGeo} scale={[0.035, 0.85, 0.035]} />
          <mesh position={[0.12, 0.8, 0]} castShadow material={mats.axeHead} geometry={boxGeo} scale={[0.28, 0.18, 0.06]} />
        </group>
      )}

      {/* ==================== 3D CRASH RADIATOR SMOKE ==================== */}
      {crashSmoke && <SmokePuff3D position={crashSmoke} scale={1.1} color="#d4d8e0" f={f} />}

      {/* ==================== RAINY NIGHT STORM STREAKS (Target Fixation Beat) ==================== */}
      {isNight && (
        <group>
          {Array.from({length: 55}, (_, i) => {
            const rx = -14 + ((i * 5.7) % 28);
            const ry = 7.5 - ((f * 0.45 + i * 1.37) % 7.5);
            const rz = -4.5 + ((i * 3.1) % 12);
            return (
              <mesh key={`rain-${i}`} position={[rx, ry, rz]} rotation={[0, 0, 0.18]} material={mats.rain} geometry={boxGeo} scale={[0.015, 0.55, 0.015]} />
            );
          })}
        </group>
      )}

      {/* ==================== TARGET FIXATION RED EYE-LOCK LINE ==================== */}
      {eyeLockTarget && (
        <mesh
          position={[
            (eyeLockTarget[0] + 0) / 2,
            (eyeLockTarget[1] + 1.55) / 2,
            (eyeLockTarget[2] - 1.75) / 2,
          ]}
          rotation={[0, Math.atan2(eyeLockTarget[0], eyeLockTarget[2] + 1.75), 0]}
          material={mats.eyeBeam}
        >
          <boxGeometry args={[0.045, 0.045, Math.hypot(eyeLockTarget[0], eyeLockTarget[2] + 1.75)]} />
        </mesh>
      )}
    </group>
  );
};

// ENGINE V3 Reusable 3D Architecture, Volumetric Light & FX Kit
// Prevents flat 2D cardboard buildings, empty box rooms, and flat grey smoke circles.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon} from '../../look/look';
import {drawClapboard, drawRoofShingles, drawWoodFloor, drawTwoToneTileWall, drawSoilCutaway} from '../../look/v3_textures';

type V3 = [number, number, number];
const BOX = new THREE.BoxGeometry(1, 1, 1);
const CYL = new THREE.CylinderGeometry(1, 1, 1, 12);
const SPH = new THREE.SphereGeometry(1, 14, 10);
const CONE = new THREE.CylinderGeometry(0.15, 1, 1, 16, 1, true);

/**
 * House3D: Full 3D clapboard house with pitched gable roof, overhanging eaves,
 * raised 3D porch with steps, pillars, railings, recessed door, glowing windows, and warm porch lamp.
 */
export const House3D: React.FC<{
  position?: V3;
  rotation?: V3;
  wallColor?: string;
  roofColor?: string;
  trimColor?: string;
  windowGlow?: string;
  porchLight?: boolean;
  scale?: number;
}> = ({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  wallColor = '#3f6a8c',
  roofColor = '#2c3348',
  trimColor = '#e8dfd1',
  windowGlow = '#ffad42',
  porchLight = true,
  scale = 1,
}) => {
  const mats = useMemo(() => ({
    wall: lookToon({map: drawClapboard(wallColor, 2, 2)}),
    roof: lookToon({map: drawRoofShingles(roofColor, 3, 2)}),
    trim: lookToon({color: trimColor}),
    door: lookToon({color: '#5a3622'}),
    porch: lookToon({map: drawWoodFloor('#6d5c54', 2, 1)}),
    glow: new THREE.MeshBasicMaterial({color: new THREE.Color(windowGlow).multiplyScalar(1.3)}),
    lamp: new THREE.MeshBasicMaterial({color: new THREE.Color('#ffd98a').multiplyScalar(1.8)}),
  }), [wallColor, roofColor, trimColor, windowGlow]);

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Main 3D house volume */}
      <mesh geometry={BOX} material={mats.wall} position={[0, 2.2, 0]} scale={[4.6, 4.4, 4.2]} castShadow receiveShadow />
      {/* Corner trim boards */}
      {[[-2.32, 2.12], [2.32, 2.12], [-2.32, -2.12], [2.32, -2.12]].map(([x, z], i) => (
        <mesh key={i} geometry={BOX} material={mats.trim} position={[x, 2.2, z]} scale={[0.14, 4.45, 0.14]} castShadow />
      ))}
      {/* Pitched 3D Gable Roof (left & right sloped slabs + ridge cap) */}
      <mesh geometry={BOX} material={mats.roof} position={[-1.25, 5.25, 0]} rotation={[0, 0, 0.58]} scale={[3.0, 0.18, 4.8]} castShadow receiveShadow />
      <mesh geometry={BOX} material={mats.roof} position={[1.25, 5.25, 0]} rotation={[0, 0, -0.58]} scale={[3.0, 0.18, 4.8]} castShadow receiveShadow />
      <mesh geometry={BOX} material={mats.trim} position={[0, 6.08, 0]} scale={[0.24, 0.18, 4.85]} />
      {/* Chimney */}
      <mesh geometry={BOX} material={mats.roof} position={[1.3, 5.8, -0.8]} scale={[0.55, 1.4, 0.55]} castShadow />

      {/* 3D Porch Deck, Steps, Roof Overhang, Pillars & Railings */}
      <mesh geometry={BOX} material={mats.porch} position={[0, 0.22, 2.85]} scale={[4.6, 0.44, 1.55]} castShadow receiveShadow />
      <mesh geometry={BOX} material={mats.porch} position={[0, 0.12, 3.82]} scale={[1.6, 0.24, 0.45]} castShadow receiveShadow />
      <mesh geometry={BOX} material={mats.roof} position={[0, 2.85, 2.9]} rotation={[0.22, 0, 0]} scale={[4.8, 0.14, 1.85]} castShadow />
      {[-2.15, -0.9, 0.9, 2.15].map((x, i) => (
        <mesh key={'p' + i} geometry={BOX} material={mats.trim} position={[x, 1.55, 3.52]} scale={[0.14, 2.5, 0.14]} castShadow />
      ))}
      {/* Porch railings (left & right of stairs) */}
      {[-1.52, 1.52].map((x, i) => (
        <group key={'r' + i} position={[x, 0.85, 3.52]}>
          <mesh geometry={BOX} material={mats.trim} position={[0, 0.25, 0]} scale={[1.22, 0.08, 0.1]} />
          <mesh geometry={BOX} material={mats.trim} position={[0, -0.22, 0]} scale={[1.22, 0.08, 0.1]} />
          {[-0.45, -0.15, 0.15, 0.45].map((bx, j) => (
            <mesh key={j} geometry={BOX} material={mats.trim} position={[bx, 0, 0]} scale={[0.05, 0.48, 0.05]} />
          ))}
        </group>
      ))}

      {/* Recessed 3D Front Door + Frame */}
      <group position={[0, 1.42, 2.11]}>
        <mesh geometry={BOX} material={mats.trim} position={[0, 0, 0.02]} scale={[1.18, 2.16, 0.12]} />
        <mesh geometry={BOX} material={mats.door} position={[0, -0.02, 0.05]} scale={[0.96, 1.98, 0.08]} />
        <mesh geometry={BOX} material={mats.glow} position={[0, 0.42, 0.1]} scale={[0.62, 0.65, 0.02]} />
      </group>

      {/* Multi-pane glowing windows (ground + attic) */}
      {[[-1.45, 1.55, 2.12], [1.45, 1.55, 2.12], [0, 3.65, 2.12]].map(([x, y, z], i) => (
        <group key={'w' + i} position={[x, y, z]}>
          <mesh geometry={BOX} material={mats.trim} scale={[0.98, 1.18, 0.12]} />
          <mesh geometry={BOX} material={mats.glow} position={[0, 0, 0.06]} scale={[0.8, 1.0, 0.03]} />
          <mesh geometry={BOX} material={mats.trim} position={[0, 0, 0.08]} scale={[0.82, 0.05, 0.04]} />
          <mesh geometry={BOX} material={mats.trim} position={[0, 0, 0.08]} scale={[0.05, 1.02, 0.04]} />
          <mesh geometry={BOX} material={mats.trim} position={[0, -0.62, 0.08]} scale={[1.1, 0.08, 0.18]} />
        </group>
      ))}

      {/* Practical Warm Porch Lamp */}
      {porchLight && (
        <group position={[0.72, 2.28, 2.24]}>
          <mesh geometry={SPH} material={mats.lamp} scale={0.1} />
          <pointLight color="#ffaa44" intensity={6.5} distance={6.5} decay={1.8} />
        </group>
      )}
    </group>
  );
};

/**
 * LightShaft3D: Volumetric diagonal god-ray light beam with floating dust motes
 * (Grave Bell 00:28/00:32 & Bank Tunnel 00:00/00:20 style).
 */
export const LightShaft3D: React.FC<{
  position: V3;
  rotation?: V3;
  radiusTop?: number;
  radiusBottom?: number;
  length?: number;
  color?: string;
  opacity?: number;
  f?: number;
}> = ({
  position,
  rotation = [0, 0, -0.45],
  radiusTop = 0.45,
  radiusBottom = 1.6,
  length = 5.5,
  color = '#d8e6ff',
  opacity = 0.18,
  f = 0,
}) => {
  const mat = useMemo(() => new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  }), [color, opacity]);
  const moteMat = useMemo(() => new THREE.MeshBasicMaterial({
    color: '#ffffff',
    transparent: true,
    opacity: 0.65,
    depthWrite: false,
  }), []);
  const geo = useMemo(() => new THREE.CylinderGeometry(radiusTop, radiusBottom, length, 20, 1, true), [radiusTop, radiusBottom, length]);

  return (
    <group position={position} rotation={rotation}>
      <mesh geometry={geo} material={mat} />
      {Array.from({length: 14}, (_, i) => {
        const t = ((i * 0.17 + f * 0.0025) % 1) - 0.5;
        const ang = i * 2.4;
        const r = (radiusTop + (radiusBottom - radiusTop) * (t + 0.5)) * 0.55;
        return (
          <mesh
            key={i}
            geometry={SPH}
            material={moteMat}
            position={[Math.cos(ang) * r, -t * length * 0.85, Math.sin(ang) * r]}
            scale={0.018 + (i % 3) * 0.008}
          />
        );
      })}
    </group>
  );
};

/**
 * Room3D: Detailed interior shell with wood floorboards, two-tone or plank walls,
 * ceiling beams, baseboard, and a recessed window frame.
 */
export const Room3D: React.FC<{
  position?: V3;
  size?: V3;
  wallTopColor?: string;
  wallBottomColor?: string;
  floorColor?: string;
  windowGlow?: string;
}> = ({
  position = [0, 0, 0],
  size = [6.5, 3.8, 6.0],
  wallTopColor = '#dfd7cc',
  wallBottomColor = '#4c7596',
  floorColor = '#7d5336',
  windowGlow = '#4c659c',
}) => {
  const [w, h, d] = size;
  const mats = useMemo(() => ({
    wall: lookToon({map: drawTwoToneTileWall(wallTopColor, wallBottomColor, 2, 1)}),
    floor: lookToon({map: drawWoodFloor(floorColor, 3, 3)}),
    beam: lookToon({color: '#462c1e'}),
    trim: lookToon({color: '#e8e0d2'}),
    win: new THREE.MeshBasicMaterial({color: windowGlow}),
  }), [wallTopColor, wallBottomColor, floorColor, windowGlow]);

  return (
    <group position={position}>
      {/* Floor & Ceiling */}
      <mesh geometry={BOX} material={mats.floor} position={[0, -0.05, 0]} scale={[w, 0.1, d]} receiveShadow />
      <mesh geometry={BOX} material={mats.beam} position={[0, h + 0.05, 0]} scale={[w, 0.1, d]} />
      {/* Back, Left, Right Walls */}
      <mesh geometry={BOX} material={mats.wall} position={[0, h / 2, -d / 2]} scale={[w, h, 0.14]} receiveShadow />
      <mesh geometry={BOX} material={mats.wall} position={[-w / 2, h / 2, 0]} scale={[0.14, h, d]} receiveShadow />
      <mesh geometry={BOX} material={mats.wall} position={[w / 2, h / 2, 0]} scale={[0.14, h, d]} receiveShadow />
      {/* Ceiling Rafters / Beams */}
      {[-d * 0.3, 0, d * 0.3].map((z, i) => (
        <mesh key={i} geometry={BOX} material={mats.beam} position={[0, h - 0.12, z]} scale={[w, 0.22, 0.22]} castShadow />
      ))}
      {/* Recessed Back Window */}
      <group position={[0, h * 0.56, -d / 2 + 0.09]}>
        <mesh geometry={BOX} material={mats.trim} scale={[1.65, 1.75, 0.12]} />
        <mesh geometry={BOX} material={mats.win} position={[0, 0, 0.05]} scale={[1.42, 1.52, 0.04]} />
        <mesh geometry={BOX} material={mats.trim} position={[0, 0, 0.08]} scale={[1.45, 0.06, 0.05]} />
        <mesh geometry={BOX} material={mats.trim} position={[0, 0, 0.08]} scale={[0.06, 1.55, 0.05]} />
      </group>
    </group>
  );
};

/**
 * CutawaySoil3D: Layered underground earth cutaway slab (Grave Bell & Bank Tunnel style).
 */
export const CutawaySoil3D: React.FC<{position?: V3; size?: V3}> = ({
  position = [0, -1.6, 0],
  size = [8, 3.2, 2.2],
}) => {
  const mat = useMemo(() => lookToon({map: drawSoilCutaway(2, 1)}), []);
  return <mesh geometry={BOX} material={mat} position={position} scale={size} receiveShadow />;
};

/**
 * SmokePuff3D: Stylized 3D multi-sphere toon smoke cluster (replaces flat grey transparent circles).
 */
export const SmokePuff3D: React.FC<{position: V3; scale?: number; color?: string; f?: number}> = ({
  position,
  scale = 1,
  color = '#d5d2dc',
  f = 0,
}) => {
  const mat = useMemo(() => lookToon({color}), [color]);
  const drift = Math.sin(f * 0.08) * 0.06;
  return (
    <group position={position} scale={scale}>
      <mesh geometry={SPH} material={mat} position={[0, drift, 0]} scale={0.42} castShadow />
      <mesh geometry={SPH} material={mat} position={[0.32, 0.14 - drift, 0.08]} scale={0.34} castShadow />
      <mesh geometry={SPH} material={mat} position={[-0.3, 0.12 + drift, -0.06]} scale={0.31} castShadow />
      <mesh geometry={SPH} material={mat} position={[0.08, 0.32, -0.05]} scale={0.28} castShadow />
    </group>
  );
};

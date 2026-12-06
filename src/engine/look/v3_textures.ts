// ENGINE V3 Procedural Architectural & Environment Textures
// Decoded from reference shorts: clapboard siding, roof shingles, two-tone prison/interior tile walls,
// interior floorboards, and underground soil cutaways with strata, pebbles & roots.
import * as THREE from 'three';

const INK = '#241726';
const cv = (w: number, h: number) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
};
const mkTex = (c: HTMLCanvasElement, rx = 1, ry = 1) => {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  return t;
};
const R = (s: number) => () => ((s = (s * 16807) % 2147483647) / 2147483647);

/** Horizontal clapboard house siding with crisp ink plank seams & subtle grain (Grave Bell style) */
export function drawClapboard(base = '#3f6a8c', rx = 2, ry = 2) {
  const c = cv(256, 256), g = c.getContext('2d')!, rnd = R(17);
  g.fillStyle = base;
  g.fillRect(0, 0, 256, 256);
  const planks = 8, ph = 256 / planks;
  for (let i = 0; i < planks; i++) {
    const y = i * ph;
    g.fillStyle = `rgba(${rnd() > 0.5 ? '255,255,255' : '20,16,32'},${0.03 + rnd() * 0.06})`;
    g.fillRect(0, y, 256, ph);
    g.fillStyle = 'rgba(255,255,255,0.12)';
    g.fillRect(0, y + 2, 256, 3);
    g.fillStyle = 'rgba(24,18,36,0.45)';
    g.fillRect(0, y + ph - 3, 256, 3);
    g.fillStyle = INK;
    g.fillRect(0, y + ph - 1.5, 256, 1.5);
  }
  return mkTex(c, rx, ry);
}

/** Staggered roof shingles with inked edges */
export function drawRoofShingles(base = '#333b52', rx = 3, ry = 2) {
  const c = cv(256, 256), g = c.getContext('2d')!, rnd = R(41);
  g.fillStyle = base;
  g.fillRect(0, 0, 256, 256);
  const rows = 8, cols = 6, rh = 256 / rows, cw = 256 / cols;
  g.strokeStyle = INK;
  g.lineWidth = 2.5;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (cw * 0.5);
    for (let col = -1; col <= cols; col++) {
      const x = col * cw + off, y = r * rh;
      g.fillStyle = `rgba(${rnd() > 0.5 ? '255,255,255' : '15,12,24'},${0.04 + rnd() * 0.08})`;
      g.fillRect(x, y, cw, rh);
      g.strokeRect(x, y, cw, rh);
    }
  }
  return mkTex(c, rx, ry);
}

/** Two-tone institutional/prison wall: upper plaster + lower ceramic tile grid (Bank Tunnel style) */
export function drawTwoToneTileWall(topCol = '#e6dfd5', tileCol = '#4f7a9e', rx = 2, ry = 1) {
  const c = cv(256, 256), g = c.getContext('2d')!, rnd = R(29);
  const split = 128;
  g.fillStyle = topCol;
  g.fillRect(0, 0, 256, split);
  for (let i = 0; i < 400; i++) {
    g.fillStyle = `rgba(36,23,38,${rnd() * 0.04})`;
    g.fillRect(rnd() * 256, rnd() * split, 3, 3);
  }
  g.fillStyle = tileCol;
  g.fillRect(0, split, 256, 256 - split);
  const ts = 32;
  g.strokeStyle = 'rgba(24,20,34,0.45)';
  g.lineWidth = 2;
  for (let y = split; y < 256; y += ts) {
    for (let x = 0; x < 256; x += ts) {
      g.fillStyle = `rgba(${rnd() > 0.5 ? '255,255,255' : '10,16,30'},${rnd() * 0.07})`;
      g.fillRect(x + 1, y + 1, ts - 2, ts - 2);
      g.strokeRect(x, y, ts, ts);
    }
  }
  g.fillStyle = INK;
  g.fillRect(0, split - 2, 256, 4);
  return mkTex(c, rx, ry);
}

/** Underground soil cutaway with layered dirt strata, pebbles, and roots (Grave Bell / Bank Tunnel style) */
export function drawSoilCutaway(rx = 2, ry = 1) {
  const c = cv(256, 256), g = c.getContext('2d')!, rnd = R(73);
  const grad = g.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#4f6e34');
  grad.addColorStop(0.1, '#7a4526');
  grad.addColorStop(0.55, '#63361d');
  grad.addColorStop(1, '#3b2434');
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 256);
  // Subtle wavy strata lines
  g.strokeStyle = 'rgba(30,18,28,0.35)';
  g.lineWidth = 2;
  for (let y = 40; y < 240; y += 36) {
    g.beginPath();
    for (let x = 0; x <= 256; x += 16) {
      const yy = y + Math.sin(x * 0.05 + y) * 6;
      if (x === 0) g.moveTo(x, yy); else g.lineTo(x, yy);
    }
    g.stroke();
  }
  // Pebbles
  for (let i = 0; i < 36; i++) {
    const x = rnd() * 256, y = 28 + rnd() * 215, r = 3 + rnd() * 7;
    g.beginPath();
    g.ellipse(x, y, r, r * 0.7, rnd() * 3, 0, Math.PI * 2);
    g.fillStyle = rnd() > 0.5 ? '#9c8b82' : '#c7b8ad';
    g.fill();
    g.lineWidth = 1.5;
    g.strokeStyle = INK;
    g.stroke();
  }
  // Hanging roots near top
  g.strokeStyle = '#3a2216';
  g.lineWidth = 2;
  for (let i = 0; i < 8; i++) {
    let x = rnd() * 256, y = 20;
    g.beginPath();
    g.moveTo(x, y);
    for (let s = 0; s < 4; s++) {
      x += (rnd() - 0.5) * 20;
      y += 10 + rnd() * 12;
      g.lineTo(x, y);
    }
    g.stroke();
  }
  return mkTex(c, rx, ry);
}

/** Detailed interior wood floorboards with staggered joints */
export function drawWoodFloor(base = '#8f5d38', rx = 3, ry = 3) {
  const c = cv(256, 256), g = c.getContext('2d')!, rnd = R(53);
  g.fillStyle = base;
  g.fillRect(0, 0, 256, 256);
  const planks = 6, ph = 256 / planks;
  for (let i = 0; i < planks; i++) {
    const y = i * ph;
    g.fillStyle = `rgba(${rnd() > 0.5 ? '255,220,170' : '30,14,6'},${0.04 + rnd() * 0.09})`;
    g.fillRect(0, y, 256, ph);
    g.fillStyle = INK;
    g.fillRect(0, y, 256, 2);
    const joint = Math.floor(rnd() * 200) + 28;
    g.fillRect(joint, y, 2, ph);
  }
  return mkTex(c, rx, ry);
}

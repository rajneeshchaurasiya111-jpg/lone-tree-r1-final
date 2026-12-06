// R2S-V6 Round 1 Staging for Lone Tree (Target Fixation)
// Fixes: zero chair clipping, Sheriff green cruiser (#2f6e49), rainy night Target Fixation, clean framing clearances.
import {TOTAL, shotAt, cl, ease, type V3} from '../../engine/core/clock';
import {autoGaze, carOn, seatOf, type Key} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';

export {TOTAL, shotAt};

export type Stage = {
  people: PersonP[];
  carts: CartP[];
  extra: string[];
  cars: CarP[];
  meters: MeterP[];
  things: Things;
  clock: number;
  nStoryCars: number;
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

const TREE_Z = -1.75;
const SHERIFF_COL = '#2c4f3b'; // Reference green-and-white Sheriff cruiser

export function stage(f: number): Stage {
  const s = shotAt(f);
  const lf = s.lf;
  const P: PersonP[] = [];
  const K: CarP[] = [];
  const Mt: MeterP[] = [];

  let isNight = false;
  let showArrow = false;
  let arrowFlash = false;
  let showDaysSign = true;
  let showTowTruck = false;
  let showLawnChair = false;
  let chopAngle = 0;
  let treeGone = false;
  let crashSmoke: V3 | null = null;
  let showAxe = false;
  let axeSwing = 0;
  let axePos: V3 = [-0.85, 0.92, -1.2];
  let sheriffSiren = false;
  let sheriffPos: V3 | null = null;
  let eyeLockTarget: V3 | null = null;

  switch (s.name) {
    case 'hook': {
      // Car barrels down straight highway toward tree on left
      const path: Key[] = [
        [0, -22.0, 2.2],
        [50, -8.5, 1.8],
        [82, -2.0, -0.55],
        [140, -2.0, -0.55],
      ];
      const car = carOn(path, lf, '#6c7d8e', 0);
      K.push(car);
      P.push({
        who: 'youngman',
        p: seatOf(car),
        inCar: true,
        ...seq(lf, [[0, 'idle', 'neutral'], [52, 'shrug', 'worried'], [80, 'bounce', 'shock']]),
        gaze: [0, 1.4, TREE_Z],
      });
      if (lf >= 82) crashSmoke = [-0.7, 1.15, -0.9];
      break;
    }

    case 'empty_road': {
      // High drone shot straight down the dead-straight highway
      const passCar = carOn([[0, -28, 3.8], [180, 28, 3.8]], lf, '#3d5878', 0);
      K.push(passCar);
      P.push({who: 'shopper2', p: seatOf(passCar), inCar: true, act: 'idle', expr: 'neutral', gaze: [0, 1.8, TREE_Z]});
      break;
    }

    case 'weekly_hit': {
      // "DAYS SINCE LAST CRASH: 7" + weekly crash
      const car = carOn([[0, -11, 1.5], [30, -2.0, -0.58], [90, -2.0, -0.58]], lf, '#3f7a7c', 0);
      K.push(car);
      if (lf < 38) {
        P.push({who: 'woman', p: seatOf(car), inCar: true, act: 'bounce', expr: 'shock', gaze: [0, 1.4, TREE_Z]});
      } else {
        P.push({
          who: 'woman',
          p: [-2.4, 0, 1.25],
          ...seq(lf - 38, [[0, 'shrug', 'shock'], [24, 'slump', 'worried']]),
          gaze: [0, 1.5, TREE_Z],
        });
      }
      if (lf >= 30) crashSmoke = [-0.7, 1.15, -0.9];
      break;
    }

    case 'flashing_arrow': {
      // Giant curved C-shaped red marquee arrow "DON'T HIT THIS TREE" + crashes double
      showArrow = lf >= 12;
      arrowFlash = lf >= 20;
      P.push({
        who: 'man',
        p: [1.55, 0, -0.55],
        ...seq(lf, [[0, 'point', 'proud'], [45, 'present', 'happy'], [95, 'shrug', 'shock']]),
        gaze: [-1.2, 2.1, TREE_Z],
      });
      const c1 = carOn([[0, -15, 1.8], [85, -2.1, -0.5], [170, -2.1, -0.5]], lf, '#3b5a7a', 0);
      const c2 = carOn([[50, -19, 2.4], [118, -5.8, 0.3], [170, -5.8, 0.3]], lf, '#b2392a', 0);
      K.push(c1, c2);
      P.push({who: 'youngman', p: seatOf(c1), inCar: true, act: 'bounce', expr: 'shock'});
      if (lf >= 85) crashSmoke = [-0.8, 1.2, -0.85];
      break;
    }

    case 'tow_truck': {
      // Red & white TREE TOWING truck + tow truck guy cleanly beside/in front of lawn chair (ZERO clipping!)
      showArrow = true;
      arrowFlash = true;
      showTowTruck = true;
      showLawnChair = true;
      K.push({p: [-2.1, 0, -0.5], ry: 0.35, col: '#b2392a'});
      P.push({
        who: 'mechanic',
        p: [2.65, 0, -1.55],
        ...seq(lf, [[0, 'proud', 'smug'], [35, 'cheer', 'grin'], [85, 'wink', 'happy']]),
        gaze: 'cam',
      });
      crashSmoke = [-0.8, 1.1, -0.85];
      break;
    }

    case 'sheriff_drive': {
      // Sheriff creeps at 15 mph in green cruiser -> slams right into tree at lf=125
      showArrow = true;
      arrowFlash = true;
      showTowTruck = true;
      showLawnChair = true;
      sheriffSiren = true;
      const cruiserPath: Key[] = [
        [0, -12.0, 2.1],
        [75, -5.6, 1.4],
        [125, -2.05, -0.52],
        [200, -2.05, -0.52],
      ];
      const cruiser = carOn(cruiserPath, lf, SHERIFF_COL, 0);
      K.push(cruiser);
      sheriffPos = cruiser.p;
      P.push({
        who: 'cop',
        p: seatOf(cruiser),
        inCar: true,
        ...seq(lf, [[0, 'idle', 'smug'], [65, 'lookSide', 'worried'], [122, 'bounce', 'shock']]),
        gaze: [0, 1.6, TREE_Z],
      });
      P.push({
        who: 'mechanic',
        p: [2.65, 0, -1.55],
        ...seq(lf, [[0, 'idle', 'smug'], [125, 'cheer', 'grin']]),
        gaze: [0, 1.2, -0.5],
      });
      if (lf >= 125) crashSmoke = [-0.75, 1.2, -0.85];
      break;
    }

    case 'chop_tree': {
      // Sheriff climbs out furious, stands CLEAR of cruiser in foreground, chops tree down!
      showArrow = true;
      arrowFlash = lf < 120;
      showTowTruck = true;
      showLawnChair = true;
      sheriffSiren = true;
      K.push({p: [-3.4, 0, -0.55], ry: 0.25, col: SHERIFF_COL});
      sheriffPos = [-3.4, 0, -0.55];
      showAxe = true;
      const swingPhase = lf < 115 ? Math.sin(lf * 0.28) * 0.95 : -0.4;
      axeSwing = swingPhase;
      axePos = [-0.65, 0.95, -0.85];
      if (lf >= 112) {
        chopAngle = ease(cl((lf - 112) / 34)) * (Math.PI / 2);
      }
      P.push({
        who: 'cop',
        p: [-0.95, 0, -0.65],
        ...seq(lf, [
          [0, 'point', 'angry'],
          [22, 'flex', 'rage'],
          [115, 'proud', 'smug'],
        ]),
        gaze: [0, 1.2, TREE_Z],
      });
      P.push({
        who: 'mechanic',
        p: [2.65, 0, -1.55],
        ...seq(lf, [
          [0, 'shrug', 'worried'],
          [115, 'slump', 'sad'],
          [155, 'tired', 'shock'],
        ]),
        gaze: [0, 1.2, TREE_Z],
      });
      break;
    }

    case 'stump_crash': {
      // Fixed cruiser drives back out -> plows straight into the stump next to curved arrow!
      treeGone = true;
      showArrow = true;
      arrowFlash = true;
      showTowTruck = true;
      showLawnChair = true;
      sheriffSiren = true;
      const path: Key[] = [
        [0, -16.0, 2.3],
        [85, -6.5, 1.6],
        [140, -2.05, -0.55],
        [210, -2.05, -0.55],
      ];
      const cruiser = carOn(path, lf, SHERIFF_COL, 0);
      K.push(cruiser);
      sheriffPos = cruiser.p;
      P.push({
        who: 'cop',
        p: seatOf(cruiser),
        inCar: true,
        ...seq(lf, [[0, 'idle', 'happy'], [80, 'wink', 'proud'], [138, 'bounce', 'shock']]),
        gaze: [0, 0.7, TREE_Z],
      });
      P.push({
        who: 'mechanic',
        p: [2.65, 0, -1.55],
        ...seq(lf, [[0, 'slump', 'sad'], [140, 'cheer', 'grin']]),
        gaze: [0, 0.8, TREE_Z],
      });
      if (lf >= 140) crashSmoke = [-0.8, 1.1, -0.85];
      break;
    }

    case 'target_fixation': {
      // DRAMATIC RAINY NIGHT (Matches Reference 00:44-00:54! Car immediately visible, face clear above door)
      isNight = true;
      showArrow = true;
      arrowFlash = true;
      showDaysSign = false;
      sheriffSiren = true;
      const demoCar = carOn([[0, -11.5, 2.2], [190, -5.2, 1.1], [380, -2.3, -0.4]], lf, SHERIFF_COL, 0);
      K.push(demoCar);
      sheriffPos = demoCar.p;
      const rawSeat = seatOf(demoCar);
      const drvPos: V3 = [rawSeat[0], rawSeat[1], rawSeat[2]];
      P.push({
        who: 'cop',
        p: drvPos,
        inCar: true,
        ...seq(lf, [[0, 'idle', 'neutral'], [110, 'lookSide', 'surprised'], [220, 'shrug', 'worried']]),
        gaze: [-0.8, 2.1, TREE_Z],
      });
      if (lf >= 140) {
        eyeLockTarget = [drvPos[0], 1.52, drvPos[2]];
      }
      break;
    }

    case 'final_stump': {
      // Rainy Night Stump Reveal + Final Comedy Beat (Matches Reference 00:56!)
      isNight = true;
      treeGone = true;
      showArrow = true;
      arrowFlash = true;
      showDaysSign = false;
      showTowTruck = true;
      showLawnChair = true;
      sheriffSiren = true;
      const cruiser = carOn([[0, -12.0, 2.0], [160, -2.05, -0.55], [360, -2.05, -0.55]], lf, SHERIFF_COL, 0);
      K.push(cruiser);
      sheriffPos = cruiser.p;
      if (lf >= 160) crashSmoke = [-0.8, 1.15, -0.85];
      P.push({
        who: 'cop',
        p: lf < 190 ? seatOf(cruiser) : [-2.6, 0, 1.15],
        inCar: lf < 190,
        ...seq(lf, [[0, 'idle', 'worried'], [158, 'bounce', 'shock'], [195, 'slump', 'rage']]),
        gaze: [0, 0.6, TREE_Z],
      });
      P.push({
        who: 'mechanic',
        p: [2.65, 0, -1.55],
        ...seq(lf, [[0, 'proud', 'smug'], [165, 'cheer', 'grin'], [250, 'wink', 'happy']]),
        gaze: 'cam',
      });
      break;
    }
  }

  autoGaze(P, Mt);
  return {
    people: P,
    carts: [],
    extra: [],
    cars: K,
    meters: Mt,
    things: {},
    clock: 11 + f / 30 / 120,
    nStoryCars: K.length,
    isNight,
    showArrow,
    arrowFlash,
    showDaysSign,
    showTowTruck,
    showLawnChair,
    chopAngle,
    treeGone,
    crashSmoke,
    showAxe,
    axeSwing,
    axePos,
    sheriffSiren,
    sheriffPos,
    eyeLockTarget,
  };
}

// R2S-V6 Round 1 Camera Takes for Lone Tree (Target Fixation)
// Matched to Reference video_1.mp4:
//  - Down-the-road vanishing point angles (az ~75-86 deg looking along X highway!)
//  - Zero CAMIN (fixed 00:28 chop_tree camera so cruiser never blocks lens)
//  - Clean framing of mechanic beside lawn chair (zero clipping)
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {SHOT_REAL as R} from './timeline';

export const PROPS: Props = {
  tree: [[0, 2.5, -1.75], [2.0, 2.5, 1.8]],
  arrow: [[-0.8, 2.25, -1.4], [1.6, 1.6, 0.8]],
  daysign: [[-2.0, 1.6, -1.4], [2.0, 1.6, 1.0]],
  stump: [[-0.4, 1.1, -1.6], [1.4, 1.2, 1.2]],
  road: [[0.0, 1.5, 2.5], [4.0, 2.2, 4.5]],
  towzone: [[4.5, 1.3, -2.2], [2.6, 1.5, 2.2]],
};

export const TAKES: Take[] = [
  {
    name: 'hook',
    why: 'Ref 00:00: Down-the-road perspective beside giant oak tree as car steers right into it',
    keys: [
      K(R.hook, ['car:0', 'prop:tree'], 'FS', 64, 8, 42, {push: 1.10, arc: -10}),
      K(R.hook + 2.4, ['car:0', 'prop:tree'], 'MS', 34, 8, 38, {move: 'arc', dur: 0.50, push: 1.08}),
    ],
  },
  {
    name: 'empty_road',
    why: 'Ref 00:04: High drone shot looking straight down the dead-straight highway with long tree shadow',
    keys: [
      K(R.empty_road, 'prop:road', 'WS', -82, 26, 46, {push: 1.12, arc: 6}),
      K(R.empty_road + 3.4, 'prop:tree', 'FS', 28, 10, 40, {move: 'arc', dur: 0.55, push: 1.08}),
    ],
  },
  {
    name: 'weekly_hit',
    why: 'Ref 00:08: Hero tree trunk + DAYS SINCE LAST CRASH 7 sign + weekly crash',
    keys: [
      K(R.weekly_hit, 'prop:daysign', 'FS', 18, 6, 40, {push: 1.10}),
      K(R.weekly_hit + 1.4, 'woman', 'MCU', -22, 4, 38, {move: 'arc', dur: 0.6, push: 1.06}),
    ],
  },
  {
    name: 'flashing_arrow',
    why: 'Ref 00:12: Hero reveal of giant curved C-shaped DONT HIT THIS TREE marquee arrow + double crash',
    keys: [
      K(R.flashing_arrow, 'prop:arrow', 'MS', 18, -2, 38, {push: 1.10, arc: -6}),
      K(R.flashing_arrow + 2.8, ['car:0', 'prop:tree'], 'FS', 42, 14, 44, {move: 'pullpush', dur: 0.50, push: 1.08}),
    ],
  },
  {
    name: 'tow_truck',
    why: 'Ref 00:16: Red & white TREE TOWING truck + smug tow truck guy next to lawn chair & cash',
    keys: [
      K(R.tow_truck, 'prop:towzone', 'FS', -26, 8, 42, {push: 1.08, arc: 6}),
      K(R.tow_truck + 2.1, 'mechanic', 'MCU', -18, 4, 38, {move: 'dolly', dur: 0.45, push: 1.06}),
    ],
  },
  {
    name: 'sheriff_drive',
    why: 'Ref 00:24: 15 mph suspense tracking on green Sheriff cruiser slamming into tree',
    keys: [
      K(R.sheriff_drive, 'car:0', 'MS', 32, 8, 38, {push: 1.10, arc: -6}),
      K(R.sheriff_drive + 3.2, ['car:0', 'prop:tree'], 'FS', 28, 8, 40, {move: 'arc', dur: 0.50, push: 1.10}),
    ],
  },
  {
    name: 'chop_tree',
    why: 'Ref 00:28: Clean low-angle furious Sheriff chopping tree (zero CAMIN!) -> shocked tow truck guy',
    keys: [
      K(R.chop_tree, 'cop', 'MS', 18, 4, 38, {push: 1.08, arc: -6}),
      K(R.chop_tree + 3.4, ['cop', 'prop:tree'], 'FS', 30, 12, 42, {move: 'pullpush', dur: 0.50, push: 1.06}),
      K(R.chop_tree + 5.2, 'mechanic', 'MCU', -20, 4, 38, {move: 'arc', dur: 0.45, push: 1.08}),
    ],
  },
  {
    name: 'stump_crash',
    why: 'Ref 00:36-00:40: Sheriff enjoying empty road -> plows straight into stump beside curved arrow',
    keys: [
      K(R.stump_crash, 'car:0', 'FS', 34, 10, 42, {push: 1.10}),
      K(R.stump_crash + 4.0, ['car:0', 'prop:stump'], 'MS', 26, 8, 38, {move: 'dolly', dur: 0.45, push: 1.10}),
    ],
  },
  {
    name: 'target_fixation',
    why: 'Ref 00:44-00:52: Immediate rainy night hero shot of glowing arrow + approaching cruiser -> clean high-angle Sheriff face',
    keys: [
      K(R.target_fixation, ['prop:arrow', 'prop:tree'], 'FS', -38, 9, 44, {push: 1.10, arc: 12}),
      K(R.target_fixation + 4.6, 'prop:arrow', 'MS', 20, -2, 38, {move: 'arc', dur: 0.50, push: 1.10}),
      K(R.target_fixation + 8.5, ['car:0', 'cop'], 'FS', 28, 9, 40, {move: 'dolly', dur: 0.45, push: 1.08}),
    ],
  },
  {
    name: 'final_stump',
    why: 'Ref 00:56: Rainy night glowing arrow pointing at stump -> crash -> grinning tow truck guy -> crisp FS callback',
    keys: [
      K(R.final_stump, ['car:0', 'prop:stump'], 'FS', -56, 12, 42, {push: 1.10, arc: 10}),
      K(R.final_stump + 7.4, 'mechanic', 'MCU', -18, 4, 38, {move: 'dolly', dur: 0.35, push: 1.05}),
      K(R.final_stump + 10.4, ['car:0', 'prop:stump', 'mechanic'], 'FS', 18, 10, 42, {move: 'dolly', dur: 0.6, push: 1.05}),
    ],
  },
];

export const KICKS: Kick[] = [
  {t: R.hook + 2.75, a: 1.3, z: 0.05},
  {t: R.weekly_hit + 1.0, a: 1.2, z: 0.04},
  {t: R.flashing_arrow + 2.85, a: 1.4, z: 0.05},
  {t: R.sheriff_drive + 4.18, a: 1.5, z: 0.06},
  {t: R.chop_tree + 4.8, a: 1.6, z: 0.05},
  {t: R.stump_crash + 4.68, a: 1.5, z: 0.06},
  {t: R.final_stump + 5.35, a: 1.4, z: 0.05},
];

export const WHIPS: Whip[] = [];

export const FLASHES: Flash[] = [
  {t: R.hook + 2.75, a: 0.25},
  {t: R.sheriff_drive + 4.18, a: 0.30},
  {t: R.stump_crash + 4.68, a: 0.30},
  {t: R.final_stump + 5.35, a: 0.28},
];

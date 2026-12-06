// R2S-V6 Round 1 Lighting Story: Crisp Farmland Day -> Dramatic Rainy Night (Target Fixation)
import type {Tod} from '../../engine/look/look';
import {SHOT_REAL as R} from './timeline';

export const TOD: [number, Tod][] = [
  [0, 'day'],
  [R.target_fixation, 'day'],
];

export const INTERIOR = {
  shots: [] as string[],
  centre: [0, 0] as [number, number],
  pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 2.5, 0] as [number, number, number],
  lampPt: [0, 2.4, 0] as [number, number, number],
  cool: [0, 2.2, 0] as [number, number, number],
  warm: [0, 2.7, 0] as [number, number, number],
};

/** Rainy night mood (0.86) during Target Fixation & Final Stump to match Reference 00:44-00:56 */
export const MOOD = (f: number) => {
  const t = f / 30;
  if (t >= R.target_fixation) return 0.86;
  return 0.0;
};

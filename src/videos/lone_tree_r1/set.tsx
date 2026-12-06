// R2S-V6 Round 1 Set for Lone Tree (Target Fixation)
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {Car} from '../../engine/kits/downtown/street';
import {LoneTreeWorld} from './LoneTreeWorld';
import type {Stage} from './stage';

export const AUDIO: {voice: string | null; bed: string | null} = {
  voice: 'lone_tree_r1/master_audio.wav',
  bed: null,
};

export const useSetData = () => null;

type P = {d: any; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};

export const SetBefore: React.FC<P> = ({f, st, tod}) => (
  <>
    <LoneTreeWorld
      f={f}
      tod={tod}
      isNight={st.isNight}
      showArrow={st.showArrow}
      arrowFlash={st.arrowFlash}
      showDaysSign={st.showDaysSign}
      showTowTruck={st.showTowTruck}
      showLawnChair={st.showLawnChair}
      chopAngle={st.chopAngle}
      treeGone={st.treeGone}
      crashSmoke={st.crashSmoke}
      showAxe={st.showAxe}
      axeSwing={st.axeSwing}
      axePos={st.axePos}
      sheriffSiren={st.sheriffSiren}
      sheriffPos={st.sheriffPos}
      eyeLockTarget={st.eyeLockTarget}
    />
    {st.cars.map((c, i) => (
      <Car key={`car-${i}`} c={c} />
    ))}
  </>
);

export const SetAfter: React.FC<P> = () => null;

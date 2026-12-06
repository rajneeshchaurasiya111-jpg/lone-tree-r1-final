#!/usr/bin/env python3
"""ENGINE V3 Procedural SFX Synthesizer (zero external dependencies).
Generates crisp, broadcast-ready WAV sound effects for animated shorts:
  whoosh_soft, whoosh_whip, bass_drop, bass_thud, pop, bell_ding,
  riser, heartbeat, click, tick, shimmer

Usage:
  python3 synth_sfx.py <output_dir>           # generates full pack
  python3 synth_sfx.py <preset> <out.wav>     # generates single preset
"""
import math
import os
import random
import struct
import sys
import wave

SR = 48000


def _write_wav(path, samples):
    os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
    peak = max((abs(s) for s in samples), default=1.0)
    scale = 0.92 / peak if peak > 1e-6 else 1.0
    with wave.open(path, 'w') as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        frames = bytearray()
        for s in samples:
            v = max(-1.0, min(1.0, s * scale))
            frames += struct.pack('<h', int(v * 32767))
        wf.writeframes(bytes(frames))


def _lpf(samples, cutoff_hz):
    rc = 1.0 / (2.0 * math.pi * max(20.0, cutoff_hz))
    dt = 1.0 / SR
    alpha = dt / (rc + dt)
    out = []
    y = 0.0
    for x in samples:
        y += alpha * (x - y)
        out.append(y)
    return out


def gen_whoosh(dur=0.28, bright=1400.0, seed=11):
    rng = random.Random(seed)
    n = int(SR * dur)
    noise = [rng.uniform(-1.0, 1.0) for _ in range(n)]
    filt = _lpf(noise, bright)
    out = []
    for i, x in enumerate(filt):
        t = i / max(1, n - 1)
        env = math.sin(math.pi * t) ** 1.6
        sweep = 0.35 * math.sin(2.0 * math.pi * (140.0 + 380.0 * math.sin(math.pi * t)) * (i / SR))
        out.append((x * 0.85 + sweep * 0.15) * env)
    return out


def gen_bass_drop(dur=0.65, f_start=115.0, f_end=42.0):
    n = int(SR * dur)
    out = []
    phase = 0.0
    for i in range(n):
        t = i / SR
        u = t / dur
        freq = f_end + (f_start - f_end) * math.exp(-7.5 * u)
        phase += 2.0 * math.pi * freq / SR
        env = min(1.0, t / 0.008) * math.exp(-4.2 * u)
        punch = math.sin(phase) + 0.25 * math.sin(2.0 * phase)
        out.append(math.tanh(punch * 1.4) * env)
    return out


def gen_bass_thud(dur=0.24):
    return gen_bass_drop(dur=dur, f_start=150.0, f_end=55.0)


def gen_pop(dur=0.11):
    n = int(SR * dur)
    out = []
    phase = 0.0
    for i in range(n):
        t = i / SR
        u = t / dur
        freq = 220.0 + 520.0 * (u ** 0.65)
        phase += 2.0 * math.pi * freq / SR
        env = math.sin(math.pi * min(1.0, u)) * math.exp(-5.0 * u)
        out.append(math.sin(phase) * env)
    return out


def gen_bell_ding(dur=0.85):
    n = int(SR * dur)
    partials = [(1046.5, 1.0, 3.2), (2093.0, 0.45, 5.0), (2793.8, 0.25, 7.5), (4186.0, 0.12, 10.0)]
    out = []
    for i in range(n):
        t = i / SR
        attack = min(1.0, t / 0.003)
        s = sum(amp * math.sin(2.0 * math.pi * f * t) * math.exp(-dec * t) for f, amp, dec in partials)
        out.append(s * attack)
    return out


def gen_riser(dur=0.75, seed=23):
    rng = random.Random(seed)
    n = int(SR * dur)
    noise = _lpf([rng.uniform(-1.0, 1.0) for _ in range(n)], 2200.0)
    out = []
    phase = 0.0
    for i, nx in enumerate(noise):
        u = i / max(1, n - 1)
        freq = 160.0 * (4.5 ** u)
        phase += 2.0 * math.pi * freq / SR
        env = (u ** 2.1) * (1.0 if u < 0.96 else (1.0 - u) / 0.04)
        out.append((0.6 * nx + 0.4 * math.sin(phase)) * env)
    return out


def gen_heartbeat(dur=0.55):
    b1 = gen_bass_drop(dur=0.18, f_start=95.0, f_end=46.0)
    b2 = gen_bass_drop(dur=0.20, f_start=85.0, f_end=42.0)
    gap = [0.0] * int(SR * 0.14)
    return b1 + gap + [x * 0.8 for x in b2]


def gen_click(dur=0.06, freq=1800.0):
    n = int(SR * dur)
    return [math.sin(2.0 * math.pi * freq * (i / SR)) * math.exp(-65.0 * (i / SR)) for i in range(n)]


def gen_tick(dur=0.05):
    return gen_click(dur=dur, freq=2600.0)


def gen_shimmer(dur=0.65):
    n = int(SR * dur)
    freqs = [1760.0, 1864.66, 2349.32, 3135.96]
    out = []
    for i in range(n):
        t = i / SR
        u = t / dur
        env = math.sin(math.pi * u) ** 1.2
        vib = 1.0 + 0.004 * math.sin(2.0 * math.pi * 6.5 * t)
        s = sum(math.sin(2.0 * math.pi * f * vib * t) for f in freqs) / len(freqs)
        out.append(s * env)
    return out


PRESETS = {
    'whoosh_soft': lambda: gen_whoosh(0.28, 1200.0, 11),
    'whoosh_whip': lambda: gen_whoosh(0.18, 2400.0, 17),
    'bass_drop': lambda: gen_bass_drop(0.65, 115.0, 42.0),
    'bass_thud': lambda: gen_bass_thud(0.24),
    'pop': lambda: gen_pop(0.11),
    'bell_ding': lambda: gen_bell_ding(0.85),
    'riser': lambda: gen_riser(0.75, 23),
    'heartbeat': lambda: gen_heartbeat(0.55),
    'click': lambda: gen_click(0.06, 1800.0),
    'tick': lambda: gen_tick(0.05),
    'shimmer': lambda: gen_shimmer(0.65),
}


def generate_preset(name, out_path):
    key = name if name in PRESETS else 'whoosh_soft'
    _write_wav(out_path, PRESETS[key]())
    return out_path


def generate_pack(out_dir):
    os.makedirs(out_dir, exist_ok=True)
    for name in PRESETS:
        generate_preset(name, os.path.join(out_dir, f"{name}.wav"))
    print(f"Generated {len(PRESETS)} procedural SFX files in {out_dir}")


if __name__ == '__main__':
    if len(sys.argv) == 2:
        generate_pack(sys.argv[1])
    elif len(sys.argv) == 3:
        generate_preset(sys.argv[1], sys.argv[2])
        print("Saved:", sys.argv[2])
    else:
        print("Usage: python3 synth_sfx.py <out_dir> OR python3 synth_sfx.py <preset> <out.wav>")
        sys.exit(1)

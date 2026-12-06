#!/usr/bin/env python3
"""ENGINE V3 Audio Style Master Auto-Mixer:
Takes voice.wav + AUDIO_SHEET.json (BGM + Ambience + Twist-Drop Mutes + Spatial SFX cues):
  1. Hero Voiceover: Broadcast EQ (HPF 85Hz, +1.5dB @ 180Hz, -2dB @ 320Hz, +2.5dB @ 3.5kHz, +1.5dB @ 10kHz) + 3:1 compression
  2. BGM Bed: Vocal-scoop EQ (-3.5dB @ 2.5kHz) + Twist-Drop silence windows + automatic sidechain ducking under voice
  3. Room Tone / Ambience Bed: Band-passed environmental glue (-34 to -38 LUFS)
  4. Spatial SFX & Micro-Foley: Millisecond-accurate delay, L/R stereo panning, and automatic procedural SFX synthesis fallback via synth_sfx.py
  5. Final YouTube Shorts loudness master (-14 LUFS, -1.5 dBTP)

Usage:
  python3 mix_audio.py <voice.wav> <AUDIO_SHEET.json> <out_master.wav>
"""
import json
import os
import subprocess
import sys
import tempfile

TOOLS_DIR = os.path.dirname(os.path.abspath(__file__))
if TOOLS_DIR not in sys.path:
    sys.path.insert(0, TOOLS_DIR)

try:
    import synth_sfx
except Exception:
    synth_sfx = None


def _pan_filter(pan_val):
    p = max(-1.0, min(1.0, float(pan_val)))
    l_gain = round(min(1.0, 1.0 - p * 0.5), 3)
    r_gain = round(min(1.0, 1.0 + p * 0.5), 3)
    return f"pan=stereo|c0={l_gain}*c0|c1={r_gain}*c1"


def _twist_mute_expr(drops):
    if not drops:
        return None
    parts = []
    for d in drops:
        s = float(d['start_sec'])
        e = float(d['end_sec'])
        mute_db = float(d.get('mute_db', -40.0))
        lin = round(10.0 ** (mute_db / 20.0), 5)
        parts.append(f"if(between(t,{s:.3f},{e:.3f}),{lin},1)")
    return "*".join(parts)


def mix(voice_path, sheet_path, out_path):
    with open(sheet_path, 'r', encoding='utf-8') as f:
        sheet = json.load(f)

    bgm_path = sheet.get('bgm_track')
    bgm_db = float(sheet.get('bgm_volume_db', -15))
    amb_path = sheet.get('ambience_track')
    amb_db = float(sheet.get('ambience_volume_db', -36))
    duck_ratio = float(sheet.get('ducking_ratio', 4.0))
    twist_drops = sheet.get('twist_drops', [])

    tmp_dir = tempfile.mkdtemp(prefix='v3_sfx_')
    resolved_cues = []
    for i, c in enumerate(sheet.get('sfx_cues', [])):
        fpath = c.get('file', '')
        if fpath and os.path.exists(fpath):
            resolved_cues.append((fpath, c))
        elif synth_sfx is not None:
            preset = c.get('synth') or os.path.splitext(os.path.basename(fpath))[0]
            gen_path = os.path.join(tmp_dir, f"cue_{i}_{preset}.wav")
            synth_sfx.generate_preset(preset, gen_path)
            resolved_cues.append((gen_path, c))

    inputs = ['-i', voice_path]
    filter_parts = [
        "[0:a]aformat=channel_layouts=stereo,"
        "highpass=f=85,"
        "equalizer=f=180:t=q:w=1.0:g=1.5,"
        "equalizer=f=320:t=q:w=1.4:g=-2.0,"
        "equalizer=f=3500:t=q:w=1.2:g=2.5,"
        "treble=g=1.5:f=10000,"
        "acompressor=threshold=-18dB:ratio=3:attack=5:release=60,"
        "asplit=2[voice_main][voice_sc]"
    ]

    mix_labels = ['[voice_main]']
    idx = 1

    if bgm_path and os.path.exists(bgm_path):
        inputs += ['-stream_loop', '-1', '-i', bgm_path]
        bgm_chain = (
            f"[{idx}:a]aformat=channel_layouts=stereo,"
            f"equalizer=f=2500:t=q:w=1.0:g=-3.5,"
            f"volume={bgm_db}dB"
        )
        drop_expr = _twist_mute_expr(twist_drops)
        if drop_expr:
            bgm_chain += f",volume='{drop_expr}':eval=frame"
        bgm_chain += "[bgm_eq]"
        filter_parts.append(bgm_chain)
        filter_parts.append(
            f"[bgm_eq][voice_sc]sidechaincompress=threshold=0.02:ratio={duck_ratio}:attack=15:release=240:makeup=1[bgm_ducked]"
        )
        mix_labels.append('[bgm_ducked]')
        idx += 1

    if amb_path and os.path.exists(amb_path):
        inputs += ['-stream_loop', '-1', '-i', amb_path]
        filter_parts.append(
            f"[{idx}:a]aformat=channel_layouts=stereo,highpass=f=120,lowpass=f=6000,"
            f"volume={amb_db}dB[amb_bed]"
        )
        mix_labels.append('[amb_bed]')
        idx += 1

    for c_i, (fpath, cue) in enumerate(resolved_cues):
        inputs += ['-i', fpath]
        delay_ms = max(0, int(round(float(cue['time_sec']) * 1000)))
        gain_db = float(cue.get('gain_db', -7))
        pan = float(cue.get('pan', 0.0))
        is_bass = 'bass' in fpath.lower() or 'bass' in str(cue.get('synth', '')).lower()
        hpf = "" if is_bass else "highpass=f=100,"
        lbl = f"[sfx_{c_i}]"
        filter_parts.append(
            f"[{idx}:a]aformat=channel_layouts=stereo,{hpf}"
            f"volume={gain_db}dB,{_pan_filter(pan)},adelay={delay_ms}|{delay_ms}{lbl}"
        )
        mix_labels.append(lbl)
        idx += 1

    n_inputs = len(mix_labels)
    filter_parts.append(
        f"{''.join(mix_labels)}amix=inputs={n_inputs}:duration=first:dropout_transition=0:normalize=0,"
        "loudnorm=I=-14:TP=-1.5:LRA=9[out]"
    )

    cmd = [
        'ffmpeg', '-y', *inputs,
        '-filter_complex', ';'.join(filter_parts),
        '-map', '[out]', '-ar', '48000', '-c:a', 'pcm_s16le', out_path
    ]
    print(f"Running V3 FFmpeg master mix ({len(resolved_cues)} SFX cues, {len(twist_drops)} twist drops)...")
    subprocess.run(cmd, check=True)
    print("Mastered audio saved to:", out_path)


if __name__ == '__main__':
    if len(sys.argv) < 4:
        print("Usage: python3 mix_audio.py <voice.wav> <AUDIO_SHEET.json> <out_master.wav>")
        sys.exit(1)
    mix(sys.argv[1], sys.argv[2], sys.argv[3])

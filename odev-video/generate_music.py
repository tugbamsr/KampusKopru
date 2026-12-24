"""Synthesize a warm, uplifting, copyright-free corporate-ambient music bed for Reels/Shorts."""
import os
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

OUT_PATH = os.path.join(os.path.dirname(__file__), "audio", "bg_music.wav")
os.makedirs(os.path.dirname(OUT_PATH), exist_ok=True)

SR = 44100
DURATION = 75.0  # slightly longer than max video length; will be trimmed & faded
N = int(SR * DURATION)
t = np.arange(N, dtype=np.float64) / SR

# Uplifting modern chord progression in F# minor / A major feel (inspiring, institutional, tech)
# A major -> E major -> F# minor -> D major (I - V - vi - IV), 4s per chord = 16s loop
CHORDS = [
    [220.00, 277.18, 329.63, 440.00],  # A major
    [164.81, 246.94, 329.63, 415.30],  # E major (low E3 voicing)
    [185.00, 220.00, 277.18, 369.99],  # F# minor
    [146.83, 220.00, 293.66, 369.99],  # D major
]
ARPS = [
    [440.00, 554.37, 659.25, 880.00, 659.25, 554.37, 440.00, 659.25],
    [493.88, 659.25, 830.61, 659.25, 493.88, 659.25, 830.61, 987.77],
    [440.00, 554.37, 739.99, 554.37, 440.00, 554.37, 739.99, 880.00],
    [440.00, 587.33, 739.99, 880.00, 739.99, 587.33, 440.00, 587.33],
]
BASS = [110.00, 82.41, 92.50, 73.42]

BPM = 96.0
BEAT = 60.0 / BPM          # 0.625s
CHORD_DUR = BEAT * 8       # 5.0s per chord (calm, cinematic pacing)

left = np.zeros(N, dtype=np.float64)
right = np.zeros(N, dtype=np.float64)

num_chords = int(np.ceil(DURATION / CHORD_DUR))

for c_idx in range(num_chords):
    start_t = c_idx * CHORD_DUR
    end_t = min(DURATION, (c_idx + 1) * CHORD_DUR)
    s0 = int(start_t * SR)
    s1 = int(end_t * SR)
    seg_len = s1 - s0
    if seg_len <= 0:
        continue
    lt = np.arange(seg_len, dtype=np.float64) / SR
    chord = CHORDS[c_idx % len(CHORDS)]

    # Smooth pad envelope with gentle crossfade
    env = np.ones(seg_len, dtype=np.float64)
    atk = min(int(0.8 * SR), seg_len // 3)
    rel = min(int(0.9 * SR), seg_len // 3)
    env[:atk] = np.sin(np.linspace(0, np.pi / 2, atk)) ** 2
    env[-rel:] = np.cos(np.linspace(0, np.pi / 2, rel)) ** 2

    pad_l = np.zeros(seg_len)
    pad_r = np.zeros(seg_len)
    for i, freq in enumerate(chord):
        # Slight stereo detune for lush, cinematic warmth
        det = 0.0028 * (i + 1)
        w1 = np.sin(2 * np.pi * freq * (1 - det) * lt + i * 0.4)
        w2 = np.sin(2 * np.pi * freq * (1 + det) * lt + i * 0.9)
        w3 = 0.25 * np.sin(2 * np.pi * (freq * 2.0) * lt)
        pan = 0.2 + 0.6 * (i / max(1, len(chord) - 1))
        pad_l += (w1 + 0.4 * w2 + w3) * (1 - pan * 0.65)
        pad_r += (w2 + 0.4 * w1 + w3) * (0.35 + pan * 0.65)
    pad_l *= env * 0.14
    pad_r *= env * 0.14
    left[s0:s1] += pad_l
    right[s0:s1] += pad_r

    # Deep warm sub-bass swell
    bf = BASS[c_idx % len(BASS)]
    bass_sig = (np.sin(2 * np.pi * bf * lt) + 0.25 * np.sin(2 * np.pi * bf * 2 * lt)) * env * 0.14
    left[s0:s1] += bass_sig
    right[s0:s1] += bass_sig

    # Gentle crystalline tech-pluck arpeggio (subtle, modern Reels feel)
    arp = ARPS[c_idx % len(ARPS)]
    step = CHORD_DUR / len(arp)
    for j, af in enumerate(arp):
        ps0 = int((start_t + j * step) * SR)
        plen = int(0.95 * SR)
        if ps0 >= N:
            break
        pe = min(N, ps0 + plen)
        pt = np.arange(pe - ps0, dtype=np.float64) / SR
        penv = np.exp(-pt * 4.5) * (1 - np.exp(-pt * 180.0))
        pluck = (np.sin(2 * np.pi * af * pt) + 0.28 * np.sin(2 * np.pi * af * 2.0 * pt) * np.exp(-pt * 8.0)) * penv * 0.065
        pan = 0.35 if j % 2 == 0 else 0.65
        left[ps0:pe] += pluck * (1.0 - pan * 0.4)
        right[ps0:pe] += pluck * (0.6 + pan * 0.4)

# Very soft muffled kick heartbeat on beats 1 and 5 of each bar (subtle forward momentum)
for b_idx in range(int(DURATION / (BEAT * 2))):
    ks0 = int(b_idx * BEAT * 2 * SR)
    klen = int(0.28 * SR)
    if ks0 >= N:
        break
    ke = min(N, ks0 + klen)
    kt = np.arange(ke - ks0, dtype=np.float64) / SR
    f_env = 46.0 + 75.0 * np.exp(-kt * 26.0)
    phase = 2 * np.pi * np.cumsum(f_env) / SR
    k_amp = 0.11 if b_idx % 2 == 0 else 0.065
    kick = np.sin(phase) * np.exp(-kt * 11.0) * k_amp
    left[ks0:ke] += kick
    right[ks0:ke] += kick

# Warm low-pass filter so voiceover cuts through effortlessly
sos = butter(4, 2400, btype="low", fs=SR, output="sos")
left = sosfilt(sos, left)
right = sosfilt(sos, right)

# Simple lush stereo delay-reverb echo tail
for delay_s, gain in [(0.19, 0.22), (0.37, 0.14), (0.58, 0.09)]:
    ds = int(delay_s * SR)
    left[ds:] += right[:-ds] * gain
    right[ds:] += left[:-ds] * gain

# Gentle global fade in
fi = int(1.2 * SR)
left[:fi] *= np.linspace(0, 1, fi)
right[:fi] *= np.linspace(0, 1, fi)

# Normalize to -1.5 dBFS headroom (will be ducked under VO later)
stereo = np.stack([left, right], axis=1)
peak = np.max(np.abs(stereo)) + 1e-9
stereo = stereo / peak * 0.82
pcm = (stereo * 32767).astype(np.int16)

wavfile.write(OUT_PATH, SR, pcm)
print(f"Generated {OUT_PATH} ({DURATION}s, peak={peak:.3f})")

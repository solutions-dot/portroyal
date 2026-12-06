#!/usr/bin/env python3
"""Makes an original mento band tune that loops cleanly: tools/audio/make-mento.py <out.mp3> [seed]
Kendal 1957's beach band (owner, 6 December 2026: "Give me something that sounds more like a real mento song"). Synthesised here, no samples and no
existing song: the tune, the chords and every part are made for the game.

In the style of a 1950s Jamaican mento band (general knowledge of the style, as the game's journal page says):
  rumba box  the bass, a low plucked steel tongue in a wooden box: the root on beat 1 and the "and" of 2, the fifth on beat 3, a walk up on 4
  banjo      steady eighth-note strums, the offbeats (the "and"s) accented, as mento banjos drive the tune; it takes the tune the second time round
  guitar     short chops on beats 2 and 4
  shakers    maracas on the eighths, the offbeats louder
  flute      a bright, simple bamboo-flute melody over I, IV and V in G major
Form: A A B A, eight bars each, 116 beats a minute (66 seconds). The last bar's ringing is folded back onto the start, so it loops with no seam.
Plucks are Karplus-Strong strings. Written mono, 32 kHz, 48 kbps, peak about -3 dB (the game sets the level in the place)."""
import subprocess, sys
import numpy as np

SR = 32000
BPM = 116
BEAT = 60 / BPM
BAR = 4 * BEAT
E8 = BEAT / 2
rng = np.random.default_rng(int(sys.argv[2]) if len(sys.argv) > 2 else 7)

NOTE = {'C': 0, 'C#': 1, 'D': 2, 'D#': 3, 'E': 4, 'F': 5, 'F#': 6, 'G': 7, 'G#': 8, 'A': 9, 'A#': 10, 'B': 11}
def hz(n):
    name, octv = n[:-1], int(n[-1])
    return 440.0 * 2 ** ((NOTE[name] + 12 * (octv + 1) - 69) / 12)

CHORDS = {'G': ['G3', 'B3', 'D4', 'G4'], 'C': ['C4', 'E4', 'G4', 'C5'], 'D': ['D4', 'F#4', 'A4', 'D5'], 'D7': ['D4', 'F#4', 'C5', 'D5']}
ROOT = {'G': ('G2', 'D2'), 'C': ('C2', 'G2'), 'D': ('D2', 'A2'), 'D7': ('D2', 'A2')}
A_CH = ['G', 'G', 'C', 'C', 'D', 'D7', 'G', 'G']
B_CH = ['C', 'C', 'G', 'G', 'D', 'D7', 'G', 'G']
# the tune, in eighths: (note or None, length)
A_MEL = [[('B4', 2), ('D5', 2), ('B4', 1), ('A4', 1), ('G4', 2)], [('B4', 1), ('B4', 1), ('D5', 2), ('E5', 2), ('D5', 2)],
         [('E5', 2), ('C5', 2), ('E5', 1), ('G5', 1), ('E5', 2)], [('D5', 3), ('C5', 1), ('B4', 2), ('A4', 2)],
         [('A4', 2), ('F#4', 1), ('A4', 1), ('D5', 2), ('C5', 2)], [('A4', 1), ('B4', 1), ('A4', 2), ('F#4', 2), ('D4', 2)],
         [('G4', 2), ('B4', 2), ('D5', 2), ('B4', 2)], [('G4', 6), (None, 2)]]
B_MEL = [[('G5', 2), ('E5', 2), ('G5', 2), ('E5', 1), ('C5', 1)], [('D5', 1), ('E5', 1), ('D5', 2), ('C5', 4)],
         [('B4', 2), ('D5', 2), ('G5', 2), ('D5', 2)], [('E5', 1), ('D5', 1), ('B4', 2), ('G4', 4)],
         [('F#4', 2), ('A4', 2), ('D5', 2), ('C5', 2)], [('B4', 1), ('C5', 1), ('A4', 2), ('D5', 3), (None, 1)],
         [('B4', 2), ('A4', 1), ('G4', 1), ('B4', 2), ('D5', 2)], [('G4', 6), (None, 2)]]
FORM = [('A', 'flute'), ('A', 'banjo'), ('B', 'flute'), ('A', 'flute')]
BARS = 8 * len(FORM)
N = int(round(BARS * BAR * SR))
TAIL = int(3 * SR)
out = np.zeros(N + TAIL)

def put(sig, t, gain=1.0):
    a = int(round(t * SR)) % N
    end = a + len(sig)
    if end <= len(out):
        out[a:end] += sig * gain
    else:
        k = len(out) - a; out[a:] += sig[:k] * gain; out[:end - len(out)] += sig[k:] * gain

def ks(f, dur, damp=0.996, bright=0.5, pick=0.0):
    """Karplus-Strong plucked string: a burst of noise in a delay line, averaged a little each pass."""
    n = int(dur * SR); p = max(2, int(round(SR / f)))
    buf = rng.uniform(-1, 1, p)
    if pick:  # a pick near the bridge: a comb takes out the low modes, brighter attack
        q = max(1, int(p * pick)); buf = buf - np.roll(buf, q)
    y = np.zeros(n); i = 0
    while i < n:
        k = min(p, n - i); y[i:i + k] = buf[:k]
        nb = damp * (bright * buf + (1 - bright) * np.roll(buf, 1)); buf = nb; i += k
    return y

def env(n, a=0.004, d=None):
    e = np.ones(n); ai = max(1, int(a * SR)); e[:ai] = np.linspace(0, 1, ai)
    if d: e *= np.exp(-np.arange(n) / (d * SR))
    return e

def lowpass(x, fc):
    a = np.exp(-2 * np.pi * fc / SR); y = np.zeros_like(x); s = 0.0
    for i in range(len(x)): s = (1 - a) * x[i] + a * s; y[i] = s
    return y

def rumba(f, t, g):
    """the rumba box: a steel tongue in a wooden box, a warm low thump with a short metallic edge"""
    n = int(0.75 * SR); tt = np.arange(n) / SR
    tone = np.sin(2 * np.pi * f * tt * (1 + 0.012 * np.exp(-tt * 30))) + 0.35 * np.sin(2 * np.pi * 2 * f * tt) * np.exp(-tt * 9) + 0.12 * np.sin(2 * np.pi * 5.4 * f * tt) * np.exp(-tt * 40)
    box = np.sin(2 * np.pi * 180 * tt) * np.exp(-tt * 45) * 0.4   # the box's own knock
    put((tone + box) * env(n, 0.003, 0.32), t, g)

def strum(chord, t, g, up=False, dur=0.5, bright=0.62, damp=0.994, spread=0.009, mute=None):
    notes = chord[::-1] if up else chord
    for j, nm in enumerate(notes):
        s = ks(hz(nm), dur, damp, bright, pick=0.18)
        if mute: s *= np.exp(-np.arange(len(s)) / (mute * SR))
        put(s * env(len(s), 0.002), t + j * spread, g * (0.8 if j else 1.0))

def shaker(t, g):
    n = int(0.07 * SR); x = rng.uniform(-1, 1, n); x = x - lowpass(x, 3500)
    put(x * env(n, 0.006, 0.022), t, g)

def flute(f, t, dur, g):
    n = int((dur + 0.12) * SR); tt = np.arange(n) / SR
    vib = 1 + 0.006 * np.sin(2 * np.pi * 5.2 * tt) * np.clip(tt / 0.25, 0, 1)
    ph = 2 * np.pi * np.cumsum(f * vib) / SR
    tone = np.sin(ph) + 0.18 * np.sin(2 * ph) + 0.06 * np.sin(3 * ph)
    breath = lowpass(rng.uniform(-1, 1, n), 2500) * 0.12
    e = np.clip(tt / 0.035, 0, 1) * np.clip((dur + 0.1 - tt) / 0.1, 0, 1)
    put((tone + breath) * e, t, g)

def human(t, s=0.006):
    return t + rng.normal(0, s)

bar = 0
for sec, lead in FORM:
    ch_list, mel = (A_CH, A_MEL) if sec == 'A' else (B_CH, B_MEL)
    for b in range(8):
        t0 = bar * BAR; ch = ch_list[b]; r, fifth = ROOT[ch]
        # rumba box: root on 1, root on the "and" of 2, fifth on 3, a walk on 4 (to the next chord's root on the last bar of a pair)
        nxt = ch_list[(b + 1) % 8]
        rumba(hz(r), human(t0), 0.7); rumba(hz(r), human(t0 + 1.5 * BEAT), 0.42); rumba(hz(fifth) * (2 if fifth[-1] == '2' and hz(fifth) < hz(r) else 1), human(t0 + 2 * BEAT), 0.6)
        walk = hz(ROOT[nxt][0]) * (2 ** (-2 / 12) if nxt != ch else 2 ** (4 / 12))
        rumba(walk, human(t0 + 3.5 * BEAT), 0.38)
        # banjo: eighths, down on the beat, up on the "and", the "and"s louder
        for e in range(8):
            up = e % 2 == 1
            strum(CHORDS[ch], human(t0 + e * E8, 0.004), 0.40 if up else 0.2, up=up, dur=0.35, bright=0.7, damp=0.99, spread=0.006, mute=0.16)
        # guitar: chops on 2 and 4
        for bt in (1, 3):
            strum([n[:-1] + str(int(n[-1]) - 1) for n in CHORDS[ch]], human(t0 + bt * BEAT, 0.005), 0.32, dur=0.2, bright=0.45, damp=0.99, spread=0.012, mute=0.06)
        # shakers
        for e in range(8):
            shaker(human(t0 + e * E8, 0.003), 0.16 if e % 2 else 0.09)
        # the tune
        tt = t0
        for nm, ln in mel[b]:
            d = ln * E8
            if nm:
                if lead == 'flute':
                    flute(hz(nm) * 2 if hz(nm) < 400 else hz(nm), human(tt, 0.004), d * 0.92, 0.30)
                else:   # the banjo takes the tune, picked, an octave up
                    s = ks(hz(nm) * 2, min(0.9, d + 0.3), 0.993, 0.75, pick=0.12); put(s * env(len(s), 0.002), human(tt, 0.004), 0.55)
                    if ln >= 2: s = ks(hz(nm) * 2, 0.4, 0.99, 0.75, pick=0.12); put(s * env(len(s), 0.002), human(tt + E8, 0.004), 0.32)
            tt += d
        bar += 1

# fold the tail back onto the start: the loop has no seam
out[:TAIL] += out[N:N + TAIL]
y = out[:N]
# a touch of room: a few early reflections
for dt, g in ((0.023, 0.18), (0.041, 0.12), (0.067, 0.08)):
    k = int(dt * SR); y = y + g * np.roll(y, k)
y = np.tanh(1.3 * y / (np.abs(y).max() + 1e-9))
y = y / (np.abs(y).max() + 1e-9) * 0.7   # about -3 dB
pcm = (y * 32767).astype('<i2').tobytes()
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '48k', sys.argv[1]], input=pcm, check=True)
print(sys.argv[1], f'{N / SR:.1f} s', f'{BARS} bars at {BPM} bpm')

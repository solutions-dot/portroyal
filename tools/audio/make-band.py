#!/usr/bin/env python3
"""Makes an original brass band recording of a public-domain tune, synthesised from notes (no samples). Usage: make-band.py <tune> <out.mp3>

Tunes (each a melody, a harmony part and a bass, as (note, beats) pairs; 'r' is a rest):
  godsave  "God Save the King/Queen", the British national anthem: the tune is first printed in 1744 and is public domain. The first phrase (six bars,
           3/4 at 66 beats a minute), as fanfare trumpets and a brass bass would play it, in a large open space. Independence, 1962, chapter 5: the JCF Band
           played it as the Union Jack came down at 11:58 (NLJ photograph 1075 shows the band's fanfare trumpets at the ceremony).
  crowd    an ORIGINAL hymn-like tune (written for this game, eight bars of 4/4 at 72 beats a minute, so no real song is claimed), sung on an open
           "ah" by a crowd of men and women in two octaves, far off down a street: no words are heard. Independence, chapter 1: "A song." in
           Grandma's memory of May 1938 (the game has not read which songs the strikers sang, docs/games/independence/sounds.md).
The brass sound: each note a stack of harmonics that brightens as it is blown (a brass attack), a little vibrato, two players a part a few cents apart, and a
long, soft room tail. Mono, 24 kHz, 64 kbps; the loudness is set to -19 LUFS (the story-voice level, CLAUDE.md rule 18) with ffmpeg loudnorm."""
import subprocess, sys
import numpy as np

SR = 24000
NOTE = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}


def hz(n):
    if n == "r": return 0.0
    name, acc, octv = n[0], n[1:-1], int(n[-1])
    semi = NOTE[name] + (1 if acc == "#" else -1 if acc == "b" else 0) + 12 * (octv + 1)
    return 440.0 * 2 ** ((semi - 69) / 12)


TUNES = {
    "godsave": dict(bpm=66, parts=[
        # melody (fanfare trumpets)
        (1.0, 1.0, [("G4", 1), ("G4", 1), ("A4", 1), ("F#4", 1.5), ("G4", .5), ("A4", 1), ("B4", 1), ("B4", 1), ("C5", 1),
                    ("B4", 1.5), ("A4", .5), ("G4", 1), ("A4", 1), ("G4", 1), ("F#4", 1), ("G4", 3)]),
        # harmony a third or sixth below
        (0.55, 1.0, [("D4", 1), ("E4", 1), ("E4", 1), ("D4", 1.5), ("D4", .5), ("F#4", 1), ("G4", 1), ("G4", 1), ("E4", 1),
                     ("G4", 1.5), ("F#4", .5), ("D4", 1), ("E4", 1), ("D4", 1), ("C4", 1), ("B3", 3)]),
        # bass (a tuba and a trombone an octave apart)
        (0.38, 0.55, [("G2", 1), ("E2", 1), ("C2", 1), ("D2", 2), ("D2", 1), ("G2", 1), ("G2", 1), ("A2", 1),
                     ("D2", 2), ("D2", 1), ("C2", 1), ("D2", 1), ("D2", 1), ("G2", 3)]),
    ]),
    "crowd": dict(bpm=72, voice=True, singers=9, parts=[
        # the tune (women, and men an octave below are added in render_crowd)
        (1.0, 1.0, [("E4", 1), ("G4", 1), ("A4", 1), ("G4", 1), ("E4", 1.5), ("D4", .5), ("C4", 2),
                    ("D4", 1), ("E4", 1), ("G4", 1), ("E4", 1), ("D4", 4),
                    ("E4", 1), ("G4", 1), ("A4", 1), ("C5", 1), ("A4", 1.5), ("G4", .5), ("E4", 2),
                    ("D4", 1), ("E4", 1), ("D4", 1), ("B3", 1), ("C4", 4)]),
    ]),
}


VOWEL = [(700, 110, 1.0), (1150, 130, 0.5), (2600, 220, 0.18)]   # an open "ah": formant centre, width and weight


def voice(f, dur, seed=0):
    """One singer: a breathy buzz of harmonics, each weighted by how near it sits to the vowel's formants, with a slow vibrato."""
    n = int(dur * SR); t = np.arange(n) / SR
    rng = np.random.default_rng(seed)
    att, rel = 0.12, min(0.25, dur * 0.35)
    env = np.minimum(1, t / att) * np.minimum(1, np.maximum(0, (dur - t) / rel))
    vib = 1 + 0.006 * np.sin(2 * np.pi * rng.uniform(4.6, 5.8) * t + rng.uniform(0, 6)) * np.minimum(1, t / 0.5)
    ph = 2 * np.pi * np.cumsum(f * vib) / SR
    out = np.zeros(n)
    for k in range(1, 30):
        fk = f * k
        if fk > 4000: break
        w = sum(a * np.exp(-((fk - c) / bw) ** 2 / 2) for c, bw, a in VOWEL) + 0.02
        out += w * np.sin(k * ph + rng.uniform(0, 6)) / k ** 0.5
    out += 0.04 * rng.standard_normal(n) * env          # breath
    return out * env


def brass(f, dur, bright=1.0, seed=0):
    n = int(dur * SR); t = np.arange(n) / SR
    rng = np.random.default_rng(seed)
    att, rel = 0.06, min(0.18, dur * 0.3)
    env = np.minimum(1, t / att) * np.minimum(1, np.maximum(0, (dur - t) / rel))
    env *= 0.85 + 0.15 * np.exp(-t / 0.25)                       # a little push at the start of each note
    vib = 1 + 0.0035 * np.sin(2 * np.pi * 5.2 * t + rng.uniform(0, 6)) * np.minimum(1, t / 0.4)
    ph = 2 * np.pi * np.cumsum(f * vib) / SR
    out = np.zeros(n)
    for k in range(1, 16):
        if f * k > SR / 2 - 500: break
        # higher harmonics come in as the note is blown and grow with the player's push (the brass "blare")
        open_k = np.minimum(1, t / (0.02 + 0.012 * k)) * (env ** (0.6 + 0.12 * k * (1.4 - bright)))
        out += open_k * np.sin(k * ph + rng.uniform(0, 6)) / k ** 0.85
    return out * env


def render_crowd(T):
    beat = 60.0 / T["bpm"]; notes = T["parts"][0][2]
    total = sum(b for _, b in notes) * beat + 3.0
    mix = np.zeros(int(total * SR)); rng = np.random.default_rng(5)
    for singer in range(T["singers"] * 2):
        octv = 1.0 if singer % 2 else 0.5                    # women, and men an octave below
        cents = rng.uniform(-18, 18); late = rng.uniform(0, 0.09); g = rng.uniform(0.6, 1.0)
        pos = late
        for i, (n, b) in enumerate(notes):
            f = hz(n) * octv * 2 ** (cents / 1200); d = b * beat
            s = voice(f, d * 0.97 + 0.04, seed=singer * 101 + i)
            a = int(pos * SR); mix[a:a + len(s)] += g * s[: len(mix) - a]
            pos += d
    # far off down a street: the highs soften (a one-pole low-pass near 1.6 kHz, twice), then a long wet tail with little of the dry left
    a = np.exp(-2 * np.pi * 1600 / SR)
    for _ in range(2):
        y = np.zeros_like(mix); acc = 0.0
        for j in range(len(mix)): acc = (1 - a) * mix[j] + a * acc; y[j] = acc
        mix = y
    L = int(2.6 * SR); tail = rng.standard_normal(L) * np.exp(-np.arange(L) / SR / 0.7)
    tail[: int(0.05 * SR)] = 0; tail /= np.sqrt((tail ** 2).sum())
    out = 0.35 * mix + 0.8 * np.convolve(mix, tail)[: len(mix)]
    fi, fo = int(1.2 * SR), int(2.0 * SR); out[:fi] *= np.linspace(0, 1, fi); out[-fo:] *= np.linspace(1, 0, fo)
    return out / (np.abs(out).max() + 1e-9) * 0.7


def render(tune):
    T = TUNES[tune]; beat = 60.0 / T["bpm"]
    if T.get("voice"): return render_crowd(T)
    total = sum(b for _, b in T["parts"][0][2]) * beat + 3.5
    mix = np.zeros(int(total * SR))
    for gain, bright, notes in T["parts"]:
        for player, cents in enumerate((-4, 5)):                  # two players a part, a few cents apart, a hair out of step
            pos = 0.012 * player
            for i, (n, b) in enumerate(notes):
                f = hz(n) * 2 ** (cents / 1200); d = b * beat
                if f > 0:
                    s = brass(f, d * 0.94, bright, seed=i * 7 + player)
                    if f < 120: s += 0.6 * brass(f * 2, d * 0.94, bright, seed=i * 11 + player)   # the trombone an octave over the tuba
                    a = int(pos * SR); mix[a:a + len(s)] += gain * s[: len(mix) - a]
                pos += d
    # a large open space: an exponentially decaying noise tail (2.2 s), mixed under the dry band
    rng = np.random.default_rng(3); L = int(2.2 * SR); tail = rng.standard_normal(L) * np.exp(-np.arange(L) / SR / 0.55)
    tail[: int(0.03 * SR)] = 0; tail /= np.sqrt((tail ** 2).sum())
    wet = np.convolve(mix, tail)[: len(mix)]
    out = 0.75 * mix + 0.5 * wet
    fade = int(1.5 * SR); out[-fade:] *= np.linspace(1, 0, fade)
    return out / (np.abs(out).max() + 1e-9) * 0.7


def main():
    tune, dst = sys.argv[1], sys.argv[2]
    x = render(tune); pcm = (x * 32767).astype(np.int16).tobytes()
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", "-",
                    "-af", "loudnorm=I=-19:TP=-2:LRA=11", "-ar", str(SR), "-ac", "1", "-b:a", "64k", dst], input=pcm, check=True)
    print("wrote", dst, round(len(x) / SR, 1), "s")


if __name__ == "__main__":
    main()

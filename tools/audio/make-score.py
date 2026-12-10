#!/usr/bin/env python3
"""Makes the quiet music bed for each film (owner rule 17): original, synthesised, no samples. Usage: make-score.py <game> [film ...]
Writes games/<game>/site/scores/score-<film>.mp3 (mono, 32 kbps). Film lengths come from the game's FILMS (read through node).
Each game has a palette (root, mode, texture); a film may override its mood. Levels are set by engine/filmvoice.js (0.40, ducked to 0.17 under a voice)."""
import json, subprocess, sys, os
import numpy as np
SR = 24000
MODES = {"major": [0, 2, 4, 7, 9], "minor": [0, 3, 5, 7, 10], "dorian": [0, 2, 3, 7, 9], "phrygian": [0, 1, 3, 7, 8], "mixo": [0, 2, 4, 7, 10]}
# game: default palette; films: per-film overrides. root in Hz, chords as scale-degree stacks, bell: sparse motif, dark: low drone weight, tremolo: tension, pace: seconds per chord
P = {
 "air-jamaica": dict(root=196.0, mode="major", chords=[[0, 2, 4], [3, 5, 7], [1, 3, 5], [4, 6, 8]], bell=True, dark=0.2, pace=7.0, tremolo=0.0,
     films={"lastlanding": dict(mode="dorian", pace=9.0, dark=0.4), "reveal": dict(pace=4.0),
            # a score shaped to its scene (owner, 30 November 2026): env is the pad's loudness over the film, [seconds, gain]; riser a rising tone [from, to, f0 Hz, f1 Hz, gain];
            # hits soft low drums and a bell flourish [seconds, Hz, gain, decay seconds]. The first flight builds to the wheels leaving the runway at 38 s and opens out.
            "takeoff": dict(pace=6.0, env=[[0, .6], [16, .62], [26, .75], [34, .92], [38, 1.0], [42, .8], [48, .55]], riser=[[26, 37.6, 196.0, 588.0, .22]],
                            hits=[[8.0, 98.0, .3, 1.6], [37.8, 98.0, .55, 2.6], [38.0, 392.0, .45, 2.2], [38.4, 588.0, .35, 2.2], [39.0, 784.0, .28, 2.4]]),
            "newflight": dict(root=220.0, pace=6.0, env=[[0, .6], [16, .62], [26, .75], [34, .92], [38.2, 1.0], [42, .8], [48, .55]], riser=[[26, 37.8, 220.0, 660.0, .22]],
                            hits=[[8.0, 110.0, .3, 1.6], [38.0, 110.0, .55, 2.6], [38.2, 440.0, .45, 2.2], [38.6, 660.0, .35, 2.2], [39.2, 880.0, .28, 2.4]]),
            # the landing: calm over the sea, gathering toward the runway, a soft thump at touchdown (28.5 s), then settling as the pilots brake
            "landing": dict(pace=8.0, env=[[0, .6], [18, .62], [25, .85], [28.5, 1.0], [31, .85], [36, .65], [48, .5]], riser=[[20, 28.3, 196.0, 392.0, .14]],
                            hits=[[28.5, 82.0, .6, 1.6], [28.55, 55.0, .5, 2.2]])}),
 # Sir Donald Sangster: Forty-Eight Days (9 December 2026): a calm, warm bed. The office is busy and light; Black River lifts a little when he wins (18 s); Budget Day is steady and formal.
 "sangster": dict(root=174.6, mode="major", chords=[[0, 2, 4], [3, 5, 7], [1, 3, 5], [4, 6, 8]], bell=True, dark=0.2, pace=7.0, tremolo=0.0,
     films={"ministry": dict(pace=6.0, dark=0.15),
            "blackriver": dict(mode="mixo", pace=7.0, env=[[0, .6], [12, .65], [17, .8], [18.5, 1.0], [24, .8], [30, .55]], hits=[[18.0, 87.3, .3, 1.8], [18.2, 349.2, .3, 2.2]]),
            "budget": dict(pace=8.0, dark=0.3, bell=False),
            # chapters 2 to 7 (10 December 2026): light for the schools, a small lift at each win (the deputy count at 18 s, the cheer at home at 35 s),
            # then a calm, low bed with no bell for Montreal, the news and the funeral: never a tune over his death
            "captain": dict(pace=8.0, dark=0.3), "school": dict(pace=6.0, dark=0.1),
            "deputy": dict(pace=7.0, env=[[0, .6], [12, .65], [17, .8], [18.5, 1.0], [24, .8], [30, .6]], hits=[[18.0, 87.3, .3, 1.8], [18.2, 349.2, .25, 2.2]]),
            "election": dict(pace=7.0, env=[[0, .6], [10, .65], [18, .8], [24, .95], [30, .7]]),
            "home": dict(pace=7.0, env=[[0, .6], [28, .62], [34, .8], [35.5, 1.0], [40, .75]], hits=[[35.0, 87.3, .25, 1.8]]),
            "neuro": dict(mode="dorian", pace=9.0, dark=0.45, bell=False),
            "news": dict(mode="dorian", pace=10.0, dark=0.5, bell=False),
            "funeral": dict(mode="dorian", pace=10.0, dark=0.45, bell=False)}),
 # Gold in Helsinki, 1952 (9 December 2026): a quiet, warm bed under the race films; a calm bed for the 1948 pull-up (never a tune over it), lifting a little at the finish tapes.
 "helsinki-1952": dict(root=185.0, mode="mixo", chords=[[0, 2, 4], [3, 5, 7], [1, 3, 5], [4, 6, 8]], bell=True, dark=0.25, pace=7.0, tremolo=0.0,
     films={"school": dict(mode="major", pace=6.0, dark=0.1),
            "e1948a": dict(pace=7.0, env=[[0, .6], [14, .65], [22, .8], [26, 1.0], [30, .8], [38, .55]], hits=[[26.0, 92.5, .4, 2.2], [27.0, 370.0, .3, 2.2]]),
            "e1948b": dict(mode="minor", pace=9.0, dark=0.4, bell=False),
            "e1952": dict(mode="major", pace=6.0, env=[[0, .6], [18, .7], [26, .9], [31, 1.0], [38, .7], [46, .5]], hits=[[31.0, 92.5, .45, 2.4], [31.2, 370.0, .35, 2.4], [31.8, 555.0, .28, 2.4]]),
            "home": dict(mode="major", pace=7.0, dark=0.1)}),
 "pirates-negril": dict(root=164.8, mode="dorian", chords=[[0, 2, 4], [1, 3, 5], [0, 3, 4], [4, 6, 8]], bell=True, dark=0.3, pace=8.0, tremolo=0.0,
     films={"yard": dict(mode="mixo", pace=7.0, dark=0.15),
            "drybay": dict(pace=9.0, dark=0.4),
            # the night off Negril (a calm bed for dread, never a tune over a fight, rule 16): the pad grows toward the guns at 17 and 18.1 s, soft low drums only, then settles
            "negril": dict(mode="phrygian", pace=6.0, dark=0.8, tremolo=0.12, bell=False, env=[[0, .55], [12, .65], [16, .85], [18, 1.0], [22, .7], [27, .45]],
                           hits=[[17.0, 82.0, .3, 1.6], [18.1, 73.4, .45, 2.4], [18.25, 82.0, .3, 2.0], [18.4, 73.4, .3, 2.0]]),
            "sentence": dict(mode="dorian", pace=9.0, dark=0.7, bell=False)}),
 # Star Ariel (games/star-ariel, an all-ages unsolved mystery): a calm, slow, open bed with a little distance in it, never a tune and never a bell that cheers (rule 16).
 # The flight and the search are steady and wide; the end is the quietest, a long low pad that thins out and does not resolve.
 "star-ariel": dict(root=130.8, mode="dorian", chords=[[0, 2, 4], [3, 5, 7], [1, 3, 5], [4, 6, 8]], bell=False, dark=0.45, pace=10.0, tremolo=0.03,
     films={"morning": dict(mode="mixo", pace=9.0, dark=0.25, env=[[0, .5], [10, .65], [18, .6], [24, .45]]),
            "flight": dict(pace=10.0, dark=0.4, env=[[0, .5], [14, .65], [30, .7], [40, .55], [46, .4]]),
            "search": dict(mode="phrygian", pace=11.0, dark=0.6, tremolo=0.05, env=[[0, .45], [16, .6], [34, .65], [41, .55], [48, .35]]),
            "end": dict(pace=12.0, dark=0.55, env=[[0, .45], [12, .55], [26, .5], [34, .4], [40, .25]])}),
 # The Golden Table (games/golden-table, Mature 13+ Folklore): a river tale, so a slow, watery bed; a soft rising tone and a bell as the table rises (rule 16)
 "golden-table": dict(root=146.8, mode="dorian", chords=[[0, 2, 4], [3, 5, 7], [1, 3, 5], [4, 6, 8]], bell=True, dark=0.35, pace=9.0, tremolo=0.04,
     films={"noon": dict(env=[[0, .55], [10, .7], [16, .85], [22, .7], [28, .5]], riser=[[9, 15.5, 146.8, 293.6, .12]], hits=[[15.6, 587.3, .25, 2.4]]),
            "hole": dict(mode="phrygian", dark=0.8, tremolo=0.12, pace=8.0, bell=False, env=[[0, .5], [14, .7], [18, 1.0], [22, .6], [26, .8], [33, .45]], hits=[[17.6, 73.4, .35, 2.4]]),
            "rise": dict(pace=8.0, dark=0.5, env=[[0, .5], [12, .6], [19, .75], [24, 1.0], [30, .9], [34, .7], [38, .55], [44, .45]], riser=[[19, 24.2, 146.8, 440.0, .16]],
                         hits=[[24.3, 587.3, .3, 2.8], [24.6, 880.0, .22, 2.8], [33.4, 73.4, .3, 2.2]]),
            "end": dict(mode="mixo", pace=10.0, dark=0.2, env=[[0, .5], [10, .65], [23, .4]])}),
 "hutchinson": dict(root=110.0, mode="phrygian", chords=[[0, 2, 4], [0, 1, 4], [0, 2, 3]], bell=False, dark=0.9, pace=9.0, tremolo=0.15, films={"morning": dict(pace=11.0, dark=1.0)}),
 "morant-bay": dict(root=146.8, mode="dorian", chords=[[0, 2, 4], [1, 3, 5], [0, 3, 4]], bell=False, dark=0.7, pace=9.0, tremolo=0.1,
     films={"riot": dict(dark=1.0, tremolo=0.35, pace=6.0), "burning": dict(dark=1.0, tremolo=0.25), "courts": dict(dark=0.9), "dawn": dict(dark=0.5, bell=True, pace=10.0), "today": dict(mode="major", dark=0.3, bell=True),
            "dry": dict(dark=0.6), "walk": dict(dark=0.5), "home": dict(dark=0.6)}),
 "rose-hall": dict(root=164.8, mode="minor", chords=[[0, 2, 4], [2, 4, 6], [0, 3, 4]], bell=True, dark=0.6, pace=8.0, tremolo=0.2,
     films={"legend": dict(bell=True, tremolo=0.3, dark=0.8), "pages": dict(bell=False, dark=0.5, tremolo=0.05), "aisle": dict(mode="dorian", bell=False, dark=0.4), "arrive": dict(mode="mixo", dark=0.4)}),
 "selassie": dict(root=174.6, mode="major", chords=[[0, 2, 4], [3, 5, 7], [4, 6, 8], [0, 2, 4]], bell=True, dark=0.3, pace=10.0, tremolo=0.0, films={}),
 "shark-papers": dict(root=130.8, mode="mixo", chords=[[0, 2, 4], [3, 5, 7], [4, 6, 8]], bell=True, dark=0.4, pace=8.0, tremolo=0.05, films={"verdict": dict(mode="dorian", bell=False, dark=0.6)}),
 # Easter Monday, 1760: Tacky's War (games/tacky, Mature 13+): a calm bed for dread and for the quiet after, never a tune over a death or a fight (rule 16)
 "tacky": dict(root=110.0, mode="dorian", chords=[[0, 2, 4], [1, 3, 5], [0, 3, 4]], bell=False, dark=0.7, pace=9.0, tremolo=0.05,
     films={"week": dict(mode="mixo", dark=0.4, bell=True, pace=8.0), "torches": dict(mode="phrygian", dark=1.0, tremolo=0.18, pace=7.0), "night": dict(mode="phrygian", dark=1.0, tremolo=0.15, pace=7.0),
            "glade": dict(mode="dorian", dark=0.6, pace=10.0), "run": dict(mode="phrygian", dark=0.9, tremolo=0.3, pace=5.5),
            "valley": dict(mode="dorian", dark=0.9, tremolo=0.08, pace=11.0), "yard": dict(mode="dorian", dark=0.8, pace=10.0),
            "parade": dict(mode="phrygian", dark=0.9, tremolo=0.05, pace=11.0), "spring": dict(mode="phrygian", dark=1.0, tremolo=0.1, pace=12.0),
            "today": dict(mode="major", dark=0.3, bell=True, pace=9.0)}),
 # Kemp's Hill, 1694 (games/kemps-hill, Mature 13+): a low, patient bed for dread, never a tune over a fight or a death (rule 16). Soft low drums only where the guns open;
 # the count of the carried-off is nearly bare, and the lookout today lifts a little.
 "kemps-hill": dict(root=123.5, mode="dorian", chords=[[0, 2, 4], [1, 3, 5], [0, 3, 4]], bell=False, dark=0.7, pace=9.0, tremolo=0.05,
     films={"elliott": dict(mode="dorian", dark=0.6, pace=8.0), "sails": dict(mode="phrygian", dark=0.9, tremolo=0.1, pace=9.0, bell=True),
            "wall": dict(mode="phrygian", dark=1.0, tremolo=0.2, pace=6.0, env=[[0, .6], [14, .8], [22, 1.0], [30, .7]], hits=[[18.0, 73.4, .3, 1.8], [24.0, 73.4, .3, 1.8]]),
            "fire": dict(mode="dorian", dark=0.7, pace=10.0),
            "attack": dict(mode="phrygian", dark=1.0, tremolo=0.25, pace=5.5, env=[[0, .6], [12, .85], [24, 1.0], [38, .7], [42, .5]], hits=[[10.0, 73.4, .3, 1.8], [19.0, 73.4, .4, 2.2], [30.0, 82.0, .3, 1.8]]),
            "ambush": dict(mode="phrygian", dark=1.0, tremolo=0.06, pace=12.0, bell=False),
            "burns": dict(mode="phrygian", dark=0.9, tremolo=0.12, pace=8.0),
            "after": dict(mode="dorian", dark=0.6, pace=11.0),
            "count": dict(mode="dorian", dark=0.5, pace=14.0, bell=True, env=[[0, .5], [20, .5], [43, .35]]),
            "today": dict(mode="major", dark=0.3, bell=True, pace=9.0)}),
 # Wax and Bass (games/soundsystem): a warm, gentle bed of original synthesis (no sample, no real song, rule 16), a little more weight for the clash and the dub, brighter for today
 "soundsystem": dict(root=146.8, mode="mixo", chords=[[0, 2, 4], [3, 5, 7], [4, 6, 8], [1, 3, 5]], bell=True, dark=0.45, pace=8.0, tremolo=0.0,
     films={"lane": dict(mode="major", dark=0.25, pace=7.0), "dance": dict(mode="mixo", dark=0.4, pace=6.0), "clash": dict(mode="dorian", dark=0.6, pace=7.0, hits=[[6.0, 82.0, .25, 1.6], [12.0, 82.0, .25, 1.6]]),
            "voice": dict(mode="major", dark=0.3, pace=9.0), "press": dict(mode="mixo", dark=0.5, pace=7.0), "dub": dict(mode="dorian", dark=0.8, pace=8.0, bell=False, hits=[[7.0, 73.4, .35, 2.4], [14.0, 73.4, .3, 2.4]]),
            "abroad": dict(mode="mixo", dark=0.4, pace=8.0), "clashnow": dict(mode="major", dark=0.3, pace=8.0)}),
 "windrush": dict(root=185.0, mode="major", chords=[[0, 2, 4], [5, 7, 9], [3, 5, 7], [4, 6, 8]], bell=True, dark=0.3, pace=9.0, tremolo=0.0, films={"arrival": dict(mode="dorian", pace=10.0, dark=0.5)}),
}
# games with no timed films: a bed per cinematic mood ('story' calm, 'event' grave), 120 seconds each (engine/cine.js plays them under every camera scene)
P.update({
 "bog-walk": dict(root=123.5, mode="dorian", chords=[[0, 2, 4], [1, 3, 5], [0, 3, 4]], bell=False, dark=0.6, pace=9.0, tremolo=0.05, films={}),
 "eventide": dict(root=155.6, mode="dorian", chords=[[0, 2, 4], [3, 5, 7], [1, 3, 5]], bell=True, dark=0.4, pace=9.0, tremolo=0.0, films={}),
 "kendal": dict(root=146.8, mode="mixo", chords=[[0, 2, 4], [3, 5, 7], [4, 6, 8]], bell=True, dark=0.3, pace=8.0, tremolo=0.0, films={"event": dict(mode="minor", bell=False, dark=0.9, pace=9.0, tremolo=0.15)}),
 "melissa": dict(root=130.8, mode="dorian", chords=[[0, 2, 4], [1, 3, 5], [0, 3, 4]], bell=False, dark=0.5, pace=9.0, tremolo=0.05, films={"event": dict(dark=1.0, tremolo=0.3, pace=6.0)}),
 "mr-brown": dict(root=123.47, mode="dorian", chords=[[0, 2, 4], [1, 3, 5], [0, 3, 4]], bell=True, dark=0.35, pace=7.0, tremolo=0.0, films={"ripple": dict(mode="dorian", pace=5.5, bell=True, dark=0.2), "chase": dict(mode="minor", pace=4.5, tremolo=0.12, bell=False, dark=0.5), "tale": dict(mode="phrygian", tremolo=0.08, dark=0.45), "dusk": dict(mode="minor", bell=False, dark=0.6, pace=9.0)}),   # folklore, Kingston 1970: light and curious, the tale a little uncanny, never frightening
 "nanny": dict(root=110.0, mode="dorian", chords=[[0, 2, 4], [0, 3, 4], [1, 3, 5]], bell=False, dark=0.6, pace=10.0, tremolo=0.0, films={}),
 "tivoli": dict(root=98.0, mode="dorian", chords=[[0, 2, 4], [1, 3, 5], [0, 3, 4]], bell=False, dark=0.8, pace=10.0, tremolo=0.05, films={"event": dict(dark=1.0, tremolo=0.12, pace=11.0)}),
 "garvey": dict(root=130.8, mode="mixo", chords=[[0, 2, 4]], bell=False, dark=0.2, pace=10.0, tremolo=0.0, films={}),
 "port-royal": dict(root=146.8, mode="minor", chords=[[0, 2, 4], [3, 5, 7], [0, 3, 4]], bell=True, dark=0.5, pace=9.0, tremolo=0.05, films={"event": dict(bell=False, dark=1.0, tremolo=0.35, pace=6.0)}),
})
BEDS = {"tivoli": ["story", "event"], "garvey": ["record"], "bog-walk": ["story"], "eventide": ["story"], "kendal": ["story", "event"], "melissa": ["story", "event"], "nanny": ["story"], "mr-brown": ["story", "ripple", "chase", "tale", "dusk"], "port-royal": ["story", "event"]}
def note(root, mode, deg):
    sc = MODES[mode]; o, i = divmod(deg, len(sc)); return root * 2 ** ((sc[i] + 12 * o) / 12)
def pad(freq, n, rng):
    t = np.arange(n) / SR; y = np.zeros(n)
    for det, amp in ((0, 1.0), (0.004, 0.6), (-0.003, 0.6)):
        f = freq * (1 + det); y += amp * (np.sin(2 * np.pi * f * t + rng.uniform(0, 6.28)) + 0.3 * np.sin(4 * np.pi * f * t) + 0.1 * np.sin(6 * np.pi * f * t))
    return y / 4.0
def reverb(x, rng):
    n = int(SR * 2.4); ir = rng.standard_normal(n) * np.exp(-np.arange(n) / (SR * 0.55)); ir[0] = 0
    L = len(x) + n; X = np.fft.rfft(x, L); H = np.fft.rfft(ir, L); wet = np.fft.irfft(X * H, L)[:len(x)]
    return x + 0.35 * wet / (np.abs(wet).max() + 1e-9) * np.abs(x).max()
def crackle(duration):
    # a gramophone: a soft hiss and the odd pop (owner, 26 November 2026), narrow like an old record
    rng = np.random.default_rng(7); n = int(duration * SR); h = rng.standard_normal(n) * 0.05
    k = np.ones(6) / 6; h = np.convolve(h, k, mode="same")
    for _ in range(int(duration * 3)):
        i = int(rng.uniform(0, n - 400)); L = int(rng.uniform(20, 90)); h[i:i + L] += rng.standard_normal(L) * rng.uniform(0.08, 0.3) * np.exp(-np.arange(L) / 25)
    fi = int(1.0 * SR); h[:fi] *= np.linspace(0, 1, fi); h[-fi:] *= np.linspace(1, 0, fi)
    return h / (np.abs(h).max() + 1e-9) * 0.2
def make(game, film, duration):
    if film == "record": return crackle(duration)
    p = dict(P[game]); p.update(P[game]["films"].get(film, {})); rng = np.random.default_rng(abs(hash((game, film))) % 2**32 if False else sum(map(ord, game + film)))
    n = int((duration + 2.5) * SR); out = np.zeros(n); pace = p["pace"]; k = 0; t0 = 0.0
    while t0 < duration + 2.5:
        seg = int(min(pace + 2.0, duration + 2.5 - t0 + 2.0) * SR); a = int(t0 * SR)
        chord = p["chords"][k % len(p["chords"])]; env = np.minimum(1, np.minimum(np.arange(seg) / (SR * 2.0), (seg - np.arange(seg)) / (SR * 2.0)))
        y = sum(pad(note(p["root"], p["mode"], d), seg, rng) for d in chord) * env
        y += p["dark"] * 0.9 * pad(note(p["root"] / 2, p["mode"], chord[0]), seg, rng) * env
        end = min(n, a + seg); out[a:end] += y[:end - a]; t0 += pace; k += 1
    if p["tremolo"]:
        tt = np.arange(n) / SR; out *= 1 - p["tremolo"] * (0.5 + 0.5 * np.sin(2 * np.pi * 0.23 * tt))
    if p.get("env"):   # the pad follows the scene: normalised first, then shaped
        out = out / (np.abs(out).max() + 1e-9); ts, gs = zip(*p["env"]); out *= np.interp(np.arange(n) / SR, ts, gs)
    if p["bell"]:
        t = 3.0; sc = MODES[p["mode"]]; degs = [4, 2, 3, 1, 2, 0, 1, 4]; i = 0
        while t < duration - 1:
            f = note(p["root"] * 2, p["mode"], degs[i % len(degs)]); L = int(2.6 * SR); tt = np.arange(L) / SR
            b = (np.sin(2 * np.pi * f * tt) + 0.25 * np.sin(2 * np.pi * f * 2.76 * tt)) * np.exp(-tt / 0.9) * 0.16
            a = int(t * SR); end = min(n, a + L); out[a:end] += b[:end - a]; t += rng.choice([4.0, 5.5, 7.0]); i += 1
    for t0, t1, f0, f1, g in p.get("riser", []):   # a tone climbing, soft at both ends (the plane gathering speed, the ground coming up)
        a, b = int(t0 * SR), min(n, int(t1 * SR)); L = b - a
        if L <= 0: continue
        tt = np.arange(L) / SR; ph = 2 * np.pi * np.cumsum(f0 * (f1 / f0) ** (np.arange(L) / L)) / SR
        sh = np.sin(np.pi * np.arange(L) / L) ** 1.5; out[a:b] += g * sh * (np.sin(ph) + 0.4 * np.sin(2 * ph))
    for t0, f, g, dec in p.get("hits", []):   # a soft low drum (below 150 Hz) or a bell
        a = int(t0 * SR); L = int(min(dec * 3, 4.0) * SR); tt = np.arange(L) / SR
        if a >= n: continue
        env = np.exp(-tt / dec); tone = np.sin(2 * np.pi * f * tt * (1 + (0.6 * np.exp(-tt * 6) if f < 150 else 0))) + (0.25 * np.sin(2 * np.pi * f * 2.76 * tt) if f >= 150 else 0)
        end = min(n, a + L); out[a:end] += g * (tone * env)[:end - a] * min(1.0, tt[:end - a].size and 1.0)
    out = reverb(out, rng)
    if p.get("env"):   # a shaped score has peaks (drum, flourish): a soft limit keeps them from pulling the whole bed down once it is set to the standard peak
        out = np.tanh(2.2 * out / (np.abs(out).max() + 1e-9))
    fi, fo = int(1.8 * SR), int(min(4.0, duration * 0.2 + 1.5) * SR); out[:fi] *= np.linspace(0, 1, fi); out[-fo:] *= np.linspace(1, 0, fo)
    return out / (np.abs(out).max() + 1e-9) * 0.23
if __name__ == "__main__":
    game = sys.argv[1]; root = os.path.dirname(os.path.abspath(__file__)) + "/../../"
    films = {b: 120 for b in BEDS[game]} if game in BEDS else json.loads(subprocess.check_output(["node", "-e", "import('./games/%s/src/content.js').then(m=>console.log(JSON.stringify(Object.fromEntries(Object.entries(m.FILMS||{}).map(([k,f])=>[k,f.duration])))))" % game], cwd=root, stderr=subprocess.DEVNULL))
    if not films: films = {"arrival": 98}   # Selassie: one film, END = 98
    out_dir = f"{root}games/{game}/site/scores"; os.makedirs(out_dir, exist_ok=True)
    for film, dur in films.items():
        if len(sys.argv) > 2 and film not in sys.argv[2:]: continue
        y = make(game, film, dur); pcm = (y * 32767).astype("<i2").tobytes()
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", "-", "-b:a", "32k", f"{out_dir}/score-{film}.mp3"], input=pcm, check=True)
        print(game, film, dur)

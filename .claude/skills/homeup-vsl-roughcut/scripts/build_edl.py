"""picks.json -> edl.json: tighten edges to speech, trim long pauses (keep breaths), snap to whole frames.

usage: python3 build_edl.py <project> [--fps 30] [--pause 0.55] [--keep 0.18]
picks.json (written by Claude after reading takes.md):
  {"picks": [{"source": "<file stem>", "start": 11.90, "end": 30.40, "beat": "INTRO thank you"}, ...]}
start/end = word boundaries from takes.md / transcripts. Beat names: SECTION + short label;
the first word groups segments into sections (used for cut-type markers).
"""
import argparse
import numpy as np
from common import proj_paths, sources, load, save
import json, pathlib
ST = json.loads((pathlib.Path(__file__).resolve().parent.parent / 'references' / 'house_style.json').read_text())['cut']

ap = argparse.ArgumentParser(); ap.add_argument('project')
ap.add_argument('--fps', type=float, default=ST['fps']); ap.add_argument('--pause', type=float, default=ST['pause_trim_s'])
ap.add_argument('--keep', type=float, default=ST['keep_breath_s'])
a = ap.parse_args()
P, RAW, W = proj_paths(a.project)
SRC = sources(RAW); HOP = 0.05
picks = load(W / 'picks.json')['picks']
out = []
for pk in picks:
    r = np.load(W / 'rms' / f"{pk['source']}.npy")
    th = np.percentile(r, 20) + 8          # noise floor + 8 dB = speech threshold
    sp = lambda t: r[min(max(int(t / HOP), 0), len(r) - 1)] > th
    s0, e0 = pk['start'], pk['end']; s, e = s0, e0
    while s < e - 0.3 and not sp(s + 0.1): s += HOP      # skip leading silence (Whisper timings drift)
    s = max(s0, s - 0.08)
    while e > s + 0.3 and not sp(e - 0.1): e -= HOP      # trailing silence, but never eat >0.25 s of the pick
    e = min(e0, max(e + 0.12, e0 - 0.25))
    i, j = int(s / HOP), int(e / HOP); cur = s; k = i
    while k < j:                                          # shorten internal pauses, keep a breath either side
        if r[k] <= th:
            m = k
            while m < j and r[m] <= th: m += 1
            if (m - k) * HOP >= a.pause and k > i and m < j:
                out.append(dict(pk, start=cur, end=k * HOP + a.keep)); cur = m * HOP - a.keep
            k = m
        else:
            k += 1
    out.append(dict(pk, start=cur, end=e))
for o in out:                                             # whole output frames -> captions never drift
    o['start'] = round(round(o['start'] * a.fps) / a.fps, 4)
    o['end'] = round(o['start'] + max(1, round((o['end'] - o['start']) * a.fps)) / a.fps, 4)
tot = sum(o['end'] - o['start'] for o in out)
save(W / 'edl.json', dict(fps=a.fps, sources={k: str(v) for k, v in SRC.items()}, ranges=out, total_s=round(tot, 3)))
print(f'{len(out)} segments from {len(picks)} picks, runtime {int(tot // 60)}:{tot % 60:04.1f}')

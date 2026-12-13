"""EDL + transcripts -> SRT on the output timeline, with HomeUP spelling fixes.

Used by make_pack.py. offsets: list of segment start times on the output timeline.
"""
import re
from pathlib import Path
from common import load

HERE = Path(__file__).resolve().parent

def fixes():
    out = []
    for line in (HERE.parent / 'references' / 'spelling_fixes.tsv').read_text().splitlines():
        if line.strip() and not line.startswith('#'):
            pat, rep = line.split('\t')
            out.append((pat, rep))
    return out

def tokens(edl, W, offsets):
    toks = []
    cache = {}
    for idx, (r, o) in enumerate(zip(edl['ranges'], offsets)):
        words = cache.setdefault(r['source'], load(W / 'transcripts' / f"{r['source']}.json")['words'])
        sec = r['beat'].split()[0]
        first = not toks or toks[-1]['sec'] != sec
        for w in words:
            mid = (w['start'] + w['end']) / 2
            # keep words centred in range, plus words Whisper smeared across the cut edge
            if r['start'] <= mid <= r['end'] or (w['start'] < r['start'] and w['end'] - r['start'] >= 0.3):
                toks.append(dict(t=w['text'], sec=sec, first=first and not any(x['seg'] == idx for x in toks[-1:]), seg=idx,
                                 s=max(o, o + w['start'] - r['start']),
                                 e=min(o + r['end'] - r['start'], o + w['end'] - r['start'])))
    g = []
    for w in toks:                                  # glue Whisper splits like ".sg", "-founder", ",000", "%"
        if g and re.match(r'^(\.|-|,|%)', w['t']):
            g[-1]['t'] += ' ' + w['t']; g[-1]['e'] = w['e']
        else:
            g.append(dict(w))
    return g

def style():
    import json
    return json.loads((HERE.parent / 'references' / 'house_style.json').read_text())

def build(edl, W, offsets, max_words=None, max_chars=None, limit=None, case=None):
    cs = style()['captions']
    max_words = max_words or cs['max_words']; max_chars = max_chars or cs['max_chars']; case = case or cs['case']
    F = fixes()
    def fix(s):
        for a, b in F: s = re.sub(a, b, s)
        return re.sub(r' ([.,?!%])', r'\1', s)
    g = tokens(edl, W, offsets); out = []; cur = []; starts = set()
    for i, w in enumerate(g):
        cur.append(w); txt = fix(' '.join(x['t'] for x in cur))
        nxt = g[i + 1] if i + 1 < len(g) else None
        if (nxt is None or len(cur) >= max_words or len(txt) >= max_chars
                or (re.search(r'[.?!,]$', w['t']) and len(cur) >= 3)
                or (nxt and (nxt['s'] - w['e'] > 0.35 or nxt['first']))):
            if cur[0]['first']: starts.add(len(out))
            out.append([cur[0]['s'], w['e'], txt]); cur = []
    for k, c in enumerate(out):                      # sentence case at sentence and section starts
        if k == 0 or k in starts or re.search(r'[.?!]$', out[k - 1][2]):
            c[2] = c[2][:1].upper() + c[2][1:]
        c[1] = max(c[1], c[0] + 0.6)
        if k + 1 < len(out): c[1] = min(c[1], out[k + 1][0] - 0.02)
    if case == 'upper':
        for c in out: c[2] = c[2].upper()
    if limit:
        out = [[s, min(e, limit), t] for s, e, t in out if s < limit - 0.2]
    return out

def ts(x):
    ms = int(round(x * 1000)); h, ms = divmod(ms, 3600000); m, ms = divmod(ms, 60000); s, ms = divmod(ms, 1000)
    return f'{h:02}:{m:02}:{s:02},{ms:03}'

def write_srt(path, cues):
    Path(path).write_text('\n'.join(f'{i}\n{ts(s)} --> {ts(e)}\n{t}\n' for i, (s, e, t) in enumerate(cues, 1)))

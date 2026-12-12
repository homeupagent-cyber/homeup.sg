"""Phrase-level reading view of all takes -> work/takes.md. Flags spoken slates.

usage: python3 pack.py <project> [--gap 0.5]
Each line: [start-end] text. Lines containing "section X take Y" are marked >>SLATE.
"""
import argparse, re
from common import proj_paths, load

ap = argparse.ArgumentParser(); ap.add_argument('project'); ap.add_argument('--gap', type=float, default=0.5)
a = ap.parse_args()
P, RAW, W = proj_paths(a.project)
SLATE = re.compile(r'\b(section|scene|part)\s+(\w+)[\s,.-]+take\s+(\w+)', re.I)
L = ['# Takes (phrase view)\n', 'Times are seconds in the source file. Use them in picks.json.\n']
for t in sorted((W / 'transcripts').glob('*.json')):
    words = load(t)['words']
    L.append(f'\n## {t.stem}  ({len(words)} words)')
    cur = []
    def flush():
        if not cur: return
        txt = ' '.join(w['text'] for w in cur)
        mark = '  >>SLATE ' + ' '.join(SLATE.search(txt).groups()) if SLATE.search(txt) else ''
        L.append(f"  [{cur[0]['start']:07.2f}-{cur[-1]['end']:07.2f}] {txt}{mark}")
    for w in words:
        if cur and w['start'] - cur[-1]['end'] >= a.gap:
            flush(); cur = []
        cur.append(w)
    flush()
(W / 'takes.md').write_text('\n'.join(L) + '\n')
print('wrote', W / 'takes.md')

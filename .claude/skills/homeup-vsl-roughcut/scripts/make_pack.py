"""edl.json -> versioned editor pack in <project>/done/vN/ (never overwrites).

usage: python3 make_pack.py <project> --name "Referral VSL" [--preview] [--review] [--vertical 30]
  CLEAN rough cut MP4 (no captions)      captions for CLEAN mp4 + for XML timeline (.srt)
  Premiere/Resolve XML + FCPXML          CUT_MAP.csv (every cut + B-roll prompt)
  EDIT_LIST.md + COMPLIANCE.md           README_EDITOR_BRIEF.md     editor_pack.zip (no video)
  --review   also burns captions into a REVIEW mp4 for Tong Boon to watch on his phone
  --vertical N  also a 9:16 centre-crop of the first ~N s, ending on a sentence
  --preview  fast low-quality encode (for checking the cut, not for editors)
"""
import argparse, csv, html, json, re, shutil, subprocess, zipfile
from fractions import Fraction
from pathlib import Path
from common import proj_paths, load, save, run, probe, tc_to_seconds, next_version_dir
import captions as C

HERE = Path(__file__).resolve().parent
HS0 = json.loads((HERE.parent / 'references' / 'house_style.json').read_text())
ap = argparse.ArgumentParser(); ap.add_argument('project'); ap.add_argument('--name', required=True)
ap.add_argument('--preview', action='store_true'); ap.add_argument('--review', action='store_true')
ap.add_argument('--vertical', type=float, default=None)
ap.add_argument('--no-review', action='store_true')
a = ap.parse_args()
if a.vertical is None: a.vertical = HS0['outputs']['vertical_seconds']
if HS0['outputs']['review_copy'] and not a.no_review: a.review = True
P, RAW, W = proj_paths(a.project)
edl = load(W / 'edl.json'); FPS = edl['fps']
OUT, ver = next_version_dir(P / 'done'); tag = f'v{ver}'
stem = re.sub(r'[^A-Za-z0-9]+', '_', f'HomeUP {a.name}').strip('_') + f'_{tag}'
save(OUT / f'{stem}_edl.json', edl)
crf, preset = ('26', 'veryfast') if a.preview else ('18', 'medium')
q = 'prev' if a.preview else 'hq'

# ---------- 1. per-segment extract (cached by source+times+quality) -> lossless concat -> loudness
segs = []
for r in edl['ranges']:
    d = r['end'] - r['start']
    clip = W / 'clips' / f"{r['source']}_{r['start']:.4f}_{r['end']:.4f}_{q}.mp4"
    segs.append(clip)
    if clip.exists(): continue
    run(['ffmpeg', '-y', '-v', 'error', '-ss', f"{r['start']:.4f}", '-i', edl['sources'][r['source']], '-t', f'{d:.4f}',
         '-vf', 'scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2,format=yuv420p',
         '-r', str(FPS), '-frames:v', str(round(d * FPS)), '-af', f'afade=t=in:st=0:d=0.03,afade=t=out:st={d - 0.03:.4f}:d=0.03,aresample=48000',
         '-c:v', 'libx264', '-preset', preset, '-crf', crf, '-c:a', 'aac', '-b:a', '192k', '-ac', '2', '-t', f'{d:.4f}', str(clip)])
lst = W / 'concat.txt'; lst.write_text(''.join(f"file '{s}'\n" for s in segs))
base = W / 'base.mp4'; run(['ffmpeg', '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', str(lst), '-c', 'copy', str(base)])
m = subprocess.run(['ffmpeg', '-hide_banner', '-i', str(base), '-af', f"loudnorm=I={HS0['audio']['lufs']}:TP=-1.5:LRA=11:print_format=json",
                    '-f', 'null', '-'], capture_output=True, text=True).stderr
j = json.loads(m[m.rindex('{'):m.rindex('}') + 1])
ln = (f"loudnorm=I={HS0['audio']['lufs']}:TP=-1.5:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}"
      f":measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true")
clean = OUT / f'{stem}_CLEAN_roughcut_no_captions.mp4'
run(['ffmpeg', '-y', '-v', 'error', '-i', str(base), '-c:v', 'copy', '-af', ln + ',aresample=48000', '-c:a', 'aac',
     '-b:a', '192k', '-movflags', '+faststart', str(clean)])

# ---------- 2. captions: real clip durations for the MP4, exact EDL offsets for the XML timeline
def dur(p):
    return float(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=duration',
                                 '-of', 'csv=p=0', str(p)], capture_output=True, text=True).stdout)
real_off, t = [], 0.0
for s in segs: real_off.append(t); t += dur(s)
edl_off, t = [], 0.0
for r in edl['ranges']: edl_off.append(t); t += r['end'] - r['start']
TOTAL = t
cues = C.build(edl, W, real_off)
C.write_srt(OUT / f'{stem}_captions_for_CLEAN_mp4.srt', cues)
C.write_srt(OUT / f'{stem}_captions_for_XML_timeline.srt', C.build(edl, W, edl_off))

# ---------- 3. timelines (point at the RAW files, so editors keep full handles)
BROLL = {}
for line in (HERE.parent / 'references' / 'broll_prompts.tsv').read_text().splitlines():
    if line.strip() and not line.startswith('#'):
        k, v = line.split('\t'); BROLL[k.upper()] = v
def broll(beat): return BROLL.get(beat.split()[0].upper(), 'Punch-in (115%) or relevant B-roll')
info = {k: probe(v) for k, v in edl['sources'].items()}
def cut_type(i):
    if i == 0: return 'START'
    pr, cu = edl['ranges'][i - 1], edl['ranges'][i]
    return 'SECTION CHANGE' if pr['beat'].split()[0] != cu['beat'].split()[0] else 'JUMP CUT'
# sequence rate = first source rate (e.g. 60000/1001); every cut on that frame grid
SR = info[edl['ranges'][0]['source']]['fps']
fr = lambda sec: round(Fraction(sec) * SR)
rt = lambda frames: f"{(Fraction(frames) / SR).numerator}/{(Fraction(frames) / SR).denominator}s"
items, off = [], 0
for i, r in enumerate(edl['ranges']):
    sf, ef = fr(r['start']), fr(r['end']); items.append(dict(i=i, r=r, sf=sf, ef=ef, off=off, dur=ef - sf)); off += ef - sf
SEQ = off
def qurl(p): return 'file://' + str(Path(p).resolve()).replace(' ', '%20')
# FCPXML 1.9
res, ids = [], {}
fd = f'{SR.denominator}/{SR.numerator}s'
res.append(f'<format id="r0" name="FFVideoFormat1080p" frameDuration="{fd}" width="1920" height="1080" colorSpace="1-1-1 (Rec. 709)"/>')
for n, (k, inf) in enumerate(info.items(), 1):
    fid, aid = f'f{n}', f'a{n}'; ids[k] = (aid, fid)
    tc = tc_to_seconds(inf['timecode'], inf['tc_rate'])
    res.append(f'<format id="{fid}" frameDuration="{inf["fps"].denominator}/{inf["fps"].numerator}s" width="{inf["width"]}" height="{inf["height"]}"/>')
    res.append(f'<asset id="{aid}" name="{html.escape(Path(edl["sources"][k]).name)}" start="{tc.numerator}/{tc.denominator}s" '
               f'duration="{rt(fr(inf["duration"]))}" hasVideo="1" hasAudio="1" format="{fid}" audioSources="1" '
               f'audioChannels="{inf["audio_channels"]}" audioRate="48000"><media-rep kind="original-media" src="{html.escape(qurl(edl["sources"][k]))}"/></asset>')
clips = []
for it in items:
    k = it['r']['source']; aid, fid = ids[k]
    st = tc_to_seconds(info[k]['timecode'], info[k]['tc_rate']) + Fraction(it['sf']) / SR
    mk = '' if it['i'] == 0 else f'<marker start="{st.numerator}/{st.denominator}s" duration="{fd}" value="{cut_type(it["i"])}: {html.escape(broll(it["r"]["beat"]))}"/>'
    clips.append(f'<asset-clip ref="{aid}" offset="{rt(it["off"])}" name="{html.escape(it["r"]["beat"])}" start="{st.numerator}/{st.denominator}s" '
                 f'duration="{rt(it["dur"])}" format="{fid}" audioRole="dialogue">{mk}</asset-clip>')
(OUT / f'{stem}_timeline_FinalCut.fcpxml').write_text(f'''<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE fcpxml>
<fcpxml version="1.9"><resources>{"".join(res)}</resources><library><event name="HomeUP {html.escape(a.name)}">
<project name="{html.escape(a.name)} {tag} rough cut"><sequence format="r0" duration="{rt(SEQ)}" tcStart="0s" tcFormat="NDF" audioLayout="stereo" audioRate="48k">
<spine>{"".join(clips)}</spine></sequence></project></event></library></fcpxml>
''')
# FCP7 XML (Premiere, Resolve)
tb, ntsc = round(SR), 'TRUE' if SR.denominator == 1001 else 'FALSE'
rate = f'<rate><timebase>{tb}</timebase><ntsc>{ntsc}</ntsc></rate>'
seen, v, au = set(), [], []
for it in items:
    k = it['r']['source']; inf = info[k]
    if k not in seen:
        seen.add(k)
        tcr = f'<rate><timebase>{round(inf["tc_rate"])}</timebase><ntsc>{"TRUE" if inf["tc_rate"].denominator == 1001 else "FALSE"}</ntsc></rate>'
        tcf = round(tc_to_seconds(inf['timecode'], inf['tc_rate']) * inf['tc_rate'])
        fe = (f'<file id="file-{k}"><name>{html.escape(Path(edl["sources"][k]).name)}</name><pathurl>{html.escape(qurl(edl["sources"][k]))}</pathurl>'
              f'{rate}<duration>{fr(inf["duration"])}</duration><timecode>{tcr}<string>{inf["timecode"] or "00:00:00:00"}</string><frame>{tcf}</frame>'
              f'<displayformat>{"DF" if inf["timecode"] and ";" in inf["timecode"] else "NDF"}</displayformat></timecode>'
              f'<media><video><samplecharacteristics><width>{inf["width"]}</width><height>{inf["height"]}</height></samplecharacteristics></video>'
              f'<audio><channelcount>{inf["audio_channels"]}</channelcount></audio></media></file>')
    else:
        fe = f'<file id="file-{k}"/>'
    com = (f'<name>{html.escape(it["r"]["beat"])}</name><duration>{fr(inf["duration"])}</duration>{rate}'
           f'<start>{it["off"]}</start><end>{it["off"] + it["dur"]}</end><in>{it["sf"]}</in><out>{it["ef"]}</out>')
    lk = f'<link><linkclipref>v{it["i"]}</linkclipref></link><link><linkclipref>a{it["i"]}</linkclipref></link>'
    v.append(f'<clipitem id="v{it["i"]}">{com}{fe}{lk}</clipitem>')
    au.append(f'<clipitem id="a{it["i"]}">{com}<file id="file-{k}"/><sourcetrack><mediatype>audio</mediatype><trackindex>1</trackindex></sourcetrack>{lk}</clipitem>')
mks = ''.join(f'<marker><name>{cut_type(it["i"])}</name><comment>{html.escape(broll(it["r"]["beat"]))}</comment><in>{it["off"]}</in><out>-1</out></marker>' for it in items[1:])
(OUT / f'{stem}_timeline_Premiere_Resolve.xml').write_text(f'''<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE xmeml>
<xmeml version="4"><sequence id="seq-1"><name>{html.escape(a.name)} {tag} rough cut</name><duration>{SEQ}</duration>{rate}
<timecode>{rate}<string>00:00:00:00</string><frame>0</frame><displayformat>NDF</displayformat></timecode>
<media><video><format><samplecharacteristics>{rate}<width>1920</width><height>1080</height></samplecharacteristics></format><track>{"".join(v)}</track></video>
<audio><track>{"".join(au)}</track></audio></media>{mks}</sequence></xmeml>
''')

# ---------- 4. cut map, edit list, compliance
mmss = lambda x: f'{int(x // 60)}:{x % 60:05.2f}'
with open(OUT / f'{stem}_CUT_MAP.csv', 'w', newline='') as fh:
    w = csv.writer(fh); w.writerow(['#', 'timeline_in', 'timeline_out', 'source_file', 'source_in', 'source_out', 'beat', 'cut_type', 'suggested_cover'])
    for i, (r, o) in enumerate(zip(edl['ranges'], real_off)):
        w.writerow([i + 1, mmss(o), mmss(o + r['end'] - r['start']), r['source'], mmss(r['start']), mmss(r['end']), r['beat'], cut_type(i), broll(r['beat'])])
L = [f'# {a.name}: edit list {tag}\n', f'Runtime {mmss(TOTAL)}, {len(edl["ranges"])} segments.\n',
     '| # | Beat | Source | Source in-out | Timeline |', '|---|---|---|---|---|']
for i, (r, o) in enumerate(zip(edl['ranges'], real_off), 1):
    L.append(f"| {i} | {r['beat']} | {r['source']} | {mmss(r['start'])} - {mmss(r['end'])} | {mmss(o)} |")
(OUT / f'{stem}_EDIT_LIST.md').write_text('\n'.join(L) + '\n')
terms = [l.split('\t') for l in (HERE.parent / 'references' / 'compliance_terms.tsv').read_text().splitlines() if l.strip() and not l.startswith('#')]
R = [f'# Compliance check {tag}\n', 'Auto-scan of the spoken words in this cut. Claude adds judgement below; a human signs off.\n']
for s, e, txt in cues:
    for pat, why in terms:
        if re.search(pat, txt, re.I): R.append(f'- {mmss(s)}  "{txt}"  -> {why}')
(OUT / f'{stem}_COMPLIANCE.md').write_text('\n'.join(R) + '\n')

# ---------- 5. optional review copy (burned captions) and vertical
HS = C.style(); CS = HS['captions']
ALIGN = {'bottom': 2, 'center': 10, 'centre': 10, 'top': 6}  # legacy SSA numbering used by force_style on SRT
def ass(c, outline=1.6):
    return (f"FontName={c['font']},FontSize={c['size']},PrimaryColour=&H00FFFFFF,OutlineColour=&H00000000,BorderStyle=1,"
            f"Outline={outline},Shadow=0.6,Alignment={ALIGN[c.get('position', 'bottom')]},MarginV={c['margin_v'] if c.get('position', 'bottom') not in ('center', 'centre') else 0}")
style = ass(CS)
def burn(src, srt, dst, vf_pre='', st=style, extra=()):
    vf = (vf_pre + ',' if vf_pre else '') + f"subtitles={srt}:force_style='{st}'"
    run(['ffmpeg', '-y', '-v', 'error', '-i', str(src), *extra, '-vf', vf, '-c:v', 'libx264', '-preset', preset, '-crf', crf,
         '-pix_fmt', 'yuv420p', '-c:a', 'copy' if not extra else 'aac', '-movflags', '+faststart', str(dst)])
if a.review:
    burn(clean, OUT / f'{stem}_captions_for_CLEAN_mp4.srt', OUT / f'{stem}_REVIEW_with_captions.mp4')
if a.vertical:
    words_end = [e for s, e, t in cues if e <= a.vertical + 1.5 and re.search(r'[.?!]$', t)]
    vend = (max(words_end) + 0.25) if words_end else a.vertical
    vend = min([vend] + [o for o in real_off if o > vend - 0.25])
    vs = OUT / f'{stem}_9x16_first{int(a.vertical)}s.srt'
    C.write_srt(vs, C.build(edl, W, real_off, max_words=CS['vertical']['max_words'], max_chars=CS['vertical']['max_chars'], limit=vend))
    burn(clean, vs, OUT / f'{stem}_9x16_first{int(a.vertical)}s.mp4', 'crop=ih*9/16:ih,scale=1080:1920',
         ass(CS['vertical'], 2.2),
         extra=('-t', f'{vend:.2f}'))

# ---------- 6. brief + zip (no video: editors pull the MP4 / raw from Drive)
brief = (HERE.parent / 'references' / 'editor_brief_template.md').read_text()
brief = brief.replace('{{NAME}}', a.name).replace('{{TAG}}', tag).replace('{{RUNTIME}}', mmss(TOTAL)).replace(
    '{{SEGMENTS}}', str(len(edl['ranges']))).replace('{{SOURCES}}', ', '.join(Path(p).name for p in edl['sources'].values()))
(OUT / 'README_EDITOR_BRIEF.md').write_text(brief)
with zipfile.ZipFile(OUT / f'{stem}_editor_pack.zip', 'w', zipfile.ZIP_DEFLATED) as z:
    for f in OUT.iterdir():
        if f.suffix not in ('.mp4', '.zip'): z.write(f, f.name)
print(json.dumps(dict(version=tag, folder=str(OUT), runtime=mmss(TOTAL), segments=len(edl['ranges']),
                      files=sorted(f.name for f in OUT.iterdir())), indent=1))

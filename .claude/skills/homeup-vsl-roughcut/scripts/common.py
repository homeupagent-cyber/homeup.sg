"""Shared helpers: project paths, probing, timecode, versioning."""
import json, re, subprocess
from fractions import Fraction
from pathlib import Path

MEDIA_EXT = {'.mp4', '.mov', '.mxf', '.mkv', '.m4v', '.wav', '.m4a', '.mp3'}

def proj_paths(project):
    p = Path(project).expanduser().resolve()
    w = p / 'work'
    for d in ('transcripts', 'rms', 'clips'):
        (w / d).mkdir(parents=True, exist_ok=True)
    (p / 'done').mkdir(exist_ok=True)
    return p, p / 'raw', w

def sources(raw):
    return {f.stem: f for f in sorted(Path(raw).iterdir()) if f.suffix.lower() in MEDIA_EXT}

def run(cmd, **kw):
    return subprocess.run(cmd, check=True, **kw)

def probe(path):
    out = subprocess.run(['ffprobe', '-v', 'error', '-show_streams', '-show_format', '-of', 'json', str(path)],
                         capture_output=True, text=True, check=True).stdout
    j = json.loads(out)
    v = next((s for s in j['streams'] if s['codec_type'] == 'video' and s.get('avg_frame_rate', '0/0') != '0/0'), None)
    a = next((s for s in j['streams'] if s['codec_type'] == 'audio'), None)
    tmcd = next((s for s in j['streams'] if s.get('codec_tag_string') == 'tmcd'), None)
    tc = (v or {}).get('tags', {}).get('timecode') or j['format'].get('tags', {}).get('timecode') or (tmcd or {}).get('tags', {}).get('timecode')
    fps = Fraction(v['avg_frame_rate']) if v else Fraction(30)
    tc_rate = Fraction(tmcd['avg_frame_rate']) if tmcd and tmcd.get('avg_frame_rate', '0/0') != '0/0' else fps
    return dict(fps=fps, width=int(v['width']) if v else 1920, height=int(v['height']) if v else 1080,
                duration=float(j['format']['duration']), has_video=v is not None,
                audio_channels=int(a['channels']) if a else 2, timecode=tc, tc_rate=tc_rate,
                frames=int(v.get('nb_frames') or 0) if v else 0)

def tc_to_seconds(tc, rate):
    """SMPTE timecode (';' = drop frame) at `rate` -> seconds."""
    if not tc:
        return Fraction(0)
    hh, mm, ss, ff = map(int, re.split('[:;.]', tc))
    nominal = round(rate)
    frames = ((hh * 60 + mm) * 60 + ss) * nominal + ff
    if ';' in tc:  # drop frame: 2 frames/min (29.97) or 4 (59.94), except every 10th minute
        drop = 2 * (nominal // 30)
        mins = hh * 60 + mm
        frames -= drop * (mins - mins // 10)
    return Fraction(frames) / Fraction(rate)

def next_version_dir(done):
    n = 1
    while (Path(done) / f'v{n}').exists():
        n += 1
    d = Path(done) / f'v{n}'
    d.mkdir(parents=True)
    return d, n

def load(p):
    return json.loads(Path(p).read_text())

def save(p, obj):
    Path(p).write_text(json.dumps(obj, indent=1))

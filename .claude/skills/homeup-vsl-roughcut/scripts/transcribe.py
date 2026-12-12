"""Word-level Whisper transcription of every file in <project>/raw (cached per file).

usage: python3 transcribe.py <project> [--model medium.en]
Writes work/transcripts/<stem>.json (words with start/end) and work/rms/<stem>.npy (50 ms loudness).
"""
import argparse, json, wave
import numpy as np
from common import proj_paths, sources, run

ap = argparse.ArgumentParser(); ap.add_argument('project'); ap.add_argument('--model', default='medium.en')
a = ap.parse_args()
P, RAW, W = proj_paths(a.project)
model = None
for stem, src in sources(RAW).items():
    out = W / 'transcripts' / f'{stem}.json'
    wav = W / 'transcripts' / f'{stem}.wav'
    if not wav.exists():
        run(['ffmpeg', '-y', '-v', 'error', '-i', str(src), '-vn', '-ac', '1', '-ar', '16000', str(wav)])
    rms = W / 'rms' / f'{stem}.npy'
    if not rms.exists():
        w = wave.open(str(wav)); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
        hop = 800; n = len(x) // hop
        np.save(rms, 20 * np.log10(np.sqrt((x[:n * hop].reshape(n, hop) ** 2).mean(1)) + 1e-9))
    if out.exists():
        print('cached', stem); continue
    if model is None:
        from faster_whisper import WhisperModel
        model = WhisperModel(a.model, device='auto', compute_type='int8')
    segs, info = model.transcribe(str(wav), word_timestamps=True, vad_filter=False, language='en',
                                  condition_on_previous_text=False,
                                  initial_prompt='Um, uh. Section one, take two. HomeUP. HDB, MOP, EC, CEA.')
    words = []
    for s in segs:
        for w_ in s.words:
            words.append(dict(text=w_.word.strip(), start=round(w_.start, 3), end=round(w_.end, 3), prob=round(w_.probability, 3)))
        print(f'{stem} [{s.start:7.1f}] {s.text}', flush=True)
    out.write_text(json.dumps(dict(source=str(src), duration=info.duration, words=words), indent=1))
    print('done', stem, len(words), 'words')

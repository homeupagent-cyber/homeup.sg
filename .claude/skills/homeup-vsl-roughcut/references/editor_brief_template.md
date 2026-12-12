# {{NAME}} {{TAG}}: rough cut handoff

Claude Code has done the first pass: dead air removed, best takes picked, restarts cut. Your job is the polish: smooth cuts, B-roll, graphics, music, final captions.

Runtime {{RUNTIME}}, {{SEGMENTS}} segments. Raw files: {{SOURCES}}.

## Files

| File | Use it for |
|---|---|
| `*_timeline_Premiere_Resolve.xml` | **Main timeline.** Import into Premiere Pro or DaVinci Resolve. Clips point at the raw files, so you can drag any edge for J and L cuts or a different take. |
| `*_timeline_FinalCut.fcpxml` | The same timeline for Final Cut Pro, with markers on every cut. |
| `*_CLEAN_roughcut_no_captions.mp4` | **For CapCut.** The cut is baked in, with no captions. Build B-roll and graphics on top. |
| `*_captions_for_CLEAN_mp4.srt` | Captions timed to the clean MP4. In CapCut: Text > Local captions > Import. |
| `*_captions_for_XML_timeline.srt` | Captions timed to the XML timeline. |
| `*_CUT_MAP.csv` | Every cut: timeline time, source time, cut type, suggested cover. |
| `*_EDIT_LIST.md` | Which take was used for each line. |
| `*_COMPLIANCE.md` | Lines to check before publishing. |

## Import

**DaVinci Resolve (free):**
1. File > Import > Timeline, then pick the `.xml`.
2. Point it at the folder with the raw files. It relinks by file name.

**Premiere Pro:**
1. File > Import, then pick the `.xml`.
2. If clips show offline, right-click > Link Media and choose the raw file.

**CapCut:** it cannot import XML. Use the clean MP4 and the SRT.

## Polish checklist

1. **Hide every JUMP CUT** (see CUT_MAP). Pick one per cut:
   - punch-in, alternating between 100% and about 115%
   - B-roll over the cut
   - a text or number graphic
2. **SECTION CHANGE cuts:** J or L cut. Let the audio lead the picture by 6 to 10 frames.
3. **Number cards:** keep the exact script wording, plus "Data as of [date]".
4. **Captions:** keep HomeUP spelled exactly like that. Fix anything Whisper misheard.
5. **Music:** a light bed, ducked 12 to 15 dB under the voice.
6. **End card:** Yeo Tong Boon, CEA Reg. No. R069651E, agency name and licence no.
7. **Add no new claims.** No guarantees or superlatives. Use "our team" wording.

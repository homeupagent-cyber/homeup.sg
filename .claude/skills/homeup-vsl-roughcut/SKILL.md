---
name: homeup-vsl-roughcut
description: >
  Turns HomeUP raw talking-head footage (VSLs, YouTube long-form, scripted walk-and-talks)
  into a rough cut and an editor handoff pack: Whisper transcript, best take per script line,
  dead air and restarts removed, then a Premiere/Resolve XML and Final Cut FCPXML that point
  at the raw files, a clean MP4 for CapCut, editable SRT captions, a cut map with B-roll
  prompts, and a compliance check. Use when someone says "rough cut", "first cut", "cut the
  silences", "pick the best takes", "VSL edit", "edit my raw footage", "make an editor pack",
  or shares raw video from Drive and asks for it to be cut.
---

# HomeUP VSL rough cut

This skill does the slow part of a long-form edit: transcribing, picking takes and cutting dead air. Editors keep the craft part: J and L cuts, B-roll, graphics, music. The output is a timeline they open and adjust, not a finished video.

Scripts live in `scripts/` next to this file. Run them with `python3 <this dir>/scripts/<name>.py`.

## Project folder

Use one folder per video, **outside the git repo**, so footage never gets committed. Default: `~/HomeUP-Edits/<video-name>/`.

```
<project>/
  raw/          raw camera files (never modified)
  script.md     the script, if there is one (optional)
  work/         transcripts, loudness, cached clips, takes.md, picks.json, edl.json
  done/v1/      editor pack, version 1. A new version always gets a new folder.
```

## Workflow

### 0. Read the house style and learnings (every run)

Read `references/house_style.json` and `references/learnings.md` before anything else, and follow them. They hold what the team has already decided: caption position and size, words per line, pause length, runtime targets, and lessons from past videos. If a learning conflicts with this file, the learning wins, because it is newer.

### Pickers: ask with options, not open questions

At every decision point, use the AskUserQuestion tool with 2 to 4 options. Put the recommended option first, marked (Recommended). Editors should be able to click through a whole edit. The standard pickers:

| When | Question | Options |
|---|---|---|
| Start | What kind of video? | Warm VSL (past clients, 1:30 to 2:00) / Cold VSL (ads, 2 to 5 min) / YouTube long-form / Other |
| Start | What do you need back? | Editor pack + review copy (Recommended) / Editor pack only / Also a 9:16 first-30s clip |
| Start, if footage is missing | Script and B-roll? | Script in Drive (give link) / No script, cut from what was said / Paste the script |
| After the edit list | Happy with these takes? | Looks good, cut it / Change some lines / Make it shorter / Make it longer |
| Over the runtime target | What to cut? | List 2 to 4 concrete sections with their lengths, biggest saving first |
| After delivery | Anything to change? | Captions (position, size, words per line) / Pacing (more or less pause) / Different take for a line / All good |
| After any change | Keep this change? | Just this video / Save as house style for every video |

### 1. Set up

Run `scripts/setup.sh` once per machine. It checks for ffmpeg and installs faster-whisper.

### 2. Get the footage into `raw/`

- **Files on disk:** copy them in.
- **Google Drive:** find the file with the Drive connector (`search_files`, then read `id` and `title`), then run `scripts/fetch_drive.sh <project> <file_id> <title>`. If Drive returns a web page instead of the video, the file isn't link-shared. Ask the person to share it or download it by hand.
- **Script:** look for it next to the footage (a Doc in the same Drive folder) and save it as `script.md`. If there's none, ask once, and accept "no script". Then cut from what was actually said.

### 3. Transcribe

Run `transcribe.py <project>`. The default model is `medium.en`. Use `--model small.en` for a draft about 3x faster.

Results are cached per file, so never re-transcribe a file that hasn't changed. Speed is roughly 1/3 of real time on a 4-core laptop CPU, and faster with a GPU.

### 4. Read the takes

Run `pack.py <project>`, then read `work/takes.md`. Lines with spoken slates ("Section 2, take 3") are marked `>>SLATE`.

### 5. Pick the takes

This is your judgement call. Write `work/picks.json`:

```json
{"picks": [
  {"source": "DJI_0691", "start": 11.90, "end": 30.40, "beat": "INTRO thank you"},
  {"source": "DJI_0691", "start": 171.95, "end": 184.35, "beat": "ASK pass it on"}
]}
```

Rules for picking:
- **Order:** follow the script order. With no script, follow the order the lines were spoken.
- **Which attempt:** a re-said line means the speaker wasn't happy. Prefer the **last complete, clean** attempt. Use slates when present.
- **Boundaries:** start and end on word boundaries from `takes.md`. To remove a restart inside a phrase, split it into two picks. Example: keep "they're about to make some very expensive mistakes", drop "they are about to make some very ex".
- **Drop outright:** false starts, "sorry, cut this", off-script tangents and filler sections.
- **Beat names:** `SECTION label`. The first word groups picks into sections, which drives the jump-cut versus section-change markers and the B-roll prompts in `references/broll_prompts.tsv`.
- **Runtime:** VSL for warm audiences (past clients, referrals) 1:30 to 2:00. Cold-traffic VSL 2 to 5 min. YouTube long-form: whatever the content needs, minus repetition.

### 6. Show the edit list and wait for an OK

Show the person a table (# | line | source | in-out) and flag:
- **Script lines missing** from the footage
- **Lines said differently** from the script
- **Numbers** that differ from the script or from homeup.sg

Wait for their OK, unless they've said to go ahead without one.

### 7. Build the cut

Run `build_edl.py <project>`. It does three things:
- Tightens each pick to where speech actually starts and ends. Whisper timings drift by up to 1.5s.
- Shortens pauses over 0.55s, keeping about 0.18s of breath on each side.
- Snaps every cut to whole frames, so captions never drift.

### 8. Make the pack

Run `make_pack.py <project> --name "<Video name>"`. Defaults come from `house_style.json`: a review copy and a 9:16 clip, if set there.
- The review copy is an MP4 with burned-in captions for Tong Boon to watch on his phone. `--no-review` skips it.
- `--vertical 30` makes a 9:16 clip of the first ~30s, ending on a sentence. `--vertical 0` turns it off.
- `--preview` gives a fast, low-quality encode for checking the cut yourself.

Output goes to `done/vN/` and is never overwritten. Render time is about 4 to 5 minutes per minute of output on a 4-core CPU at high quality, and much faster for cached clips.

### 9. Check before handing over

- **Timeline:** open the XML, or read it back with `opentimelineio`. Check the clip count matches the EDL and every source in/out is within 1 frame.
- **Clean MP4:** check its duration matches `total_s` within 0.1s.
- **Audio:** `ffmpeg -i <clean>.mp4 -af ebur128 -f null -` should report about -14 LUFS.
- **Compliance:** read `*_COMPLIANCE.md`. Add your judgement under each flag, for example "keep: 2% is a market rate, as stated", and list the real problems for the person. The scan is a prompt, not a verdict.
- **Captions:** search the SRT for misheard names and terms. Add new fixes to `references/spelling_fixes.tsv` so they stick for every future video.

### 10. Hand over

- Give the person the `done/vN/` folder: the zip (timelines, SRTs, cut map, brief) plus the clean MP4.
- The Drive connector can't upload large videos. Say so, and ask them to drag the MP4 into the Drive `done/` folder.
- Summarise in a few lines: runtime, number of cuts, which lines were dropped, and compliance flags that need a decision.

## Iterating, and making the skill better over time

Editing is a loop: render, watch, change, render again. Each round goes into a new `done/vN/`.

**Quick changes and what to touch:**

| Change | Edit | Re-run |
|---|---|---|
| Captions centre / top / bottom | `captions.position` in house_style.json | `make_pack.py` (cached clips make it quick) |
| Captions bigger / smaller | `captions.size`, plus `margin_v` if moving | `make_pack.py` |
| Fewer / more words per caption | `captions.max_words`, `max_chars` | `make_pack.py` |
| ALL CAPS captions | `captions.case` = `upper` | `make_pack.py` |
| Tighter / looser pauses | `cut.pause_trim_s`, `keep_breath_s` | `build_edl.py`, then `make_pack.py` |
| Different take, or a line cut / restored | `work/picks.json` | `build_edl.py`, then `make_pack.py` |
| Word misspelled in captions | add a line to `spelling_fixes.tsv` | `make_pack.py` |

In CapCut the SRT carries the line breaks and timing. Font, size and position come from CapCut's own caption style (select all captions, then style once). The position and size settings shape the REVIEW copy and the 9:16 clip. Words per line and case shape the SRT too.

**Make it stick:** after any change, ask the "Keep this change?" picker.
- **Just this video:** change the project's working files only.
- **Save as house style:**
  1. Update `references/house_style.json`, or `spelling_fixes.tsv` / `compliance_terms.tsv`.
  2. Add one line to `references/learnings.md`: date, who, what, why.
  3. Tell the editor what changed.

Lessons that aren't settings also go into `learnings.md`. For example: "for walk-and-talks, prefer takes where he's facing camera" or "Tong Boon prefers CTA before 1:15".

**Share improvements with the team:** each editor has their own copy of the skill. When an editor has saved useful changes, zip their `homeup-vsl-roughcut` folder as `homeup-vsl-roughcut_<name>_<date>.skill`. They upload it to the Drive folder's `Suggestions` subfolder. The skill owner merges the good changes, especially lines in `learnings.md`, and publishes the next numbered `.skill` file for everyone.

## House rules (always)

- Spell it **HomeUP**. Use **"our team"** wording rather than "I" where it fits.
- Numbers on screen must match the script exactly and carry **"Data as of [date]"**.
- No absolute claims or guarantees, no superlatives without proof, no fake urgency.
- End card: Yeo Tong Boon, CEA Reg. No. R069651E, agency name and licence no. Ask for whatever's missing.
- Never overwrite an earlier version. Never edit the raw files.

## What editors get, and the CapCut limit

- **Premiere and Resolve:** full control. Clips reference the raw files, with handles for J and L cuts.
- **CapCut:** can't import timelines. Editors use the clean MP4 and import the SRT (Text > Local captions). For J and L-cut work, suggest doing the cutting pass in DaVinci Resolve (free) and finishing in CapCut.

## Troubleshooting

- **Captions slightly early or late:** check `edl.json` went through `build_edl.py` (frame snap). The CLEAN SRT is timed from the measured clip lengths.
- **A word missing at a cut edge:** the speaker started later than Whisper said. Widen that pick by 0.3s and rebuild.
- **Wrong word cut off at the end:** `build_edl.py` never trims more than 0.25s inside a pick end, so move the pick's `end` instead.
- **Timeline offline in Resolve or Premiere:** relink by file name to the raw files.

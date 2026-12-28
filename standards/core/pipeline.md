# Shorts pipeline

**Shorts only.** Long-form videos follow `docs/video-process.md` and use nothing from this folder.

## Project layout
```
videos/<slug>/  BRIEF.md · transcript.json · storyboard.md · critique.md · assets/captures/MANIFEST.md
                index.html · compositions/ (brand.css) · lib/ + lib.lock · deliver/
                renders/ (never committed: drafts, qa-report.json, preview/)
```
`python3 tools/new_video.py <slug> --format shorts [--palette <p>] [--font <f>]` creates all of
it (brand from `--brand`, default `contentporary`) and never overwrites an existing project.

**Model and effort:** design and build with Claude Opus 5.5 at **high effort** (max effort for
critique-loop fixes); run critics and the automated gate on a
cheaper model. Always build in HyperFrames: a model left without a named framework writes its own renderer.

## BRIEF fields
```yaml
format: shorts
film: "One line: what this video's graphics must make the viewer feel or believe."   # required
direction: "One line of art direction, e.g. 'one canvas per argument; proof first, then the number'."
references:                  # optional: reference videos/stills whose grammar to borrow
  - "Reel A — screenshot, highlight, wipe"
gotchas:                     # things to avoid in this video specifically
  - "No lime on this one — the client's competitor uses it"
brand: contentporary         # folder under brands/, must be status: approved
palette: reel-dark           # one of the brand's palettes
font: helvetica              # one of the brand's headline fonts
overrides:                   # optional one-off palette role overrides
  accentScript: "#BACE7A"
captions: false              # true | false
exceptions:                  # optional, each with a reason
  - "F09: recreated Google Calendar — no shareable real account"
source: "shared drive path to the basic-edit export / footage"
```
Override keys are palette role paths, dot-separated and flat — e.g. `accent.block`, `accentScript` — not nested YAML.

## Beat grid (the storyboard format)

`storyboard.md` is a table, one row per graphic, written from `transcript.json` and approved by the
runner before any code:

| t_in | t_out | words | placement | type | beats | ease | marks |
|---|---|---|---|---|---|---|---|
| 74.1 | 79.4 | "1.2 million views" | full-frame | screenshot | card lands 0.0 · highlight 0.3 · headline words 1.0–2.4 · hold | ease.enter / ease.sweep | highlight-block, script-word |

`type` is a short name for the graphic. Density is checked on this table before building. `ease` names the
profile's `ease.*` tokens.

## Steps
1. **Intake.** `python3 tools/new_video.py <slug> --format shorts` scaffolds `videos/<slug>/` and syncs `lib/`.
   Delete the 1px `#hf-placeholder` in `index.html` when the first scene exists (QA check 1 fails otherwise).
   Inputs: the vertical footage, its transcript (`npx hyperframes transcribe`) and the `captions` flag.
2. **Beat grid** with `python3 tools/probe_cuts.py <footage>`: scene ends land on the footage's own cuts
   (`standards/formats/shorts.md` §1).
3. **Capture.** Real screenshots or faithful recreations go into `assets/captures/`, each recorded in
   `MANIFEST.md` (URL, UI mode, what's visible, caveats).
4. **Build** one composition over the footage.
5. **Automated gate:** `python3 tools/qa.py videos/<slug>` (`standards/core/qa.md` §1).
6. **Critique loop** (`standards/core/qa.md` §2). Scores and fixes into `critique.md`.
7. **Preview pack → sign-off:** `python3 tools/preview_pack.py videos/<slug>` (`standards/core/qa.md` §3).
8. **Render** one finished MP4 (`npx hyperframes render videos/<slug> -o videos/<slug>/deliver/<slug>.mp4`), then the shared drive (media never goes
   into Git). Client videos: V1 via `client-ops`.
9. **Feedback.** Apply the promotion rule.

## Git
Follow the sync rules in `CLAUDE.md`: pull at session start and before pushing; commit and push
only when asked; footage, audio and renders never go into Git.

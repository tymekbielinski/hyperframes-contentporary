# Production Pipeline

Two production models, both built on real talking-head footage. Entry point: the
`contentporary-video` project skill (Plan 5). Until it exists, follow this file directly.

## Project layout (both formats)
```
videos/<slug>/  BRIEF.md · transcript.json · storyboard.md · critique.md · assets/captures/MANIFEST.md
                index.html · compositions/ (brand.css; long-form: overlays/) · lib/ + lib.lock · deliver/
                renders/ (never committed: drafts, qa-report.json, preview/)
```
`python3 tools/new_video.py <slug> --format long-form|shorts [--palette <p>] [--font <f>]` creates all of
it (brand from `--brand`, default `contentporary`) and never overwrites an existing project.

**Model and effort:** design and build with Claude Opus 5.5 at **high effort** (max effort for custom
diagram canvases, catalogue group C, and for critique-loop fixes); run critics and the automated gate on a
cheaper model. Always build in HyperFrames: a model left without a named framework writes its own renderer.

## BRIEF fields
```yaml
format: long-form            # long-form | shorts
film: "One line: what this video's graphics must make the viewer feel or believe."   # required
direction: "One line of art direction, e.g. 'one canvas per argument; proof first, then the number'."
references:                  # optional: reference videos/stills whose grammar to borrow
  - "youtube.com/watch?v=HrYMfy6MZtA — camera travel, backdrop headlines"
gotchas:                     # things to avoid in this video specifically
  - "No lime on this one — the client's competitor uses it"
brand: contentporary         # folder under brands/, must be status: approved
palette: red                 # one of the brand's palettes
font: helvetica              # one of the brand's headline fonts
overrides:                   # optional one-off palette role overrides
  accentScript: "#BACE7A"
captions: false              # Shorts only: true | false
hook_end: 80                 # long-form only: end of the hook in seconds (default 80)
screen_share:                # long-form only: ranges exempt from the 30 s cadence rule
  - [302.5, 317.0]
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
| 62.2 | 68.0 | "it's a system that prints…" | full-frame | roadmap | line draws 0–1.2 · node 1 docks 1.4 · push to node 2.4 | ease.camera / ease.enter | — |
| 74.1 | 79.4 | "1.2 million views" | full-frame | A1 | card lands 0.0 · highlight 0.3 · headline words 1.0–2.4 · hold | ease.enter / ease.sweep | highlight-block, script-word |

`type` is a kit name or a catalogue ID from `standards/formats/long-form.md`. Density is checked on
this table before building. In long-form the `ease` and `marks` columns are free notes for the designer
(any easing; see `standards/core/motion.md`); in Shorts `ease` names the profile's `ease.*` tokens.

## Long-form

**Long-form is design-first** (decision record: `docs/superpowers/specs/2026-10-06-design-first-long-form.md`).
Each scene is designed freely by one agent from the reference library's stills, the brand palette and the
gradient rule, written as its own HTML/CSS/GSAP; HyperFrames only renders it. `lib/` helpers are optional.
The kit is required only for the repeated devices that must look identical across videos —
`HFKit.ctaYoutube` (CTA dive) and `HFKit.roadmap` (chapter roadmap). The hard rules are in the
**Scene designer brief** below; everything else is the designer's call.

1. **Intake.** `python3 tools/new_video.py <slug> --format long-form` scaffolds `videos/<slug>/` and
   syncs `lib/` (`python3 tools/sync_lib.py videos/<slug>` re-syncs later). The scaffold's `index.html`
   holds a 1px `#hf-placeholder` so the empty project renders; delete it when the first scene exists
   (QA check 1 fails otherwise, and no waiver covers it). Inputs: the
   basic-edit export (a proxy is fine) and its transcript (`npx hyperframes transcribe`).
2. **Storyboard** (one agent). Write `storyboard.md` (see Beat grid) from the transcript: every graphic with
   its catalogue ID or kit name (QA check 11 — the catalogue is the shared vocabulary for storyboards and
   reference lookup, not a template list), placement, beats on the spoken words, and one reference board per
   row — the stills of its pattern from `references/patterns/<ID>.md`, which the scene's designer gets.
   Check density on the table with `python3 tools/cadence_scan.py videos/<slug>` (hook ≥ 60 %, body gaps
   ≤ 30 s, punch-ins don't count). Real UI goes into `assets/captures/` (real screenshots or faithful
   recreations), each recorded in `MANIFEST.md` (URL, UI mode, what's visible, caveats). The runner approves it.
3. **Per-scene free design** (one designer agent per scene, given the **Scene designer brief** verbatim plus
   its row, beat times relative to the scene start, reference stills and style anchor). How scenes plug in:
   - **Full-frame scene:** one standalone HyperFrames composition file, `compositions/<NN>-<name>.html` — a
     `<template>` whose root carries `data-composition-id`, with its own `<style>`, markup and paused GSAP
     timeline registered on `window.__timelines["<id>"]`; ids and classes prefixed with the scene id (all
     scenes share one page). It plugs into `index.html` as a slot (`data-composition-src`, `data-start`,
     `data-duration`), one slot per full-frame storyboard row (check 9 pairs them). A shared canvas the face
     cuts into is one composition spanning its cut-ins.
   - **Over-footage layout:** a standalone transparent document in `compositions/overlays/` (no
     `<template>` wrapper, its own `data-hf-mode` on the root, root-relative paths), rendered separately
     with `-c … --format=mov`.
   - **Repeated devices:** the CTA and the chapter roadmap are kit calls (`lib/kit`, `lib/README.md`) inside
     their scene file; nothing else is required from `lib/`.
4. **Automated gate:** `python3 tools/qa.py videos/<slug>` (`standards/core/qa.md` §1). Checks 5 and 6
   (blur law, easing vocabulary) are Shorts-only and report N/A on long-form.
5. **Lean critique loop** (`standards/core/qa.md` §2): one combined critic per scene against its reference
   board (`python3 tools/ref_board.py`) and pattern card; fixers only for scenes scoring under 8, at most 2
   rounds. Scores and fixes into `critique.md`.
6. **Preview pack → sign-off** by the runner: `python3 tools/preview_pack.py videos/<slug>` (`standards/core/qa.md` §3).
7. **Render, slice and hand-off.** `npx hyperframes render videos/<slug> -o videos/<slug>/renders/reel.mp4`; each
   over-footage layout `npx hyperframes render videos/<slug> -c compositions/overlays/<name>.html --format=mov
   -o videos/<slug>/renders/overlays/<name>.mov`; then `python3 tools/slice.py videos/<slug> --reel
   videos/<slug>/renders/reel.mp4 --overlays videos/<slug>/renders/overlays`. Full-frame: silent MP4 clips +
   `TIMECODES.csv` + README. Over-footage: ProRes 4444 with alpha. Into `deliver/` (replaced atomically: built
   in a temp directory, swapped in only when every clip verifies), then the shared drive (media never goes
   into Git). The editor places the clips on the timeline. Client videos: V1 via `client-ops`.
8. **Feedback.** Apply the promotion rule. Commit and push code and docs only.

### Lean agent recipe

| Role | Count | Model | Job |
|---|---|---|---|
| Storyboard | 1 | Opus 5.5, high | step 2: the beat grid, pattern IDs, one reference board per row |
| Scene designer | 1 per scene | Opus 5.5, high | step 3: the scene, with 3 look-and-improve passes against its reference stills |
| Combined critic | 1 per scene | cheaper model | step 5: craft against references, readability, motion and sync; one score 1–10 |
| Fixer | only for scenes < 8 | Opus 5.5, max | step 5: at most 2 rounds |

**Estimate before fan-out.** Before dispatching more than ≈ 5 agents at once, give Tymek (or the runner) a
rough token estimate — the A/B test measured ≈ 160k tokens per free-designed scene, against ≈ 11M for the
whole rule-based intro — and wait for a go.

### Scene designer brief

Give this section verbatim to each scene's designer, with the dispatch: the scene's storyboard row, its
folder or composition file, its beat times relative to the scene start, the reference stills of its pattern,
the style anchor, and the brand and palette from the BRIEF.

> You design ONE scene of a long-form video (1920×1080, 30 fps, silent) with full creative freedom.
> HyperFrames is only the renderer: write your own HTML, CSS and GSAP. `lib/` helpers are optional; use the
> kit only if your scene is the CTA (`HFKit.ctaYoutube`) or the chapter roadmap (`HFKit.roadmap`).
>
> **Style anchor.** Match the anchor named in your dispatch (the video's first approved scene; for
> Contentporary's dark look, `experiments/free-1.4t/index.html` and its render) so every scene feels like one
> video: its ground, how recreated UI sits as a blurred backdrop, headline type and glow, script lines,
> hand-drawn strokes, camera moves and easing feel. You may copy its code and fonts. Study your reference
> stills first; take their grammar, never their content.
>
> **Palette and gradients (mandatory).** Only the roles of `brands/<brand>/palettes/<palette>.json` (plus
> BRIEF overrides). No other reds, pinks or saturated colours; recreated UI stays near-greyscale (≈ 5 %
> saturation); a platform logo's own colour only on the literal logo. Accent colour is never one flat colour
> (`brands/<brand>/brand.md`):
> - highlight blocks: `linear-gradient(180deg, accent.glow 0%, accent.block 50%, accent.text 100%)`;
> - accent and script text: `linear-gradient(180deg, accent.text 0%, accent.block 100%)` with
>   `background-clip: text` and `-webkit-text-fill-color: transparent`; glow as a `drop-shadow` filter, never
>   a `text-shadow`;
> - white text stays solid `text.primary`.
>
> **Hard rules (the only ones).**
> - No running captions; a short headline that echoes the key phrase is fine.
> - No light leaks, white flashes or camera shake.
> - Text builds word by word or by line, never per character (a digit roll on a number is fine).
> - Blur for focus, depth or glow only — never as a fake camera move. Any easing, smooth, no bounce.
> - The scene holds still for ≥ 0.4 s before its cut.
> - Beats land on the spoken words (your dispatch times).
> - Seek-safe: one paused timeline; no `Math.random()`, `Date.now()`, `repeat: -1` or CSS `infinite`.
> - Real UI as real screenshots or faithful HTML/CSS recreations — never invented UI posing as real.
>
> **Assets.** No downloads, no logos or screenshots from the internet. Use `assets/captures/` and the fonts
> of the brand (`brands/<brand>/tokens.json`) or the style anchor.
>
> **Process.**
> 1. Work only in your scene's file or folder. Never commit.
> 2. Render the scene (`npx hyperframes render …`; over-footage: `--format=mov`, transparent ProRes 4444).
> 3. Extract ≈ 8 stills (`ffmpeg -nostdin`) and look at them next to your reference stills and the anchor.
> 4. Do **3 look-and-improve passes**: each time name the biggest gap to the references, fix it, re-render.
> 5. Make a 4×2 contact sheet (480 px tiles) next to the render.
>
> **Return (≤ 8 lines):** the render and sheet paths, the beats with their times, anything you couldn't do.

## Shorts
1. **Intake** as above, with the vertical footage and the `captions` flag.
2. **Beat grid** with `python3 tools/probe_cuts.py <footage>`: scene ends land on the footage's own cuts
   (`standards/formats/shorts.md` §1).
3. **Capture** as above.
4. **Build** one composition over the footage.
5. **Automated gate.**
6. **Critique loop.**
7. **Preview pack → sign-off.**
8. **Render** one finished MP4 (`npx hyperframes render videos/<slug> -o videos/<slug>/deliver/<slug>.mp4`); hand off as above.
9. **Feedback** as above.

## Reference → style guide

To adopt a new look (a client's reference video, a new house variant), add the reference to the library
first (`references/README.md`): `python3 tools/ref_ingest.py <video> --slug … --title … --brand … --made-by …
--ground …`, analyse every shot, `python3 tools/ref_index.py --prune`, write the quality bars. Then:
1. Promote what is new into `standards/formats/` (a catalogue row → a pattern card appears) or
   `brands/<brand>/` (values), per the promotion rule.
2. Write the beat grid for the new video citing those pattern IDs.
3. Take the grammar of the reference, never its content — no logos, characters, footage or copy.

## Git
Follow the sync rules in `CLAUDE.md`: pull at session start and before pushing; commit and push
only when asked; footage, audio and renders never go into Git.

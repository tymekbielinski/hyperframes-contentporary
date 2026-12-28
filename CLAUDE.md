# Contentporary — HyperFrames animation pipeline

Graphics for YouTube videos built on real talking-head footage — Contentporary's own channel and
every client. Two formats: **Shorts recut** and **long-form scene clips**. Spec:
`docs/superpowers/specs/2026-10-03-animation-workflow-design.md`.

## Stay in sync with the team — pull first

This repo is shared by the Contentporary team on GitHub
(`https://github.com/tymekbielinski/hyperframes-contentporary`, branch `main`).

- **At the start of every session, before reading or editing anything:** run `git status`, then
  `git pull`. Tell the user what came in (new commits, or "already up to date").
- **If the pull is blocked by local changes:** do not discard them. `git stash`, `git pull`,
  `git stash pop`, and report any conflicts to the user instead of resolving them silently.
- **If `origin` still points at the old `hyperframes` URL:** run
  `git remote set-url origin https://github.com/tymekbielinski/hyperframes-contentporary.git`.
- **Before pushing:** pull again so you push on top of teammates' latest work. Commit and push
  only when the user asks.
- **Not in Git:** footage, audio, renders and edit exports (`*.mp4`, `*.mov`, `*.wav`, `*.mp3`,
  `*.xml`, `*.edl`, `*.srt`, … — see `.gitignore`). A pull will not bring these; if a project
  references media that isn't on disk, tell the user to get it from the team's shared drive.

## Rules for any video task

1. Start with the `/hyperframes` skill for HyperFrames mechanics. There is no separate frame spec
   file: for `/hyperframes`, the design spec is `brands/<brand>/` (brand.md, tokens.json, the
   chosen palette).
2. **Precedence:** `standards/core/` → `standards/formats/<format>.md` → `brands/<brand>/` → the
   video's `BRIEF.md`. A lower layer supplies values and never overrides a rule above it.
3. Read, in order: `standards/core/motion.md` (core motion law), the format profile
   (`standards/formats/long-form.md` or `shorts.md`), the brand (`brands/<brand>/brand.md`,
   `tokens.json`, the chosen palette), then `standards/core/pipeline.md`.
4. **Shorts: motion blur is never a Gaussian.** Movement blur uses `lib/motion-blur.js` (`HFMotionBlur`).
   Gaussian blur only with `data-blur-reason` = `focus`, `glow` or `wipe` (wipe feather and element smear).
   Long-form blur and easing: `standards/core/motion.md` (4L/5L).
5. Long-form never has running captions (key-line lower thirds only). Shorts captions follow the
   BRIEF's `captions` flag.
6. Every video passes `standards/core/qa.md` (automated gate `python3 tools/qa.py videos/<slug>`, agent critique loop, then sign-off by whoever ran the build).
7. **Promotion rule:** a finding that changes how future videos are made goes into `standards/` or
   `brands/`, never only into a BRIEF or agent memory.
8. New client → `brands/_template/README.md`. Validate any brand with
   `python3 tools/brandcheck.py brands/<name>`.
9. `videos/*` made before 2026-10-03 are frozen references; don't migrate or restyle them.
10. **Look before building.** Every long-form storyboard row cites a pattern ID (QA check 11); open the
    reference stills for each row's pattern (`references/patterns/`) and design the scene freely from them;
    `tools/ref_board.py` is still used in the critique loop.
    New reference videos are added with `tools/ref_ingest.py` (`references/README.md`).

Long-form is design-first: see `standards/core/pipeline.md` §Long-form.

## Shared library — `lib/`

Shared by every brand and video; styled only by brand tokens (CSS variables from `lib/brand.js`).
Modules: `profile.js` (format eases + timings), `motion-blur.js`, `camera.js`, `marks.js`, `text.js`,
`brand.js`, `shorts/wipe.js`, and the long-form kit `kit/` (`HFKit.title`, `subtitle`, `lowerThird`,
`sideText`, `ctaYoutube`, `roadmap` — long-form requires only `ctaYoutube` and `roadmap`; the rest are optional) — API and load order in
`lib/README.md`. Never hand-edit a project's copy; improvements go into root `lib/` first, then re-sync. `python3 tools/sync_lib.py videos/<slug>` copies the
modules listed in `lib/manifest.json` and writes `lib.lock`; `--check` fails on any drift.

## Tools — `tools/`

`new_video.py` (scaffold a project; delete its `#hf-placeholder` once the first scene exists) ·
`sync_lib.py` (lib copy + `lib.lock`) · `cadence_scan.py` (density) · `probe_cuts.py` (Shorts source
cuts) · `qa.py` (the automated gate) · `preview_pack.py` (sign-off pack; shows NOT RUN / UNKNOWN when
the gate has not run) · `slice.py` (long-form delivery) · `scan_flicker.py` · `brandcheck.py` ·
`proof_sheet.py` (brand proof sheet: the kit in every palette, for onboarding approval) ·
`kit_preview.py` (preview project with each kit component in a palette, for stills) ·
`ref_ingest.py` / `ref_index.py` / `ref_board.py` / `ref_shots.py` (animation reference library —
`references/README.md`; `ref_shots.py` splits, merges or re-stills a reference shot log). Each
prints its usage with no arguments, except `ref_index.py`, which regenerates with no arguments (`--help` prints usage); the commands in context are in `standards/core/pipeline.md`.
`qa.py` probes through `npx hyperframes preview`, which stamps inert `data-hf-id` attributes into
`index.html` and the composition files (and writes `.hyperframes/`): commit the stamps or discard them, never
commit `.hyperframes/` (`standards/core/qa.md`). A preview pack whose project changed after the last qa run
shows the gate as STALE, never PASS.

## Tests

`python3 -m unittest discover -s tools -p 'test_*.py' -v` — includes the `lib/` node suite
(alone: `node --test "lib/test/*.test.js" "tools/*.test.js"`; browser seek check: `lib/examples/smoke.html`).
Media-tool tests generate their own clips with ffmpeg; the runtime-probe test needs the
chrome-headless-shell HyperFrames downloads (`npx hyperframes browser ensure`).

# Contentporary video animations

Animations for YouTube videos built on real talking-head footage, for Contentporary and its clients.

## Long-form videos

Follow `docs/video-process.md`. That is the whole process.

- No HyperFrames for motion graphics.
- `lib/` is optional: small helpers for motion blur, camera moves, text and marks.
- `brands/contentporary/` holds the brand's colours and fonts.
- `templates/review/` is the review page for every project. Copy it, fill in `project.js`, leave `index.html` as it is.
- `references/videos/` holds stills of videos we like. Add one with `python3 tools/ref_ingest.py <video>`
  (it prints its options when run without arguments).

## Shorts

Not in focus now, kept as an option. Everything in `standards/` and the other scripts in `tools/` is for
Shorts only. Start with `standards/core/pipeline.md`.

## Working together

This repo is shared by the team on GitHub (branch `main`).

- Start every session with `git status` and `git pull`, and tell the user what came in. If local changes block
  the pull, use `git stash`, `git pull`, `git stash pop`. Never discard changes, and report conflicts.
- Commit and push only when the user asks. Pull again before pushing.
- Footage, audio and renders are not in Git. If one is missing, it is on the team's shared drive.
- The old system is saved in Git under the tag `before-rebuild`.

Tests: `python3 -m unittest discover -s tools -p 'test_*.py'`

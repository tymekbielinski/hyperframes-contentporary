# Decision — design-first long-form (2026-10-06)

**Decided by:** Tymek, in conversation, after an A/B test. **Scope:** long-form only; Shorts are unchanged.
Supersedes the long-form parts of `2026-10-03-animation-workflow-design.md` where they conflict.

## The A/B test

Both arms built the intro of `videos/startup-youtube-lessons-intro`.

| Arm | How | Cost | Tymek's verdict |
|---|---|---|---|
| Rule-based pipeline | strict motion rules, the kit, pattern cards, multi-agent critique | ≈ 11M tokens | "basic" |
| Free design | one agent per scene with the reference stills and brand colours; no rules, kit or pattern cards; HyperFrames only as renderer | ≈ 160k tokens per scene | clearly preferred |

Free scenes: `experiments/free-1.4t/`, `experiments/free-intro/` (shared brief `SCENE-BRIEF.md`).

## Decisions

1. **Design-first.** Each scene is designed freely by one agent from the reference stills, the brand
   palette and the gradient rule, written as its own HTML/CSS/GSAP. No mandatory `lib/` helpers.
2. **Kit only for repeated devices** that must match across videos: `HFKit.ctaYoutube`, `HFKit.roadmap`.
   Title, subtitle, lower third and side text are optional starting points.
3. **QA checks 5 (blur law) and 6 (easing vocabulary) are Shorts-only.** Long-form reports them `N/A`
   (`SKIP (design-first: long-form)`), counted as passing.
4. **Hard rules that remain:** no running captions; no light leaks, white flashes or camera shake; text
   by word or line, never per character; ≥ 0.4 s hold before each cut; beats on the spoken words; hook
   density and 30 s body cadence; seek-safety (check 4); real UI or faithful recreations; brand palette
   only, accent never one flat colour.
5. **Script font:** Brittany Signature, now installed locally; Snell Roundhand was a stand-in.
6. **Lean agent recipe:** 1 storyboard agent; 1 designer per scene (3 look-and-improve passes); 1 combined
   critic per scene scoring 1–10, fixers only under 8, max 2 rounds; a token estimate to Tymek before any
   fan-out of more than ≈ 5 agents.

## Dropped, and why

- **Named easing vocabulary and the blur law (motion.md laws 4–5) for long-form:** the rule-based arm built
  under them was judged "basic"; designers now pick any smooth easing and use blur for focus, depth and glow
  (never as a fake camera move).
- **Mandatory kit for titles, subtitles, lower thirds and side text:** the free scenes, built without it,
  were preferred; the kit stays only where identical repetition matters.
- **Multi-agent critique and 3-round loop for long-form:** Tymek found the big workflow too
  token-hungry for what it bought; one combined critic per scene, 2 rounds max.
- **Two-pass build (law 10) as a rule:** kept as a craft note.

Kept: the catalogue IDs (now a shared vocabulary for storyboards and reference lookup), check 11, the
reference boards in critique, density, delivery and the human sign-off.

Where it lives: `standards/core/pipeline.md` §Long-form (flow, recipe, Scene designer brief),
`standards/core/motion.md` (4L/5L), `standards/formats/long-form.md`, `standards/core/qa.md`, `tools/qa.py`.

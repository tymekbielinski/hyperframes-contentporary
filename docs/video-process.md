# How we make videos

Tymek's steps, from 2026-12-28. Long-form videos only for now.

## Once per brand

1. **Brand folder.** The brand colours and design system live here, so we don't come up with them again for every video.

## For every video

2. **Project folder.** It holds the references and the frame-by-frame analysis of videos we like.
3. **Storyboard.** Production-grade frames for the animations.
4. **Choose the sections.** Decide where in the video the animations go. Something should be on screen every 30 seconds to keep retention high. It can be lots of different things.
5. **Make the animations.** The AI makes them directly. No HyperFrames for motion graphics.
6. **Review.** In the review tool we preview the animations, compare iterations, play the full video and add notes.

The review page is the same for every project, for the storyboard and for the animations: copy `templates/review/` into the
project folder and fill in `project.js`. It stays neutral black and white.

## Keep it this way

- Few roles.
- Not too technical.
- Far fewer tokens per video than the earlier systems used.

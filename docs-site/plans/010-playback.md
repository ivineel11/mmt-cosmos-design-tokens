# 010 — Keep playback under the reader’s control

Implemented at `b986d54` · High · Interruptibility · Reel, Motion Lab, hero studies and concept pages

| Where | Interrupted by | What happened | Fix |
| --- | --- | --- | --- |
| [Colours and Range Slider](../app/cosmos/reel/Reel.tsx#L164) | Pause during a 320 ms cue | The progress bar stopped. Both specimens finished moving. | Hold running animations on the current specimen while the [reel clock](../app/cosmos/reel/useReel.ts) is inactive. Resume those still paused. The same rule covers the type marker and font weight. |
| [Concept pages](../app/concepts/Home.tsx#L244) | Play after Pause | The heading went back to opacity 0 and the hero replayed its entrance. | Gate the first entrance with `data-arrive`. Once paused, Play resumes the scene with the heading fully visible. The [globe](../app/concepts/Globe.tsx) also keeps its paused angle through theme changes. |
| [Motion Lab](../app/cosmos/motion-lab/Preview.tsx#L124) | Tab through a replay or click one lane | Moving focus reset the clock. Sibling lanes could jump back to earlier selections. | Leave navigation keys alone. On direct interaction retain each displayed switch or trip selection before handing off to live controls. |
| [Prototype controls](../app/cosmos/hero-prototype/HeroComparison.tsx#L55) | Selecting the current direction or using arrows on the artwork | Reselecting also replayed and scrolled. Replacing the typography art left focus on the document. | Keep Replay explicit. Follow the replacement artwork when cycling by arrow key. |
| [Concept navigation](../app/concepts/Home.tsx#L235) | Keyboard opening, Escape or command search | Tab skipped links and Escape could hide focus. Search could open under object details. | Focus the first link on keyboard open, return to the opener on Escape, close navigation before search and respect native dialogs. |

## Additional opportunities

The concept menu opens 6 px from its resting position in 200 ms and fades over 150 ms. It closes in 100 ms. The [concept CSS](../app/concepts/concepts.css) limits motion to pointer use, honors Pause and disables the underline transition for keyboard and reduced motion.

The [Motion Lab preset dialog](../app/cosmos/motion-lab/lab.css) uses the same 6 px distance and 200 ms standard easing. Confirmation text enters in 150 ms, leaves in 100 ms and gets a full 3.2 seconds on each save. The lab’s reduced-motion toggle and system preference both apply. Leave the timing of each study, live sample and playback speed unchanged.

## Check by interruption

1. Pause the Colours cue as a strip expands. Wait longer than the cue, then press Play. The [reel test](../tests/reel.spec.ts) checks this for both studies. In Chrome both held at 50 ms across a 370 ms wait.
2. On World in motion, pause, drag the globe and change theme. Resume. Verify the title stays opaque. On Objects of travel, open a detail, try the search shortcut and press Escape.
3. In [Motion Lab](../tests/motion-lab.spec.ts), scrub the early switch scenario to 95 ms. Tab to another control. Touch one switch and check the other lane. Save two presets in quick succession.
4. Pause the Tokens prototype and reselect its active direction. Verify the frame stays still. Use Replay to start again. In Typography, focus the letter and use the arrow keys to change studies.

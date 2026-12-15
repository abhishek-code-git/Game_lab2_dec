# Wonder World Game System Audit (`docs/GAME_AUDIT.md`)

> Audited all 64 existing catalog games, `PlayPage` (`src/components/wonder/play-zone.tsx`), `EngineStage` (`src/components/games/engine-stage.tsx`), `TraceEngine` (`src/components/games/trace-engine.tsx`), `GameArt` (`src/components/games/game-art.tsx`), `expanded-games.ts`, `game-engine.ts`, `sound.ts`, and `globals.css`.
>
> Status legend: `[ ]` = Open issue, `[x] FIXED` = Resolved in overhaul.

---

## System-Wide Issues (Affecting All 64 Existing Games)

### Layout and overflow
- [x] FIXED: No unified `GameShell` with 16:10 landscape / 10:16 portrait stage scaled by `ResizeObserver`; `globals.css` relies on fragile breakpoints (`max-width: 600px`, `max-height: 650px`) and `overflow: hidden` clips content on `375×667`.
- [x] FIXED: Play HUD in `play-zone.tsx` renders 5+ top buttons (`Stickers`, `Stretch break`, `Pause`, `Restart`, `Exit (PIN)`), elapsed timer, bottom `Hear it again` + `Help` buttons, and a footer bar instead of top-left round-progress trail + top-right 3 round buttons (`🔊`, `✋`, `⏸`).
- [x] FIXED: Mobile/short-screen CSS shrinks buttons below 72px minimum touch target (`min-height: 32px` / `38px`, `.sequence-slot` `54×48px`) and body text below 28px (`12px–21px`).
- [x] FIXED: Stage lacks `5%` inner safe margin, `env(safe-area-inset-*)`, `touch-action: none`, `user-select: none`, and fixed layer ordering (`background → scenery → objects → dragged item → character → HUD → overlays`).
- [x] FIXED: No full-screen Intro card (themed scene, EN/HI title, cover art, guide character, 4-second ghost-hand demo, giant green Play button, teacher chips).

### Touch and drag
- [x] FIXED: Drag-and-drop uses raw `onPointerDown` + `document.elementFromPoint` on `onPointerUp` with no drag ghost, no velocity tilt, no 20% snap radius, no valid-target glow, no smooth return-to-origin, and does not ignore multi-touch second fingers.
- [x] FIXED: `paint-fill` SVG zones lack `disabled` guard and use `onClick` instead of pointer events.

### Logic and scoring
- [x] FIXED: No formal state machine (`intro → ready → awaiting-input → feedback(correct | retry) → next-task → celebrating → saving → done` + `paused`); fast/double taps can double-trigger handlers before state settles.
- [x] FIXED: No pure `generateRound(config, level, seed)` function: `tap-select`, `odd-one-out`, `pop-bubbles`, `sequence-order`, and `memory-flip` do not shuffle options/cards, leaving the correct answer at index `0` in ~15 games.
- [x] FIXED: Many games repeat the exact same single task across all 8 rounds (`r = 0..7`) instead of distinct non-repeating tasks.
- [x] FIXED: Hint ladder stops at `hintLevel = 3` without completing the task "with help" (`completed_with_help`), making tasks potentially stallable; `memory-flip` reveals all cards at `hintLevel >= 3` without resolving.
- [x] FIXED: Auto-gentle difficulty does not log level changes or guarantee never skipping >1 level cleanly inside the state machine.
- [x] FIXED: Unfinished `setTimeout`s / `setInterval`s in `play-zone.tsx` and `engine-stage.tsx` are not frozen on pause or reliably cancelled on exit/unmount.

### Voice and sound
- [x] FIXED: Voice lines have single static prompts (no 2–3 rotating variations), no Web Audio SFX set (tap, pop, snap, ding, whoosh, applause, soft "oops"), no background music ducking, and no speaking mouth-flap driven by speech state.
- [x] FIXED: Pausing or leaving `/play` does not cancel active `speechSynthesis` or `Audio`.
- [x] FIXED: Switching language mid-game is not supported without restarting.

### Visual quality
- [x] FIXED: Uses raw platform-dependent Unicode emojis (`🍎`, `🐘`, `●`, `■`, etc.) and `'🍎'.repeat(n)` strings instead of a consistent bundled flat-vector SVG icon set and layered SVG worlds/characters.
- [x] FIXED: `WonderGuide` only supports `happy` boolean instead of `idle`, `talk`, `cheer`, `think`, `wave`, `oops-gentle`.
- [x] FIXED: Cover cards in `GameLibrary` lack consistent corner radius, shadow scale, "Featured" badge, and theme filtering.

### Animation
- [x] FIXED: Lacks shared motion tokens (`tap 120ms`, `pop-in 350ms` spring `300/18`, `transition 450ms`, `celebration 1200ms`), staggered 60ms entrances, idle breathing/blinking/parallax drift, squash-and-stretch snap, gentle two-wobble retry, `canvas-confetti` celebration, sticker reveal sparkle, and haptics (`navigator.vibrate`).

### Orientation and resize
- [x] FIXED: Rotating or resizing uses CSS media queries rather than `{ width, height, orientation }` stage reflow; `play-zone.tsx` uses ad-hoc DOM measurements without `ResizeObserver` aspect-ratio stage.

### Hindi text
- [x] FIXED: `Noto Sans Devanagari` is not loaded in `layout.tsx` / `globals.css`; tight `line-height: 1.25` clips Hindi vowel matras on small cards; busy backgrounds lack soft text plates.

### Saving results
- [x] FIXED: Closing/unloading tab mid-game does not persist a partial `completed = false` session end for sync; `play-zone.tsx` duplicates legacy inline engines alongside `EngineStage`; `responses` saving is split between two paths.

---

## Per-Game Audit (All 64 Existing Catalog Games)

### Numbers & Maths (`numbers` — Meadow World)
1. **`count-objects` (Count the Objects / चीज़ें गिनो · `count-tap`)**
   - Layout and overflow: Apples wrap unevenly at `375×667`; extra `"N altogether"` button drops below fold on short screens.
   - Touch and drag: Tapping relies on a two-step confirm button after counting instead of completing cleanly when target is reached.
   - Logic and scoring: Can tap rapidly during speech; no level-scaled target ranges (`1–3`, `1–5`, `1–8`).
   - Voice and sound: `speakPrompt` restarts rapidly on quick taps; no rising pitch/pop SFX per count.
   - Visual quality: Raw `🍎` emoji; no ground shadow or basket/meadow context.
   - Animation: No pop-in stagger or count-hop animation.
   - Orientation and resize: Grid wraps unpredictably between portrait and landscape.
   - Hindi text: `कुल N` button small on mobile (`12px`).
   - Saving results: Inherits system-wide single-save / partial-save gaps.
2. **`number-match` (Number Match / संख्या मिलाओ · `drag-match`)**
   - Layout and overflow: Target labels use `'🍎'.repeat(n)` which overflows/wraps badly on `n=6` in narrow viewports.
   - Touch and drag: Uses `elementFromPoint` without drag ghost, snap radius, or multi-touch lock.
   - Logic and scoring: Only 2 items/targets regardless of level (`1–3`); distractors can be trivial; identical visual structure every round.
   - Voice and sound: No snap chime or target voice readout.
   - Visual quality: Text-repeated apples instead of structured dot/apple cluster SVG cards.
   - Animation: No snap sparkle or gentle return on wrong drop.
   - Orientation and resize: Horizontal `.game-targets` overflows in 375px portrait.
   - Hindi text: `N सेब` wraps cleanly only with larger text plate.
   - Saving results: Inherits system-wide save gaps.
3. **`number-train` (Number Train / संख्या रेल · `sequence-order`)**
   - Layout and overflow: 5 sequence slots + 5 reversed pieces crowd 375px portrait; slots shrink to 54×48px (<72px touch target).
   - Touch and drag: Tap-only without train-car drag/snap visual.
   - Logic and scoring: Items are merely `.reverse()`d, never shuffled by seed; only 2 sequences (`1–5` and `11–15`).
   - Voice and sound: Silent slot placement beyond basic tap beep.
   - Visual quality: Plain dashed boxes instead of train engine & carriages.
   - Animation: No train chug/car-coupling animation.
   - Orientation and resize: Slots and choices collide vertically at `height <= 650px`.
   - Hindi text: Numerals readable, prompt text shrinks on mobile.
   - Saving results: Inherits system-wide save gaps.
4. **`missing-number` (Missing Number / गायब संख्या · `tap-select`)**
   - Layout and overflow: 4 choice tiles shrink to `86px` on mobile; prompt text lacks plate.
   - Touch and drag: No press squash feedback.
   - Logic and scoring: **Critical**: Correct answer is always index `0` (`[number(n), number(n+1), number(n+2), number(n-1)]`, correct=`0`) — never shuffled!
   - Voice and sound: Single prompt template; no hint escalation voice.
   - Visual quality: Plain number text on white button.
   - Animation: Static tiles.
   - Orientation and resize: 2×2 vs 1×4 doesn't adapt cleanly to portrait/landscape.
   - Hindi text: Small prompt font on mobile.
   - Saving results: Inherits system-wide save gaps.
5. **`more-or-less` (More or Less / ज़्यादा या कम · `tap-select`)**
   - Layout and overflow: `'🍎'.repeat(n)` overflows tile width when `n=6`.
   - Touch and drag: Standard tap button only.
   - Logic and scoring: Only 2 fixed choices; `"fewer"` option always shows `1` apple instead of varied level-scaled quantities (`2 vs 4`, `3 vs 5`).
   - Voice and sound: No spoken quantity feedback.
   - Visual quality: Raw emoji strings instead of visual quantity cluster SVG.
   - Animation: Static.
   - Orientation and resize: Side-by-side in landscape, cramped in portrait.
   - Hindi text: `ज़्यादा सेब` / `कम सेब` tight line height.
   - Saving results: Inherits system-wide save gaps.
6. **`number-bubbles` (Number Bubbles / संख्या बुलबुले · `pop-bubbles`)**
   - Layout and overflow: Bubble field `min-height: 150px` overflows or clips floating bubbles at `375×667`.
   - Touch and drag: Bubbles bob continuously while tapping without hit-target stabilization.
   - Logic and scoring: **Critical**: Correct number is always at index `0` (unshuffled); level 1 shows 2 bubbles, level 3 shows 4 without proper distractor checks.
   - Voice and sound: No bubble-pop SFX.
   - Visual quality: Plain CSS circle border (`border: 4px solid var(--game-blue)`).
   - Animation: Infinite `y: [8, -10, 8]` lacks pop burst on tap.
   - Orientation and resize: Bubble row wraps awkwardly on resize.
   - Hindi text: Prompt clips on small screens.
   - Saving results: Inherits system-wide save gaps.
7. **`fill-the-basket` (Fill the Basket / टोकरी भरो · `drag-match`)**
   - Layout and overflow: Up to 8 mangoes + basket crowd small viewports.
   - Touch and drag: Uses `elementFromPoint` drag; extra mangoes stay active or can be dropped after count without clear feedback.
   - Logic and scoring: No running count spoken aloud as mangoes enter basket; extra mangoes not clearly bounded/celebrated on exact `targetCount`.
   - Voice and sound: Silent on mango drop (only tap beep, no spoken count).
   - Visual quality: Raw `🥭` and `🧺` emojis.
   - Animation: No bounce-into-basket or basket wiggle.
   - Orientation and resize: Basket below items gets pushed down in portrait.
   - Hindi text: `टोकरी में N आम डालो` tight on mobile.
   - Saving results: Inherits system-wide save gaps.
8. **`add-apples` (Add the Apples / सेब जोड़ो · `tap-select`)**
   - Layout and overflow: `story` banner (`🍎🍎🍎 + 🍎🍎`) uses `text-4xl` and wraps awkwardly on 375px.
   - Touch and drag: Standard button.
   - Logic and scoring: **Critical**: Correct answer always at index `0` (unshuffled).
   - Voice and sound: Does not read the equation aloud clearly.
   - Visual quality: Text emoji equation instead of illustrated two-group addition scene.
   - Animation: Static.
   - Orientation and resize: Equation + 4 choices overflow short landscape.
   - Hindi text: `कुल कितने?` fine, tight spacing.
   - Saving results: Inherits system-wide save gaps.
9. **`before-after` (Before and After / पहले और बाद · `tap-select`)**
   - Layout and overflow: Same choice-grid shrinking on mobile.
   - Touch and drag: Standard button.
   - Logic and scoring: **Critical**: Correct answer always at index `0` (unshuffled).
   - Voice and sound: Single phrasing only.
   - Visual quality: Plain text numbers, no number-line visual cue.
   - Animation: Static.
   - Orientation and resize: Same as `tap-select`.
   - Hindi text: `पहले` / `बाद` wraps cleanly with soft plate.
   - Saving results: Inherits system-wide save gaps.

### Writing & Tracing (`writing` — Night Sky World)
10. **`pre-writing` (Pre-writing Patterns / लेखन से पहले के पैटर्न · `trace`)**
11. **`trace-shapes` (Trace the Shapes / आकार बनाओ · `trace`)**
12. **`trace-numbers` (Trace Numbers 0–9 / संख्या ०–९ लिखो · `trace`)**
13. **`trace-capitals` (Trace Letters A–Z / बड़े अक्षर लिखो · `trace`)**
14. **`trace-lowercase` (Trace Letters a–z / छोटे अक्षर लिखो · `trace`)**
15. **`trace-hindi-swar` (Trace Hindi Swar / हिंदी स्वर लिखो · `trace`)**
16. **`trace-hindi-vyanjan` (Trace Hindi Vyanjan / हिंदी व्यंजन लिखो · `trace`)**
17. **`join-dots` (Join the Dots / बिंदु जोड़ो · `trace`)**
18. **`sand-writing` (Sand Writing / रेत में लिखो · `trace`)**
19. **`maze-paths` (Maze Paths / भूलभुलैया का रास्ता · `trace`)**
    - *(Shared `TraceEngine` issues across all 10 writing games)*:
    - Layout and overflow: `.trace-board` shrinks to `220px` on `max-height: 650px`; Clear/Replay/Done buttons shrink to `38px` (<72px touch target).
    - Touch and drag: `pointerdown` ignores fat palm touches (`>35px`), which is good, but `finish()` wipes the entire canvas on retry (`clear()`) before child sees feedback; no pointer lock during `disabled`; `RotateCcw`/`Play` buttons lack `disabled` guard.
    - Logic and scoring: Hint ladder step 3 never assists/completes a stuck trace; `sand-writing` (`free: true`) only checks `ink.current.length >= 12` (a tiny scribble passes immediately); `join-dots` uses a single static triangle/pentagon stroke instead of numbered dots; `maze-paths` has only 1 static path across all rounds.
    - Voice and sound: `Play` button bypasses GameShell voice queue; no gentle brush/sand sound feedback.
    - Visual quality: Plain CSS dashed SVG line; `world-writing` overrides `--game-sky` to near-white in `.game-play-page` instead of cohesive night-sky slate/stars framing a warm paper pad.
    - Animation: Stroke demonstration runs once at mount (`1.5s`) instead of looping/ghost-hand intro; no celebration sparkle on completed letter/shape.
    - Orientation and resize: Canvas `600×600` retains bitmap coordinates, which works, but board + controls clip vertically in short landscape.
    - Hindi text: `हिंदी स्वर` / `व्यंजन` shirorekha stroke order is helpful, but prompt labels lack Devanagari font & generous line-height.
    - Saving results: Inherits system-wide save gaps.

### Drag, Match & Sort (`sorting` — Toy Room World)
20. **`sort-colour` (Sort by Colour / रंग से छाँटो · `drag-sort`)**
    - Layout and overflow: 4 items + 4 targets overflow 375px width (`game-targets` has no `flex-wrap`).
    - Touch and drag: `elementFromPoint` drop lacks drag preview, snap radius, valid glow, return animation.
    - Logic and scoring: Exact same 4 colours repeated every round; no level progression (L1 2 colours, L2 3, L3 4).
    - Voice and sound: Speaks colour name? No—only tap chime.
    - Visual quality: Uses `● ■ ▲ ◆` glyphs inside circles, inconsistent.
    - Animation: No spring pop or snap squash.
    - Orientation and resize: Targets row clips horizontally at `375px` (`flex-wrap` missing on `.game-targets`!).
    - Hindi text: Small `12px` labels.
    - Saving results: Inherits system-wide save gaps.
21. **`big-small` (Big and Small / बड़ा और छोटा · `drag-sort`)**
    - Layout and overflow: 4 items + 2 targets; works in desktop, tight at `375×667`.
    - Touch and drag: Same drag issues.
    - Logic and scoring: Repeats exact same 4 animals every round.
    - Voice and sound: Silent on sort.
    - Visual quality: **Bug**: Reuses `🐘` and `🐁` as BOTH draggable items AND target bin icons!
    - Animation: None.
    - Orientation and resize: Needs portrait stack vs landscape side-by-side.
    - Hindi text: Small labels.
    - Saving results: Inherits system-wide save gaps.
22. **`shape-match` (Shape Match / आकार मिलाओ · `drag-match`)**
    - Layout and overflow: 3 targets in `.game-targets` with no wrap crowd 375px.
    - Touch and drag: Same drag issues.
    - Logic and scoring: Exact same 3 shapes every round; no star/diamond/oval/rectangle for L2/L3.
    - Voice and sound: Silent on match.
    - Visual quality: Plain text symbols `● ■ ▲` vs `○ □ △`.
    - Animation: None.
    - Orientation and resize: Needs responsive stage layout.
    - Hindi text: Small labels.
    - Saving results: Inherits system-wide save gaps.
23. **`fruits-vegetables` (Fruits or Vegetables / फल या सब्ज़ियाँ · `drag-sort`)**
    - Layout and overflow: Same `.game-targets` horizontal overflow risk.
    - Touch and drag: Same drag issues.
    - Logic and scoring: Exact same 4 items every round (apple, mango, carrot, broccoli).
    - Voice and sound: Silent on sort.
    - Visual quality: **Bug**: Both target bins (`Fruits` and `Vegetables`) use the identical `🧺` basket emoji!
    - Animation: None.
    - Orientation and resize: Needs responsive stage layout.
    - Hindi text: Small labels.
    - Saving results: Inherits system-wide save gaps.
24. **`day-night` (Day or Night / दिन या रात · `drag-sort`)**
    - Layout and overflow: Same.
    - Touch and drag: Same drag issues.
    - Logic and scoring: Exact same 4 items every round.
    - Voice and sound: Silent on sort.
    - Visual quality: Raw emojis `☀️ 🌙 🏫 🛏️`.
    - Animation: None.
    - Orientation and resize: Needs responsive stage layout.
    - Hindi text: Small labels.
    - Saving results: Inherits system-wide save gaps.
25. **`match-shadow` (Match the Shadow / परछाई मिलाओ · `drag-match`)** *(To be replaced by **Shadow** in Prompt B)*
    - Layout and overflow: `.game-targets` no wrap.
    - Touch and drag: Same drag issues.
    - Logic and scoring: Same 3 animals repeated every round.
    - Voice and sound: Silent on match.
    - Visual quality: **Critical visual bug**: Target "shadows" render the exact same full-colour animal emojis (`🐮 🐈 🐕`), NOT black silhouettes!
    - Animation: None.
    - Orientation and resize: Needs responsive stage layout.
    - Hindi text: Small labels.
    - Saving results: Replaced by new `Shadow` game.
26. **`tidy-up` (Tidy-Up Time / सामान समेटो · `drag-sort`)**
    - Layout and overflow: 3 targets without `flex-wrap` clip/squeeze on 375px.
    - Touch and drag: Same drag issues.
    - Logic and scoring: Same 3 items every round.
    - Voice and sound: Silent on drop.
    - Visual quality: Raw emojis `🧸 📖 👕` / `🧺 📚 🚪`.
    - Animation: None.
    - Orientation and resize: Needs responsive stage layout.
    - Hindi text: `खिलौनों की टोकरी` wraps on narrow button.
    - Saving results: Inherits system-wide save gaps.

### Letters, Words & Language (`language` — Library Tree World)
27. **`find-letter` (Find the Letter / अक्षर खोजो · `tap-select`)**
    - Layout and overflow: 4 tiles shrink on mobile.
    - Touch and drag: No press squash.
    - Logic and scoring: **Critical**: Correct letter is always index `0` (unshuffled)!
    - Voice and sound: Does not speak letter phonetic sound on tap/success.
    - Visual quality: Plain text inside emoji slot (`i.picture.length < 3 ? i.label.hi : i.picture`).
    - Animation: Static.
    - Orientation and resize: Needs stage layout.
    - Hindi text: Swaps to Hindi varnamala cleanly, needs Devanagari font & line height.
    - Saving results: Inherits system-wide save gaps.
28. **`letter-bubbles` (Letter Bubbles / अक्षर बुलबुले · `pop-bubbles`)**
    - Layout and overflow: Same bubble overflow/clipping at `375×667`.
    - Touch and drag: Bobbing target.
    - Logic and scoring: **Critical**: Correct letter always index `0` (unshuffled)!
    - Voice and sound: No bubble pop sound.
    - Visual quality: Plain bordered circles.
    - Animation: No pop burst.
    - Orientation and resize: Needs stage layout.
    - Hindi text: Devanagari font & line height needed.
    - Saving results: Inherits system-wide save gaps.
29. **`first-letter` (First Letter / पहला अक्षर · `tap-select`)**
    - Layout and overflow: Same tile grid.
    - Touch and drag: Standard button.
    - Logic and scoring: **Critical**: Correct answer always index `0` AND **all 8 rounds ask the exact same question** ("apple"/"अनार")!
    - Voice and sound: Static single line.
    - Visual quality: Doesn't display the object picture (`🍎` / pomegranate) next to the prompt clearly—`WonderGuide` replaces `task.picture` in `play-zone.tsx` line 735!
    - Animation: Static.
    - Orientation and resize: Needs stage layout.
    - Hindi text: `अनार का पहला अक्षर क्या है?` needs Devanagari styling.
    - Saving results: Inherits system-wide save gaps.
30. **`picture-word` (Picture Word Match / चित्र शब्द मिलाओ · `drag-match`)**
    - Layout and overflow: `.game-targets` no wrap.
    - Touch and drag: Same drag issues.
    - Logic and scoring: Exact same 3 animals every round.
    - Voice and sound: Does not read target word aloud on tap/match.
    - Visual quality: Targets pass `picture: ''` rendering blank space above small word.
    - Animation: None.
    - Orientation and resize: Needs stage layout.
    - Hindi text: Small word text (`12px–14px`), below 28px minimum.
    - Saving results: Inherits system-wide save gaps.
31. **`rhyme-time` (Rhyme Time / तुक मिलाओ · `tap-select`)**
    - Layout and overflow: Same tile grid.
    - Touch and drag: Standard button.
    - Logic and scoring: **Critical**: Correct answer always index `0`, and all 8 rounds repeat `"cat/hat"` (`"रात/बात"`)!
    - Voice and sound: Doesn't speak the words on selection.
    - Visual quality: Raw emojis.
    - Animation: Static.
    - Orientation and resize: Needs stage layout.
    - Hindi text: `रात से तुक मिलाता है` needs clear plate.
    - Saving results: Inherits system-wide save gaps.
32. **`opposites` (Opposites / विलोम शब्द · `drag-match`)**
    - Layout and overflow: Only 2 items/targets, tight margins on mobile.
    - Touch and drag: Same drag issues.
    - Logic and scoring: Same single pair (`hot/cold`, `up/down`) repeated all 8 rounds; no L2/L3 pairs.
    - Voice and sound: Silent on match.
    - Visual quality: Raw emojis `🔥 ⬆️ 🧊 ⬇️`.
    - Animation: None.
    - Orientation and resize: Needs stage layout.
    - Hindi text: `विलोम मिलाओ` small labels.
    - Saving results: Inherits system-wide save gaps.
33. **`action-words` (Action Words / क्रिया शब्द · `tap-select`)**
    - Layout and overflow: Same tile grid.
    - Touch and drag: Standard button.
    - Logic and scoring: Unshuffled options; repeats only 2 prompts (`eating` / `running`).
    - Voice and sound: Static prompt.
    - Visual quality: Raw emojis `🏃 😋 😴`.
    - Animation: No action motion on characters.
    - Orientation and resize: Needs stage layout.
    - Hindi text: Small labels.
    - Saving results: Inherits system-wide save gaps.
34. **`hindi-train` (Hindi Varnamala Train / हिंदी वर्णमाला रेल · `sequence-order`)**
    - Layout and overflow: Slots shrink to `54×48px` on mobile.
    - Touch and drag: Tap-only reversed list.
    - Logic and scoring: Only `.reverse()`d, never shuffled; only 2 sequences (`क-घ` and `अ-ई`).
    - Voice and sound: Does not speak each akshar as placed.
    - Visual quality: Dashed boxes, no train carriages.
    - Animation: None.
    - Orientation and resize: Needs stage layout.
    - Hindi text: Needs Noto Sans Devanagari + larger `>=28px` akshars.
    - Saving results: Inherits system-wide save gaps.

### Colours, Shapes & Art (`art` — Cosy Studio / Art World)
35. **`find-colour` (Find the Colour / रंग खोजो · `tap-select`)**
    - Layout and overflow: 4 colour circles/tiles; shrinks on mobile.
    - Touch and drag: No press squash.
    - Logic and scoring: Unshuffled `colors` array (`red, blue, yellow, green`); repeats same 3 targets.
    - Voice and sound: Static prompt.
    - Visual quality: Plain circles with unicode symbols `● ■ ▲ ◆` inside.
    - Animation: Static.
    - Orientation and resize: Needs stage layout.
    - Hindi text: Small labels.
    - Saving results: Inherits system-wide save gaps.
36. **`colour-mixing` (Colour Mixing / रंग मिलाओ · `drag-match`)**
    - Layout and overflow: `.swatch-orange` renders a tiny `●` text span below `.engine-match` instead of inside the mixing pot!
    - Touch and drag: Same drag issues; blue item has `target: 'unused'` so dragging blue to pot triggers retry with no explanation.
    - Logic and scoring: Exact same `red + yellow = orange` task repeated all 8 rounds (no `blue + yellow = green`, `red + blue = purple`).
    - Voice and sound: No splash/bubble sound when colours mix.
    - Visual quality: Tiny `●` dot instead of animated swirling pot.
    - Animation: None.
    - Orientation and resize: Needs stage layout.
    - Hindi text: Small labels.
    - Saving results: Inherits system-wide save gaps.
37. **`digital-colouring` (Digital Colouring / डिजिटल रंग भरो · `paint-fill`)**
    - Layout and overflow: `.paint-scene` `max-height: 30dvh` shrinks tiny on short screens; Finish button may clip.
    - Touch and drag: **Bug**: SVG `onClick` handlers do NOT check `disabled`, so child can keep painting while paused/locked!
    - Logic and scoring: Exact same 5-part garden SVG every round; requires 3 clicks with no level variation.
    - Voice and sound: Silent on paint fill.
    - Visual quality: Basic 5-primitive SVG (`rect`, `circle`, `path`).
    - Animation: Instant colour swap, no brush pop.
    - Orientation and resize: Needs responsive stage.
    - Hindi text: `मेरा चित्र पूरा` small button on mobile.
    - Saving results: Inherits system-wide save gaps.
38. **`complete-pattern` (Complete the Pattern / पैटर्न पूरा करो · `tap-select`)**
    - Layout and overflow: Text-only pattern in prompt, no visual sequence strip above choices!
    - Touch and drag: Standard button.
    - Logic and scoring: **Critical**: Correct answer always index `1` (`blue`), repeats the exact same single ABAB prompt all 8 rounds!
    - Voice and sound: Reads long static sentence.
    - Visual quality: No visual pattern blocks rendered.
    - Animation: Static.
    - Orientation and resize: Needs stage layout.
    - Hindi text: Long prompt wraps into 3+ lines on 375px.
    - Saving results: Inherits system-wide save gaps.
39. **`bead-patterns` (Bead Patterns / मोती पैटर्न · `drag-match`)**
    - Layout and overflow: 4 targets in `.game-targets` without wrap crowd 375px.
    - Touch and drag: Same drag issues.
    - Logic and scoring: Repeats exact same `red, blue, red, blue` pattern all 8 rounds.
    - Voice and sound: Silent on bead snap.
    - Visual quality: Square/circle glyphs instead of threaded necklace beads.
    - Animation: No bead bounce/string swing.
    - Orientation and resize: Needs stage layout.
    - Hindi text: Small labels.
    - Saving results: Inherits system-wide save gaps.
40. **`sticker-scene` (Sticker Scene / स्टिकर दृश्य · `paint-fill`)**
    - Layout and overflow: `.paint-scene` limited to `30dvh`.
    - Touch and drag: Click-to-stamp only (no drag placement); `disabled` checked on `onPointerDown` only for sticker placement, not background SVG clicks (`setPaint`).
    - Logic and scoring: Same 5 items (`cow, cat, dog, bird, flower`), completes after 1 click (`scene.length < 1`); repeats 5 rounds unnecessarily or identically.
    - Voice and sound: Silent on sticker stamp.
    - Visual quality: Uses raw `<text fontSize="40">` emoji stamps on SVG.
    - Animation: Instant appearance, no sticker peel/pat.
    - Orientation and resize: Needs stage layout.
    - Hindi text: Small button text.
    - Saving results: Inherits system-wide save gaps.

### Memory, Logic & Puzzles (`puzzles` — Puzzle Meadow / Workshop)
41. **`memory-match` (Memory Match / याददाश्त मिलान · `memory-flip`)**
    - Layout and overflow: 16 cards (level 3 = 8 pairs) in `.game-memory` (`4×4`) overflow `100dvh` vertically at `375×667` and `max-height: 650px`!
    - Touch and drag: Double-tap during flip animation handled, but `later(() => setFlips([]), 900)` continues running if paused.
    - Logic and scoring: **Critical**: Cards are NOT shuffled (`[...visible(0), ...visible(1).reverse()]`) — predictable mirror positions! Also `hintLevel >= 3` exposes all cards without completing the task.
    - Voice and sound: No card flip or pair match chime/voice.
    - Visual quality: Plain `✦` star text on card backs; raw emojis on fronts.
    - Animation: Instant flip with no 3D/scale card turn.
    - Orientation and resize: Needs adaptive grid (`3×2`, `4×3`, `4×4`) inside stage units.
    - Hindi text: No spoken pair name in Hindi.
    - Saving results: Inherits system-wide save gaps.
42. **`odd-one-out` (Odd One Out / अलग चीज़ खोजो · `odd-one-out`)**
    - Layout and overflow: `.spot-field` green box wraps awkwardly on mobile.
    - Touch and drag: Standard button.
    - Logic and scoring: **Critical**: Correct answer always at index `2` (`car`), repeats exact same 4 items (`apple, mango, car, banana`) all 8 rounds!
    - Voice and sound: Static prompt.
    - Visual quality: Raw emojis.
    - Animation: Static.
    - Orientation and resize: Needs stage layout.
    - Hindi text: Small labels.
    - Saving results: Inherits system-wide save gaps.
43. **`spot-it` (Spot It / छिपी चीज़ खोजो · `odd-one-out`)**
    - Layout and overflow: Same `.spot-field` layout.
    - Touch and drag: Standard button.
    - Logic and scoring: **Critical**: Correct answer (`butterfly`) always at index `0`, repeats exact same 4 items all 8 rounds!
    - Voice and sound: Static prompt.
    - Visual quality: Shows 4 plain buttons instead of a hidden-object scene.
    - Animation: Static.
    - Orientation and resize: Needs stage layout.
    - Hindi text: Small labels.
    - Saving results: Inherits system-wide save gaps.
44. **`jigsaw-friends` (Jigsaw Friends / दोस्तों की पहेली · `jigsaw`)**
    - Layout and overflow: `2×3` or `3×3` board + 9 pieces overflow short screens (`max-height: 650px`).
    - Touch and drag: **Bug**: Dragging to wrong cell on `onPointerUp` silently fails with NO retry/feedback, whereas clicking calls `retry()`; no drag ghost/snap preview.
    - Logic and scoring: Every puzzle shows the exact same generic `GameArt` scene (`🐘` icon) regardless of round.
    - Voice and sound: Silent on piece snap.
    - Visual quality: Flat sliced cover SVG with zero jigsaw tabs/outlines.
    - Animation: No snap settle.
    - Orientation and resize: Board + piece tray collide on portrait `375×667`.
    - Hindi text: No piece feedback text.
    - Saving results: Inherits system-wide save gaps.
45. **`light-sound` (Light and Sound Copy / रोशनी और ध्वनि दोहराओ · `sound-pad`)**
    - Layout and overflow: 4 tall `130px` pads squeeze on 375px portrait.
    - Touch and drag: Standard buttons.
    - Logic and scoring: Plays sequence immediately inside `useEffect([], [])` on mount (even before child sees prompt); wrong tap immediately resets `done` to `[]` AND auto-replays simultaneously; only 2 sequences (`[0,2,1,2]` and `[0,1,2]`).
    - Voice and sound: Plays Web Audio sine wave without checking master/ducking state or cancelling on pause/exit.
    - Visual quality: Plain text `Do Mi So Do` inside coloured rectangles.
    - Animation: Simple variant change, no glow ripple.
    - Orientation and resize: 4-column grid gets very narrow (`<72px` risk) on 375px.
    - Hindi text: `सुनो, फिर वही हल्की ताल बजाओ` small button text.
    - Saving results: Inherits system-wide save gaps.

### World Around Me & Early Science (`world` — Jungle & Ocean World)
46. **`animal-sounds` (Animal Sounds / जानवरों की आवाज़ें · `tap-select`)**
    - Layout and overflow: Same tile grid.
    - Touch and drag: Standard button.
    - Logic and scoring: Unshuffled `animals` array (`cow, cat, dog, bird`).
    - Voice and sound: Speaks text `"Who says moo?"` via TTS instead of expressive animal sound/chime + voice.
    - Visual quality: Raw emojis.
    - Animation: Static.
    - Orientation and resize: Needs stage layout.
    - Hindi text: Needs Devanagari font & plate.
    - Saving results: Inherits system-wide save gaps.
47. **`animal-homes` (Animal Homes / जानवरों के घर · `drag-match`)**
    - Layout and overflow: `.game-targets` no wrap.
    - Touch and drag: Same drag issues.
    - Logic and scoring: Exact same 3 pairs (`bird->nest`, `rabbit->burrow`, `fish->pond`) repeated all 8 rounds.
    - Voice and sound: Silent on match.
    - Visual quality: Raw emojis `🐦 🐇 🐟 🪺 🕳️ 🌊`.
    - Animation: None.
    - Orientation and resize: Needs stage layout.
    - Hindi text: Small labels.
    - Saving results: Inherits system-wide save gaps.
48. **`plant-growth` (Plant Growth / पौधे की बढ़त · `sequence-order`)**
    - Layout and overflow: Slots `<72px` on mobile.
    - Touch and drag: Reversed list, not shuffled.
    - Logic and scoring: Same 4 items repeated all 8 rounds.
    - Voice and sound: Silent on step tap.
    - Visual quality: Raw emojis `🌰 🌱 🌿 🌻`.
    - Animation: None.
    - Orientation and resize: Needs stage layout.
    - Hindi text: Small labels.
    - Saving results: Inherits system-wide save gaps.
49. **`five-senses` (Five Senses / पाँच इंद्रियाँ · `tap-select`)**
    - Layout and overflow: Same tile grid.
    - Touch and drag: Standard button.
    - Logic and scoring: **Critical**: Correct answer (`ear`) always index `0`, repeats exact same single question (hearing a bird) across all 8 rounds! Never tests sight, smell, taste, touch.
    - Voice and sound: Static prompt.
    - Visual quality: Raw emojis `👂 👁️ 👃`.
    - Animation: Static.
    - Orientation and resize: Needs stage layout.
    - Hindi text: Small labels.
    - Saving results: Inherits system-wide save gaps.
50. **`weather-dress` (Weather and Dress-Up / मौसम और कपड़े · `drag-match`)**
    - Layout and overflow: `.game-targets` no wrap.
    - Touch and drag: Same drag issues.
    - Logic and scoring: Exact same 3 items (`raincoat, hat, scarf`) repeated all 8 rounds.
    - Voice and sound: Silent on match.
    - Visual quality: Raw emojis.
    - Animation: None.
    - Orientation and resize: Needs stage layout.
    - Hindi text: Small labels.
    - Saving results: Inherits system-wide save gaps.
51. **`body-parts` (Body Parts / शरीर के अंग · `tap-select`)**
    - Layout and overflow: Same tile grid.
    - Touch and drag: Standard button.
    - Logic and scoring: **Critical**: Correct answer (`hand`) always index `0`, repeats exact same single question (`"Find the hand"`) all 8 rounds!
    - Voice and sound: Static prompt.
    - Visual quality: Raw emojis `🖐️ 🦶 👂`.
    - Animation: Static.
    - Orientation and resize: Needs stage layout.
    - Hindi text: Small labels.
    - Saving results: Inherits system-wide save gaps.
52. **`transport-time` (Transport Time / यातायात · `drag-sort`)**
    - Layout and overflow: `.game-targets` no wrap.
    - Touch and drag: Same drag issues.
    - Logic and scoring: Exact same 3 vehicles (`car, boat, plane`) repeated all 8 rounds.
    - Voice and sound: Silent on match.
    - Visual quality: Raw emojis.
    - Animation: None.
    - Orientation and resize: Needs stage layout.
    - Hindi text: Small labels.
    - Saving results: Inherits system-wide save gaps.

### Life Skills & Feelings (`feelings` — Cosy Home World)
53. **`wash-hands` (Wash Your Hands / हाथ धोओ · `sequence-order`)**
    - Layout and overflow: 5 sequence slots + 5 reversed buttons crowd `375×667`.
    - Touch and drag: Tap-only reversed list.
    - Logic and scoring: Same 5 steps every round, never shuffled.
    - Voice and sound: Silent on placement.
    - Visual quality: Raw emojis `🚰 🧼 👐 💧 🧻`.
    - Animation: None.
    - Orientation and resize: Overflows vertically in short landscape.
    - Hindi text: Long labels clip/wrap inside `54px` slots.
    - Saving results: Inherits system-wide save gaps.
54. **`road-safety` (Road Safety / सड़क सुरक्षा · `tap-select`)**
    - Layout and overflow: Same tile grid.
    - Touch and drag: Standard button.
    - Logic and scoring: **Critical**: Correct answer always index `0`, repeats exact same single red-light question all 8 rounds!
    - Voice and sound: Static prompt.
    - Visual quality: Raw emojis `🛑 🏃`.
    - Animation: Static.
    - Orientation and resize: Needs stage layout.
    - Hindi text: Long prompt text.
    - Saving results: Inherits system-wide save gaps.
55. **`feelings-faces` (Feelings Faces / भावनाओं के चेहरे · `drag-match`)**
    - Layout and overflow: `.game-targets` no wrap.
    - Touch and drag: Same drag issues.
    - Logic and scoring: Same 3 feelings repeated all 8 rounds.
    - Voice and sound: Silent on match.
    - Visual quality: Target bins have `picture: ''` (empty picture area).
    - Animation: None.
    - Orientation and resize: Needs stage layout.
    - Hindi text: Small labels.
    - Saving results: Inherits system-wide save gaps.
56. **`kind-unkind` (Kind or Unkind? / दयालु या निर्दयी? · `story-branch`)**
    - Layout and overflow: Story caption + 2 buttons; `setInterval` word highlight runs forever.
    - Touch and drag: Standard button.
    - Logic and scoring: Repeats exact same single story (`Pip dropped his crayons`) all 8 rounds; conclusion message hardcodes generic `"friends helped together"` instead of story-specific praise!
    - Voice and sound: Word highlight interval runs at fixed `450ms` uncoupled from actual speech playback or pause state.
    - Visual quality: Plain text + 2 emojis `🤝 🚶`.
    - Animation: Static.
    - Orientation and resize: Needs stage layout.
    - Hindi text: `.story-caption` uses `16px` on mobile (<28px).
    - Saving results: Inherits system-wide save gaps.
57. **`healthy-plate` (Healthy Plate / स्वस्थ थाली · `drag-sort`)** *(To be replaced by **On My Plate** in Prompt B)*
    - Layout and overflow: 5 items + 2 targets.
    - Touch and drag: Same drag issues.
    - Logic and scoring: Repeats exact same 5 items every round.
    - Voice and sound: Silent on drop.
    - Visual quality: Uses `🍬` for the bin AND `🍬` for the item.
    - Animation: None.
    - Orientation and resize: Needs stage layout.
    - Hindi text: Long Hindi label `कभी-कभी की मिठाई` wraps tightly.
    - Saving results: Replaced by new `On My Plate` game.
58. **`brush-teeth` (Brush Your Teeth / दाँत साफ़ करो · `sequence-order`)**
    - Layout and overflow: 4 slots + 4 buttons shrink on mobile.
    - Touch and drag: Reversed list, never shuffled.
    - Logic and scoring: Same 4 steps every round.
    - Voice and sound: Silent on placement.
    - Visual quality: Raw emojis `🪥 😁 💧 ✨`.
    - Animation: None.
    - Orientation and resize: Needs stage layout.
    - Hindi text: `बड़े के साथ पेस्ट लगाओ` wraps tightly.
    - Saving results: Inherits system-wide save gaps.

### Music, Rhythm & Stories (`music` — Stage World)
59. **`magic-piano` (Magic Piano / जादुई पियानो · `sound-pad`)**
    - Layout and overflow: 4 pads get narrow on 375px.
    - Touch and drag: No press squash.
    - Logic and scoring: Free mode completes after 3 random taps (`done.length >= 3`), identical across all rounds.
    - Voice and sound: Plays Web Audio sine wave without safe ducking or cleanup on exit.
    - Visual quality: Plain boxes labelled `Do Mi So Do`.
    - Animation: Minimal.
    - Orientation and resize: Needs stage layout.
    - Hindi text: `मेरी धुन पूरी` small on mobile.
    - Saving results: Inherits system-wide save gaps.
60. **`drum-pad` (Drum Pad / ढोल बजाओ · `sound-pad`)**
    - Layout and overflow: Same as `magic-piano`.
    - Touch and drag: Same.
    - Logic and scoring: Same `done.length >= 3` across all rounds.
    - Voice and sound: Triangle wave drum sweep; not stopped on pause.
    - Visual quality: Plain boxes labelled `Do Mi So Do` even for a drum!
    - Animation: Minimal.
    - Orientation and resize: Needs stage layout.
    - Hindi text: Same.
    - Saving results: Inherits system-wide save gaps.
61. **`copy-rhythm` (Copy the Rhythm / लय दोहराओ · `sound-pad`)**
    - Layout and overflow: Same as `light-sound`.
    - Touch and drag: Same.
    - Logic and scoring: Auto-plays on mount; wrong tap immediately replays without waiting; only 2 sequences.
    - Voice and sound: Same.
    - Visual quality: Same.
    - Animation: Same.
    - Orientation and resize: Same.
    - Hindi text: Same.
    - Saving results: Inherits system-wide save gaps.
62. **`instrument-match` (Instrument Match / वाद्य मिलाओ · `tap-select`)**
    - Layout and overflow: Same tile grid.
    - Touch and drag: Standard button.
    - Logic and scoring: **Critical**: Correct answer (`piano`) always index `0`, repeats exact same single question all 8 rounds!
    - Voice and sound: Does NOT play the actual instrument sound (only TTS saying `"ding, ding, ding"`!).
    - Visual quality: Raw emojis `🎹 🥁 🎺`.
    - Animation: Static.
    - Orientation and resize: Needs stage layout.
    - Hindi text: Small labels.
    - Saving results: Inherits system-wide save gaps.
63. **`story-sequence` (Story Sequence / कहानी क्रम · `sequence-order`)**
    - Layout and overflow: 4 slots + 4 buttons shrink on mobile.
    - Touch and drag: Reversed list, not shuffled.
    - Logic and scoring: `expanded-games.ts` has only 1 duck story repeated all 8 rounds (whereas `game-engine.ts` had 3 unused stories).
    - Voice and sound: Silent on card tap.
    - Visual quality: Raw emojis `🦆 🌧️ 🐢 🏡`.
    - Animation: None.
    - Orientation and resize: Needs stage layout.
    - Hindi text: Wraps tightly in small slots.
    - Saving results: Inherits system-wide save gaps.
64. **`story-adventures` (Story Time Adventures / रोमांचक कहानियाँ · `story-branch`)**
    - Layout and overflow: Word highlight interval runs endlessly.
    - Touch and drag: Standard button.
    - Logic and scoring: Both branches have `correct: true` (good for open-ended choice) but hardcoded conclusion line only mentions `"friends helped together"`, which makes no sense for `"Momo and the Tiny Seed"`.
    - Voice and sound: Does not read the story aloud automatically or sync highlight cleanly with speech/pause.
    - Visual quality: Plain text paragraph + 2 buttons, no illustrated scene.
    - Animation: Static.
    - Orientation and resize: Needs stage layout.
    - Hindi text: Caption `16px` on mobile (<28px).
    - Saving results: Inherits system-wide save gaps.

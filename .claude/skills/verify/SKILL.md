---
name: verify
description: Build/launch/drive recipe for Curiosity Island (Vite + TS + Phaser 4)
---

# Verify recipe

Build:
```
npm run build   # tsc --noEmit is implied; catches type errors
```

Run dev server:
```
npm run dev -- --port 5173 --host
```

Drive it (no Playwright in project deps — use the global install):
```js
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', headless: true });
```

## Flows worth exercising
1. Avatar creation: fill `#avatar-name`, click a `.swatch`, click `#avatar-submit`.
2. Overworld: game boots into Phaser canvas under `#game-root`. Player starts near
   `landing-cove` (world coords ~450,600; landing-cove is at 400,620 — a short
   ArrowDown+ArrowLeft tap gets in interact range, radius 46px).
3. Reflection prompt: `#prompt-overlay` opens via Space or `#interact-btn` when near
   a location. Fill `#prompt-answer`, click `#prompt-submit`.
4. Revisit: interacting with an already-answered location shows `#revisit-overlay`
   with the saved answer instead of the form.
5. Journal: `#journal-toggle` opens `#journal-overlay`, grouped by layer (environment/action/identity).

## Gotchas
- Scale mode is `Phaser.Scale.RESIZE` with the camera manually resized on the
  `resize` scale event (see `IslandScene.create`) — do NOT switch back to `FIT`,
  it letterboxes badly on portrait mobile (whole 900x760 world shrunk into a
  narrow strip). RESIZE + camera crop is what makes mobile fill the screen.
- `gameState.inputLocked` must be true whenever a DOM overlay is open, or the
  player keeps moving underneath it.
- localStorage key is `curiosity-island-save`; clear it between test runs if
  you need a fresh avatar-creation flow (Playwright's default per-test context
  isolation already handles this if you use separate `browser.newPage`/contexts).

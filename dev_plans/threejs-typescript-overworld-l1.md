# Skybound Violet TypeScript + Three.js Migration Plan

Plan level: L1
Status: Superseded on 2026-03-09 by `dev_plans/phaser-tiled-xianxia-rpg-l1.md`
Working branch: `codex/threejs-typescript-overworld`
Merge target: `main`
PR URL: `TK`
Merge commit: `TK`
Domains: Frontend / UI / UX
Skill hooks: `$intent-dev-work-router`, `$planning`, `$frontend-design`
Hook rationale: `$intent-dev-work-router` because the user asked for a non-trivial gameplay/runtime rewrite.
Hook rationale: `$planning` because this is a cross-file migration with validation and rollback needs.
Hook rationale: `$frontend-design` because the deliverable is a playable browser interface and world renderer.

## Executive Summary

Superseded note: this plan captured the earlier Three.js direction. The current recommended target is Phaser + Tiled with a xianxia starter-town opening, documented in [phaser-tiled-xianxia-rpg-l1.md](/Users/thuptenwangpo/development/skybound-violet/dev_plans/phaser-tiled-xianxia-rpg-l1.md).
Objective: migrate `Skybound Violet` from a single-file static JavaScript app into a TypeScript-first browser game with a Three.js-powered 2D overworld while preserving the existing campaign arc. The requested shape is closer to a general Pokemon structure: starter choice, route traversal, wild battles, trainer battles, rival battles, villain team, legendary encounter, Elite Four, and champion finale.

Decision: keep the current original-IP world and battle content, but rewrite the runtime as a Vite + TypeScript application with an orthographic Three.js scene for the overworld and typed DOM overlays for battle, party, and story state. This keeps the current content investment while moving the codebase to the requested technical shape.

Benefits: maintainable typed code, a renderer that can stage a richer overworld without CSS-grid limits, and a game loop that is structurally closer to the classic Pokemon flow without depending on proprietary assets.

## End-User Context
- Primary user: Thupten working locally in the repo and wanting a closer-to-Pokemon campaign structure.
- Primary need: a playable browser RPG that feels like moving through a region rather than clicking around a static board.
- Secondary need: a repo that is easier to extend because the data, rules, renderer, and UI are no longer fused inside `js/game.js`.

## Requirements
- `R1`: The app must use Three.js to render a top-down 2D-style overworld.
- `R2`: The runtime outside the renderer must be TypeScript.
- `R3`: The game must support starter selection, world traversal, wild encounters, trainer battles, rival battles, villain-team encounters, a general plot line, a legendary encounter, an Elite Four sequence, and a champion battle.
- `R4`: Existing playability must be preserved: party management, turn-based combat, local save/export/import, and keyboard movement.
- `R5`: The campaign structure should feel closer to a Pokemon region layout, with route progression and recurring story beats instead of a compact tactical board.
- `R6`: The app must still run locally with standard browser tooling and no paid services.

## Goals
- Preserve the existing creature/move roster where practical, but organize it as typed content modules.
- Replace the CSS-grid map with an orthographic scene that renders tiles, landmarks, and the player marker in Three.js.
- Make rival battles explicit and recurring in the story progression.
- Keep the game visually distinctive rather than copying Pokemon assets directly.

## Non-Goals
- Pixel-perfect recreation of proprietary Pokemon maps, art, or copyrighted text.
- A full JRPG content scale with dozens of routes, towns, and species.
- Multiplayer, online services, or backend storage.
- A React migration; the request only requires TypeScript and Three.js, not a framework swap.

## Success Metrics
- The repo builds and type-checks under the new TypeScript toolchain.
- A player can complete the full intended arc in one run: starter -> route traversal -> wild battle -> trainer/rival/villain battles -> legendary -> Elite Four -> champion.
- The map is rendered by Three.js rather than by HTML tile buttons.
- Save/export/import still works after the runtime migration.
- Local browser validation shows movement, tile interaction, and at least one complete battle flow working end to end.

## Current Repo State
- The repo is a static app with no build pipeline or package manifest.
- All game content, rules, persistence, and rendering live in [js/game.js](/Users/thuptenwangpo/development/skybound-violet/js/game.js#L1).
- The current world is a hardcoded board plus viewport in [js/game.js](/Users/thuptenwangpo/development/skybound-violet/js/game.js#L1) and [js/game.js](/Users/thuptenwangpo/development/skybound-violet/js/game.js#L1670).
- The current UI shell is a static HTML document in [index.html](/Users/thuptenwangpo/development/skybound-violet/index.html#L1).
- The current styling is a large single stylesheet in [css/styles.css](/Users/thuptenwangpo/development/skybound-violet/css/styles.css#L1).
- README documents the current JS/CSS/HTML layout in [README.md](/Users/thuptenwangpo/development/skybound-violet/README.md#L1).

### Plan Lifecycle Status + Delivery Tracking
- Route selected: `THOROUGH_DELIVERY`
- Router trace: `lane_selected=THOROUGH_DELIVERY`, `confidence=0.97`, `classification=feature`, `current_state=plan_gate`, `next_action=replace the static runtime with a Vite + TypeScript + Three.js architecture`
- Issue ref: `none`
- Evidence pointers to collect:
  - new plan-backed repo layout
  - build/typecheck output
  - local browser validation notes
  - screenshot path `TK`

### Code Style & Quality Bar References
- Repo-local style docs: none present.
- Governing instructions:
  - workspace `AGENTS.md`
  - Codex developer editing constraints
- Style acceptance criteria:
  - ASCII-only source unless an existing file already requires otherwise
  - typed modules over new monolithic files
  - preserve readable function boundaries and explicit state types
  - validation must include `tsc --noEmit`, production build, and a local browser run after the scripts are added in this PR

## Architecture / System Impact Diagram
```text
+---------------------------+
| src/content/*.ts          |
| creatures, moves, world,  |
| story encounters          |
+-------------+-------------+
              |
              v
+---------------------------+        +---------------------------+
| src/game/engine.ts        | -----> | src/render/worldScene.ts  |
| state machine, movement,  |        | Three.js orthographic     |
| encounter dispatch, save  |        | map, tiles, pointer input |
+-------------+-------------+        +-------------+-------------+
              |                                    |
              v                                    v
+---------------------------+        +---------------------------+
| src/ui/renderApp.ts       | <----> | src/main.ts               |
| battle HUD, party, log,   |        | bootstraps app, wires     |
| starter picker, controls  |        | DOM + engine + renderer   |
+---------------------------+        +---------------------------+
```

## Assumptions and Constraints
Assumptions:
- Keeping original-IP species and world names is acceptable even while making the loop more Pokemon-like.
- A top-down 2D-style Three.js scene using simple geometry/canvas textures is sufficient; no sprite-sheet art pipeline is required in this pass.
- Save compatibility can be best-effort rather than strict if old payloads need migration.

Constraints:
- Runtime/environment: local browser, Node 23.6.0 is available, and npm is available locally.
- Budget/cost: zero paid services.
- Security/compliance: avoid proprietary Pokemon assets or exact copyrighted story text.
- Performance: the world renderer should stay lightweight and laptop-friendly.
- Tooling/dependency: current repo has no package manifest, so `package.json`, `tsconfig.json`, and scripts will be added in this PR.
- Timeline: keep the implementation to one strong full-campaign slice rather than expanding content breadth.

### Feasibility Matrix
| Option | Constraint fit | Dependencies | Risks | Fallback | Validation signal | Confidence |
| --- | --- | --- | --- | --- | --- | --- |
| Vite + vanilla TypeScript + Three.js | Strong | `vite`, `typescript`, `three` | migration churn | simplify UI shell, keep content scope tight | typecheck + build + browser run | High |
| React + TypeScript + Three.js | Medium | more tooling and app structure | rewrite overhead without user ask | fall back to vanilla TS | build passes | Medium |
| Keep static JS and bolt on Three.js | Weak | `three` only | fails the TypeScript requirement and preserves the monolith | none | renderer works but codebase goal missed | Low |

Decision: use Vite + vanilla TypeScript + Three.js.

## Evidence Links
- Vite guide: `npm create vite@latest`, TypeScript templates, and standard `dev/build/preview` scripts are documented in the official guide: [vite.dev/guide](https://vite.dev/guide/).
- Vite features docs note that Vite supports `.ts` files out of the box and expects type checking to be handled separately: [vite.dev/guide/features.html](https://vite.dev/guide/features.html).
- Three.js documents `OrthographicCamera`, which matches a 2D-style world presentation: [threejs.org/docs/#api/en/cameras/OrthographicCamera](https://threejs.org/docs/#api/en/cameras/OrthographicCamera).
- Three.js documents `CanvasTexture`, which is sufficient for lightweight generated tile labels/markers: [threejs.org/docs/#api/en/textures/CanvasTexture](https://threejs.org/docs/#api/en/textures/CanvasTexture).
- Three.js documents `Raycaster`, which is appropriate for tile selection/pointer interaction in the scene: [threejs.org/docs/#api/en/core/Raycaster](https://threejs.org/docs/#api/en/core/Raycaster).

## Work Breakdown
- `E1` (`R1`, `R2`, `R6`): Add Vite/TypeScript project scaffolding, package scripts, and a typed entrypoint.
- `E2` (`R1`, `R5`): Move world, species, moves, and story encounter data into typed content modules.
- `E3` (`R1`, `R3`, `R4`, `R5`): Implement a Three.js orthographic overworld with player movement, tile highlighting, and click/keyboard interaction.
- `E4` (`R3`, `R4`): Port the battle/state/persistence logic into a typed engine and keep the existing core battle loop.
- `E5` (`R3`, `R5`): Add explicit rival battle beats and adjust the plot/objective text so the campaign reads closer to a Pokemon region arc.
- `E6` (`R4`, `R6`): Update the HTML/CSS shell, README, and local validation path for the new toolchain.

## Execution Graph
- `E1 -> E2 -> E3 -> E4 -> E5 -> E6`
- Parallelism allowed:
  - `E2` content extraction can overlap with shell styling work after `E1`
  - final docs update happens after validation evidence exists

## Validation Plan
- `V1` (`R2`, `R6`): install dependencies and run `npm run typecheck` after the script is added in this PR.
- `V2` (`R1`, `R6`): run `npm run build` and verify a production bundle is emitted successfully.
- `V3` (`R1`, `R4`): run a local browser session and confirm keyboard movement plus pointer/tile interaction work in the Three.js scene.
- `V4` (`R3`, `R4`, `R5`): complete one starter-to-battle journey including at least one trainer, one rival or villain encounter, and one save/load check.
- `V5` (`R3`): confirm that legendary, Elite Four, and champion gates still trigger under the migrated story progression.
- `V6` (`R4`, `R6`): update README instructions and ensure the documented commands match the repo scripts added in this PR.

## Issue / PR Test Suite
These commands do not exist in the current repo and will be added in this PR; they become the post-change validation suite:

```bash
cd "$(git -C /Users/thuptenwangpo/development/skybound-violet rev-parse --show-toplevel)"
npm install
npm run typecheck
npm run build
npm run dev -- --host 127.0.0.1 --port 4173
```

### Testing Execution Protocol
Preconditions:
- `package.json` and TypeScript scripts must be present before any validation commands beyond `npm install`.
- Use the repo root from the active branch/worktree.

Run order:
1. `npm install`
2. `npm run typecheck`
3. `npm run build`
4. `npm run dev -- --host 127.0.0.1 --port 4173`
5. Local browser playthrough and screenshot capture

Failure policy:
- Type errors block all further completion claims.
- Build failures block acceptance.
- A renderer that draws but cannot move/interact or cannot reach battle flow is not acceptable.
- Save regressions block completion if progress cannot be restored at all.

Evidence bundle:
- screenshot path: `TK`
- browser journey notes: `TK`
- build output summary: `TK`

## Rollback Plan
1. Keep all work isolated on `codex/threejs-typescript-overworld`.
2. If the rewrite fails, discard the branch instead of trying to partially revert the existing `main` implementation.
3. Verification commands for rollback state:

```bash
cd "$(git -C /Users/thuptenwangpo/development/skybound-violet rev-parse --show-toplevel)"
git status --short
git switch main
git status --short
```

## Risks and Mitigations
- Risk: the migration balloons into a full engine rewrite.
  - Mitigation: keep the battle UI DOM-based and only move the overworld into Three.js.
- Risk: save migration from the old JS payload becomes brittle.
  - Mitigation: implement a hydrate/migration layer and fall back to a safe fresh-state path on invalid old payloads.
- Risk: the new map looks more technical than game-like.
  - Mitigation: use a deliberate visual direction, region landmarks, and readable terrain contrast rather than raw debug tiles.
- Risk: the repo loses the current campaign completeness during the refactor.
  - Mitigation: port the existing encounter tables first, then add the missing rival layer before polish.

## Top 10 Reader Questions
1. Why not keep the existing static JS structure?
   - It misses the user’s TypeScript requirement and makes future iteration expensive.
2. Why not use React?
   - There is no product need for it here; vanilla TypeScript keeps the scope smaller.
3. Is this still a 2D game?
   - Yes, rendered in a top-down 2D-like orthographic Three.js scene.
4. Will the current story content be thrown away?
   - No; it will be preserved and reorganized.
5. What new campaign beat is definitely being added?
   - Explicit rival battles.
6. Will this use real Pokemon assets?
   - No; the mechanics can be close while the content stays original-IP.
7. Does Three.js force WebGL for everything?
   - The overworld uses WebGL via Three.js; UI remains normal HTML/CSS.
8. Will saves survive?
   - Best effort via migration; invalid payloads will safely reset rather than corrupting play.
9. What counts as done?
   - Typed build passes and the full campaign arc is playable in the new renderer.
10. What is the fastest rollback?
   - Abandon the feature branch and return to `main`.

## Open Questions
- `O1`: Whether to keep the existing species roster unchanged or lightly rebalance levels/types during the migration.
- `O2`: Whether the rival should reuse a starter-advantaged creature progression or use a fixed ace team for the current slice.

## Core PR vs Optional Follow-Ups
Core PR:
- Vite + TypeScript scaffolding
- Three.js overworld
- typed content/state modules
- explicit rival encounters
- README and validation path update

Optional follow-ups:
- interior town scenes
- more species and trainer variety
- shader or lighting polish beyond the first playable slice

## Recommendation
Execute a controlled migration instead of editing the current monolith in place. Preserve the content, move the runtime to TypeScript, and let Three.js own only the map layer. That is the smallest path that satisfies the technical ask without blowing up the existing campaign.

## Next Steps
1. Add the toolchain and typed file structure.
2. Port the content and state engine.
3. Replace the map renderer with Three.js and rewire interactions.
4. Validate locally, then update docs and evidence.

## Ready for Execution
- [x] Router lane selected and recorded.
- [x] FR and NFR are explicit.
- [x] Current repo state is grounded in concrete files.
- [x] Validation commands are defined and marked as to-be-added where necessary.
- [x] Rollback path is explicit and branch-safe.
- [x] Style references acknowledged and mapped to validation gates.

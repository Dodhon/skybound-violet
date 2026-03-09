# Skybound Violet Phaser + Tiled Xianxia Rebuild Plan

Plan level: L1
Status: Drafted in-session, intended to supersede the current Three.js direction
Working branch: `codex/threejs-typescript-overworld`
Merge target: `main`
PR URL: `TK`
Merge commit: `TK`
Domains: Frontend / UI / UX, Browser game architecture, Narrative structure
Skill hooks: `$intent-dev-work-router`, `$planning`, `$web-game-dev`, `$frontend-design`, `$agent-browser`
Hook rationale: `$intent-dev-work-router` because this is a non-trivial game delivery pivot.
Hook rationale: `$planning` because the repo now needs a replacement architecture and story contract.
Hook rationale: `$web-game-dev` because the target stack is Phaser + Tiled for a browser RPG.
Hook rationale: `$frontend-design` because the final game still needs a distinctive UI shell and battle presentation.
Hook rationale: `$agent-browser` because browser journey validation remains required for user-facing gameplay.

## Executive Summary

Objective: replace Skybound Violet's current Three.js overworld direction with a Phaser + Tiled architecture that better fits a traditional 2D monster-RPG, while also rebuilding the story opening around a starter-town xianxia beast-contract premise.

Decision: keep the browser and TypeScript constraints, but stop investing in Three.js as the core overworld framework. Phaser should own scene flow, input, camera, animation, and tilemap runtime; Tiled should own map authoring. Storywise, the game should keep the familiar cadence of a traditional monster RPG but shift its fictional meaning into a xianxia world of sect trials, beast contracts, and a hydra-like heavenly legendary.

Benefits: better fit between framework and game shape, easier map authoring, clearer scene boundaries, and a narrative opening that finally matches the “starter town + professor/mentor + rival + first route” experience the user actually wants.

## End-User Context

- Primary user: Thupten, who wants the feeling of a traditional Pokemon start but is comfortable with a 2D browser game.
- Primary need: load into a starter settlement, meet the mentor, choose a starter, fight the rival, and step onto a first route with clear story momentum.
- Secondary need: keep the project web-native and TypeScript-friendly rather than switching to a native engine.

## Functional Requirements

- `FR1`: Replace the overworld framework choice with `Phaser` as the default game runtime.
- `FR2`: Use `Tiled` map authoring for town, route, interior, collision, warp, and trigger data.
- `FR3`: Keep TypeScript for game rules, scene orchestration, content data, save/load, and UI logic.
- `FR4`: Rebuild the opening so the game begins in a starter town with a mentor introduction, starter selection, rival counter-pick, and first route tutorial.
- `FR5`: Preserve the broader campaign arc: wild encounters, trainer/rival fights, antagonist faction, legendary encounter, elite gauntlet, and champion finale.
- `FR6`: Shift the story world into xianxia beast-contract fiction rather than direct Pokemon-style terminology.
- `FR7`: Keep the game playable in a browser with local save/export/import.

## Non-Functional Requirements

- `NFR1`: The runtime should prefer 2D tilemap primitives over 3D scene abstractions.
- `NFR2`: Scene ownership must be explicit so overworld, battle, dialogue, and UI state do not collapse into one monolith.
- `NFR3`: Map content should be editable outside code through Tiled-authored assets.
- `NFR4`: Story flags and position state must serialize deterministically for save/load.
- `NFR5`: Validation must include browser journey evidence for the new opening sequence.
- `NFR6`: The world and UI should remain visually distinctive and not reuse proprietary Pokemon assets or text.

## Non-Goals

- Full immediate reimplementation of the whole campaign in one PR.
- Native desktop packaging.
- 3D/isometric presentation.
- Perfect save compatibility with every intermediate Three.js payload if the scene model changes.
- Full asset production pipeline for dozens of routes before the opening is correct.

## Success Metrics

- The opening journey is playable end to end:
  - Aster Hamlet intro
  - Elder Mira scene
  - starter choice
  - Kael counter-pick
  - first rival battle
  - first route traversal and wild encounter
- At least one map is authored in Tiled and loaded through Phaser.
- Browser validation proves map traversal, dialogue trigger, and battle scene transition.
- The repo has a stable architectural split between scenes, systems, and content data.

## Current Repo State

- The current implementation is already TypeScript-first and browser-based in [package.json](/Users/thuptenwangpo/development/skybound-violet/package.json) and [src/main.ts](/Users/thuptenwangpo/development/skybound-violet/src/main.ts).
- The current overworld is still driven by Three.js in [src/worldScene.ts](/Users/thuptenwangpo/development/skybound-violet/src/worldScene.ts).
- Story and campaign progression are encoded in content tables and engine flags inside [src/content.ts](/Users/thuptenwangpo/development/skybound-violet/src/content.ts) and [src/engine.ts](/Users/thuptenwangpo/development/skybound-violet/src/engine.ts).
- The current narrative opening is still too compressed: mentor, starter, rival, routes, and campaign framing are mostly conveyed through HUD/log state rather than an authored intro sequence.
- The current README still documents the Three.js-based build in [README.md](/Users/thuptenwangpo/development/skybound-violet/README.md).

### Plan Lifecycle Status + Delivery Tracking

- Route selected: `THOROUGH_DELIVERY`
- Router trace: `lane_selected=THOROUGH_DELIVERY`, `confidence=0.95`, `classification=feature/change-request`, `current_state=plan_gate`, `next_action=replace the Three.js plan with a Phaser/Tiled scene and map pipeline`
- Issue ref: `none`
- Evidence pointers to collect:
  - starter-town flow doc
  - Phaser/Tiled map proof
  - browser journey notes for the opening
  - updated README once implementation begins

### Code Style & Quality Bar References

- Repo-local style docs: none present.
- Governing instructions:
  - workspace `AGENTS.md`
  - Codex developer editing constraints
  - `$web-game-dev` skill guidance
- Style acceptance criteria:
  - ASCII-only source unless existing files require otherwise
  - content data remains separate from scene classes
  - scene boundaries are explicit and readable
  - validation includes typecheck, build, and browser journey evidence

## Architecture / System Impact Diagram

```text
+-----------------------------+
| Tiled maps + object layers  |
| towns, routes, interiors,   |
| collisions, triggers, warps |
+-------------+---------------+
              |
              v
+-----------------------------+      +-----------------------------+
| Phaser scenes               | ---> | UI / dialogue overlays      |
| boot, overworld, battle,    |      | menus, combat HUD, prompts  |
| cutscene, transition        |      +-----------------------------+
+-------------+---------------+
              |
              v
+-----------------------------+
| TypeScript systems          |
| save, story flags, party,   |
| encounters, battle rules    |
+-------------+---------------+
              |
              v
+-----------------------------+
| content data                |
| beasts, moves, mentors,     |
| rival beats, factions       |
+-----------------------------+
```

## Assumptions and Constraints

Assumptions:

- Browser + TypeScript remain the chosen delivery constraints.
- The user wants traditional cadence more than literal Pokemon terminology.
- The March 6 xianxia brainstorming should guide the world fiction:
  - beast contracts
  - cultivation realms
  - sect politics
  - mutual growth with beasts

Constraints:

- Runtime/environment: modern browser, Node/npm available locally.
- Budget/cost: zero paid runtime services.
- Security/compliance: avoid proprietary Pokemon names, text, assets, or direct UI mimicry.
- Performance: prefer efficient 2D scene flow over 3D rendering overhead.
- Tooling/dependency: new dependencies for Phaser/Tiled loaders are acceptable; native engine migration is out of scope.
- Timeline: prioritize a correct opening slice before rebuilding every later chapter.

### Feasibility Matrix

| Option | Constraint fit | Dependencies | Risks | Fallback | Validation signal | Confidence |
| --- | --- | --- | --- | --- | --- | --- |
| Phaser + Tiled + TypeScript | Excellent | `phaser`, tiled map export workflow | content migration work | keep current battle rules and port incrementally | map loads + opening journey works | High |
| Keep Vite + Three.js | Weak | existing repo only | wrong abstraction for classic 2D RPG | none | renderer works but cadence still feels off | Low |
| Godot native rewrite | Medium | engine/toolchain switch | abandons browser constraint | web remains current branch | native prototype boots | Medium |

Decision: `Phaser + Tiled + TypeScript`.

## Evidence Links

- Phaser official site: [https://phaser.io/](https://phaser.io/)
- Phaser docs root: [https://docs.phaser.io/](https://docs.phaser.io/)
- Phaser scene concepts: [https://docs.phaser.io/phaser/concepts/scenes](https://docs.phaser.io/phaser/concepts/scenes)
- Phaser tilemap concepts: [https://docs.phaser.io/phaser/concepts/tilemaps](https://docs.phaser.io/phaser/concepts/tilemaps)
- Tiled introduction: [https://doc.mapeditor.org/en/stable/manual/introduction/](https://doc.mapeditor.org/en/stable/manual/introduction/)
- Tiled layers docs: [https://doc.mapeditor.org/en/stable/manual/layers/](https://doc.mapeditor.org/en/stable/manual/layers/)
- Pixi guides root, as the lower-level alternative not chosen here: [https://pixijs.com/8.x/guides](https://pixijs.com/8.x/guides)
- March 6 xianxia beast-contract brainstorming recovered from local session history: [rollout-2026-03-06T07-21-49-019cc017-c62a-7952-97e8-14c2132083e1.jsonl](/Users/thuptenwangpo/.codex/sessions/2026/03/06/rollout-2026-03-06T07-21-49-019cc017-c62a-7952-97e8-14c2132083e1.jsonl)
- Story target for this rebuild: [skybound-violet-story-spine.md](/Users/thuptenwangpo/development/skybound-violet/docs/skybound-violet-story-spine.md)

## Work Breakdown

- `E1` (`FR1`, `FR3`): Replace the core overworld runtime plan with Phaser scene architecture while preserving browser/TypeScript delivery.
- `E2` (`FR2`, `NFR3`): Introduce Tiled-authored maps for Aster Hamlet, Low Terrace Path, and the first gate settlement.
- `E3` (`FR4`, `FR6`): Implement the opening story sequence from the new story spine.
- `E4` (`FR5`, `NFR2`): Port the battle transition model into explicit Phaser scene boundaries while keeping current combat rules initially simple.
- `E5` (`FR5`, `FR6`): Rename and restructure world fiction around Elder Mira, Kael, Null Court, sect trials, and Auralith the Ninefold Sky Hydra.
- `E6` (`FR7`, `NFR4`, `NFR5`): Validate the new opening path, save/load state, and browser journey.

## Execution Graph

- `E1 -> E2 -> E3 -> E4 -> E5 -> E6`
- Parallelism allowed:
  - content renaming and map authoring can overlap once the scene model is fixed
  - UI styling can iterate after the opening sequence is mechanically stable

## Validation Plan

- `V1` (`FR1`, `FR3`): `npm run typecheck`
- `V2` (`FR1`, `FR2`): `npm run build`
- `V3` (`FR4`): browser journey from Aster Hamlet intro through starter selection and Kael counter-pick
- `V4` (`FR4`, `FR5`): first rival battle plus first route wild encounter
- `V5` (`FR7`, `NFR4`): save/load restores story position and opening-sequence flags correctly
- `V6` (`NFR5`): capture visual evidence of the opening town and first route

## Issue / PR Test Suite

Exact commands expected once implementation starts:

```bash
cd "$(git -C /Users/thuptenwangpo/development/skybound-violet rev-parse --show-toplevel)"
npm install
npm run typecheck
npm run build
npm run dev -- --host 127.0.0.1 --port 4173
```

### Testing Execution Protocol

Preconditions:

- Phaser and map-loading dependencies must exist in `package.json`.
- At least one Tiled-authored map must be exported and wired into the scene loader.

Run order:

1. `npm install`
2. `npm run typecheck`
3. `npm run build`
4. `npm run dev -- --host 127.0.0.1 --port 4173`
5. Browser journey through the opening sequence

Failure policy:

- Type or build failures block the pivot.
- If the opening still skips the town/mentor/rival cadence, the narrative goal is not met even if the renderer works.
- If maps load but trigger/collision/warp metadata is unreliable, the Tiled integration is not ready.

Evidence bundle:

- town screenshot: `TK`
- first rival battle screenshot: `TK`
- browser journey notes: `TK`

## Rollback Plan

1. Keep implementation changes isolated on the current feature branch or a follow-up `codex/phaser-tiled-xianxia` branch if the work broadens.
2. If the pivot stalls, preserve the docs and stop before deleting the current playable Three.js implementation.
3. Verification commands:

```bash
cd "$(git -C /Users/thuptenwangpo/development/skybound-violet rev-parse --show-toplevel)"
git status --short
git branch --show-current
```

## Risks and Mitigations

- Risk: rewriting the framework and the narrative at the same time balloons scope.
  - Mitigation: only the opening sequence is required for the first implementation pass.
- Risk: the game becomes xianxia-flavored but loses the comforting traditional cadence.
  - Mitigation: lock the opening sequence and act structure to the story spine before content production.
- Risk: the project drifts into generic sect fantasy and loses the collectible-beast hook.
  - Mitigation: all major progression beats should still revolve around bonded spirit beasts.
- Risk: old names like `Null Crew` and `Professor Mira` linger and dilute the setting.
  - Mitigation: perform a deliberate vocabulary pass during implementation.

## Top 10 Reader Questions

1. Why replace Three.js if the game already runs?
   - Because it is the wrong default abstraction for the 2D RPG shape now desired.
2. Why not abandon the browser and use a native engine?
   - The user still wants a web game and TypeScript compatibility.
3. Why Tiled instead of hardcoded maps?
   - Because authored towns/routes/triggers are easier to build and iterate outside code.
4. Does this abandon the current story content entirely?
   - No, but it reinterprets it through xianxia faction and beast-contract fiction.
5. Is the professor beat still present?
   - Functionally yes, but the in-world role becomes Elder Mira rather than a literal modern professor.
6. Is the hydra piece actually central?
   - It should become the legendary payoff and mythic spine of the region.
7. Do we still keep a rival?
   - Yes, Kael remains essential.
8. What is the first playable milestone?
   - Town intro -> starter -> rival battle -> first route.
9. What happens to the Elite Four and champion?
   - They become sect/tournament summit equivalents, not literal copied institutions.
10. What is the fastest proof this pivot is correct?
   - Aster Hamlet feels good and the first Kael duel lands emotionally.

## Open Questions

- `O1`: Whether to keep current creature names or rename them more aggressively to fit the xianxia setting.
- `O2`: Whether `Null Court` is the final antagonist name or just the closest continuity-preserving placeholder.
- `O3`: Whether Solenne should remain champion only or also represent the “old order but honorable” ideological foil.

## Core PR vs Optional Follow-Ups

Core PR:

- Phaser scene stack
- Tiled map pipeline
- starter-town opening sequence
- Elder Mira / Kael / Null Court narrative conversion
- browser journey validation

Optional follow-ups:

- richer town interiors
- shrine and ruin puzzle layers
- beast contract cutscene polish
- expanded regional trials beyond the opening arc

## Recommendation

Pivot the repo to `Phaser + Tiled` and treat the story opening as the highest-priority correctness test. If Aster Hamlet, Elder Mira, the starter rite, Kael's counter-pick, and the first route all feel right, the rest of the campaign can be rebuilt on solid foundations.

## Next Steps

1. Approve the Phaser/Tiled pivot as the new implementation target.
2. Implement only the opening slice first.
3. Port the later campaign beats after the opening cadence is proven.

## Ready for Execution

- [x] Router lane selected and recorded.
- [x] FR and NFR are explicit.
- [x] Current repo state is grounded in concrete files.
- [x] Story target is written in a file-backed spine doc.
- [x] Official framework/map-tool references are captured.
- [x] Rollback path is explicit and branch-safe.

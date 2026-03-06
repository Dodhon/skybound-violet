# Skybound Violet Overworld Plan

Plan level: L1
Status: Drafted, approved in-session for execution
Working branch: `codex/skybound-violet-overworld-2d`
Merge target: `main`
PR URL: `TK`
Merge commit: `TK`
Domains: Frontend / UI / UX, Product framing / MVP shaping
Skill hooks: `$intent-dev-work-router`, `$product-framing`, `$planning`
Hook rationale: `$intent-dev-work-router` because the user asked for a non-trivial gameplay feature change.
Hook rationale: `$product-framing` because “world based” is ambiguous without a smallest-slice feature shape.
Hook rationale: `$planning` because this is a user-facing world/progression rewrite with validation and rollback needs.

## Executive Summary
Objective: convert Skybound Violet from a single compact district board into a world-based 2D overworld while keeping the existing offline, no-dependency browser delivery model. The implemented shape is a single connected overworld with named regions, a local viewport, and place-based progression so the game feels like traveling across a region instead of selecting from one dense tactical board.

Decision: implement a DOM/CSS 2D overworld on top of the current static app rather than rewriting into canvas or a brand-new engine. This preserves the battle system, offline save/export path, and existing UI shell while making the game meaningfully more “Pokemon-like” in feel.

Benefits: stronger sense of exploration, room for towns/routes/landmarks, less pressure on a single map to carry all progression, and lower delivery risk than a full engine rewrite.

## Product Frame
- `request_type`: major feature evolution / world-structure rewrite
- `target_user`: solo offline player on a laptop during travel
- `job_to_be_done`: walk through a believable 2D world and discover routes, towns, and story gates instead of hopping between milestones on one compressed board
- `problem_statement`: the current campaign has more encounter types now, but it still feels like a scripted board rather than an explorable world
- `desired_outcome`: a world-based 2D overworld with multiple named regions, a player viewport, and existing battles embedded into places
- `evidence_basis`: explicit user request plus current repo state showing a single hardcoded board renderer
- `constraints`: static HTML/CSS/JS only, no network, preserve save/export, keep the current battle model working, keep the first playable slice in one session
- `non_goals`: pixel-art asset pipeline, NPC dialogue trees, pathfinding AI, inventory economy rewrite, fully freeform large open world
- `smallest_valuable_slice`: one connected overworld with clearly separated named regions, routes between landmarks, and story encounters moved onto the world map
- `success_metric`: player can start a run, move across at least 3 named regions, trigger encounters tied to location, and reach a story gate by traversing the world instead of one compact board
- `guardrails`: keep offline behavior intact, do not add external libraries, do not regress save/export, and keep keyboard plus click controls
- `top_risks`: map-state complexity, save migration bugs, overcrowded UI if the viewport is not constrained
- `open_questions`: whether to include one town interior now or keep all zones as exterior maps for v1
- `spec_seed`: replace `MAP_ROWS` with a larger world map, render a local viewport around player position, preserve encounter tiles and story logic through place metadata
- `ticket_seed[]`:
  - world model and save-schema update
  - viewport renderer and movement rewrite
  - zone/story event migration
  - docs and browser validation
- `recommendation`: ship the 3-zone overworld slice now and defer interiors/extra polish until the world traversal feels correct

## End-User Context
- Primary player is Thupten, playing offline during travel.
- Current pain: the game works, but the campaign map still feels like a tactical board, not a world.
- Desired feeling: top-down, 2D, clearly world-based exploration with routes and destinations.

## Requirements
- `R1`: Replace the single-board district structure with a world-based 2D overworld made of multiple named regions.
- `R2`: Preserve offline play, local save/export/import, and zero runtime dependencies.
- `R3`: Preserve the current battle loop while attaching encounters to world locations and transitions.
- `R4`: Maintain keyboard and click/touch movement affordances.
- `R5`: Keep the current campaign content usable inside the new world structure.
- `R6`: Keep the game readable on laptop and narrow/mobile layouts.

## Non-Goals
- Full tile engine rewrite to canvas with sprite sheets
- Procedural world generation
- NPC dialogue trees / quests / shops
- Multi-creature enemy teams in this pass
- New hosting or deployment work

## Success Metrics
- Player can traverse at least 3 named regions in one run.
- At least one trainer/gym/villain/warden encounter is world-placed rather than board-clustered.
- Save/load still restores player position and progression accurately.
- Browser validation proves one real traversal journey across zone boundaries.

## Current Repo State
- Hardcoded board map lives in [js/game.js](/Users/thuptenwangpo/development/skybound-violet/js/game.js#L6).
- Tile routing is centralized in [js/game.js](/Users/thuptenwangpo/development/skybound-violet/js/game.js#L953).
- Map rendering is a static CSS-grid board in [js/game.js](/Users/thuptenwangpo/development/skybound-violet/js/game.js#L1671) and [styles.css](/Users/thuptenwangpo/development/skybound-violet/css/styles.css#L251).
- Campaign summary and objectives are still derived from board-state counters in [js/game.js](/Users/thuptenwangpo/development/skybound-violet/js/game.js#L1901) and [js/game.js](/Users/thuptenwangpo/development/skybound-violet/js/game.js#L2038).
- Repo docs currently describe the current encounter stack in [README.md](/Users/thuptenwangpo/development/skybound-violet/README.md#L5).

### Plan Lifecycle Status + Delivery Tracking
- Route selected: `THOROUGH_DELIVERY`
- Router trace: `lane_selected=THOROUGH_DELIVERY`, `confidence=0.98`, `classification=feature`, `current_state=plan_gate`, `next_action=replace board map with one connected overworld model`
- Issue ref: `none`
- Evidence pointers to collect:
  - updated overworld screenshot
  - browser traversal validation notes
  - sync proof for `main` and feature branch

### Code Style & Quality Bar References
- Repo-local style docs: none.
- Governing instructions:
  - workspace `AGENTS.md`
  - current static-app conventions already present in the repo
- Style acceptance criteria:
  - preserve ASCII-only source
  - keep runtime dependency-free
  - keep logic in plain browser JS
  - validate with syntax check and browser journey

## Architecture / System Impact Diagram
```text
+------------------------+
| zone/world data model  |
| zones, tiles, warps,   |
| event metadata         |
+-----------+------------+
            |
            v
+------------------------+       +------------------------+
| movement + viewport    | ----> | DOM renderer           |
| player position, zone  |       | local visible window   |
| transitions, save data |       | world + HUD            |
+-----------+------------+       +------------------------+
            |
            v
+------------------------+
| encounter dispatcher   |
| wild/story events map  |
| onto existing battles  |
+-----------+------------+
            |
            v
+------------------------+
| existing battle/save   |
| systems reused         |
+------------------------+
```

## Assumptions and Constraints
Assumptions:
- “World based” means place-driven exploration, not a full free-roaming engine rewrite.
- A 2D top-down overworld implemented with DOM/CSS is acceptable.
- Reusing current battle logic is preferable to redesigning combat in the same pass.

Constraints:
- Runtime/environment: modern browser, static files only.
- Budget/cost: zero paid services and zero new libraries.
- Security/compliance: no external IP or asset downloads.
- Performance: keep rendering lightweight enough for laptop browsers.
- Tooling/dependency: browser APIs only; current repo has no build pipeline.
- Timeline: ship the first overworld slice in this session.

### Feasibility Matrix
| Option | Constraint fit | Dependencies | Risks | Fallback | Validation signal | Confidence |
| --- | --- | --- | --- | --- | --- | --- |
| Connected DOM/CSS overworld | Strong | none beyond browser | state migration complexity | reduce map size | browser traversal + save restore | High |
| Canvas engine rewrite | Medium | browser only | too much rewrite surface | revert to DOM world | render loop feels smooth | Medium |
| Separate scene cards per area | Medium | none | still not world-like enough | compress to board again | route transitions work | Medium |

Decision: use one connected DOM/CSS overworld with a local viewport.

## Evidence Links
- MDN `localStorage`: <https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage>
- MDN `KeyboardEvent.key`: <https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/key>
- MDN CSS Grid guide: <https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Grid_layout>

## Work Breakdown
- `E1` (`R1`, `R5`): Define a world model with named regions, tile data, and story-event locations.
- `E2` (`R1`, `R4`, `R6`): Replace the board renderer with a world viewport renderer and movement model.
- `E3` (`R3`, `R5`): Rewire wild/story encounter dispatch from board tiles to zone/location metadata.
- `E4` (`R2`, `R5`): Migrate save/load to store zone + position + world progress without breaking export/import.
- `E5` (`R6`): Update in-game copy and HUD to explain the world structure clearly.
- `E6` (`R2`, `R6`): Update README and validation artifacts.

## Validation Plan
- `V1` (`R2`): `node --check js/game.js`
- `V2` (`R1`, `R4`): browser journey across multiple named regions with keyboard/click movement
- `V3` (`R3`, `R5`): trigger at least one world-based encounter and one world-based story battle
- `V4` (`R2`, `R5`): reload the page and verify position/progression restore correctly
- `V5` (`R6`): capture one overworld screenshot after the final viewport/UI pass

## Issue / PR Test Suite
```bash
cd /Users/thuptenwangpo/development/skybound-violet
node --check js/game.js
python3 -m http.server 8123
```

### Testing Execution Protocol
Preconditions:
- Run syntax check first.
- Use the local static server for consistent save behavior.

Run order:
1. `node --check js/game.js`
2. `python3 -m http.server 8123`
3. Browser traversal validation
4. Reload/save validation
5. Screenshot capture

Failure policy:
- Syntax errors block all further work.
- Broken world traversal or save restoration blocks merge/push.
- Any regression that makes the first playable path worse than the current build blocks cutover.

Evidence bundle:
- screenshot path: `TK`
- browser journey notes: `TK`
- git sync proof: `TK`

## Risks and Mitigations
- Risk: world-state logic becomes harder to reason about than the current single-board model.
  - Mitigation: keep a compact zone schema and centralize transitions/event dispatch.
- Risk: save files from the current build load into invalid positions.
  - Mitigation: sanitize position on load and fall back to a safe spawn.
- Risk: the viewport gets cramped on mobile widths.
  - Mitigation: cap visible tiles and preserve the existing side-panel layout fallback.

## Top 10 Reader Questions
1. Does this require a new engine?
   - No; the plan explicitly reuses the static app architecture.
2. Is this still 2D?
   - Yes, top-down 2D.
3. Will battles change?
   - Not in this pass; they remain the current system.
4. Will saves break?
   - They should migrate with a safe fallback if positions are invalid.
5. How many world areas are in scope?
   - Three or more named regions inside one connected overworld.
6. Are towns/interiors included?
   - Not by default in this pass.
7. Is this still offline?
   - Yes.
8. Why not canvas?
   - Too much rewrite risk for this session.
9. What is the smallest proof this worked?
   - Traversing across zones and triggering a story encounter from the overworld.
10. What happens if the world rewrite feels worse?
   - Roll back to the current board-based commit.

## Open Questions
- `O1`: Whether to include a dedicated hub town interior or keep the hub as an exterior zone label only.
- `O2`: Whether to keep click-to-adjacent movement only or add direct tap-to-path within the local viewport.

## Core PR vs Optional Follow-Ups
Core PR:
- multi-zone world model
- local viewport renderer
- overworld event migration
- save migration
- docs + validation

Optional follow-ups:
- interiors
- multi-creature boss teams
- minimap / fast travel

## Recommendation
Implement the smallest world slice that changes the feel of the game immediately: three connected zones, a local viewport, and existing story battles placed into the world. This answers the user’s request directly without overcommitting to a full engine rewrite.

## Next Steps
1. Replace the hardcoded board with a zone/world schema.
2. Rebuild rendering and movement around a viewport.
3. Reattach encounters and validate the first world journey.

## Ready for Execution
- [x] Router lane selected and recorded.
- [x] Product framing artifact captured.
- [x] FR and NFR are explicit.
- [x] Validation commands are concrete and locally available.
- [x] Research links are included.
- [x] Style references acknowledged and mapped to NFR + validation gates.

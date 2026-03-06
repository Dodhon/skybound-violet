# Skybound Violet Plan

Plan level: L1
Status: Drafted, approved by execution gate in-session
Working branch: `codex/skybound-violet-offline`
Merge target: `main`
PR URL: `TK`
Merge commit: `TK`
Domains: Frontend / UI / UX, GitHub execution artifacts
Skill hooks: `$intent-dev-work-router`, `$planning`, `$frontend-design`, `$github-cli-workflow`
Hook rationale: `$intent-dev-work-router` because the user asked to build and publish a new game repo.
Hook rationale: `$planning` because this is non-trivial user-facing delivery.
Hook rationale: `$frontend-design` because the output is a playable browser UI.
Hook rationale: `$github-cli-workflow` because the repo must be published to GitHub.

## Executive Summary
Objective: ship a self-contained, offline-playable browser RPG called `Skybound Violet`, inspired by the structure and presentation of Pokemon Legends: Z-A, then publish it to GitHub under the default owner. The implementation will use original creature names/art direction, static HTML/CSS/JS only, and no network dependencies so the user can run it on a plane from local files or a local static server.

Decision/ask addressed: proceed with a static web app instead of a framework app, because offline reliability, zero-install play, and same-turn GitHub publishing matter more than framework ergonomics for this scope.

Benefits: fast cold start, no package install requirement, easy offline use, simple hosting if desired, and low rollback risk because the project is isolated in a new repo.

## End-User Context
- Primary user: Thupten on a laptop during air travel without internet.
- Primary need: quick offline launch, satisfying monster-battler loop, persistent progress, and no dependency on an app store or network.
- Secondary need: GitHub-hosted source so the project can be reused, updated, or shared later.

## Requirements
- `R1`: The game must run locally with no internet connection and no third-party API calls.
- `R2`: The game must provide a recent-Pokemon-inspired loop: overworld traversal, encounters, turn-based combat, capture/recruit flow, party progression, and boss progression.
- `R3`: The game must use original IP-safe names, copy, and visuals rather than Pokemon assets or trademarks.
- `R4`: The game must be playable from a simple local browser launch path, with clear README instructions.
- `R5`: The game must support persistence via browser storage when available and provide an offline-safe export/import fallback.
- `R6`: The repo must be initialized locally, committed on a `codex/*` branch, pushed to GitHub, and have `main` synced after validation.

## Non-Functional Requirements
- `N1`: Zero runtime dependencies; all required assets live in-repo.
- `N2`: Main interaction surfaces must work on laptop viewport widths down to 1280px and mobile widths down to 390px.
- `N3`: Core interactions must be input-accessible by mouse/touch and keyboard.
- `N4`: Code must stay readable in a small static-app footprint with no unnecessary build tooling.
- `N5`: Offline persistence failure on `file://` must degrade safely with a visible user hint and manual save export/import path.
- `N6`: Visual direction should feel intentional and distinct rather than generic starter-template UI.

## Success Metrics
- User can start a run from `index.html` or a local static server in under 30 seconds.
- User can complete one full expedition loop: move on the map, trigger an encounter, win a battle, capture or recruit a creature, and defeat at least one boss.
- No network requests are required for core gameplay after initial file load.
- Browser validation produces one screenshot and one successful primary journey record.
- GitHub remote contains the repo with `main` and the feature branch pushed successfully.

## Current Repo State
- New repo initialized at `/Users/thuptenwangpo/development/skybound-violet`.
- Existing project folders: `assets/`, `css/`, `js/`, `dev_plans/`.
- No repo-local `AGENTS.md` exists.
- No build system, tests, or application files exist yet.

### Plan Lifecycle Status + Delivery Tracking
- Route selected: `THOROUGH_DELIVERY`
- Router trace: `lane_selected=THOROUGH_DELIVERY`, `confidence=0.97`, `classification=feature`, `current_state=plan_gate`, `next_action=implement static app and validate locally`
- Issue ref: `none`
- Evidence pointers to collect:
  - `README.md`
  - `index.html`
  - `css/styles.css`
  - `js/game.js`
  - browser screenshot artifact
  - git branch sync proof

### Code Style & Quality Bar References
- Repo-local style docs: none present.
- Governing instructions for this run:
  - workspace `AGENTS.md`
  - Codex developer constraints for static frontend work
- Style acceptance criteria:
  - ASCII-only source unless existing file requires otherwise
  - no external libraries for core runtime
  - keyboard + click interaction preserved
  - validation includes syntax check plus browser journey

## Architecture / System Impact Diagram
```text
+-----------------------+         +-------------------+
| index.html            | ----->  | css/styles.css    |
| layout + UI shells    |         | visual system     |
+-----------+-----------+         +---------+---------+
            |                               |
            v                               |
+-----------------------+                   |
| js/game.js            | <-----------------+
| state, combat, map,   |
| persistence, UI bind  |
+-----------+-----------+
            |
            v
+-----------------------+
| localStorage (best    |
| effort) + save export |
| / import fallback     |
+-----------------------+
```

## Assumptions and Constraints
Assumptions:
- A static browser game is acceptable instead of a native desktop/mobile app.
- Publishing to GitHub means a public repo under `Dodhon` unless creation fails or visibility must be adjusted later.
- A single-zone RPG slice is enough for v1 as long as the full gameplay loop is present.

Constraints:
- Runtime/environment: must work in a modern desktop browser with no build step.
- Budget/cost: zero paid services or hosted dependencies.
- Security/compliance: avoid copyrighted Pokemon names/assets; do not require credentials inside app code.
- Performance: responsive on commodity laptop hardware; no heavy rendering pipeline.
- Tooling/dependency: use only built-in browser APIs and local CLI tools already present.
- Timeline: deliverable should be completed in one session.

### Feasibility Matrix
| Option | Constraint fit | Dependencies | Risks | Fallback | Validation signal | Confidence |
| --- | --- | --- | --- | --- | --- | --- |
| Static HTML/CSS/JS app | Excellent | Browser only | Manual state wiring | N/A | Opens locally, no install | High |
| Framework app (Vite/React) | Medium | package manager + bundler | setup overhead, offline friction | downgrade to static | build passes | Medium |
| Canvas-heavy action game | Medium | Browser only | more code and debugging for less content | use DOM-driven hybrid | stable animation loop | Medium |

Decision: choose the static HTML/CSS/JS app with DOM-driven UI and lightweight animation.

## Evidence Links
- Pokemon Legends: Z-A official release page: <https://legends.pokemon.com/news/release-date>
- Pokemon Legends: Z-A official “available now” page: <https://legends.pokemon.com/en-gb/news/now-available>
- MDN `localStorage` behavior and `file:` caveat: <https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage>
- MDN keyboard event guidance: <https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/key>

## Work Breakdown
- `E1` (`R1`, `R4`, `N1`, `N4`): Create static app shell with semantic layout, responsive panels, controls, and original visual direction.
- `E2` (`R2`, `N3`, `N6`): Implement expedition map, encounter generation, combat loop, move resolution, and boss progression.
- `E3` (`R3`): Create original world fiction, creature roster, move names, and UI copy.
- `E4` (`R5`, `N5`): Implement persistence layer with `localStorage` best effort plus export/import save fallback and clear status messaging.
- `E5` (`R4`): Write `README.md` with local play instructions, control scheme, and offline notes.
- `E6` (`R6`): Initialize git history, publish GitHub repo, and verify branch sync status.

## Validation Plan
- `V1` (`R1`, `N1`): inspect app code for zero external URLs and load the app locally.
- `V2` (`R2`, `N3`): complete one primary journey in the browser: move, trigger encounter, attack, recruit, and clear a boss fight.
- `V3` (`R3`): verify all user-facing names/assets are original and no Pokemon art/text is embedded.
- `V4` (`R5`, `N5`): test save/export/import controls and verify fallback messaging appears if browser storage is unavailable.
- `V5` (`R6`): run git sync proof commands after push and confirm `0 0` branch sync.
- `V6` (`N2`, `N6`): capture at least one browser screenshot at desktop width after final styling.

## Issue / PR Test Suite
Exact commands for this repo:
```bash
cd /Users/thuptenwangpo/development/skybound-violet
node --check js/game.js
python3 -m http.server 8123
```

### Testing Execution Protocol
Preconditions:
- Run the syntax check before opening the browser.
- Start the local static server from repo root for consistent storage behavior during validation.

Run order:
1. `node --check js/game.js`
2. `python3 -m http.server 8123`
3. Browser playtest against `http://127.0.0.1:8123`
4. Screenshot capture and branch sync proof

Failure policy:
- Syntax failure blocks all further steps.
- Any broken primary journey blocks GitHub publish until fixed.
- If `localStorage` is unavailable, export/import fallback must still work before closeout.

Evidence bundle:
- screenshot path: `TK`
- browser journey notes: `TK`
- git sync proof output: `TK`

## Risks and Mitigations
- Risk: scope balloons into a full RPG.
  - Mitigation: keep v1 to one strong gameplay slice with multiple encounters and bosses.
- Risk: storage behaves inconsistently when launched directly from `file://`.
  - Mitigation: support both `localStorage` and explicit save export/import.
- Risk: browser automation struggles with random encounters.
  - Mitigation: expose deterministic controls and visible state transitions in the UI.
- Risk: repo creation name collision on GitHub.
  - Mitigation: if `skybound-violet` is taken, create a numbered variant and update README/remote references.

## Top 10 Reader Questions
1. Why not use a framework?
   - Offline launch speed and zero-install delivery matter more than framework ergonomics here.
2. Why not use actual Pokemon assets?
   - Public GitHub publishing requires original IP-safe assets and copy.
3. Which recent game is the inspiration?
   - Pokemon Legends: Z-A, officially released on October 16, 2025.
4. Will it work with no internet?
   - Yes; the runtime is fully local and requires no remote calls.
5. How will saves work offline?
   - `localStorage` when available, plus export/import fallback.
6. Is this meant to be a full clone?
   - No; it is a compact playable slice inspired by the formula.
7. What is the primary loop for validation?
   - Travel, encounter, fight, recruit, boss clear.
8. How will controls work?
   - Clickable controls plus keyboard shortcuts.
9. Can it be hosted later?
   - Yes; static files can be served by any static host.
10. What is the rollback path?
   - Delete the local repo and optionally delete the GitHub repo.

## Open Questions
- `O1`: Whether to add a second biome if scope remains small after the first full loop is stable.
- `O2`: Whether to publish GitHub Pages now or leave hosting out of v1.

## Core PR vs Optional Follow-Ups
Core PR:
- static app shell
- overworld + battles + recruit flow
- save/export/import
- README
- GitHub publish

Optional follow-ups:
- additional zone and boss
- soundtrack / procedural sound polish
- GitHub Pages deployment

## Recommendation
Build the smallest polished offline monster-RPG slice that feels complete: one strong expedition loop, distinct presentation, durable save behavior, and a clean public GitHub repo. This maximizes actual playability during travel and keeps delivery risk low.

## Next Steps
1. Implement the static app structure and world state.
2. Add battle, recruit, and persistence systems.
3. Validate in-browser, then publish the repo and sync `main`.

## Ready for Execution
- [x] Router lane selected and recorded.
- [x] FR and NFR are explicit.
- [x] Validation commands are concrete and locally available.
- [x] Offline persistence caveat is addressed with fallback behavior.
- [x] Style references acknowledged and mapped to NFR + validation gates.
- [x] GitHub publish path and rollback path are defined.

# Skybound Violet

Skybound Violet is a TypeScript-first browser creature battler built around a Phaser overworld, a handheld-style dual-screen shell, and a xianxia beast-contract campaign. It keeps the cadence of a traditional monster RPG while using original worldbuilding, original creatures, and original UI.

## What is in the current build

- Phaser canvas overworld rendered as a 2D route map
- Handheld-style dual-screen shell with top-screen exploration and lower-screen UI
- Lower-screen menu tabs for `Menu`, `Party`, `Bag`, and `Notes`
- Split Tiled-format maps for Aster Hamlet, Elder Pavilion, Low Terrace Path, and the wider Violet Sky Range
- TypeScript runtime for game state, battles, save handling, dialogue, and UI
- Starter-town opening in Aster Hamlet
- Elder Mira intro and First Bond Rite
- Rival Kael counter-pick and opening duel
- Route traversal across the Violet Sky Range
- Wild encounters
- Disciple battles
- Rival battles
- Two trial courts
- Two Null Court encounters
- Three guardian boss fights
- General plot line with the Skyvault seal and the Ninefold Sky Hydra
- Legendary encounter and recruit
- Four Peak gauntlet
- Ascendant finale
- Turn-based battles
- Party management and reserve roster
- Autosave when browser storage is available
- Manual save export / import for offline-safe persistence
- Graceful fallback panel if the Phaser canvas fails to initialize

## Run it locally

Install dependencies once:

```bash
cd /Users/thuptenwangpo/development/skybound-violet
npm install
```

Start the dev server:

```bash
npm run dev
```

Create a production build:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

Type-check only:

```bash
npm run typecheck
```

## Controls

- `Arrow keys` or `WASD`: move
- Click adjacent map tiles in the Phaser scene to move
- `J`: confirm / continue
- `K`: item / secondary action
- `U` and `I`: quick battle actions
- Click battle buttons to attack, ward, heal, bind, or switch creatures
- `New Run`: reset the adventure
- `Export Save`: download the current run as JSON
- `Import Save`: restore a previously exported save

## Technical direction

- `Phaser` drives the overworld runtime in canvas mode.
- The world is split into multiple authored maps under `public/maps/`.
- The rest of the app is plain TypeScript modules, bundled with `Vite`.
- The game shell is styled like a dual-screen handheld, with the overworld on top and commands/dialogue on the bottom.
- UI overlays for dialogue, battles, party management, and logs stay in normal HTML/CSS for faster iteration.
- If the Phaser canvas cannot initialize, the app falls back to a readable route-status panel instead of crashing.

## Project layout

```text
index.html
package.json
tsconfig.json
public/maps/aster-hamlet.json
public/maps/elder-pavilion.json
public/maps/low-terrace-path.json
public/maps/violet-range.json
src/content.ts
src/engine.ts
src/main.ts
src/phaserRegion.ts
src/styles.css
dev_plans/skybound-violet-l1.md
dev_plans/phaser-tiled-xianxia-rpg-l1.md
dev_plans/threejs-typescript-overworld-l1.md
docs/skybound-violet-story-spine.md
```

## Validation snapshots

Dual-screen shell:

![Dual-screen shell](assets/validation/dual-screen-menu-shell.png)

Opening sequence in Aster Hamlet:

![Aster Hamlet opening](assets/validation/aster-hamlet-opening-visual.png)

Kael duel after the First Bond Rite:

![Kael duel](assets/validation/kael-duel-visual.png)

Low Terrace Path after the hamlet gate transition:

![Low Terrace route](assets/validation/low-terrace-route-split.png)

## Validation commands

```bash
cd /Users/thuptenwangpo/development/skybound-violet
npm run typecheck
npm run build
npm run preview
```

## License

MIT

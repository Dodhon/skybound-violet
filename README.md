# Skybound Violet

Skybound Violet is a self-contained creature-battler built for offline play. It is inspired by the pacing and urban expedition feel of recent Pokemon games, especially Pokemon Legends: Z-A, but uses original worldbuilding, original creature names, and original UI.

## What is in v1

- One full offline expedition loop
- Starter selection
- 2D overworld exploration with a local viewport
- Wild encounters
- Trainer duels
- Two gym leaders
- Two Null Crew villain encounters
- Turn-based battles
- Recruit / capture flow
- Three boss wardens
- Legendary relay-chamber climax
- Elite Four gauntlet
- Champion finale
- Party management
- Autosave when browser storage is available
- Manual save export / import for offline-safe persistence

## Run it locally

Option A: open [`index.html`](./index.html) directly in a browser.

Option B: use a local static server for the smoothest save behavior:

```bash
cd /Users/thuptenwangpo/development/skybound-violet
python3 -m http.server 8123
```

Then open [http://127.0.0.1:8123](http://127.0.0.1:8123).

## Controls

- `Arrow keys` or `WASD`: move
- Click adjacent map tiles to move
- Click battle buttons to attack, guard, heal, recruit, or switch creatures
- `New Run`: reset the adventure
- `Export Save`: download the current run as JSON
- `Import Save`: restore a previously exported save

## Offline notes

- The game makes no network requests during play.
- Browser `localStorage` can behave differently when launched from `file://`, so the local server path is recommended if you want stable autosave.
- Even without autosave, `Export Save` and `Import Save` keep the run portable and offline-safe.

## Project layout

```text
index.html
css/styles.css
js/game.js
dev_plans/skybound-violet-l1.md
```

## Validation snapshot

World-first overworld snapshot after local browser playtest:

![World-first overworld](assets/validation/world-first-live.png)

## Inspiration choice

I picked Pokemon Legends: Z-A as the reference point because it is a recent official Pokemon release, launched on October 16, 2025. This project borrows the idea of a denser city expedition and a faster-feeling battle loop, but it is not a direct remake.

## License

MIT

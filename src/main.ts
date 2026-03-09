import "./styles.css";

import {
  CREATURE_LIBRARY,
  getTile,
  ITEM_LABELS,
  MOVE_LIBRARY,
  STARTER_IDS,
  TILE_META,
  typeAccentClass,
} from "./content";
import { GameEngine, getBattleHint, getProgressText, getSummaryMilestones, percentage } from "./engine";
import { PhaserRegionView } from "./phaserRegion";
import type { Creature, DialogueState, GameState } from "./types";

const app = document.querySelector<HTMLDivElement>("#app");

if (!app) {
  throw new Error("Missing #app root");
}

let lowerScreenTab: "menu" | "party" | "bag" | "notes" = "menu";

app.innerHTML = `
  <div class="skybackdrop" aria-hidden="true">
    <div class="skybackdrop__band skybackdrop__band--one"></div>
    <div class="skybackdrop__band skybackdrop__band--two"></div>
    <div class="skybackdrop__grid"></div>
  </div>
  <div class="app-shell">
    <header class="masthead masthead--compact">
      <div>
        <div class="masthead__eyebrow">dual-screen sect pilgrimage</div>
        <h1>Skybound Violet</h1>
      </div>
      <div class="masthead__actions">
        <button id="new-run-button" class="button button--ghost" type="button">New Run</button>
        <button id="export-save-button" class="button button--ghost" type="button">Export Save</button>
        <button id="import-save-button" class="button button--ghost" type="button">Import Save</button>
        <input id="import-save-input" type="file" accept=".json,application/json" hidden>
      </div>
    </header>

    <main class="handheld">
      <section class="screen screen--top">
        <div class="screen__glass screen__glass--top">
          <div class="top-hud">
            <div class="hud-chip hud-chip--objective">
              <span class="status-strip__label">Objective</span>
              <strong id="objective-text">Hear Elder Mira at the First Bond Rite.</strong>
            </div>
            <div class="hud-chip hud-chip--progress">
              <span class="status-strip__label">Progress</span>
              <strong id="progress-text">Trial Seals 0/2 | Guardians 0/3 | Null Court 0/2 | Rivals 0/2 | Peaks 0/4</strong>
            </div>
          </div>
          <div id="world-canvas" class="world-canvas" aria-label="Phaser overworld"></div>
          <div class="top-footer">
            <div class="top-footer__block">
              <span class="status-strip__label">Region</span>
              <strong id="region-text">Aster Hamlet</strong>
            </div>
            <div class="top-footer__block top-footer__block--location">
              <span class="status-strip__label">Location</span>
              <strong id="location-text">The First Bond Rite begins at dawn.</strong>
            </div>
            <div class="top-footer__block">
              <span class="status-strip__label">Save</span>
              <strong id="storage-status">Checking autosave...</strong>
            </div>
          </div>
        </div>
      </section>

      <div class="handheld__hinge" aria-hidden="true"></div>

      <section class="screen screen--bottom">
        <div class="screen__glass screen__glass--bottom">
          <div class="bottom-layout">
            <div class="lower-main">
              <div class="lower-card lower-card--stage">
                <div class="panel__header panel__header--compact">
                  <div>
                    <p class="panel__kicker">lower screen</p>
                    <h2 id="stage-title">First Bond Rite</h2>
                  </div>
                  <p id="stage-meta" class="panel__meta">Elder Mira presents the Beast Ledger path at the pavilion.</p>
                </div>
                <div id="starter-panel" class="starter-panel"></div>
                <div id="battle-panel" class="battle-panel"></div>
              </div>
              <div class="lower-card lower-card--journal">
                <div class="panel__header panel__header--compact">
                  <div>
                    <p class="panel__kicker">log</p>
                    <h2>Adventure Notes</h2>
                  </div>
                  <p id="journal-meta" class="panel__meta">Every road and trial updates the ledger.</p>
                </div>
                <ol id="log-list" class="log-list" aria-live="polite"></ol>
              </div>
            </div>

            <aside class="lower-sidebar">
              <div class="lower-nav" aria-label="Lower screen tabs">
                <button class="lower-nav__tab is-active" data-tab="menu" type="button">Menu</button>
                <button class="lower-nav__tab" data-tab="party" type="button">Party</button>
                <button class="lower-nav__tab" data-tab="bag" type="button">Bag</button>
                <button class="lower-nav__tab" data-tab="notes" type="button">Notes</button>
              </div>
              <div class="lower-card lower-card--party">
                <div class="panel__header panel__header--compact">
                  <div>
                    <p class="panel__kicker" id="lower-tab-kicker">menu</p>
                    <h2 id="lower-tab-title">Touch Menu</h2>
                  </div>
                  <p id="inventory-text" class="panel__meta">Spirit Salves 0, Jade Talismans 0, Binding Seals 0</p>
                </div>
                <div id="lower-tab-body" class="lower-tab-body"></div>
              </div>
            </aside>
          </div>
        </div>

        <div class="handheld__controls">
          <div class="dpad" aria-label="D-pad">
            <button id="move-up" class="dpad__button dpad__button--up" type="button">▲</button>
            <button id="move-left" class="dpad__button dpad__button--left" type="button">◀</button>
            <button id="move-right" class="dpad__button dpad__button--right" type="button">▶</button>
            <button id="move-down" class="dpad__button dpad__button--down" type="button">▼</button>
            <div class="dpad__core"></div>
          </div>

          <div class="center-controls">
            <div class="legend legend--compact">
              <span><i class="legend__swatch legend__swatch--wild"></i> Grove</span>
              <span><i class="legend__swatch legend__swatch--trainer"></i> Duel</span>
              <span><i class="legend__swatch legend__swatch--rival"></i> Rival</span>
              <span><i class="legend__swatch legend__swatch--gym"></i> Trial</span>
            </div>
            <p id="world-help" class="map-help map-help--compact">
              Use WASD or arrow keys to walk the roads of the Violet Sky Range.
            </p>
            <div class="center-controls__keys">
              <span>WASD Move</span>
              <span>J Confirm</span>
              <span>K Item</span>
              <span>U/I Moves</span>
            </div>
          </div>

          <div class="facepad" aria-label="Face buttons">
            <button id="face-y" class="facepad__button facepad__button--y" type="button">Y</button>
            <button id="face-x" class="facepad__button facepad__button--x" type="button">X</button>
            <button id="face-b" class="facepad__button facepad__button--b" type="button">B</button>
            <button id="face-a" class="facepad__button facepad__button--a" type="button">A</button>
          </div>
        </div>
      </section>
    </main>
  </div>
`;

const refs = {
  objectiveText: app.querySelector<HTMLElement>("#objective-text")!,
  storageStatus: app.querySelector<HTMLElement>("#storage-status")!,
  progressText: app.querySelector<HTMLElement>("#progress-text")!,
  regionText: app.querySelector<HTMLElement>("#region-text")!,
  locationText: app.querySelector<HTMLElement>("#location-text")!,
  worldCanvas: app.querySelector<HTMLElement>("#world-canvas")!,
  worldHelp: app.querySelector<HTMLElement>("#world-help")!,
  stageTitle: app.querySelector<HTMLElement>("#stage-title")!,
  stageMeta: app.querySelector<HTMLElement>("#stage-meta")!,
  starterPanel: app.querySelector<HTMLElement>("#starter-panel")!,
  battlePanel: app.querySelector<HTMLElement>("#battle-panel")!,
  partyList: app.querySelector<HTMLElement>("#party-list")!,
  reserveList: app.querySelector<HTMLElement>("#reserve-list")!,
  inventoryText: app.querySelector<HTMLElement>("#inventory-text")!,
  lowerTabKicker: app.querySelector<HTMLElement>("#lower-tab-kicker")!,
  lowerTabTitle: app.querySelector<HTMLElement>("#lower-tab-title")!,
  lowerTabBody: app.querySelector<HTMLElement>("#lower-tab-body")!,
  logList: app.querySelector<HTMLElement>("#log-list")!,
  journalMeta: app.querySelector<HTMLElement>("#journal-meta")!,
  newRunButton: app.querySelector<HTMLButtonElement>("#new-run-button")!,
  exportSaveButton: app.querySelector<HTMLButtonElement>("#export-save-button")!,
  importSaveButton: app.querySelector<HTMLButtonElement>("#import-save-button")!,
  importSaveInput: app.querySelector<HTMLInputElement>("#import-save-input")!,
  moveUp: app.querySelector<HTMLButtonElement>("#move-up")!,
  moveDown: app.querySelector<HTMLButtonElement>("#move-down")!,
  moveLeft: app.querySelector<HTMLButtonElement>("#move-left")!,
  moveRight: app.querySelector<HTMLButtonElement>("#move-right")!,
  faceA: app.querySelector<HTMLButtonElement>("#face-a")!,
  faceB: app.querySelector<HTMLButtonElement>("#face-b")!,
  faceX: app.querySelector<HTMLButtonElement>("#face-x")!,
  faceY: app.querySelector<HTMLButtonElement>("#face-y")!,
};

const engine = new GameEngine();
let regionView: PhaserRegionView | null = null;

try {
  regionView = new PhaserRegionView(refs.worldCanvas, {
    onTileClick: (x, y) => engine.moveToTile(x, y),
  });
} catch (error) {
  refs.worldCanvas.classList.add("world-canvas--fallback");
}

refs.moveUp.addEventListener("click", () => engine.moveBy(0, -1));
refs.moveDown.addEventListener("click", () => engine.moveBy(0, 1));
refs.moveLeft.addEventListener("click", () => engine.moveBy(-1, 0));
refs.moveRight.addEventListener("click", () => engine.moveBy(1, 0));
refs.faceA.addEventListener("click", () => triggerHandheldAction("a"));
refs.faceB.addEventListener("click", () => triggerHandheldAction("b"));
refs.faceX.addEventListener("click", () => triggerHandheldAction("x"));
refs.faceY.addEventListener("click", () => triggerHandheldAction("y"));
app.querySelectorAll<HTMLElement>("[data-tab]").forEach((button) => {
  button.addEventListener("click", () => {
    const nextTab = button.dataset.tab as typeof lowerScreenTab;
    lowerScreenTab = nextTab;
    render(engine.getState());
  });
});

refs.newRunButton.addEventListener("click", () => {
  if (!window.confirm("Start a fresh run? This replaces the current in-memory state.")) {
    return;
  }

  engine.resetRun();
});

refs.exportSaveButton.addEventListener("click", () => {
  const text = engine.exportSave();
  const saveBlob = new Blob([text], { type: "application/json" });
  const url = URL.createObjectURL(saveBlob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "skybound-violet-save.json";
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 500);
});

refs.importSaveButton.addEventListener("click", () => refs.importSaveInput.click());
refs.importSaveInput.addEventListener("change", async (event) => {
  const target = event.target as HTMLInputElement;
  const [file] = target.files || [];
  if (!file) {
    return;
  }

  const text = await file.text();
  engine.importSave(text);
  target.value = "";
});

refs.starterPanel.addEventListener("click", (event) => {
  const target = event.target as HTMLElement;
  const button = target.closest<HTMLElement>("[data-starter-id]");
  if (!button) {
    return;
  }

  engine.chooseStarter(button.dataset.starterId || "");
});

refs.battlePanel.addEventListener("click", (event) => {
  const target = event.target as HTMLElement;
  const moveButton = target.closest<HTMLElement>("[data-move-id]");
  if (moveButton) {
    engine.performMove(moveButton.dataset.moveId || "");
    return;
  }

  const actionButton = target.closest<HTMLElement>("[data-action]");
  if (!actionButton) {
    return;
  }

  const action = actionButton.dataset.action;
  if (action === "patch") {
    engine.usePatch();
  } else if (action === "spark") {
    engine.useSpark();
  } else if (action === "recruit") {
    engine.attemptRecruit();
  } else if (action === "continue-dialogue") {
    engine.advanceDialogue();
  }
});

refs.partyList.addEventListener("click", (event) => {
  const target = event.target as HTMLElement;
  const button = target.closest<HTMLElement>("[data-switch-id]");
  if (!button) {
    return;
  }

  engine.switchActiveCreature(button.dataset.switchId || "");
});

window.addEventListener("keydown", (event) => {
  const target = event.target as HTMLElement | null;
  if (target && /input|textarea|select/i.test(target.tagName)) {
    return;
  }

  const handheldActionKeys: Record<string, "a" | "b" | "x" | "y"> = {
    j: "a",
    k: "b",
    u: "x",
    i: "y",
  };

  const handheldAction = handheldActionKeys[event.key.toLowerCase()];
  if (handheldAction) {
    event.preventDefault();
    triggerHandheldAction(handheldAction);
    return;
  }

  const directions: Record<string, [number, number]> = {
    arrowup: [0, -1],
    w: [0, -1],
    arrowdown: [0, 1],
    s: [0, 1],
    arrowleft: [-1, 0],
    a: [-1, 0],
    arrowright: [1, 0],
    d: [1, 0],
  };

  const direction = directions[event.key.toLowerCase()];
  if (!direction) {
    return;
  }

  event.preventDefault();
  engine.moveBy(direction[0], direction[1]);
});

window.addEventListener("beforeunload", () => {
  regionView?.dispose();
});

engine.subscribe((state) => {
  render(state);
  regionView?.sync(state);
});

function render(state: GameState): void {
  refs.objectiveText.textContent = engine.getObjectiveText();
  refs.storageStatus.textContent =
    state.storageMode === "local"
      ? "Autosave live in this browser."
      : "Manual save mode. Export your run before closing.";
  refs.progressText.textContent = getProgressText(state);
  refs.regionText.textContent = engine.getRegionName();
  refs.locationText.textContent = engine.getLocationCopy();
  refs.inventoryText.textContent =
    `${ITEM_LABELS.patches} ${state.inventory.patches}, ` +
    `${ITEM_LABELS.sparks} ${state.inventory.sparks}, ` +
    `${ITEM_LABELS.anchors} ${state.inventory.anchors}`;
  refs.journalMeta.textContent = state.lastSavedAt
    ? `Last state update: ${new Date(state.lastSavedAt).toLocaleTimeString()}`
    : "No save written yet in this ascent.";
  refs.worldHelp.textContent = state.dialogue
    ? "Dialogue live on the lower screen. Press A or J to continue."
    : state.battle
      ? "Battle live. Use X/Y for techniques, B for salves, and the lower screen for full commands."
      : "Use the D-pad or WASD to explore. The lower screen handles dialogue, battles, and party info.";

  renderLowerTab(state);

  renderWorldFallback(state);
  renderStage(state);
  renderLog(state);
}

function renderWorldFallback(state: GameState): void {
  if (regionView) {
    return;
  }

  const currentTile = getTile(state.map.mapId, state.map.position.x, state.map.position.y);
  refs.worldCanvas.innerHTML = `
    <div class="world-fallback">
      <p class="world-fallback__eyebrow">phaser unavailable</p>
      <h3>Overworld fallback active</h3>
      <p>
        The Phaser canvas could not be created in this browser, so the ascent stays playable with movement controls and the live HUD.
      </p>
      <div class="world-fallback__grid">
        <div>
          <span>Region</span>
          <strong>${engine.getRegionName()}</strong>
        </div>
        <div>
          <span>Tile</span>
          <strong>${TILE_META[currentTile].label}</strong>
        </div>
        <div>
          <span>Position</span>
          <strong>${state.map.position.x}, ${state.map.position.y}</strong>
        </div>
        <div>
          <span>State</span>
          <strong>${state.dialogue ? "Dialogue" : state.battle ? "Battle" : "Exploration"}</strong>
        </div>
      </div>
    </div>
  `;
}

function triggerHandheldAction(action: "a" | "b" | "x" | "y"): void {
  const state = engine.getState();

  if (action === "a") {
    if (state.dialogue) {
      engine.advanceDialogue();
      return;
    }

    if (state.battle) {
      const active = state.party.find((creature) => creature.id === state.activeCreatureId) || null;
      const moveId = active?.moves[2] || active?.moves[0];
      if (moveId) {
        engine.performMove(moveId);
      }
    }
    return;
  }

  if (action === "b") {
    if (state.battle) {
      engine.usePatch();
    }
    return;
  }

  if (action === "x") {
    if (state.battle) {
      const active = state.party.find((creature) => creature.id === state.activeCreatureId) || null;
      if (active?.moves[0]) {
        engine.performMove(active.moves[0]);
      }
    }
    return;
  }

  if (state.battle) {
    const active = state.party.find((creature) => creature.id === state.activeCreatureId) || null;
    if (active?.moves[1]) {
      engine.performMove(active.moves[1]);
    }
  }
}

function renderStage(state: GameState): void {
  if (state.dialogue) {
    refs.stageTitle.textContent = state.dialogue.speaker;
    refs.stageMeta.textContent =
      state.storyStep === "ritual-intro"
        ? "The First Bond Rite gathers the whole hamlet."
        : state.storyStep === "rival-taunt"
          ? "Kael refuses to let you leave without a duel."
          : "The ascent pauses while the next step is explained.";
    refs.starterPanel.innerHTML = "";
    refs.battlePanel.innerHTML = renderDialogueCard(state.dialogue);
    return;
  }

  if (!state.starterChosen) {
    refs.stageTitle.textContent = "First Bond Rite";
    refs.stageMeta.textContent = "Choose the juvenile spirit beast that will carry your ascent.";
    refs.starterPanel.innerHTML = `
      <div class="empty-copy">
        Elder Mira warns that Kael will choose the counter-path. Pick the bond you want to cultivate.
      </div>
      <div class="starter-grid">
        ${STARTER_IDS.map((speciesId) => renderStarterCard(speciesId)).join("")}
      </div>
    `;
    refs.battlePanel.innerHTML = "";
    return;
  }

  refs.starterPanel.innerHTML = "";

  if (state.battle) {
    const active = state.party.find((creature) => creature.id === state.activeCreatureId) || null;
    refs.stageTitle.textContent = engine.getBattleStageTitle(state.battle.kind);
    refs.stageMeta.textContent = state.battle.intro;
    refs.battlePanel.innerHTML = renderBattleStage(state, active);
    return;
  }

  refs.stageTitle.textContent = state.completed ? "Summit Claimed" : "Campaign Summary";
  refs.stageMeta.textContent = state.completed
    ? "The mountain knows your path. Export your save or begin another ascent."
    : "Advance through the trial courts, break the Null Court, and climb toward the summit.";
  refs.battlePanel.innerHTML = renderSummaryStage(state);
}

function renderDialogueCard(dialogue: DialogueState): string {
  return `
    <section class="dialogue-card">
      <p class="dialogue-card__eyebrow">dialogue</p>
      <h3>${dialogue.speaker}</h3>
      <p class="dialogue-card__line">${dialogue.lines[dialogue.index]}</p>
      <button type="button" class="action-button dialogue-card__button" data-action="continue-dialogue">
        <span class="action-button__name">Continue</span>
        <span class="action-button__meta">Advance the scene.</span>
      </button>
    </section>
  `;
}

function renderStarterCard(speciesId: string): string {
  const creature = CREATURE_LIBRARY[speciesId];
  return `
    <article class="starter-card">
      <div class="starter-card__crest">${creature.mark}</div>
      <div>
        <h3>${creature.name}</h3>
        <p class="starter-card__type ${typeAccentClass(creature.type)}">${creature.type} path</p>
        <p>${creature.description}</p>
      </div>
      <button type="button" class="starter-card__button" data-starter-id="${speciesId}">
        Bond with ${creature.name}
      </button>
    </article>
  `;
}

function renderBattleStage(state: GameState, active: Creature | null): string {
  if (!state.battle) {
    return "";
  }

  const enemy = state.battle.enemy;

  return `
    <section class="battle-stage">
      <div class="battle-shell">
        ${renderBattleSide(active, "ally")}
        <div class="battle-rail">VS</div>
        ${renderBattleSide(enemy, "enemy")}
      </div>
      <p class="battle-note">${getBattleHint(state.battle.kind)}</p>
      <div class="moves-grid">
        ${active ? active.moves.map((moveId) => renderMoveButton(moveId)).join("") : ""}
      </div>
      <div class="utility-grid">
        <button type="button" class="action-button action-button--ghost" data-action="patch" ${state.inventory.patches < 1 ? "disabled" : ""}>
          <span class="action-button__name">${ITEM_LABELS.patches}</span>
          <span class="action-button__meta">Recover 20 HP. ${state.inventory.patches} left.</span>
        </button>
        <button type="button" class="action-button action-button--ghost" data-action="spark" ${state.inventory.sparks < 1 ? "disabled" : ""}>
          <span class="action-button__name">${ITEM_LABELS.sparks}</span>
          <span class="action-button__meta">Gain 12 shield. ${state.inventory.sparks} left.</span>
        </button>
        <button
          type="button"
          class="action-button action-button--ghost"
          data-action="recruit"
          ${(state.battle.kind !== "wild" || state.inventory.anchors < 1 || enemy.currentHp / enemy.maxHp > 0.4) ? "disabled" : ""}
        >
          <span class="action-button__name">${ITEM_LABELS.anchors}</span>
          <span class="action-button__meta">Bind below 40% HP. ${state.inventory.anchors} left.</span>
        </button>
      </div>
    </section>
  `;
}

function renderBattleSide(creature: Creature | null, side: "ally" | "enemy"): string {
  if (!creature) {
    return `<article class="battle-side"><p>No spirit beast ready.</p></article>`;
  }

  const hpPercent = percentage(creature.currentHp, creature.maxHp);
  const shieldPercent = percentage(creature.shield, 40);
  const heading = side === "enemy" && creature.eliteName ? creature.eliteName : creature.name;
  const copy =
    side === "enemy"
      ? creature.description
      : "Your active spirit beast. Use techniques below or switch in a bonded ally from the party bay.";

  return `
    <article class="battle-side">
      <div class="battle-side__top">
        <div>
          <h3 class="battle-side__title">${heading}</h3>
          <p class="battle-side__type ${typeAccentClass(creature.type)}">${creature.type} | Level ${creature.level}</p>
        </div>
        <div class="battle-side__crest">${creature.mark}</div>
      </div>
      <p class="battle-side__copy">${copy}</p>
      <div class="stat-row">
        <div class="stat-row__labels">
          <span>Vitality</span>
          <span>${creature.currentHp}/${creature.maxHp}</span>
        </div>
        <div class="bar"><span style="width:${hpPercent}%"></span></div>
      </div>
      <div class="stat-row">
        <div class="stat-row__labels">
          <span>Ward</span>
          <span>${creature.shield}</span>
        </div>
        <div class="bar bar--shield"><span style="width:${shieldPercent}%"></span></div>
      </div>
      <div class="creature-card__stats">
        <span>ATK ${creature.attack}</span>
        <span>RES ${creature.resilience}</span>
        <span>SPD ${creature.speed}</span>
      </div>
    </article>
  `;
}

function renderMoveButton(moveId: string): string {
  const moveData = MOVE_LIBRARY[moveId];
  const meta = moveData.power
    ? `Power ${moveData.power} | ${moveData.type}`
    : moveData.heal
      ? `Heal ${moveData.heal} | ${moveData.type}`
      : `Shield ${moveData.shield} | ${moveData.type}`;

  return `
    <button type="button" class="action-button" data-move-id="${moveId}">
      <span class="action-button__name">${moveData.name}</span>
      <span class="action-button__meta">${meta}</span>
    </button>
  `;
}

function renderSummaryStage(state: GameState): string {
  const active = state.party.find((creature) => creature.id === state.activeCreatureId) || null;
  const milestones = getSummaryMilestones(state);
  const currentTile = getTile(state.map.mapId, state.map.position.x, state.map.position.y);

  return `
    <section class="summary-card">
      <div class="summary-card__route">
        ${milestones
          .map(
            ({ label, value }) => `
              <div class="summary-pill">
                <strong>${label}</strong>
                <span>${value}</span>
              </div>
            `
          )
          .join("")}
      </div>
      <article class="stage-card">
        <div class="creature-card__head">
          <div>
            <h3>${active ? active.name : "No active spirit beast"}</h3>
            <p class="creature-card__type ${active ? typeAccentClass(active.type) : ""}">
              ${active ? `${active.type} path | Level ${active.level}` : "Choose a living bonded ally"}
            </p>
          </div>
          <div class="battle-side__crest">${active ? active.mark : "--"}</div>
        </div>
        <p>
          ${engine.getLocationCopy()}
        </p>
        <div class="creature-card__stats">
          <span>Tile: ${TILE_META[currentTile].label}</span>
          <span>XP to next level: ${active ? 12 + active.level * 6 - active.xp : 0}</span>
          <span>${state.completed ? "Summit claimed" : "Ascent active"}</span>
        </div>
      </article>
    </section>
  `;
}

function renderParty(state: GameState): string {
  return state.party.length
    ? state.party.map((creature) => renderPartyCard(creature, state)).join("")
    : `<div class="empty-copy">No spirit beasts yet. Complete the First Bond Rite to begin.</div>`;
}

function renderLowerTab(state: GameState): void {
  app.querySelectorAll<HTMLElement>("[data-tab]").forEach((button) => {
    button.classList.toggle("is-active", button.dataset.tab === lowerScreenTab);
  });

  if (lowerScreenTab === "party") {
    refs.lowerTabKicker.textContent = "party";
    refs.lowerTabTitle.textContent = "Spirit Beasts";
    refs.lowerTabBody.innerHTML = `
      <div class="party-list party-list--compact">${renderParty(state)}</div>
      <div class="reserve-block reserve-block--compact">
        <h3>Reserve</h3>
        <div class="reserve-list reserve-list--compact">
          ${state.reserve.length
            ? state.reserve.map((creature) => renderReserveCard(creature)).join("")
            : `<div class="empty-copy">No reserve beasts yet.</div>`}
        </div>
      </div>
    `;
    return;
  }

  if (lowerScreenTab === "bag") {
    refs.lowerTabKicker.textContent = "bag";
    refs.lowerTabTitle.textContent = "Supply Satchel";
    refs.lowerTabBody.innerHTML = `
      <div class="summary-card__route summary-card__route--compact">
        <div class="summary-pill">
          <strong>${ITEM_LABELS.patches}</strong>
          <span>${state.inventory.patches}</span>
        </div>
        <div class="summary-pill">
          <strong>${ITEM_LABELS.sparks}</strong>
          <span>${state.inventory.sparks}</span>
        </div>
        <div class="summary-pill">
          <strong>${ITEM_LABELS.anchors}</strong>
          <span>${state.inventory.anchors}</span>
        </div>
      </div>
      <p class="empty-copy">The satchel keeps healing salves, jade talismans, and binding seals ready on the lower screen.</p>
    `;
    return;
  }

  if (lowerScreenTab === "notes") {
    refs.lowerTabKicker.textContent = "notes";
    refs.lowerTabTitle.textContent = "Journey Notes";
    refs.lowerTabBody.innerHTML = `
      <ol class="log-list log-list--compact">${state.log.map((entry) => `<li>${entry}</li>`).join("")}</ol>
    `;
    return;
  }

  refs.lowerTabKicker.textContent = "menu";
  refs.lowerTabTitle.textContent = state.dialogue ? "Dialogue" : state.battle ? "Battle Menu" : "Touch Menu";
  refs.lowerTabBody.innerHTML = `
    <div class="summary-card__route summary-card__route--compact">
      ${getSummaryMilestones(state)
        .map(
          ({ label, value }) => `
            <div class="summary-pill">
              <strong>${label}</strong>
              <span>${value}</span>
            </div>
          `
        )
        .join("")}
    </div>
    <p class="empty-copy">
      ${state.dialogue
        ? "Press A or J to continue the current scene."
        : state.battle
          ? "Use A, B, X, and Y on the lower shell for fast battle actions, or tap the on-screen commands."
          : "Use the lower screen like a handheld menu: Party, Bag, and Notes stay one tap away while the top screen stays focused on the world."}
    </p>
  `;
}

function renderPartyCard(creature: Creature, state: GameState): string {
  const active = creature.id === state.activeCreatureId;
  const hpPercent = percentage(creature.currentHp, creature.maxHp);
  const shieldPercent = percentage(creature.shield, 40);

  return `
    <article class="creature-card ${active ? "creature-card--active" : ""}">
      <div class="creature-card__head">
        <div>
          <h3 class="creature-card__title">${creature.name}</h3>
          <p class="creature-card__type ${typeAccentClass(creature.type)}">${creature.type} | Level ${creature.level}</p>
        </div>
        <div class="creature-card__crest">${creature.mark}</div>
      </div>
      <div class="stat-row">
        <div class="stat-row__labels">
          <span>Vitality</span>
          <span>${creature.currentHp}/${creature.maxHp}</span>
        </div>
        <div class="bar"><span style="width:${hpPercent}%"></span></div>
      </div>
      <div class="stat-row">
        <div class="stat-row__labels">
          <span>Ward</span>
          <span>${creature.shield}</span>
        </div>
        <div class="bar bar--shield"><span style="width:${shieldPercent}%"></span></div>
      </div>
      <div class="creature-card__stats">
        <span>ATK ${creature.attack}</span>
        <span>RES ${creature.resilience}</span>
        <span>SPD ${creature.speed}</span>
      </div>
      <button
        type="button"
        class="switch-button starter-card__button"
        data-switch-id="${creature.id}"
        ${(active || creature.currentHp <= 0) ? "disabled" : ""}
      >
        ${state.battle ? `Switch to ${creature.name}` : `Lead with ${creature.name}`}
      </button>
    </article>
  `;
}

function renderReserveCard(creature: Creature): string {
  return `
    <article class="reserve-card">
      <strong>${creature.name}</strong>
      <div class="creature-card__stats">
        <span>${creature.type}</span>
        <span>Level ${creature.level}</span>
        <span>HP ${creature.currentHp}/${creature.maxHp}</span>
      </div>
    </article>
  `;
}

function renderLog(state: GameState): void {
  refs.logList.innerHTML = state.log.map((entry) => `<li>${entry}</li>`).join("");
}

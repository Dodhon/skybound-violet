const STORAGE_KEY = "skybound-violet-save-v1";
const SAVE_VERSION = 1;
const TEAM_LIMIT = 6;
const MAX_LOG = 12;

const MAP_ROWS = [
  "#########",
  "#S.g.c.B#",
  "#.##.#..#",
  "#g..h..g#",
  "#.#.##..#",
  "#c.g..B.#",
  "#..##.g.#",
  "#B..g..g#",
  "#########",
];

const TILE_META = {
  "#": { label: "Skyline wall", mark: "##", css: "wall" },
  ".": { label: "Open lane", mark: "RD", css: "road" },
  S: { label: "Academy gate", mark: "GT", css: "start" },
  g: { label: "Pulse patch", mark: "WL", css: "wild" },
  c: { label: "Supply cache", mark: "CX", css: "cache" },
  h: { label: "Skycamp", mark: "CP", css: "camp" },
  B: { label: "Warden gate", mark: "WN", css: "boss" },
};

const STARTER_IDS = ["cindrel", "mossling", "brinbyte"];

const MOVE_LIBRARY = {
  flareDash: {
    name: "Flare Dash",
    type: "Ember",
    power: 9,
    copy: "A fast heat burst down the runway.",
  },
  smokeVeil: {
    name: "Smoke Veil",
    type: "Aether",
    shield: 9,
    copy: "Layer a soot screen over the squad.",
  },
  cometNap: {
    name: "Comet Nap",
    type: "Aether",
    heal: 10,
    copy: "Reset your pulse and recover HP.",
  },
  vineSnap: {
    name: "Vine Snap",
    type: "Bloom",
    power: 8,
    copy: "Latch on and whip through the lane.",
  },
  rootCloak: {
    name: "Root Cloak",
    type: "Bloom",
    shield: 10,
    copy: "Grow a thick guard around the team.",
  },
  sapSip: {
    name: "Sap Sip",
    type: "Bloom",
    heal: 9,
    copy: "Recover by draining city dew.",
  },
  riptidePing: {
    name: "Riptide Ping",
    type: "Tide",
    power: 8,
    copy: "Drive a compressed wave into the target.",
  },
  mistScreen: {
    name: "Mist Screen",
    type: "Tide",
    shield: 9,
    copy: "Fold chilled vapor into a shield wall.",
  },
  tideMend: {
    name: "Tide Mend",
    type: "Tide",
    heal: 10,
    copy: "Patch the team with cold current light.",
  },
  voltBite: {
    name: "Volt Bite",
    type: "Volt",
    power: 9,
    copy: "Sharp static with a fast recoil bite.",
  },
  chargeNest: {
    name: "Charge Nest",
    type: "Volt",
    shield: 8,
    copy: "Store charge in a protective shell.",
  },
  ionBurst: {
    name: "Ion Burst",
    type: "Volt",
    power: 11,
    copy: "Unload a bright burst of street current.",
  },
  stoneArc: {
    name: "Stone Arc",
    type: "Stone",
    power: 10,
    copy: "Curve a slab of grit through the lane.",
  },
  gritGuard: {
    name: "Grit Guard",
    type: "Stone",
    shield: 11,
    copy: "Brace under a layered gravel barricade.",
  },
  dustHammer: {
    name: "Dust Hammer",
    type: "Stone",
    power: 12,
    copy: "A heavy downward strike from the rooftops.",
  },
  nightChime: {
    name: "Night Chime",
    type: "Aether",
    power: 9,
    copy: "A ghost-note pulse that cuts through noise.",
  },
  echoMend: {
    name: "Echo Mend",
    type: "Aether",
    heal: 8,
    copy: "Patch damage with a reflective pulse.",
  },
  petalKick: {
    name: "Petal Kick",
    type: "Bloom",
    power: 10,
    copy: "Spin into the target with leaf pressure.",
  },
  emberSpiral: {
    name: "Ember Spiral",
    type: "Ember",
    power: 11,
    copy: "Draw a hot spiral around the opponent.",
  },
  foamSlam: {
    name: "Foam Slam",
    type: "Tide",
    power: 11,
    copy: "Crash a dense slab of water forward.",
  },
};

const CREATURE_LIBRARY = {
  cindrel: {
    name: "Cindrel",
    mark: "CI",
    type: "Ember",
    description: "A runway fox that stores heat in its tail plume.",
    baseStats: { hp: 33, attack: 11, resilience: 5, speed: 8 },
    moves: ["flareDash", "smokeVeil", "cometNap"],
  },
  mossling: {
    name: "Mossling",
    mark: "MO",
    type: "Bloom",
    description: "A gentle rooftop grazer that grows ivy armor overnight.",
    baseStats: { hp: 37, attack: 9, resilience: 6, speed: 6 },
    moves: ["vineSnap", "rootCloak", "sapSip"],
  },
  brinbyte: {
    name: "Brinbyte",
    mark: "BR",
    type: "Tide",
    description: "A compact canal sprinter tuned to wet city air.",
    baseStats: { hp: 35, attack: 10, resilience: 5, speed: 8 },
    moves: ["riptidePing", "mistScreen", "tideMend"],
  },
  voltlet: {
    name: "Voltlet",
    mark: "VO",
    type: "Volt",
    description: "A neon wirebird that feeds off tram sparks.",
    baseStats: { hp: 31, attack: 10, resilience: 4, speed: 9 },
    moves: ["voltBite", "chargeNest", "ionBurst"],
  },
  pebblit: {
    name: "Pebblit",
    mark: "PE",
    type: "Stone",
    description: "A pocket-sized boulder beast that rolls through cargo bays.",
    baseStats: { hp: 39, attack: 9, resilience: 7, speed: 4 },
    moves: ["stoneArc", "gritGuard", "dustHammer"],
  },
  noctisk: {
    name: "Noctisk",
    mark: "NO",
    type: "Aether",
    description: "An echo ray that flickers between billboards after dark.",
    baseStats: { hp: 32, attack: 10, resilience: 5, speed: 7 },
    moves: ["nightChime", "smokeVeil", "echoMend"],
  },
  galeaf: {
    name: "Galeaf",
    mark: "GA",
    type: "Bloom",
    description: "A leaf-wing courier that skims the city wind tunnels.",
    baseStats: { hp: 34, attack: 10, resilience: 5, speed: 7 },
    moves: ["petalKick", "rootCloak", "sapSip"],
  },
  cinderail: {
    name: "Cinderail",
    mark: "CR",
    type: "Ember",
    description: "A platform racer that leaves sparks across steel rails.",
    baseStats: { hp: 35, attack: 12, resilience: 5, speed: 8 },
    moves: ["emberSpiral", "smokeVeil", "cometNap"],
  },
  breakwave: {
    name: "Breakwave",
    mark: "BW",
    type: "Tide",
    description: "A tide ram that shatters spray into heavy armor.",
    baseStats: { hp: 38, attack: 11, resilience: 6, speed: 6 },
    moves: ["foamSlam", "mistScreen", "tideMend"],
  },
  dynastone: {
    name: "Dynastone",
    mark: "DY",
    type: "Stone",
    description: "A terrace titan built from old rail pillars and dust.",
    baseStats: { hp: 42, attack: 12, resilience: 7, speed: 4 },
    moves: ["dustHammer", "gritGuard", "stoneArc"],
  },
};

const TYPE_ADVANTAGE = {
  Ember: { Bloom: 1.35, Tide: 0.8, Stone: 0.9, Volt: 1, Aether: 1 },
  Bloom: { Tide: 1.35, Ember: 0.8, Stone: 1.2, Volt: 0.9, Aether: 1 },
  Tide: { Ember: 1.35, Bloom: 0.8, Stone: 1, Volt: 0.78, Aether: 1 },
  Volt: { Tide: 1.35, Stone: 0.82, Ember: 1, Bloom: 1, Aether: 1.05 },
  Stone: { Volt: 1.35, Bloom: 0.85, Tide: 1, Ember: 1.1, Aether: 1 },
  Aether: { Ember: 1, Bloom: 1, Tide: 1, Volt: 1.08, Stone: 1.04 },
};

const WILD_TILE_DATA = {
  "3,1": { speciesId: "noctisk", level: 4, flavor: "A billboard shimmer bends into a living shape." },
  "1,3": { speciesId: "galeaf", level: 4, flavor: "A soft draft folds leaves into the lane." },
  "7,3": { speciesId: "voltlet", level: 5, flavor: "Static bounces off the tram cables overhead." },
  "3,5": { speciesId: "pebblit", level: 6, flavor: "Cargo dust jumps before the creature appears." },
  "6,6": { speciesId: "voltlet", level: 6, flavor: "The rail hum rises into a sharp electric whine." },
  "4,7": { speciesId: "breakwave", level: 7, flavor: "Canal spray rolls up the stairs like a warning." },
  "7,7": { speciesId: "cinderail", level: 7, flavor: "Heat flashes across the rooftop rail in pulses." },
};

const CACHE_TILE_DATA = {
  "5,1": {
    patches: 1,
    sparks: 1,
    anchors: 1,
    note: "You crack a station locker and pocket spare field gear.",
  },
  "1,5": {
    patches: 2,
    sparks: 0,
    anchors: 1,
    note: "Old academy stock still sits hidden behind the service stairs.",
  },
};

const BOSS_TILE_DATA = {
  "7,1": {
    title: "Warden Pyra",
    speciesId: "cinderail",
    level: 8,
    reward: { patches: 1, sparks: 1, anchors: 1 },
    note: "Pyra owns the east line and races every challenger at full heat.",
  },
  "6,5": {
    title: "Warden Morrow",
    speciesId: "breakwave",
    level: 9,
    reward: { patches: 1, sparks: 1, anchors: 1 },
    note: "Morrow floods the service deck and forces sloppy teams to break.",
  },
  "1,7": {
    title: "Warden Slate",
    speciesId: "dynastone",
    level: 11,
    reward: { patches: 1, sparks: 2, anchors: 1 },
    note: "Slate waits on the old loading roof for crews that survive the climb.",
  },
};

const ui = {};
let state = createFreshState();

document.addEventListener("DOMContentLoaded", boot);

function boot() {
  cacheElements();
  bindEvents();
  state = loadState();
  renderAll();
}

function cacheElements() {
  ui.objectiveText = document.getElementById("objective-text");
  ui.storageStatus = document.getElementById("storage-status");
  ui.progressText = document.getElementById("progress-text");
  ui.locationText = document.getElementById("location-text");
  ui.mapGrid = document.getElementById("map-grid");
  ui.stageTitle = document.getElementById("stage-title");
  ui.stageMeta = document.getElementById("stage-meta");
  ui.starterPanel = document.getElementById("starter-panel");
  ui.battlePanel = document.getElementById("battle-panel");
  ui.partyList = document.getElementById("party-list");
  ui.reserveList = document.getElementById("reserve-list");
  ui.inventoryText = document.getElementById("inventory-text");
  ui.logList = document.getElementById("log-list");
  ui.journalMeta = document.getElementById("journal-meta");
  ui.newRunButton = document.getElementById("new-run-button");
  ui.exportSaveButton = document.getElementById("export-save-button");
  ui.importSaveButton = document.getElementById("import-save-button");
  ui.importSaveInput = document.getElementById("import-save-input");
}

function bindEvents() {
  document.getElementById("move-up").addEventListener("click", () => attemptMove(0, -1));
  document.getElementById("move-down").addEventListener("click", () => attemptMove(0, 1));
  document.getElementById("move-left").addEventListener("click", () => attemptMove(-1, 0));
  document.getElementById("move-right").addEventListener("click", () => attemptMove(1, 0));

  ui.mapGrid.addEventListener("click", handleMapClick);
  ui.starterPanel.addEventListener("click", handleStarterClick);
  ui.battlePanel.addEventListener("click", handleBattlePanelClick);
  ui.partyList.addEventListener("click", handlePartyClick);

  ui.newRunButton.addEventListener("click", resetRun);
  ui.exportSaveButton.addEventListener("click", exportSave);
  ui.importSaveButton.addEventListener("click", () => ui.importSaveInput.click());
  ui.importSaveInput.addEventListener("change", importSave);

  window.addEventListener("keydown", handleKeydown);
}

function createFreshState() {
  return {
    version: SAVE_VERSION,
    sequence: 1,
    rngState: 842341,
    starterChosen: false,
    activeCreatureId: null,
    party: [],
    reserve: [],
    inventory: {
      patches: 3,
      sparks: 2,
      anchors: 3,
    },
    map: {
      position: { x: 1, y: 1 },
      cleared: {},
      visited: { "1,1": true },
    },
    bossesCleared: [],
    completed: false,
    battle: null,
    log: [
      "Boarding call accepted. Nimbus District is live, and the wardens own every route out.",
      "Pick one starter and clear three wardens before dawn hits the glass rails.",
    ],
    lastSavedAt: null,
    storageMode: detectStorageMode(),
  };
}

function detectStorageMode() {
  try {
    const probe = "__skybound_probe__";
    window.localStorage.setItem(probe, "1");
    window.localStorage.removeItem(probe);
    return "local";
  } catch (error) {
    return "manual";
  }
}

function loadState() {
  const base = createFreshState();

  if (base.storageMode !== "local") {
    return base;
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);

    if (!raw) {
      return base;
    }

    const parsed = JSON.parse(raw);
    return hydrateState(parsed, base.storageMode);
  } catch (error) {
    const fallback = createFreshState();
    fallback.storageMode = "manual";
    fallback.log.unshift("Autosave data was unreadable, so the run started fresh in manual-save mode.");
    return fallback;
  }
}

function hydrateState(rawState, storageMode) {
  const base = createFreshState();
  const nextState = {
    ...base,
    ...rawState,
    inventory: {
      ...base.inventory,
      ...((rawState && rawState.inventory) || {}),
    },
    map: {
      position: {
        ...base.map.position,
        ...(((rawState && rawState.map) || {}).position || {}),
      },
      cleared: { ...(((rawState && rawState.map) || {}).cleared || {}) },
      visited: {
        ...base.map.visited,
        ...((((rawState && rawState.map) || {}).visited) || {}),
      },
    },
    log: Array.isArray(rawState && rawState.log)
      ? rawState.log.slice(0, MAX_LOG)
      : base.log,
    bossesCleared: Array.isArray(rawState && rawState.bossesCleared)
      ? rawState.bossesCleared
      : [],
    party: Array.isArray(rawState && rawState.party) ? rawState.party : [],
    reserve: Array.isArray(rawState && rawState.reserve) ? rawState.reserve : [],
    storageMode,
  };

  nextState.party = nextState.party.map((creature) => normalizeCreature(creature)).filter(Boolean);
  nextState.reserve = nextState.reserve
    .map((creature) => normalizeCreature(creature))
    .filter(Boolean);

  if (nextState.battle && nextState.battle.enemy) {
    nextState.battle = {
      ...nextState.battle,
      enemy: normalizeCreature(nextState.battle.enemy),
    };
  } else {
    nextState.battle = null;
  }

  nextState.sequence = Math.max(rawState.sequence || 1, estimateNextSequence(nextState));
  nextState.activeCreatureId = chooseValidActiveId(nextState);
  nextState.map.position = sanitizePosition(nextState.map.position);
  nextState.completed = nextState.bossesCleared.length >= Object.keys(BOSS_TILE_DATA).length;

  if (!nextState.starterChosen && nextState.party.length > 0) {
    nextState.starterChosen = true;
  }

  return nextState;
}

function estimateNextSequence(nextState) {
  const allIds = [...nextState.party, ...nextState.reserve]
    .map((creature) => String(creature.id || ""))
    .map((id) => Number(id.replace("crew-", "")))
    .filter((value) => Number.isFinite(value));

  const maxId = allIds.length ? Math.max(...allIds) : 0;
  return maxId + 1;
}

function chooseValidActiveId(nextState) {
  if (nextState.party.some((creature) => creature.id === nextState.activeCreatureId && creature.currentHp > 0)) {
    return nextState.activeCreatureId;
  }

  const firstLiving = nextState.party.find((creature) => creature.currentHp > 0);
  return firstLiving ? firstLiving.id : null;
}

function sanitizePosition(position) {
  const x = Number.isInteger(position.x) ? position.x : 1;
  const y = Number.isInteger(position.y) ? position.y : 1;

  if (!isWalkable(x, y)) {
    return { x: 1, y: 1 };
  }

  return { x, y };
}

function normalizeCreature(rawCreature) {
  if (!rawCreature || !CREATURE_LIBRARY[rawCreature.speciesId]) {
    return null;
  }

  const creature = {
    id: rawCreature.id || `crew-${state.sequence++}`,
    speciesId: rawCreature.speciesId,
    level: Math.max(1, Number(rawCreature.level) || 1),
    xp: Math.max(0, Number(rawCreature.xp) || 0),
    currentHp: Number(rawCreature.currentHp),
    shield: Math.max(0, Number(rawCreature.shield) || 0),
    eliteName: rawCreature.eliteName || null,
    boss: Boolean(rawCreature.boss),
  };

  hydrateCreature(creature);
  creature.currentHp = Number.isFinite(rawCreature.currentHp)
    ? clamp(rawCreature.currentHp, 0, creature.maxHp)
    : creature.maxHp;

  return creature;
}

function hydrateCreature(creature) {
  const entry = CREATURE_LIBRARY[creature.speciesId];
  creature.name = entry.name;
  creature.mark = entry.mark;
  creature.type = entry.type;
  creature.description = entry.description;
  creature.moves = [...entry.moves];
  creature.maxHp = entry.baseStats.hp + creature.level * 4;
  creature.attack = entry.baseStats.attack + creature.level * 2;
  creature.resilience = entry.baseStats.resilience + Math.floor(creature.level / 2);
  creature.speed = entry.baseStats.speed + Math.floor(creature.level / 2);
}

function persistState() {
  state.lastSavedAt = new Date().toISOString();

  if (state.storageMode !== "local") {
    return;
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(buildSavePayload()));
  } catch (error) {
    state.storageMode = "manual";
    logMessage("Autosave fell back to manual mode. Export your run before closing the tab.");
  }
}

function buildSavePayload() {
  return {
    version: SAVE_VERSION,
    sequence: state.sequence,
    rngState: state.rngState,
    starterChosen: state.starterChosen,
    activeCreatureId: state.activeCreatureId,
    party: state.party,
    reserve: state.reserve,
    inventory: state.inventory,
    map: state.map,
    bossesCleared: state.bossesCleared,
    completed: state.completed,
    battle: state.battle,
    log: state.log,
    lastSavedAt: state.lastSavedAt,
  };
}

function exportSave() {
  const saveBlob = new Blob([JSON.stringify(buildSavePayload(), null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(saveBlob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "skybound-violet-save.json";
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 500);
  logMessage("Save exported. Keep the JSON file if you want an offline backup.");
  renderAll();
}

function importSave(event) {
  const [file] = event.target.files || [];

  if (!file) {
    return;
  }

  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result));
      state = hydrateState(parsed, state.storageMode);
      logMessage("Save imported. The crew is back on the route.");
      persistState();
      renderAll();
    } catch (error) {
      logMessage("Import failed. The file did not match the expected run format.");
      renderAll();
    } finally {
      ui.importSaveInput.value = "";
    }
  };
  reader.readAsText(file);
}

function resetRun() {
  if (!window.confirm("Start a fresh run? This replaces the current in-memory state.")) {
    return;
  }

  const storageMode = state.storageMode;
  state = createFreshState();
  state.storageMode = storageMode;

  if (storageMode === "local") {
    window.localStorage.removeItem(STORAGE_KEY);
  }

  persistState();
  renderAll();
}

function handleKeydown(event) {
  if (!state.starterChosen || state.battle) {
    return;
  }

  const target = event.target;
  if (target && /input|textarea|select/i.test(target.tagName)) {
    return;
  }

  const key = event.key.toLowerCase();
  const directionMap = {
    arrowup: [0, -1],
    w: [0, -1],
    arrowdown: [0, 1],
    s: [0, 1],
    arrowleft: [-1, 0],
    a: [-1, 0],
    arrowright: [1, 0],
    d: [1, 0],
  };

  if (!directionMap[key]) {
    return;
  }

  event.preventDefault();
  const [dx, dy] = directionMap[key];
  attemptMove(dx, dy);
}

function handleMapClick(event) {
  const tile = event.target.closest("[data-tile-x]");

  if (!tile) {
    return;
  }

  const x = Number(tile.dataset.tileX);
  const y = Number(tile.dataset.tileY);
  const distance = Math.abs(x - state.map.position.x) + Math.abs(y - state.map.position.y);

  if (distance === 0) {
    renderAll();
    return;
  }

  if (distance !== 1) {
    return;
  }

  attemptMove(x - state.map.position.x, y - state.map.position.y);
}

function handleStarterClick(event) {
  const button = event.target.closest("[data-starter-id]");

  if (!button || state.starterChosen) {
    return;
  }

  chooseStarter(button.dataset.starterId);
}

function handleBattlePanelClick(event) {
  const moveButton = event.target.closest("[data-move-id]");
  if (moveButton) {
    performMove(moveButton.dataset.moveId);
    return;
  }

  const actionButton = event.target.closest("[data-action]");
  if (!actionButton) {
    return;
  }

  const action = actionButton.dataset.action;

  if (action === "patch") {
    usePatch();
  } else if (action === "spark") {
    useSpark();
  } else if (action === "recruit") {
    attemptRecruit();
  }
}

function handlePartyClick(event) {
  const button = event.target.closest("[data-switch-id]");

  if (!button) {
    return;
  }

  switchActiveCreature(button.dataset.switchId);
}

function chooseStarter(speciesId) {
  const starter = spawnCreature(speciesId, 6);
  state.starterChosen = true;
  state.party = [starter];
  state.reserve = [];
  state.activeCreatureId = starter.id;
  state.map.position = { x: 1, y: 1 };
  state.map.visited = { "1,1": true };
  state.map.cleared = {};
  state.bossesCleared = [];
  state.completed = false;
  state.log = [];
  logMessage(`${starter.name} takes the lead. Nimbus District opens in every direction at once.`);
  logMessage("Wardens remain: Pyra on the east line, Morrow mid-deck, and Slate on the south roof.");
  persistState();
  renderAll();
}

function spawnCreature(speciesId, level, options = {}) {
  const creature = {
    id: `crew-${state.sequence++}`,
    speciesId,
    level,
    xp: options.xp || 0,
    currentHp: 0,
    shield: options.shield || 0,
    eliteName: options.eliteName || null,
    boss: Boolean(options.boss),
  };

  hydrateCreature(creature);
  creature.currentHp = options.currentHp != null ? clamp(options.currentHp, 0, creature.maxHp) : creature.maxHp;
  return creature;
}

function attemptMove(dx, dy) {
  if (!state.starterChosen || state.battle || state.completed) {
    return;
  }

  const nextX = state.map.position.x + dx;
  const nextY = state.map.position.y + dy;

  if (!isWalkable(nextX, nextY)) {
    return;
  }

  state.map.position = { x: nextX, y: nextY };
  state.map.visited[coordinateKey(nextX, nextY)] = true;

  resolveTileEvent();
  persistState();
  renderAll();
}

function resolveTileEvent() {
  const tileKey = coordinateKey(state.map.position.x, state.map.position.y);
  const tile = getTile(state.map.position.x, state.map.position.y);

  if (tile === "g" && !state.map.cleared[tileKey]) {
    const encounter = WILD_TILE_DATA[tileKey];
    startBattle({
      kind: "wild",
      tileKey,
      enemy: spawnCreature(encounter.speciesId, encounter.level),
      intro: encounter.flavor,
    });
    return;
  }

  if (tile === "c" && !state.map.cleared[tileKey]) {
    const reward = CACHE_TILE_DATA[tileKey];
    grantSupplies(reward);
    state.map.cleared[tileKey] = true;
    logMessage(reward.note);
    return;
  }

  if (tile === "h") {
    healPartyAtCamp();
    return;
  }

  if (tile === "B" && !state.map.cleared[tileKey]) {
    const boss = BOSS_TILE_DATA[tileKey];
    startBattle({
      kind: "boss",
      tileKey,
      enemy: spawnCreature(boss.speciesId, boss.level, {
        boss: true,
        eliteName: boss.title,
      }),
      intro: boss.note,
    });
    return;
  }

  if (tile === "g" && state.map.cleared[tileKey]) {
    logMessage("This pulse patch is quiet now. Only the tram cables still hiss overhead.");
  } else if (tile === "B" && state.map.cleared[tileKey]) {
    logMessage("This warden gate is clear. The lane ahead finally stays open.");
  }
}

function healPartyAtCamp() {
  state.party.forEach((creature) => {
    creature.currentHp = creature.maxHp;
    creature.shield = 0;
  });
  logMessage("Skycamp reset complete. Every creature is patched back to full.");
}

function startBattle(payload) {
  ensureLivingActive();

  if (!getActiveCreature()) {
    recoverFromFullPartyDefeat();
  }

  state.battle = {
    kind: payload.kind,
    tileKey: payload.tileKey,
    enemy: payload.enemy,
    intro: payload.intro,
    turn: 1,
  };

  const enemyName = getCreatureDisplayName(payload.enemy);
  logMessage(payload.kind === "boss" ? `${enemyName} drops into the lane. Warden fight live.` : `${enemyName} intercepts the route.`);
}

function performMove(moveId) {
  if (!state.battle) {
    return;
  }

  const active = getActiveCreature();
  const enemy = state.battle.enemy;
  const move = MOVE_LIBRARY[moveId];

  if (!active || !enemy || !move) {
    return;
  }

  resolveMove(active, enemy, move, true);
  if (enemy.currentHp <= 0) {
    finishBattle("win");
    return;
  }

  if (state.battle) {
    enemyTurn();
  }

  if (state.battle) {
    state.battle.turn += 1;
  }

  persistState();
  renderAll();
}

function resolveMove(actor, target, move, playerOwned) {
  if (move.power) {
    const multiplier = getTypeMultiplier(move.type, target.type);
    const raw = actor.attack + move.power + Math.floor(actor.level / 2) - target.resilience;
    let damage = Math.max(4, Math.round(raw * multiplier));

    if (!playerOwned) {
      damage = Math.max(3, Math.round(damage * (actor.boss ? 0.72 : 0.84)));
    }

    const result = applyDamage(target, damage);
    const effectiveness = multiplier > 1.15 ? " Super effective." : multiplier < 0.9 ? " Glancing hit." : "";

    logMessage(
      `${getCreatureDisplayName(actor)} used ${move.name} for ${result.damage} damage.${effectiveness}`
    );
  }

  if (move.heal) {
    const before = actor.currentHp;
    actor.currentHp = Math.min(actor.maxHp, actor.currentHp + move.heal + Math.floor(actor.level / 3));
    logMessage(
      `${getCreatureDisplayName(actor)} used ${move.name} and recovered ${actor.currentHp - before} HP.`
    );
  }

  if (move.shield) {
    actor.shield = Math.min(40, actor.shield + move.shield + Math.floor(actor.level / 4));
    logMessage(`${getCreatureDisplayName(actor)} used ${move.name} and raised shield to ${actor.shield}.`);
  }

  if (playerOwned) {
    ensureBattleState();
  } else {
    ensureLivingActive();
  }
}

function enemyTurn() {
  if (!state.battle) {
    return;
  }

  const active = getActiveCreature();
  const enemy = state.battle.enemy;

  if (!active || active.currentHp <= 0) {
    if (!ensureLivingActive()) {
      recoverFromFullPartyDefeat();
      return;
    }
  }

  const actingTarget = getActiveCreature();
  const move = chooseEnemyMove(enemy);
  resolveMove(enemy, actingTarget, move, false);

  if (actingTarget.currentHp <= 0) {
    logMessage(`${getCreatureDisplayName(actingTarget)} dropped out of the lane.`);

    if (!ensureLivingActive()) {
      recoverFromFullPartyDefeat();
      return;
    }

    logMessage(`${getCreatureDisplayName(getActiveCreature())} jumps in before the route collapses.`);
  }
}

function chooseEnemyMove(enemy) {
  const moveIds = enemy.moves;
  const healMove = moveIds.map((id) => MOVE_LIBRARY[id]).find((move) => move.heal);
  const shieldMove = moveIds.map((id) => MOVE_LIBRARY[id]).find((move) => move.shield);
  const attackMoves = moveIds
    .map((id) => MOVE_LIBRARY[id])
    .filter((move) => move.power)
    .sort((left, right) => right.power - left.power);

  const hpRatio = enemy.currentHp / enemy.maxHp;

  if (healMove && hpRatio < 0.28 && nextRoll() > 0.82) {
    return healMove;
  }

  if (shieldMove && hpRatio < 0.75 && enemy.shield < 6 && nextRoll() > 0.84) {
    return shieldMove;
  }

  return attackMoves[0] || MOVE_LIBRARY[moveIds[0]];
}

function usePatch() {
  if (!state.battle || state.inventory.patches < 1) {
    return;
  }

  const active = getActiveCreature();
  if (!active) {
    return;
  }

  state.inventory.patches -= 1;
  const before = active.currentHp;
  active.currentHp = Math.min(active.maxHp, active.currentHp + 20);
  logMessage(`${getCreatureDisplayName(active)} takes a field patch and recovers ${active.currentHp - before} HP.`);
  enemyTurn();

  if (state.battle) {
    state.battle.turn += 1;
  }

  persistState();
  renderAll();
}

function useSpark() {
  if (!state.battle || state.inventory.sparks < 1) {
    return;
  }

  const active = getActiveCreature();
  if (!active) {
    return;
  }

  state.inventory.sparks -= 1;
  active.shield = Math.min(40, active.shield + 12);
  logMessage(`${getCreatureDisplayName(active)} snaps a spark canister and pushes shield to ${active.shield}.`);
  enemyTurn();

  if (state.battle) {
    state.battle.turn += 1;
  }

  persistState();
  renderAll();
}

function attemptRecruit() {
  if (!state.battle || state.battle.kind !== "wild" || state.inventory.anchors < 1) {
    return;
  }

  const enemy = state.battle.enemy;
  const hpRatio = enemy.currentHp / enemy.maxHp;

  if (hpRatio > 0.4) {
    logMessage("Anchor lock is unstable. Drop the target below 40 percent HP first.");
    renderAll();
    return;
  }

  state.inventory.anchors -= 1;

  const recruit = spawnCreature(enemy.speciesId, enemy.level, {
    currentHp: Math.max(6, Math.round(enemy.maxHp * 0.7)),
  });

  addCreatureToRoster(recruit);
  state.map.cleared[state.battle.tileKey] = true;
  gainXp(getActiveCreature(), 8, true);
  grantRouteRecovery(10, 5);
  logMessage(`${recruit.name} syncs with your crew and joins the manifest.`);
  state.battle = null;

  persistState();
  renderAll();
}

function finishBattle(result) {
  if (!state.battle) {
    return;
  }

  const active = getActiveCreature();
  const tileKey = state.battle.tileKey;
  const battleKind = state.battle.kind;

  state.map.cleared[tileKey] = true;

  if (battleKind === "boss") {
    const bossData = BOSS_TILE_DATA[tileKey];
    if (!state.bossesCleared.includes(tileKey)) {
      state.bossesCleared.push(tileKey);
    }
    grantSupplies(bossData.reward);
    logMessage(`${bossData.title} folds. That lane is permanently open.`);
  } else if (result === "win") {
    const dropRoll = nextRoll();
    if (dropRoll > 0.7) {
      state.inventory.patches += 1;
      logMessage("You scoop a spare patch off the route after the clash.");
    }
  }

  if (active) {
    gainXp(active, battleKind === "boss" ? 16 : 10, true);
  }

  state.party
    .filter((creature) => creature.id !== (active && active.id) && creature.currentHp > 0)
    .forEach((creature) => gainXp(creature, battleKind === "boss" ? 6 : 4, true));

  grantRouteRecovery(battleKind === "boss" ? 14 : 8, battleKind === "boss" ? 8 : 4);

  if (battleKind === "boss" && state.bossesCleared.length >= Object.keys(BOSS_TILE_DATA).length) {
    state.completed = true;
    logMessage("All wardens cleared. Dawn hits the rails, and Nimbus District finally lets you pass.");
  }

  state.battle = null;
  persistState();
  renderAll();
}

function addCreatureToRoster(creature) {
  if (state.party.length < TEAM_LIMIT) {
    state.party.push(creature);
  } else {
    state.reserve.push(creature);
  }
}

function grantRouteRecovery(healAmount, shieldAmount) {
  state.party
    .filter((creature) => creature.currentHp > 0)
    .forEach((creature) => {
      creature.currentHp = Math.min(creature.maxHp, creature.currentHp + healAmount);
      creature.shield = Math.min(40, creature.shield + shieldAmount);
    });
}

function gainXp(creature, amount, quiet) {
  if (!creature) {
    return;
  }

  creature.xp += amount;
  let leveled = false;

  while (creature.xp >= xpThreshold(creature.level)) {
    creature.xp -= xpThreshold(creature.level);
    creature.level += 1;
    hydrateCreature(creature);
    creature.currentHp = creature.maxHp;
    creature.shield = 0;
    leveled = true;
  }

  if (!quiet) {
    logMessage(`${getCreatureDisplayName(creature)} banked ${amount} XP.`);
  } else if (leveled) {
    logMessage(`${getCreatureDisplayName(creature)} hit level ${creature.level} and fully reset HP.`);
  }
}

function xpThreshold(level) {
  return 12 + level * 6;
}

function switchActiveCreature(creatureId) {
  const nextCreature = state.party.find((creature) => creature.id === creatureId && creature.currentHp > 0);

  if (!nextCreature || nextCreature.id === state.activeCreatureId) {
    return;
  }

  state.activeCreatureId = nextCreature.id;
  logMessage(`${getCreatureDisplayName(nextCreature)} takes point.`);

  if (state.battle) {
    enemyTurn();
    if (state.battle) {
      state.battle.turn += 1;
    }
  }

  persistState();
  renderAll();
}

function recoverFromFullPartyDefeat() {
  state.battle = null;
  state.map.position = { x: 1, y: 1 };
  state.party.forEach((creature) => {
    creature.currentHp = Math.max(8, Math.round(creature.maxHp * 0.65));
    creature.shield = 0;
  });
  state.activeCreatureId = chooseValidActiveId(state);
  logMessage("The crew blacks out and gets dragged back to the academy gate. The route still stands.");
  persistState();
  renderAll();
}

function ensureLivingActive() {
  const current = state.party.find((creature) => creature.id === state.activeCreatureId && creature.currentHp > 0);
  if (current) {
    return current;
  }

  const next = state.party.find((creature) => creature.currentHp > 0);
  state.activeCreatureId = next ? next.id : null;
  return next || null;
}

function ensureBattleState() {
  if (!state.battle) {
    return;
  }

  state.battle.enemy.currentHp = clamp(state.battle.enemy.currentHp, 0, state.battle.enemy.maxHp);
}

function getActiveCreature() {
  return ensureLivingActive();
}

function applyDamage(target, amount) {
  const absorbed = Math.min(target.shield, amount);
  target.shield -= absorbed;
  const damage = amount - absorbed;
  target.currentHp = Math.max(0, target.currentHp - damage);
  return { damage, absorbed };
}

function grantSupplies(reward) {
  state.inventory.patches += reward.patches || 0;
  state.inventory.sparks += reward.sparks || 0;
  state.inventory.anchors += reward.anchors || 0;
}

function getTypeMultiplier(attackType, defendType) {
  return ((TYPE_ADVANTAGE[attackType] || {})[defendType]) || 1;
}

function nextRoll() {
  state.rngState = (state.rngState * 1664525 + 1013904223) % 4294967296;
  return state.rngState / 4294967296;
}

function getTile(x, y) {
  return MAP_ROWS[y][x];
}

function isWalkable(x, y) {
  return MAP_ROWS[y] && MAP_ROWS[y][x] && MAP_ROWS[y][x] !== "#";
}

function coordinateKey(x, y) {
  return `${x},${y}`;
}

function logMessage(message) {
  state.log.unshift(message);
  state.log = state.log.slice(0, MAX_LOG);
}

function renderAll() {
  renderHeader();
  renderMap();
  renderStage();
  renderParty();
  renderLog();
}

function renderHeader() {
  ui.objectiveText.textContent = getObjectiveText();
  ui.storageStatus.textContent =
    state.storageMode === "local"
      ? "Autosave live in this browser."
      : "Manual save mode. Export your run before closing.";
  ui.progressText.textContent = `${state.bossesCleared.length} / ${Object.keys(BOSS_TILE_DATA).length} wardens cleared`;
  ui.locationText.textContent = getLocationCopy();
  ui.inventoryText.textContent = `Patches ${state.inventory.patches}, Sparks ${state.inventory.sparks}, Anchors ${state.inventory.anchors}`;
  ui.journalMeta.textContent = state.lastSavedAt
    ? `Last state update: ${new Date(state.lastSavedAt).toLocaleTimeString()}`
    : "No save written yet in this run.";
}

function renderMap() {
  const currentX = state.map.position.x;
  const currentY = state.map.position.y;

  ui.mapGrid.innerHTML = MAP_ROWS.map((row, y) =>
    row
      .split("")
      .map((cell, x) => {
        const meta = TILE_META[cell];
        const tileKey = coordinateKey(x, y);
        const reachable = Math.abs(currentX - x) + Math.abs(currentY - y) === 1;
        const current = currentX === x && currentY === y;
        const cleared = state.map.cleared[tileKey] && (cell === "g" || cell === "B" || cell === "c");
        const classes = [
          "tile",
          `tile--${meta.css}`,
          reachable ? "tile--reachable" : "",
          current ? "tile--current" : "",
          cleared ? "tile--cleared" : "",
        ]
          .filter(Boolean)
          .join(" ");

        const disabled = cell === "#" || (!reachable && !current);
        return `
          <button
            type="button"
            class="${classes}"
            data-tile-x="${x}"
            data-tile-y="${y}"
            ${disabled ? "disabled" : ""}
            aria-label="${meta.label}"
          >
            <span class="tile__mark">${meta.mark}</span>
            <span class="tile__label">${current ? "Here" : meta.label}</span>
          </button>
        `;
      })
      .join("")
  ).join("");
}

function renderStage() {
  if (!state.starterChosen) {
    ui.stageTitle.textContent = "Starter Selection";
    ui.stageMeta.textContent = "Pick the first creature on your boarding card.";
    ui.starterPanel.innerHTML = `
      <div class="empty-copy">
        Each starter covers a different route: Ember pressures Bloom, Bloom outlasts Tide, and Tide cools Ember.
      </div>
      <div class="starter-grid">
        ${STARTER_IDS.map(renderStarterCard).join("")}
      </div>
    `;
    ui.battlePanel.innerHTML = "";
    return;
  }

  ui.starterPanel.innerHTML = "";

  if (state.battle) {
    const active = getActiveCreature();
    const enemy = state.battle.enemy;
    ui.stageTitle.textContent = state.battle.kind === "boss" ? "Warden Clash" : "Live Encounter";
    ui.stageMeta.textContent = state.battle.intro;
    ui.battlePanel.innerHTML = renderBattleStage(active, enemy);
    return;
  }

  ui.stageTitle.textContent = state.completed ? "District Cleared" : "Night Route Overview";
  ui.stageMeta.textContent = state.completed
    ? "Every lane is open. Export the run or start over with a different starter."
    : "Move through Nimbus District and clear every remaining warden gate.";
  ui.battlePanel.innerHTML = renderSummaryStage();
}

function renderStarterCard(speciesId) {
  const creature = CREATURE_LIBRARY[speciesId];
  return `
    <article class="starter-card">
      <div class="starter-card__crest">${creature.mark}</div>
      <div>
        <h3>${creature.name}</h3>
        <p class="starter-card__type ${typeAccentClass(creature.type)}">${creature.type} route</p>
        <p>${creature.description}</p>
      </div>
      <button type="button" class="starter-card__button" data-starter-id="${speciesId}">
        Choose ${creature.name}
      </button>
    </article>
  `;
}

function renderBattleStage(active, enemy) {
  return `
    <section class="battle-stage">
      <div class="battle-shell">
        ${renderBattleSide(active, "ally")}
        <div class="battle-rail">VS</div>
        ${renderBattleSide(enemy, "enemy")}
      </div>
      <p class="battle-note">
        Recruit is guaranteed below 40% HP if you still have an Anchor. Switching, patches, and sparks all cost the enemy a free response.
      </p>
      <div class="moves-grid">
        ${active.moves.map((moveId) => renderMoveButton(moveId)).join("")}
      </div>
      <div class="utility-grid">
        <button type="button" class="action-button action-button--ghost" data-action="patch" ${state.inventory.patches < 1 ? "disabled" : ""}>
          <span class="action-button__name">Field Patch</span>
          <span class="action-button__meta">Heal 16 HP. ${state.inventory.patches} left.</span>
        </button>
        <button type="button" class="action-button action-button--ghost" data-action="spark" ${state.inventory.sparks < 1 ? "disabled" : ""}>
          <span class="action-button__name">Spark Canister</span>
          <span class="action-button__meta">Gain 12 shield. ${state.inventory.sparks} left.</span>
        </button>
        <button
          type="button"
          class="action-button action-button--ghost"
          data-action="recruit"
          ${(state.battle.kind !== "wild" || state.inventory.anchors < 1 || enemy.currentHp / enemy.maxHp > 0.4) ? "disabled" : ""}
        >
          <span class="action-button__name">Anchor Lock</span>
          <span class="action-button__meta">Recruit below 40% HP. ${state.inventory.anchors} left.</span>
        </button>
      </div>
    </section>
  `;
}

function renderBattleSide(creature, side) {
  if (!creature) {
    return `<div class="battle-side"><p>No creature ready.</p></div>`;
  }

  const hpPercent = percentage(creature.currentHp, creature.maxHp);
  const shieldPercent = percentage(creature.shield, 40);
  const heading = side === "enemy" && creature.eliteName ? creature.eliteName : creature.name;
  const copy =
    side === "enemy"
      ? creature.description
      : "Your active creature. Use move buttons below or swap from the squad bay.";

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
          <span>HP</span>
          <span>${creature.currentHp} / ${creature.maxHp}</span>
        </div>
        <div class="bar"><span style="width: ${hpPercent}%"></span></div>
      </div>
      <div class="stat-row">
        <div class="stat-row__labels">
          <span>Shield</span>
          <span>${creature.shield}</span>
        </div>
        <div class="bar bar--shield"><span style="width: ${shieldPercent}%"></span></div>
      </div>
      <div class="creature-card__stats">
        <span>ATK ${creature.attack}</span>
        <span>RES ${creature.resilience}</span>
        <span>SPD ${creature.speed}</span>
      </div>
    </article>
  `;
}

function renderMoveButton(moveId) {
  const move = MOVE_LIBRARY[moveId];
  const meta = move.power
    ? `Power ${move.power} | ${move.type}`
    : move.heal
      ? `Heal ${move.heal} | ${move.type}`
      : `Shield ${move.shield} | ${move.type}`;

  return `
    <button type="button" class="action-button" data-move-id="${moveId}">
      <span class="action-button__name">${move.name}</span>
      <span class="action-button__meta">${meta}</span>
    </button>
  `;
}

function renderSummaryStage() {
  const active = getActiveCreature();
  const remainingBosses = Object.entries(BOSS_TILE_DATA)
    .map(([tileKey, boss]) => ({ tileKey, boss, cleared: state.bossesCleared.includes(tileKey) }));
  const currentTile = getTile(state.map.position.x, state.map.position.y);
  const tileMeta = TILE_META[currentTile];

  return `
    <section class="summary-card">
      <div class="summary-card__route">
        ${remainingBosses
          .map(
            ({ tileKey, boss, cleared }) => `
              <div class="summary-pill">
                <strong>${boss.title}</strong>
                <span>${cleared ? "Lane open" : `Gate ${tileKey}`}</span>
              </div>
            `
          )
          .join("")}
      </div>
      <article class="stage-card">
        <div class="creature-card__head">
          <div>
            <h3>${active ? active.name : "No active creature"}</h3>
            <p class="creature-card__type ${active ? typeAccentClass(active.type) : ""}">
              ${active ? `${active.type} lead | Level ${active.level}` : "Choose a living creature"}
            </p>
          </div>
          <div class="battle-side__crest">${active ? active.mark : "--"}</div>
        </div>
        <p>Current sector: ${tileMeta.label}. ${getLocationCopy()}</p>
        <div class="creature-card__stats">
          <span>XP to next level: ${active ? xpThreshold(active.level) - active.xp : 0}</span>
          <span>Route anchors: ${state.inventory.anchors}</span>
          <span>${state.completed ? "Run complete" : "Keep moving"}</span>
        </div>
      </article>
    </section>
  `;
}

function renderParty() {
  ui.partyList.innerHTML = state.party.length
    ? state.party.map((creature) => renderPartyCard(creature)).join("")
    : `<div class="empty-copy">No crew yet. Choose a starter to begin the run.</div>`;

  ui.reserveList.innerHTML = state.reserve.length
    ? state.reserve.map((creature) => renderReserveCard(creature)).join("")
    : `<div class="empty-copy">No overflow recruits. Your main crew still has room.</div>`;
}

function renderPartyCard(creature) {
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
          <span>HP</span>
          <span>${creature.currentHp} / ${creature.maxHp}</span>
        </div>
        <div class="bar"><span style="width: ${hpPercent}%"></span></div>
      </div>
      <div class="stat-row">
        <div class="stat-row__labels">
          <span>Shield</span>
          <span>${creature.shield}</span>
        </div>
        <div class="bar bar--shield"><span style="width: ${shieldPercent}%"></span></div>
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

function renderReserveCard(creature) {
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

function renderLog() {
  ui.logList.innerHTML = state.log.map((entry) => `<li>${entry}</li>`).join("");
}

function getObjectiveText() {
  if (!state.starterChosen) {
    return "Choose your starter.";
  }

  if (state.completed) {
    return "All wardens cleared. Export the run or start a new one.";
  }

  if (state.battle) {
    return state.battle.kind === "boss"
      ? `Beat ${getCreatureDisplayName(state.battle.enemy)} and hold the lane.`
      : `Survive the encounter or recruit ${state.battle.enemy.name}.`;
  }

  const remaining = Object.entries(BOSS_TILE_DATA)
    .filter(([tileKey]) => !state.bossesCleared.includes(tileKey))
    .map(([, boss]) => boss.title)
    .join(", ");

  return `Clear the remaining wardens: ${remaining}.`;
}

function getLocationCopy() {
  const tileKey = coordinateKey(state.map.position.x, state.map.position.y);
  const tile = getTile(state.map.position.x, state.map.position.y);
  const meta = TILE_META[tile];

  if (tile === "g" && !state.map.cleared[tileKey]) {
    const encounter = WILD_TILE_DATA[tileKey];
    return `${meta.label}. ${CREATURE_LIBRARY[encounter.speciesId].name} activity reads high here.`;
  }

  if (tile === "B" && !state.map.cleared[tileKey]) {
    const boss = BOSS_TILE_DATA[tileKey];
    return `${meta.label}. ${boss.title} controls this sector.`;
  }

  if (tile === "c" && !state.map.cleared[tileKey]) {
    return `${meta.label}. Unopened gear crate on site.`;
  }

  if (tile === "h") {
    return `${meta.label}. Emergency repair lights are still live.`;
  }

  return `${meta.label}. ${state.map.visited[tileKey] ? "You have already checked this lane." : "Unfamiliar route ahead."}`;
}

function getCreatureDisplayName(creature) {
  return creature.eliteName || creature.name;
}

function typeAccentClass(type) {
  if (type === "Ember") {
    return "accent-ember";
  }

  if (type === "Tide") {
    return "accent-sky";
  }

  if (type === "Bloom") {
    return "accent-lime";
  }

  if (type === "Volt" || type === "Aether") {
    return "accent-violet";
  }

  return "";
}

function percentage(value, max) {
  if (!max) {
    return 0;
  }

  return clamp(Math.round((value / max) * 100), 0, 100);
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

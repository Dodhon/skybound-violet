import type {
  ElementType,
  MapId,
  MoveDefinition,
  Reward,
  RivalEventDefinition,
  SpeciesDefinition,
  TileCode,
  TileEventDefinition,
  TileMetaDefinition,
} from "./types";

export const STORAGE_KEY = "skybound-violet-save-v2";
export const SAVE_VERSION = 2;
export const TEAM_LIMIT = 6;
export const MAX_LOG = 14;

export const STARTER_IDS = ["cindrel", "mossling", "brinbyte"] as const;

const ASTER_HAMLET_ROWS = [
  "############",
  "#..........#",
  "#.S........#",
  "#..........#",
  "#....R.....#",
  "#..........#",
  "#..........#",
  "#..........#",
  "#..........#",
  "############",
] as const;

const ELDER_PAVILION_ROWS = [
  "##########",
  "#IIIIIIII#",
  "#IIIIIIII#",
  "#IIIIIIII#",
  "#IIIIIIII#",
  "#IIIIIIII#",
  "#III..III#",
  "##########",
] as const;

const LOW_TERRACE_PATH_ROWS = [
  "##############",
  "#............#",
  "#..g.....t...#",
  "#............#",
  "#......h.....#",
  "#............#",
  "#....g.......#",
  "#............#",
  "#............#",
  "##############",
] as const;

const VIOLET_RANGE_ROWS = [
  "###############",
  "#S..g..t..G.B.#",
  "#...R.........#",
  "#.###.###.###.#",
  "#...t....V....#",
  "#.###.#.#.###.#",
  "#c..h.#.t.g...#",
  "#.###.#L#.###.#",
  "#B....#.#....G#",
  "#.###.#.#.###.#",
  "#....V..B..g..#",
  "#.###.###R###.#",
  "#..E....g...X.#",
  "#.............#",
  "###############",
] as const;

export const MAP_ROWS_BY_ID: Record<MapId, readonly string[]> = {
  "aster-hamlet": ASTER_HAMLET_ROWS,
  "elder-pavilion": ELDER_PAVILION_ROWS,
  "low-terrace-path": LOW_TERRACE_PATH_ROWS,
  "violet-range": VIOLET_RANGE_ROWS,
};

export const MAP_ASSET_PATHS: Record<MapId, string> = {
  "aster-hamlet": "maps/aster-hamlet.json",
  "elder-pavilion": "maps/elder-pavilion.json",
  "low-terrace-path": "maps/low-terrace-path.json",
  "violet-range": "maps/violet-range.json",
};

export const TILE_META: Record<TileCode, TileMetaDefinition> = {
  "#": { label: "Cliff wall", mark: "##", css: "wall" },
  ".": { label: "Spirit road", mark: "RD", css: "road" },
  I: { label: "Pavilion floor", mark: "PF", css: "interior" },
  S: { label: "Aster Hamlet", mark: "AH", css: "start" },
  g: { label: "Spirit grove", mark: "SG", css: "wild" },
  c: { label: "Supply cache", mark: "CX", css: "cache" },
  h: { label: "Rest shrine", mark: "RS", css: "camp" },
  t: { label: "Disciple challenge", mark: "DC", css: "trainer" },
  R: { label: "Kael's lookout", mark: "RV", css: "rival" },
  G: { label: "Trial court", mark: "TC", css: "gym" },
  V: { label: "Null Court camp", mark: "NC", css: "villain" },
  B: { label: "Spirit guardian post", mark: "GP", css: "boss" },
  L: { label: "Skyvault seal", mark: "SV", css: "legendary" },
  E: { label: "Cloud Stair", mark: "CS", css: "elite" },
  X: { label: "Ascendant summit", mark: "AS", css: "champion" },
};

export const TILE_GID_BY_CODE: Record<TileCode, number> = {
  "#": 1,
  ".": 2,
  I: 3,
  S: 4,
  g: 5,
  c: 6,
  h: 7,
  t: 8,
  R: 9,
  G: 10,
  V: 11,
  B: 12,
  L: 13,
  E: 14,
  X: 15,
};

export const TILE_CODE_BY_GID: Record<number, TileCode> = Object.fromEntries(
  Object.entries(TILE_GID_BY_CODE).map(([code, gid]) => [gid, code as TileCode])
) as Record<number, TileCode>;

export const INTRO_RIVAL_TILE_KEY = "aster-hamlet:4,4";

export const ITEM_LABELS = {
  patches: "Spirit Salves",
  sparks: "Jade Talismans",
  anchors: "Binding Seals",
} as const;

export const WARP_DATA: Record<
  string,
  { toMapId: MapId; toX: number; toY: number; note: string }
> = {
  "aster-hamlet:2,2": {
    toMapId: "elder-pavilion",
    toX: 4,
    toY: 6,
    note: "You step into Elder Mira's pavilion and the incense-heavy archive quiets the hamlet noise.",
  },
  "elder-pavilion:4,6": {
    toMapId: "aster-hamlet",
    toX: 2,
    toY: 3,
    note: "You leave the pavilion and step back into the morning crowd at Aster Hamlet.",
  },
  "elder-pavilion:5,6": {
    toMapId: "aster-hamlet",
    toX: 2,
    toY: 3,
    note: "You leave the pavilion and step back into the morning crowd at Aster Hamlet.",
  },
  "aster-hamlet:10,4": {
    toMapId: "low-terrace-path",
    toX: 1,
    toY: 4,
    note: "You leave the hamlet through the east gate and step onto Low Terrace Path.",
  },
  "low-terrace-path:1,4": {
    toMapId: "aster-hamlet",
    toX: 9,
    toY: 4,
    note: "You return through the gate to Aster Hamlet.",
  },
  "low-terrace-path:12,4": {
    toMapId: "violet-range",
    toX: 1,
    toY: 1,
    note: "Low Terrace Path opens into the wider Violet Sky Range.",
  },
};

export const MOVE_LIBRARY: Record<string, MoveDefinition> = {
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
  skyRend: {
    name: "Sky Rend",
    type: "Aether",
    power: 14,
    copy: "Split the air with a bright relay blade.",
  },
  haloWard: {
    name: "Halo Ward",
    type: "Aether",
    shield: 12,
    copy: "Lock a ring of signal light into place.",
  },
  starMend: {
    name: "Star Mend",
    type: "Aether",
    heal: 12,
    copy: "Pull static constellations back into the body.",
  },
};

export const CREATURE_LIBRARY: Record<string, SpeciesDefinition> = {
  cindrel: {
    name: "Cindrel",
    mark: "CI",
    type: "Ember",
    description: "A foxlike ember spirit whose tail plume stores furnace qi.",
    baseStats: { hp: 33, attack: 11, resilience: 5, speed: 8 },
    moves: ["flareDash", "smokeVeil", "cometNap"],
  },
  mossling: {
    name: "Mossling",
    mark: "MO",
    type: "Bloom",
    description: "A terrace grazer that grows bark armor as its qi settles.",
    baseStats: { hp: 37, attack: 9, resilience: 6, speed: 6 },
    moves: ["vineSnap", "rootCloak", "sapSip"],
  },
  brinbyte: {
    name: "Brinbyte",
    mark: "BR",
    type: "Tide",
    description: "A river spirit that condenses mist into cutting tide needles.",
    baseStats: { hp: 35, attack: 10, resilience: 5, speed: 8 },
    moves: ["riptidePing", "mistScreen", "tideMend"],
  },
  voltlet: {
    name: "Voltlet",
    mark: "VO",
    type: "Volt",
    description: "A stormling bird that feeds on charged jade conductors.",
    baseStats: { hp: 31, attack: 10, resilience: 4, speed: 9 },
    moves: ["voltBite", "chargeNest", "ionBurst"],
  },
  pebblit: {
    name: "Pebblit",
    mark: "PE",
    type: "Stone",
    description: "A pebble beast with a stubborn core and heavy earth aura.",
    baseStats: { hp: 39, attack: 9, resilience: 7, speed: 4 },
    moves: ["stoneArc", "gritGuard", "dustHammer"],
  },
  noctisk: {
    name: "Noctisk",
    mark: "NO",
    type: "Aether",
    description: "An echo ray that glides through warding lanterns at dusk.",
    baseStats: { hp: 32, attack: 10, resilience: 5, speed: 7 },
    moves: ["nightChime", "smokeVeil", "echoMend"],
  },
  galeaf: {
    name: "Galeaf",
    mark: "GA",
    type: "Bloom",
    description: "A leaf-wing courier beast prized by cliffside messengers.",
    baseStats: { hp: 34, attack: 10, resilience: 5, speed: 7 },
    moves: ["petalKick", "rootCloak", "sapSip"],
  },
  cinderail: {
    name: "Cinderail",
    mark: "CR",
    type: "Ember",
    description: "A flame-carved charger that scorches sigils into stone roads.",
    baseStats: { hp: 35, attack: 12, resilience: 5, speed: 8 },
    moves: ["emberSpiral", "smokeVeil", "cometNap"],
  },
  breakwave: {
    name: "Breakwave",
    mark: "BW",
    type: "Tide",
    description: "A tide ram whose shoulders gather crashing river force.",
    baseStats: { hp: 38, attack: 11, resilience: 6, speed: 6 },
    moves: ["foamSlam", "mistScreen", "tideMend"],
  },
  dynastone: {
    name: "Dynastone",
    mark: "DY",
    type: "Stone",
    description: "A terrace titan born from collapsed tablets and mountain dust.",
    baseStats: { hp: 42, attack: 12, resilience: 7, speed: 4 },
    moves: ["dustHammer", "gritGuard", "stoneArc"],
  },
  veildrake: {
    name: "Veildrake",
    mark: "VD",
    type: "Aether",
    description: "A mist dragon that threads itself through boundary wards.",
    baseStats: { hp: 44, attack: 13, resilience: 6, speed: 8 },
    moves: ["nightChime", "ionBurst", "echoMend"],
  },
  auralith: {
    name: "Auralith",
    mark: "AU",
    type: "Aether",
    description: "The sealed hydra-beast sleeping beneath the Skyvault seal.",
    baseStats: { hp: 50, attack: 14, resilience: 8, speed: 8 },
    moves: ["skyRend", "haloWard", "starMend"],
  },
};

export const TYPE_ADVANTAGE: Record<ElementType, Partial<Record<ElementType, number>>> = {
  Ember: { Bloom: 1.35, Tide: 0.8, Stone: 0.9, Volt: 1, Aether: 1 },
  Bloom: { Tide: 1.35, Ember: 0.8, Stone: 1.2, Volt: 0.9, Aether: 1 },
  Tide: { Ember: 1.35, Bloom: 0.8, Stone: 1, Volt: 0.78, Aether: 1 },
  Volt: { Tide: 1.35, Stone: 0.82, Ember: 1, Bloom: 1, Aether: 1.05 },
  Stone: { Volt: 1.35, Bloom: 0.85, Tide: 1, Ember: 1.1, Aether: 1 },
  Aether: { Ember: 1, Bloom: 1, Tide: 1, Volt: 1.08, Stone: 1.04 },
};

export const WILD_TILE_DATA: Record<string, { speciesId: string; level: number; flavor: string }> = {
  "low-terrace-path:3,2": {
    speciesId: "noctisk",
    level: 4,
    flavor: "A ward lantern trembles as a spirit beast slips from the grove.",
  },
  "low-terrace-path:4,6": {
    speciesId: "voltlet",
    level: 5,
    flavor: "Charged talisman posts begin to hiss with storm qi.",
  },
  "violet-range:4,1": { speciesId: "noctisk", level: 4, flavor: "A ward lantern trembles as a spirit beast slips from the grove." },
  "violet-range:10,6": { speciesId: "voltlet", level: 7, flavor: "Charged talisman posts begin to hiss with storm qi." },
  "violet-range:11,10": { speciesId: "pebblit", level: 9, flavor: "Stone chips jump from the stair before the beast emerges." },
  "violet-range:8,12": { speciesId: "cinderail", level: 11, flavor: "Heat ripples across Cloud Stair as a fiery charger manifests." },
};

export const CACHE_TILE_DATA: Record<string, Reward & { note: string }> = {
  "violet-range:1,6": {
    patches: 2,
    sparks: 1,
    anchors: 1,
    note: "A sect cache still holds spare salves, talismans, and one unused binding seal.",
  },
};

export const BOSS_TILE_DATA: Record<string, TileEventDefinition> = {
  "violet-range:12,1": {
    title: "Guardian Pyra",
    speciesId: "cinderail",
    level: 8,
    reward: { patches: 1, sparks: 1, anchors: 1 },
    note: "Pyra bars the ridge road and tests anyone seeking the first trial seal.",
  },
  "violet-range:1,8": {
    title: "Guardian Morrow",
    speciesId: "breakwave",
    level: 9,
    reward: { patches: 1, sparks: 1, anchors: 1 },
    note: "Morrow floods the western pass and tests whether your beasts can keep formation.",
  },
  "violet-range:8,10": {
    title: "Guardian Slate",
    speciesId: "dynastone",
    level: 11,
    reward: { patches: 1, sparks: 2, anchors: 1 },
    note: "Slate guards the mountain climb and refuses passage without a disciplined duel.",
  },
};

export const TRAINER_TILE_DATA: Record<string, TileEventDefinition> = {
  "low-terrace-path:8,2": {
    title: "Disciple Suri",
    speciesId: "mossling",
    level: 5,
    reward: { patches: 1, sparks: 0, anchors: 0 },
    note: "Suri waits on Low Terrace Path to see whether your bond style survives outside the hamlet walls.",
  },
  "violet-range:7,1": {
    title: "Disciple Rami",
    speciesId: "voltlet",
    level: 6,
    reward: { patches: 1, sparks: 0, anchors: 0 },
    note: "A fellow disciple steps into your path to test the strength of your bond method.",
  },
  "violet-range:8,6": {
    title: "Courier Nia",
    speciesId: "galeaf",
    level: 8,
    reward: { patches: 0, sparks: 1, anchors: 0 },
    note: "Nia wants to know whether your ascent is more than Elder Mira's latest gamble.",
  },
  "violet-range:4,4": {
    title: "Stone Ace Ferren",
    speciesId: "pebblit",
    level: 9,
    reward: { patches: 1, sparks: 0, anchors: 0 },
    note: "A stone-aspect disciple blocks the canyon turn and demands a proper proving match.",
  },
};

export const GYM_TILE_DATA: Record<string, TileEventDefinition> = {
  "violet-range:10,1": {
    title: "Trial Prefect Zephra",
    speciesId: "galeaf",
    level: 9,
    reward: { patches: 1, sparks: 1, anchors: 0 },
    note: "Zephra governs the Wind Court and offers the first trial seal only to disciplined contenders.",
  },
  "violet-range:13,8": {
    title: "Trial Prefect Calder",
    speciesId: "breakwave",
    level: 12,
    reward: { patches: 1, sparks: 1, anchors: 1 },
    note: "Calder turns every exchange into a grind and guards the second trial seal.",
  },
};

export const VILLAIN_TILE_DATA: Record<string, TileEventDefinition> = {
  "violet-range:9,4": {
    title: "Null Court Acolyte Mica",
    speciesId: "noctisk",
    level: 10,
    reward: { patches: 0, sparks: 1, anchors: 0 },
    note: "Null Court is stripping bound beasts and spirit wards across the mid-routes.",
  },
  "violet-range:5,10": {
    title: "Null Court Captain Vex",
    speciesId: "veildrake",
    level: 13,
    reward: { patches: 1, sparks: 0, anchors: 1 },
    note: "Captain Vex is forcing open the Skyvault seal to drain the hydra sleeping beneath the mountain.",
  },
};

export const LEGENDARY_TILE_DATA: Record<string, TileEventDefinition> = {
  "violet-range:7,7": {
    title: "Auralith, Ninefold Sky Hydra",
    speciesId: "auralith",
    level: 15,
    reward: { patches: 2, sparks: 2, anchors: 2 },
    note: "The Skyvault seal parts and the Ninefold Sky Hydra unfolds from ancient wardlight.",
  },
};

export const RIVAL_TILE_DATA: Record<string, RivalEventDefinition> = {
  "aster-hamlet:4,4": {
    title: "Rival Kael",
    reward: { patches: 1, sparks: 1, anchors: 0 },
    note: "Kael catches you at the hamlet gate and demands the first duel before either of you reaches the trial courts.",
    level: 7,
  },
  "violet-range:9,11": {
    title: "Rival Kael Rematch",
    reward: { patches: 1, sparks: 1, anchors: 1 },
    note: "Kael reaches Cloud Stair first and blocks the final ascent, refusing to enter the summit behind you.",
    level: 12,
    upgradedLevel: 14,
  },
};

export const ELITE_FOUR_TILE_KEY = "violet-range:3,12";
export const ELITE_FOUR_DATA: TileEventDefinition[] = [
  {
    title: "Prefect Sable",
    speciesId: "noctisk",
    level: 14,
    reward: { patches: 1, sparks: 0, anchors: 0 },
    note: "Sable screens the Cloud Stair in echo fog and waits in silence.",
  },
  {
    title: "Prefect Torrent",
    speciesId: "breakwave",
    level: 15,
    reward: { patches: 0, sparks: 1, anchors: 0 },
    note: "Torrent turns the floor into a moving tide and never stops pressing.",
  },
  {
    title: "Prefect Thorn",
    speciesId: "galeaf",
    level: 16,
    reward: { patches: 1, sparks: 0, anchors: 1 },
    note: "Thorn sets a brutal tempo and heals through hesitation.",
  },
  {
    title: "Prefect Ferro",
    speciesId: "dynastone",
    level: 17,
    reward: { patches: 1, sparks: 1, anchors: 0 },
    note: "Ferro seals the last gate with raw weight and perfect timing.",
  },
];

export const CHAMPION_TILE_KEY = "violet-range:12,12";
export const CHAMPION_DATA: TileEventDefinition = {
  title: "Ascendant Solenne",
  speciesId: "veildrake",
  level: 18,
  reward: { patches: 2, sparks: 2, anchors: 0 },
  note: "Solenne has watched every road in the range and wants one final duel to judge whether your path deserves the summit.",
};

const RIVAL_COUNTERS: Record<string, string> = {
  cindrel: "brinbyte",
  mossling: "cindrel",
  brinbyte: "mossling",
};

const RIVAL_FINALS: Record<string, string> = {
  cindrel: "breakwave",
  mossling: "cinderail",
  brinbyte: "galeaf",
};

export function coordinateKey(mapId: MapId, x: number, y: number): string {
  return `${mapId}:${x},${y}`;
}

export function getMapRows(mapId: MapId): readonly string[] {
  return MAP_ROWS_BY_ID[mapId];
}

export function getTile(mapId: MapId, x: number, y: number): TileCode {
  const row = MAP_ROWS_BY_ID[mapId][y];
  if (!row || !row[x]) {
    return "#";
  }

  return row[x] as TileCode;
}

export function getRivalSpeciesId(starterSpeciesId: string | null, tileKey: string): string {
  if (!starterSpeciesId) {
    return tileKey === "9,11" ? "veildrake" : "voltlet";
  }

  return tileKey === "9,11" ? RIVAL_FINALS[starterSpeciesId] || "veildrake" : RIVAL_COUNTERS[starterSpeciesId] || "voltlet";
}

export function getRegionName(mapId: MapId, x: number, y: number): string {
  if (mapId === "aster-hamlet") {
    return "Aster Hamlet";
  }

  if (mapId === "elder-pavilion") {
    return "Elder Pavilion";
  }

  if (mapId === "low-terrace-path") {
    return "Low Terrace Path";
  }

  if (y <= 2) {
    return "Aster Hamlet";
  }

  if (x >= 9 && y <= 5) {
    return "Wind Court Terrace";
  }

  if (x <= 3 && y >= 7 && y <= 10) {
    return "Stonebreak Reach";
  }

  if (x >= 10 && y >= 7 && y <= 10) {
    return "River Ward Verge";
  }

  if (x >= 5 && x <= 9 && y >= 6 && y <= 8) {
    return "Skyvault Seal";
  }

  if (y >= 11 && x <= 5) {
    return "Cloud Stair";
  }

  if (y >= 11 && x >= 10) {
    return "Ascendant Summit";
  }

  return "Violet Sky Range";
}

export function typeAccentClass(type: ElementType): string {
  if (type === "Ember") {
    return "accent-ember";
  }

  if (type === "Bloom") {
    return "accent-bloom";
  }

  if (type === "Tide") {
    return "accent-tide";
  }

  if (type === "Volt") {
    return "accent-volt";
  }

  if (type === "Stone") {
    return "accent-stone";
  }

  return "accent-aether";
}

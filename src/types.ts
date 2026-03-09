export type StorageMode = "local" | "manual";

export type MapId = "aster-hamlet" | "elder-pavilion" | "low-terrace-path" | "violet-range";

export type TileCode =
  | "#"
  | "."
  | "I"
  | "S"
  | "g"
  | "c"
  | "h"
  | "t"
  | "R"
  | "G"
  | "V"
  | "B"
  | "L"
  | "E"
  | "X";

export type ElementType = "Ember" | "Bloom" | "Tide" | "Volt" | "Stone" | "Aether";

export type BattleKind =
  | "wild"
  | "trainer"
  | "rival"
  | "gym"
  | "villain"
  | "warden"
  | "legendary"
  | "elite"
  | "champion";

export interface MoveDefinition {
  name: string;
  type: ElementType;
  power?: number;
  shield?: number;
  heal?: number;
  copy: string;
}

export interface SpeciesDefinition {
  name: string;
  mark: string;
  type: ElementType;
  description: string;
  baseStats: {
    hp: number;
    attack: number;
    resilience: number;
    speed: number;
  };
  moves: string[];
}

export interface Creature {
  id: string;
  speciesId: string;
  name: string;
  mark: string;
  type: ElementType;
  description: string;
  level: number;
  xp: number;
  currentHp: number;
  maxHp: number;
  shield: number;
  attack: number;
  resilience: number;
  speed: number;
  moves: string[];
  eliteName: string | null;
  boss: boolean;
}

export interface Reward {
  patches?: number;
  sparks?: number;
  anchors?: number;
}

export interface TileEventDefinition {
  title: string;
  speciesId: string;
  level: number;
  reward: Reward;
  note: string;
}

export interface RivalEventDefinition {
  title: string;
  reward: Reward;
  note: string;
  level: number;
  upgradedLevel?: number;
}

export interface TileMetaDefinition {
  label: string;
  mark: string;
  css: string;
}

export interface Inventory {
  patches: number;
  sparks: number;
  anchors: number;
}

export interface MapState {
  mapId: MapId;
  position: {
    x: number;
    y: number;
  };
  cleared: Record<string, boolean>;
  visited: Record<string, boolean>;
}

export type DialogueAction = "starter-choice" | "start-intro-rival" | "unlock-first-route" | "none";

export interface DialogueState {
  speaker: string;
  lines: string[];
  index: number;
  onComplete: DialogueAction;
}

export type StoryStep =
  | "ritual-intro"
  | "starter-choice"
  | "rival-taunt"
  | "rival-duel"
  | "first-route-briefing"
  | "campaign";

export interface BattleState {
  kind: BattleKind;
  tileKey: string;
  enemy: Creature;
  intro: string;
  title: string;
  reward: Reward;
  phaseIndex: number | null;
  turn: number;
}

export interface GameState {
  version: number;
  sequence: number;
  rngState: number;
  storyStep: StoryStep;
  starterChosen: boolean;
  starterSpeciesId: string | null;
  activeCreatureId: string | null;
  party: Creature[];
  reserve: Creature[];
  inventory: Inventory;
  map: MapState;
  gymsCleared: string[];
  bossesCleared: string[];
  villainsCleared: string[];
  rivalsCleared: string[];
  eliteWins: number;
  legendaryCleared: boolean;
  championCleared: boolean;
  completed: boolean;
  dialogue: DialogueState | null;
  battle: BattleState | null;
  log: string[];
  lastSavedAt: string | null;
  storageMode: StorageMode;
}

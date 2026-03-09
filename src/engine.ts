import {
  BOSS_TILE_DATA,
  CACHE_TILE_DATA,
  CHAMPION_DATA,
  CHAMPION_TILE_KEY,
  coordinateKey,
  CREATURE_LIBRARY,
  ELITE_FOUR_DATA,
  ELITE_FOUR_TILE_KEY,
  INTRO_RIVAL_TILE_KEY,
  ITEM_LABELS,
  getRegionName,
  getMapRows,
  getRivalSpeciesId,
  getTile,
  GYM_TILE_DATA,
  LEGENDARY_TILE_DATA,
  MAX_LOG,
  MOVE_LIBRARY,
  RIVAL_TILE_DATA,
  SAVE_VERSION,
  STARTER_IDS,
  STORAGE_KEY,
  TEAM_LIMIT,
  TILE_META,
  TRAINER_TILE_DATA,
  TYPE_ADVANTAGE,
  VILLAIN_TILE_DATA,
  WARP_DATA,
  WILD_TILE_DATA,
} from "./content";
import type {
  BattleKind,
  BattleState,
  Creature,
  DialogueState,
  GameState,
  MapId,
  MoveDefinition,
  Reward,
  StoryStep,
  StorageMode,
  TileEventDefinition,
} from "./types";

type Listener = (state: GameState) => void;

type CreatureSeed = {
  id: string;
  speciesId: string;
  level: number;
  xp: number;
  currentHp: number;
  shield: number;
  eliteName: string | null;
  boss: boolean;
};

const LEGACY_TILE_KEY_MAP: Record<string, string> = {
  "13,1": "violet-range:12,1",
};

const INTRO_RIVAL_DIALOGUE = {
  speaker: "Kael",
  lines: [
    "So Elder Mira entrusted the Beast Ledger path to you. Fine.",
    "I will take the opposing spirit and prove that discipline still outranks novelty.",
    "Meet me at the hamlet gate. We settle this before you ever touch Low Terrace Path.",
  ],
  onComplete: "start-intro-rival",
} satisfies Omit<DialogueState, "index">;

const POST_RIVAL_DIALOGUE = {
  speaker: "Elder Mira",
  lines: [
    "Enough. The rite is complete and your bond has answered.",
    "Take Low Terrace Path to the Wind Court. The first trial seal will not wait for indecision.",
    "Null Court has been moving through the outer routes. Keep your beasts close and your eyes open.",
  ],
  onComplete: "unlock-first-route",
} satisfies Omit<DialogueState, "index">;

export class GameEngine {
  private state: GameState;
  private listeners = new Set<Listener>();

  constructor() {
    this.state = this.loadState();
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    listener(this.state);
    return () => {
      this.listeners.delete(listener);
    };
  }

  getState(): GameState {
    return this.state;
  }

  advanceDialogue(): void {
    if (!this.state.dialogue) {
      return;
    }

    if (this.state.dialogue.index < this.state.dialogue.lines.length - 1) {
      this.state.dialogue.index += 1;
      this.emit();
      return;
    }

    const action = this.state.dialogue.onComplete;
    this.state.dialogue = null;

    if (action === "starter-choice") {
      this.state.storyStep = "starter-choice";
      this.syncState();
      return;
    }

    if (action === "start-intro-rival") {
      this.state.storyStep = "rival-duel";
      this.startIntroRivalBattle();
      this.syncState();
      return;
    }

    if (action === "unlock-first-route") {
      this.state.storyStep = "campaign";
      this.logMessage("Low Terrace Path is open. Reach the Wind Court and claim the first trial seal.");
      this.syncState();
      return;
    }

    this.syncState();
  }

  chooseStarter(speciesId: string): void {
    if (
      !STARTER_IDS.includes(speciesId as (typeof STARTER_IDS)[number]) ||
      this.state.starterChosen ||
      this.state.storyStep !== "starter-choice"
    ) {
      return;
    }

    const starter = this.spawnCreature(speciesId, 6);
    this.state.starterChosen = true;
    this.state.starterSpeciesId = speciesId;
    this.state.party = [starter];
    this.state.reserve = [];
    this.state.activeCreatureId = starter.id;
    this.logMessage(`${starter.name} answers your contract and accepts your qi.`);
    this.logMessage("Kael steps forward immediately, claiming the opposing path as the whole hamlet watches.");
    this.state.storyStep = "rival-taunt";
    this.state.dialogue = this.createDialogue(INTRO_RIVAL_DIALOGUE);
    this.syncState();
  }

  resetRun(): void {
    const storageMode = this.state.storageMode;
    this.state = this.createFreshState();
    this.state.storageMode = storageMode;

    if (storageMode === "local") {
      window.localStorage.removeItem(STORAGE_KEY);
    }

    this.syncState();
  }

  exportSave(): string {
    this.logMessage("Save exported. Keep the JSON if you want a portable offline backup.");
    this.emit();
    return JSON.stringify(this.buildSavePayload(), null, 2);
  }

  importSave(raw: string): { ok: boolean; message: string } {
    try {
      const parsed = JSON.parse(raw);
      this.state = this.hydrateState(parsed, this.state.storageMode);
      this.logMessage("Save imported. Your party is back on the route.");
      this.syncState();
      return { ok: true, message: "Save imported." };
    } catch (error) {
      this.logMessage("Import failed. The selected file did not match the expected run format.");
      this.emit();
      return { ok: false, message: "Import failed." };
    }
  }

  moveBy(dx: number, dy: number): void {
    if (!this.state.starterChosen || this.state.battle || this.state.completed || this.state.dialogue) {
      return;
    }

    const nextX = this.state.map.position.x + dx;
    const nextY = this.state.map.position.y + dy;
    const mapId = this.state.map.mapId;

    if (!this.isWalkable(mapId, nextX, nextY)) {
      return;
    }

    this.state.map.position = { x: nextX, y: nextY };
    this.state.map.visited[coordinateKey(mapId, nextX, nextY)] = true;
    this.resolveTileEvent();
    this.syncState();
  }

  moveToTile(x: number, y: number): void {
    const distance = Math.abs(x - this.state.map.position.x) + Math.abs(y - this.state.map.position.y);
    if (distance !== 1) {
      return;
    }

    this.moveBy(x - this.state.map.position.x, y - this.state.map.position.y);
  }

  performMove(moveId: string): void {
    if (!this.state.battle) {
      return;
    }

    const active = this.getActiveCreature();
    const enemy = this.state.battle.enemy;
    const move = MOVE_LIBRARY[moveId];

    if (!active || !enemy || !move) {
      return;
    }

    this.resolveMove(active, enemy, move, true);
    if (enemy.currentHp <= 0) {
      this.finishBattle("win");
      return;
    }

    if (this.state.battle) {
      this.enemyTurn();
    }

    if (this.state.battle) {
      this.state.battle.turn += 1;
      this.syncState();
    }
  }

  usePatch(): void {
    if (!this.state.battle || this.state.inventory.patches < 1) {
      return;
    }

    const active = this.getActiveCreature();
    if (!active) {
      return;
    }

    this.state.inventory.patches -= 1;
    const before = active.currentHp;
    active.currentHp = Math.min(active.maxHp, active.currentHp + 20);
    this.logMessage(`${this.getCreatureDisplayName(active)} takes a field patch and recovers ${active.currentHp - before} HP.`);
    this.enemyTurn();

    if (this.state.battle) {
      this.state.battle.turn += 1;
      this.syncState();
    }
  }

  useSpark(): void {
    if (!this.state.battle || this.state.inventory.sparks < 1) {
      return;
    }

    const active = this.getActiveCreature();
    if (!active) {
      return;
    }

    this.state.inventory.sparks -= 1;
    active.shield = Math.min(40, active.shield + 12);
    this.logMessage(`${this.getCreatureDisplayName(active)} cracks a spark canister and raises shield to ${active.shield}.`);
    this.enemyTurn();

    if (this.state.battle) {
      this.state.battle.turn += 1;
      this.syncState();
    }
  }

  attemptRecruit(): void {
    if (!this.state.battle || this.state.battle.kind !== "wild" || this.state.inventory.anchors < 1) {
      return;
    }

    const enemy = this.state.battle.enemy;
    const hpRatio = enemy.currentHp / enemy.maxHp;

    if (hpRatio > 0.4) {
      this.logMessage("Anchor lock is unstable. Drop the target below 40 percent HP first.");
      this.emit();
      return;
    }

    this.state.inventory.anchors -= 1;
    const recruit = this.spawnCreature(enemy.speciesId, enemy.level, {
      currentHp: Math.max(6, Math.round(enemy.maxHp * 0.7)),
    });

    this.addCreatureToRoster(recruit);
    this.state.map.cleared[this.state.battle.tileKey] = true;
    this.gainXp(this.getActiveCreature(), 8, true);
    this.grantRouteRecovery(10, 5);
    this.logMessage(`${recruit.name} syncs with your party and joins the roster.`);
    this.state.battle = null;
    this.syncState();
  }

  switchActiveCreature(creatureId: string): void {
    const nextCreature = this.state.party.find((creature) => creature.id === creatureId && creature.currentHp > 0);

    if (!nextCreature || nextCreature.id === this.state.activeCreatureId) {
      return;
    }

    this.state.activeCreatureId = nextCreature.id;
    this.logMessage(`${this.getCreatureDisplayName(nextCreature)} takes point.`);

    if (this.state.battle) {
      this.enemyTurn();
      if (this.state.battle) {
        this.state.battle.turn += 1;
      }
    }

    this.syncState();
  }

  canUnlockLegendary(): boolean {
    return (
      this.state.gymsCleared.length >= Object.keys(GYM_TILE_DATA).length &&
      this.state.bossesCleared.length >= Object.keys(BOSS_TILE_DATA).length &&
      this.state.villainsCleared.length >= Object.keys(VILLAIN_TILE_DATA).length
    );
  }

  canEnterEliteFour(): boolean {
    return this.state.legendaryCleared && this.state.rivalsCleared.length >= Object.keys(RIVAL_TILE_DATA).length;
  }

  canChallengeChampion(): boolean {
    return this.state.eliteWins >= ELITE_FOUR_DATA.length;
  }

  getBattleStageTitle(kind: BattleKind): string {
    if (kind === "trainer") {
      return "Disciple Duel";
    }

    if (kind === "rival") {
      return "Rival Duel";
    }

    if (kind === "gym") {
      return "Trial Court";
    }

    if (kind === "villain") {
      return "Null Court Ambush";
    }

    if (kind === "warden") {
      return "Guardian Clash";
    }

    if (kind === "legendary") {
      return "Legendary Encounter";
    }

    if (kind === "elite") {
      return "Four Peak Trial";
    }

    if (kind === "champion") {
      return "Ascendant Duel";
    }

    return "Spirit Encounter";
  }

  getObjectiveText(): string {
    if (this.state.dialogue) {
      return `${this.state.dialogue.speaker} is speaking.`;
    }

    if (this.state.storyStep === "starter-choice" && !this.state.starterChosen) {
      return "Choose your first spirit beast at the First Bond Rite.";
    }

    if (!this.state.starterChosen) {
      return "Hear Elder Mira at the First Bond Rite.";
    }

    if (this.state.completed) {
      return "You have claimed the summit. Export your save or begin a new ascent.";
    }

    if (this.state.battle) {
      if (this.state.battle.kind === "wild") {
        return `Defeat or bind ${this.state.battle.enemy.name}.`;
      }

      return `Defeat ${this.state.battle.title} and keep climbing.`;
    }

    if (this.state.storyStep === "rival-duel" || this.state.storyStep === "rival-taunt") {
      return "Face Kael at the hamlet gate before leaving Aster Hamlet.";
    }

    const routeLocks: string[] = [];

    if (this.state.gymsCleared.length < Object.keys(GYM_TILE_DATA).length) {
      routeLocks.push(`Trial Seals ${this.state.gymsCleared.length}/${Object.keys(GYM_TILE_DATA).length}`);
    }

    if (this.state.bossesCleared.length < Object.keys(BOSS_TILE_DATA).length) {
      routeLocks.push(`Guardians ${this.state.bossesCleared.length}/${Object.keys(BOSS_TILE_DATA).length}`);
    }

    if (this.state.villainsCleared.length < Object.keys(VILLAIN_TILE_DATA).length) {
      routeLocks.push(`Null Court ${this.state.villainsCleared.length}/${Object.keys(VILLAIN_TILE_DATA).length}`);
    }

    if (routeLocks.length > 0) {
      return `Advance the ascent: ${routeLocks.join(" | ")}.`;
    }

    if (!this.state.legendaryCleared) {
      return "Enter the Skyvault and face the Ninefold Sky Hydra.";
    }

    if (this.state.rivalsCleared.length < Object.keys(RIVAL_TILE_DATA).length) {
      return `Track down Kael before the summit opens: ${this.state.rivalsCleared.length}/${Object.keys(RIVAL_TILE_DATA).length}.`;
    }

    if (this.state.eliteWins < ELITE_FOUR_DATA.length) {
      return `Clear the Four Peak Trials: ${ELITE_FOUR_DATA.length - this.state.eliteWins} battles left.`;
    }

    return "Challenge Ascendant Solenne at the summit.";
  }

  getLocationCopy(): string {
    const mapId = this.state.map.mapId;
    const tileKey = coordinateKey(mapId, this.state.map.position.x, this.state.map.position.y);
    const tile = getTile(mapId, this.state.map.position.x, this.state.map.position.y);
    const meta = TILE_META[tile];

    if (mapId === "aster-hamlet") {
      if (tileKey === "aster-hamlet:2,2") {
        return "Elder Pavilion door. Mira's incense-heavy archive lies just inside.";
      }

      if (tileKey === "aster-hamlet:10,4") {
        return this.state.storyStep === "campaign"
          ? "Hamlet gate. Low Terrace Path begins beyond the eastern arch."
          : "Hamlet gate. Kael's challenge still hangs over the road.";
      }

      return "Aster Hamlet. Lanterns glow over the rite square as disciples gather for the ascent.";
    }

    if (mapId === "elder-pavilion") {
      return "Elder Pavilion. Shelves of ledgers, talismans, and beast tablets crowd the incense-thick room.";
    }

    if (mapId === "low-terrace-path" && tile === ".") {
      return "Low Terrace Path. Herb beds and talisman posts line the first road out of the hamlet.";
    }

    if (tile === "g" && !this.state.map.cleared[tileKey]) {
      const encounter = WILD_TILE_DATA[tileKey];
      return `${meta.label}. ${CREATURE_LIBRARY[encounter.speciesId].name} aura is stirring here.`;
    }

    if (tile === "B" && !this.state.map.cleared[tileKey]) {
      const boss = BOSS_TILE_DATA[tileKey];
      return `${meta.label}. ${boss.title} bars this path.`;
    }

    if (tile === "t" && !this.state.map.cleared[tileKey]) {
      const trainer = TRAINER_TILE_DATA[tileKey];
      return `${meta.label}. ${trainer.title} is waiting for a proving duel.`;
    }

    if (tile === "R" && !this.state.map.cleared[tileKey]) {
      const rival = RIVAL_TILE_DATA[tileKey];
      return `${meta.label}. ${rival.title} is somewhere ahead, ready to test your bond.`;
    }

    if (tile === "G" && !this.state.map.cleared[tileKey]) {
      const gym = GYM_TILE_DATA[tileKey];
      return `${meta.label}. ${gym.title} is ready to judge your path.`;
    }

    if (tile === "V" && !this.state.map.cleared[tileKey]) {
      const villain = VILLAIN_TILE_DATA[tileKey];
      return `${meta.label}. ${villain.title} is draining spirit wards here.`;
    }

    if (tile === "c" && !this.state.map.cleared[tileKey]) {
      return `${meta.label}. An unopened sect cache is still here.`;
    }

    if (tile === "h") {
      return `${meta.label}. Incense still burns for traveling disciples.`;
    }

    if (tile === "L" && !this.state.legendaryCleared) {
      return this.canUnlockLegendary()
        ? `${meta.label}. The seal is open and the hydra waits below.`
        : `${meta.label}. The seal holds until every trial, guardian, and Null Court cell is cleared.`;
    }

    if (tile === "E") {
      return this.canEnterEliteFour()
        ? `${meta.label}. ${ELITE_FOUR_DATA.length - this.state.eliteWins} summit trials remain.`
        : `${meta.label}. Cloud Stair stays closed until the hydra is calmed and Kael is beaten.`;
    }

    if (tile === "X") {
      return this.canChallengeChampion()
        ? `${meta.label}. Ascendant Solenne waits at the summit.`
        : `${meta.label}. The summit stays closed until the Four Peak Trials are clear.`;
    }

    return `${meta.label}. ${this.state.map.visited[tileKey] ? "You have already walked this path." : "Fresh path ahead."}`;
  }

  getRegionName(): string {
    return getRegionName(this.state.map.mapId, this.state.map.position.x, this.state.map.position.y);
  }

  private createFreshState(): GameState {
    return {
      version: SAVE_VERSION,
      sequence: 1,
      rngState: 842341,
      storyStep: "ritual-intro",
      starterChosen: false,
      starterSpeciesId: null,
      activeCreatureId: null,
      party: [],
      reserve: [],
      inventory: {
        patches: 3,
        sparks: 2,
        anchors: 3,
      },
      map: {
        mapId: "aster-hamlet",
        position: { x: 1, y: 1 },
        cleared: {},
        visited: { "aster-hamlet:1,1": true },
      },
      gymsCleared: [],
      bossesCleared: [],
      villainsCleared: [],
      rivalsCleared: [],
      eliteWins: 0,
      legendaryCleared: false,
      championCleared: false,
      completed: false,
      dialogue: this.createDialogue({
        speaker: "Elder Mira",
        lines: [
          "Dawn comes, disciple. The First Bond Rite begins at the pavilion.",
          "The Beast Ledger offers three juvenile spirits today. Choose with care, because Kael will oppose your path.",
          "If your bond holds, Low Terrace Path will open and the Wind Court will judge your first ascent.",
        ],
        onComplete: "starter-choice",
      }),
      battle: null,
      log: [
        "Aster Hamlet gathers for the First Bond Rite beneath the Violet Sky Range.",
        "Elder Mira waits with three juvenile spirit beasts and a warning about the Null Court.",
      ],
      lastSavedAt: null,
      storageMode: this.detectStorageMode(),
    };
  }

  private createDialogue(dialogue: Omit<DialogueState, "index">): DialogueState {
    return {
      speaker: dialogue.speaker,
      lines: [...dialogue.lines],
      index: 0,
      onComplete: dialogue.onComplete,
    };
  }

  private startIntroRivalBattle(): void {
    const rivalSpeciesId = getRivalSpeciesId(this.state.starterSpeciesId, INTRO_RIVAL_TILE_KEY);
    const rival = RIVAL_TILE_DATA[INTRO_RIVAL_TILE_KEY];
    this.startBattle({
      kind: "rival",
      tileKey: INTRO_RIVAL_TILE_KEY,
      title: rival.title,
      reward: rival.reward,
      enemy: this.spawnCreature(rivalSpeciesId, rival.level, {
        boss: true,
        eliteName: rival.title,
      }),
      intro: rival.note,
    });
  }

  private detectStorageMode(): StorageMode {
    try {
      const probe = "__skybound_probe__";
      window.localStorage.setItem(probe, "1");
      window.localStorage.removeItem(probe);
      return "local";
    } catch (error) {
      return "manual";
    }
  }

  private loadState(): GameState {
    const base = this.createFreshState();

    if (base.storageMode !== "local") {
      return base;
    }

    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return base;
      }

      return this.hydrateState(JSON.parse(raw), base.storageMode);
    } catch (error) {
      const fallback = this.createFreshState();
      fallback.storageMode = "manual";
      fallback.log.unshift("Autosave data was unreadable, so the run restarted in manual-save mode.");
      return fallback;
    }
  }

  private hydrateState(rawState: Record<string, any>, storageMode: StorageMode): GameState {
    const base = this.createFreshState();
    const cleared = this.migrateKeyRecord((rawState?.map?.cleared || {}) as Record<string, boolean>);
    const visited = this.migrateKeyRecord((rawState?.map?.visited || {}) as Record<string, boolean>);
    const gymsCleared = this.migrateKeyList((rawState?.gymsCleared || []) as string[]);
    const bossesCleared = this.migrateKeyList((rawState?.bossesCleared || []) as string[]);
    const villainsCleared = this.migrateKeyList((rawState?.villainsCleared || []) as string[]);
    const rivalsCleared = this.migrateKeyList((rawState?.rivalsCleared || []) as string[]);
    const party = Array.isArray(rawState?.party)
      ? rawState.party
          .map((creature: Record<string, any>, index: number) => this.normalizeCreature(creature, `crew-import-${index + 1}`))
          .filter(Boolean)
      : [];
    const reserve = Array.isArray(rawState?.reserve)
      ? rawState.reserve
          .map((creature: Record<string, any>, index: number) => this.normalizeCreature(creature, `crew-reserve-${index + 1}`))
          .filter(Boolean)
      : [];

    const nextState: GameState = {
      ...base,
      ...rawState,
      storyStep: (rawState?.storyStep || base.storyStep) as StoryStep,
      starterSpeciesId:
        rawState?.starterSpeciesId ||
        (party[0] ? party[0].speciesId : null) ||
        base.starterSpeciesId,
      inventory: {
        ...base.inventory,
        ...(rawState?.inventory || {}),
      },
      map: {
        mapId: (rawState?.map?.mapId || (rawState?.starterChosen ? "violet-range" : "aster-hamlet")) as MapId,
        position: {
          ...base.map.position,
          ...(rawState?.map?.position || {}),
        },
        cleared,
        visited: {
          ...base.map.visited,
          ...visited,
        },
      },
      gymsCleared,
      bossesCleared,
      villainsCleared,
      rivalsCleared,
      eliteWins: clamp(Number(rawState?.eliteWins) || 0, 0, ELITE_FOUR_DATA.length),
      legendaryCleared: Boolean(rawState?.legendaryCleared),
      championCleared: Boolean(rawState?.championCleared),
      completed: Boolean(rawState?.completed || rawState?.championCleared),
      dialogue: this.normalizeDialogue(rawState?.dialogue),
      party,
      reserve,
      log: Array.isArray(rawState?.log) ? rawState.log.slice(0, MAX_LOG) : base.log,
      battle: rawState?.battle ? this.normalizeBattle(rawState.battle) : null,
      storageMode,
      version: SAVE_VERSION,
      sequence: Math.max(Number(rawState?.sequence) || 1, this.estimateNextSequence([...party, ...reserve])),
      activeCreatureId: rawState?.activeCreatureId || null,
      lastSavedAt: rawState?.lastSavedAt || null,
      starterChosen: Boolean(rawState?.starterChosen || party.length > 0),
      rngState: Number(rawState?.rngState) || base.rngState,
    };

    nextState.map.position = this.sanitizePosition(nextState.map.mapId, nextState.map.position);
    nextState.activeCreatureId = this.chooseValidActiveId(nextState);
    return nextState;
  }

  private normalizeDialogue(rawDialogue: Record<string, any> | null | undefined): DialogueState | null {
    if (!rawDialogue || !Array.isArray(rawDialogue.lines) || !rawDialogue.speaker) {
      return null;
    }

    return {
      speaker: String(rawDialogue.speaker),
      lines: rawDialogue.lines.map((line: unknown) => String(line)),
      index: clamp(Number(rawDialogue.index) || 0, 0, Math.max(rawDialogue.lines.length - 1, 0)),
      onComplete: (rawDialogue.onComplete || "none") as DialogueState["onComplete"],
    };
  }

  private normalizeBattle(rawBattle: Record<string, any>): BattleState | null {
    const enemy = this.normalizeCreature(rawBattle?.enemy, "crew-battle-enemy");
    if (!enemy) {
      return null;
    }

    return {
      kind: rawBattle?.kind || "wild",
      tileKey: this.migrateTileKey(String(rawBattle?.tileKey || "")),
      enemy,
      intro: String(rawBattle?.intro || "A battle starts."),
      title: String(rawBattle?.title || enemy.name),
      reward: rawBattle?.reward || {},
      phaseIndex: rawBattle?.phaseIndex == null ? null : Number(rawBattle.phaseIndex),
      turn: Math.max(1, Number(rawBattle?.turn) || 1),
    };
  }

  private estimateNextSequence(creatures: Creature[]): number {
    const allIds = creatures
      .map((creature) => Number(String(creature.id || "").replace("crew-", "")))
      .filter((value) => Number.isFinite(value));
    return (allIds.length ? Math.max(...allIds) : 0) + 1;
  }

  private chooseValidActiveId(nextState: GameState): string | null {
    if (nextState.party.some((creature) => creature.id === nextState.activeCreatureId && creature.currentHp > 0)) {
      return nextState.activeCreatureId;
    }

    const firstLiving = nextState.party.find((creature) => creature.currentHp > 0);
    return firstLiving ? firstLiving.id : null;
  }

  private sanitizePosition(mapId: MapId, position: { x: number; y: number }): { x: number; y: number } {
    const x = Number.isInteger(position?.x) ? position.x : 1;
    const y = Number.isInteger(position?.y) ? position.y : 1;
    if (!this.isWalkable(mapId, x, y)) {
      return { x: 1, y: 1 };
    }

    return { x, y };
  }

  private normalizeCreature(rawCreature: Record<string, any>, fallbackId: string): Creature | null {
    if (!rawCreature || !CREATURE_LIBRARY[rawCreature.speciesId]) {
      return null;
    }

    const seed: CreatureSeed = {
      id: rawCreature.id || fallbackId,
      speciesId: rawCreature.speciesId,
      level: Math.max(1, Number(rawCreature.level) || 1),
      xp: Math.max(0, Number(rawCreature.xp) || 0),
      currentHp: Number(rawCreature.currentHp),
      shield: Math.max(0, Number(rawCreature.shield) || 0),
      eliteName: rawCreature.eliteName || null,
      boss: Boolean(rawCreature.boss),
    };

    const creature = this.hydrateCreature(seed);
    creature.currentHp = Number.isFinite(rawCreature.currentHp)
      ? clamp(rawCreature.currentHp, 0, creature.maxHp)
      : creature.maxHp;
    return creature;
  }

  private hydrateCreature(seed: CreatureSeed): Creature {
    const entry = CREATURE_LIBRARY[seed.speciesId];
    return {
      id: seed.id,
      speciesId: seed.speciesId,
      name: entry.name,
      mark: entry.mark,
      type: entry.type,
      description: entry.description,
      level: seed.level,
      xp: seed.xp,
      currentHp: seed.currentHp,
      maxHp: entry.baseStats.hp + seed.level * 4,
      shield: seed.shield,
      attack: entry.baseStats.attack + seed.level * 2,
      resilience: entry.baseStats.resilience + Math.floor(seed.level / 2),
      speed: entry.baseStats.speed + Math.floor(seed.level / 2),
      moves: [...entry.moves],
      eliteName: seed.eliteName,
      boss: seed.boss,
    };
  }

  private spawnCreature(
    speciesId: string,
    level: number,
    options: Partial<Pick<Creature, "xp" | "currentHp" | "shield" | "eliteName" | "boss">> = {}
  ): Creature {
    const creature = this.hydrateCreature({
      id: `crew-${this.state.sequence++}`,
      speciesId,
      level,
      xp: options.xp || 0,
      currentHp: 0,
      shield: options.shield || 0,
      eliteName: options.eliteName || null,
      boss: Boolean(options.boss),
    });

    creature.currentHp = options.currentHp != null ? clamp(options.currentHp, 0, creature.maxHp) : creature.maxHp;
    return creature;
  }

  private resolveTileEvent(): void {
    const mapId = this.state.map.mapId;
    const tileKey = coordinateKey(mapId, this.state.map.position.x, this.state.map.position.y);
    const tile = getTile(mapId, this.state.map.position.x, this.state.map.position.y);
    const warp = WARP_DATA[tileKey];

    if (warp && this.canUseWarp(tileKey)) {
      this.state.map.mapId = warp.toMapId;
      this.state.map.position = { x: warp.toX, y: warp.toY };
      this.state.map.visited[coordinateKey(warp.toMapId, warp.toX, warp.toY)] = true;
      this.logMessage(warp.note);
      return;
    }

    if (tile === "g" && !this.state.map.cleared[tileKey]) {
      const encounter = WILD_TILE_DATA[tileKey];
      this.startBattle({
        kind: "wild",
        tileKey,
        enemy: this.spawnCreature(encounter.speciesId, encounter.level),
        intro: encounter.flavor,
      });
      return;
    }

    if (tile === "t" && !this.state.map.cleared[tileKey]) {
      this.startTileBattle("trainer", TRAINER_TILE_DATA[tileKey], tileKey, { boss: false });
      return;
    }

    if (tile === "R" && !this.state.map.cleared[tileKey]) {
      this.startRivalBattle(tileKey);
      return;
    }

    if (tile === "G" && !this.state.map.cleared[tileKey]) {
      this.startTileBattle("gym", GYM_TILE_DATA[tileKey], tileKey);
      return;
    }

    if (tile === "V" && !this.state.map.cleared[tileKey]) {
      this.startTileBattle("villain", VILLAIN_TILE_DATA[tileKey], tileKey);
      return;
    }

    if (tile === "c" && !this.state.map.cleared[tileKey]) {
      const reward = CACHE_TILE_DATA[tileKey];
      this.grantSupplies(reward);
      this.state.map.cleared[tileKey] = true;
      this.logMessage(reward.note);
      return;
    }

    if (tile === "h") {
      this.healPartyAtCamp();
      return;
    }

    if (tile === "B" && !this.state.map.cleared[tileKey]) {
      this.startTileBattle("warden", BOSS_TILE_DATA[tileKey], tileKey);
      return;
    }

    if (tile === "L" && !this.state.legendaryCleared) {
      if (!this.canUnlockLegendary()) {
        this.logMessage("The Skyvault seal is locked. Clear both trial seals, every guardian, and both Null Court cells first.");
        return;
      }

      this.startTileBattle("legendary", LEGENDARY_TILE_DATA[tileKey], tileKey);
      return;
    }

    if (tile === "E" && !this.state.completed) {
      if (this.state.eliteWins >= ELITE_FOUR_DATA.length) {
        this.logMessage("The Four Peak Trials are already clear. Only the summit duel remains.");
        return;
      }

      if (!this.canEnterEliteFour()) {
        this.logMessage("Cloud Stair will not open until the hydra is calmed and Kael is beaten.");
        return;
      }

      this.startEliteBattle();
      return;
    }

    if (tile === "X" && !this.state.championCleared) {
      if (!this.canChallengeChampion()) {
        this.logMessage("The summit stays closed until the Four Peak Trials are cleared.");
        return;
      }

      this.startTileBattle("champion", CHAMPION_DATA, tileKey);
      return;
    }

    this.logPassiveTileMessage(tile, tileKey);
  }

  private logPassiveTileMessage(tile: string, tileKey: string): void {
    const mapId = this.state.map.mapId;

    if (mapId === "aster-hamlet") {
      if (tileKey === "aster-hamlet:2,2") {
        this.logMessage("Elder Mira's pavilion stands open, incense drifting out through the door.");
        return;
      }

      if (tileKey === "aster-hamlet:10,4" && this.state.storyStep === "campaign") {
        this.logMessage("The east gate opens onto Low Terrace Path.");
        return;
      }
    }

    if (mapId === "elder-pavilion") {
      this.logMessage("Shelves of ledgers, talisman jars, and old beast tablets line the pavilion walls.");
      return;
    }

    if (mapId === "low-terrace-path" && tile === ".") {
      this.logMessage("Low Terrace Path winds between herb beds and talisman posts toward the wider range.");
      return;
    }

    if (tile === "g" && this.state.map.cleared[tileKey]) {
      this.logMessage("This spirit grove has gone quiet.");
      return;
    }

    if (tile === "t" && this.state.map.cleared[tileKey]) {
      this.logMessage("That disciple challenge is settled and the road is clear.");
      return;
    }

    if (tile === "R" && this.state.map.cleared[tileKey]) {
      this.logMessage("Kael has already moved on from this overlook.");
      return;
    }

    if (tile === "G" && this.state.map.cleared[tileKey]) {
      this.logMessage("You already cleared this trial court and banked the seal.");
      return;
    }

    if (tile === "V" && this.state.map.cleared[tileKey]) {
      this.logMessage("Null Court was pushed out of this route and the wardline is quiet now.");
      return;
    }

    if (tile === "B" && this.state.map.cleared[tileKey]) {
      this.logMessage("This guardian post is quiet now.");
      return;
    }

    if (tile === "L" && this.state.legendaryCleared) {
      this.logMessage("The Skyvault hums softly. The hydra already answered your contract.");
      return;
    }

    if (tile === "E" && this.state.eliteWins >= ELITE_FOUR_DATA.length) {
      this.logMessage("The Four Peak Trials are clear. Solenne is the only duel left.");
      return;
    }

    if (tile === "X" && this.state.championCleared) {
      this.logMessage("The ascendant summit is yours now.");
    }
  }

  private healPartyAtCamp(): void {
    this.state.party.forEach((creature) => {
      creature.currentHp = creature.maxHp;
      creature.shield = 0;
    });
    this.logMessage("Shrine rest complete. Every spirit beast is back to full vitality.");
  }

  private startRivalBattle(tileKey: string): void {
    const rival = RIVAL_TILE_DATA[tileKey];
    const speciesId = getRivalSpeciesId(this.state.starterSpeciesId, tileKey);
    const level = tileKey === "violet-range:9,11" && rival.upgradedLevel ? rival.upgradedLevel : rival.level;

    this.startBattle({
      kind: "rival",
      tileKey,
      title: rival.title,
      reward: rival.reward,
      enemy: this.spawnCreature(speciesId, level, {
        boss: true,
        eliteName: rival.title,
      }),
      intro: rival.note,
    });
  }

  private startTileBattle(
    kind: BattleKind,
    data: TileEventDefinition,
    tileKey: string,
    options: { boss?: boolean; phaseIndex?: number | null } = {}
  ): void {
    if (!data) {
      return;
    }

    this.startBattle({
      kind,
      tileKey,
      title: data.title,
      reward: data.reward,
      phaseIndex: options.phaseIndex ?? null,
      enemy: this.spawnCreature(data.speciesId, data.level, {
        boss: options.boss === false ? false : kind !== "wild" && kind !== "trainer",
        eliteName: data.title,
      }),
      intro: data.note,
    });
  }

  private startEliteBattle(): void {
    const data = ELITE_FOUR_DATA[this.state.eliteWins];
    if (!data) {
      return;
    }

    this.startTileBattle("elite", data, ELITE_FOUR_TILE_KEY, {
      boss: true,
      phaseIndex: this.state.eliteWins,
    });
  }

  private startBattle(payload: {
    kind: BattleKind;
    tileKey: string;
    enemy: Creature;
    intro: string;
    title?: string;
    reward?: Reward;
    phaseIndex?: number | null;
  }): void {
    this.ensureLivingActive();

    if (!this.getActiveCreature()) {
      this.recoverFromFullPartyDefeat();
      return;
    }

    this.state.battle = {
      kind: payload.kind,
      tileKey: payload.tileKey,
      enemy: payload.enemy,
      intro: payload.intro,
      title: payload.title || this.getCreatureDisplayName(payload.enemy),
      reward: payload.reward || {},
      phaseIndex: payload.phaseIndex ?? null,
      turn: 1,
    };

    this.logMessage(this.getBattleStartLog(this.state.battle.kind, this.state.battle.title));
  }

  private resolveMove(actor: Creature, target: Creature, move: MoveDefinition, playerOwned: boolean): void {
    if (move.power) {
      const multiplier = this.getTypeMultiplier(move.type, target.type);
      const raw = actor.attack + move.power + Math.floor(actor.level / 2) - target.resilience;
      let damage = Math.max(4, Math.round(raw * multiplier));

      if (!playerOwned) {
        damage = Math.max(3, Math.round(damage * (actor.boss ? 0.72 : 0.84)));
      }

      const result = this.applyDamage(target, damage);
      const effectiveness = multiplier > 1.15 ? " Super effective." : multiplier < 0.9 ? " Glancing hit." : "";
      this.logMessage(`${this.getCreatureDisplayName(actor)} used ${move.name} for ${result.damage} damage.${effectiveness}`);
    }

    if (move.heal) {
      const before = actor.currentHp;
      actor.currentHp = Math.min(actor.maxHp, actor.currentHp + move.heal + Math.floor(actor.level / 3));
      this.logMessage(`${this.getCreatureDisplayName(actor)} used ${move.name} and recovered ${actor.currentHp - before} HP.`);
    }

    if (move.shield) {
      actor.shield = Math.min(40, actor.shield + move.shield + Math.floor(actor.level / 4));
      this.logMessage(`${this.getCreatureDisplayName(actor)} used ${move.name} and raised shield to ${actor.shield}.`);
    }

    if (!playerOwned) {
      this.ensureLivingActive();
    }
  }

  private enemyTurn(): void {
    if (!this.state.battle) {
      return;
    }

    const active = this.getActiveCreature();
    const enemy = this.state.battle.enemy;

    if (!active || active.currentHp <= 0) {
      if (!this.ensureLivingActive()) {
        this.recoverFromFullPartyDefeat();
        return;
      }
    }

    const actingTarget = this.getActiveCreature();
    if (!actingTarget) {
      this.recoverFromFullPartyDefeat();
      return;
    }

    const move = this.chooseEnemyMove(enemy);
    this.resolveMove(enemy, actingTarget, move, false);

    if (actingTarget.currentHp <= 0) {
      this.logMessage(`${this.getCreatureDisplayName(actingTarget)} dropped out of the battle.`);

      if (!this.ensureLivingActive()) {
        this.recoverFromFullPartyDefeat();
        return;
      }

      const nextLead = this.getActiveCreature();
      if (nextLead) {
        this.logMessage(`${this.getCreatureDisplayName(nextLead)} jumps back into the fight.`);
      }
    }
  }

  private chooseEnemyMove(enemy: Creature): MoveDefinition {
    const moveIds = enemy.moves;
    const healMove = moveIds.map((id) => MOVE_LIBRARY[id]).find((move) => move?.heal);
    const shieldMove = moveIds.map((id) => MOVE_LIBRARY[id]).find((move) => move?.shield);
    const attackMoves = moveIds
      .map((id) => MOVE_LIBRARY[id])
      .filter((move): move is MoveDefinition => Boolean(move?.power))
      .sort((left, right) => (right.power || 0) - (left.power || 0));
    const hpRatio = enemy.currentHp / enemy.maxHp;

    if (healMove && hpRatio < 0.28 && this.nextRoll() > 0.82) {
      return healMove;
    }

    if (shieldMove && hpRatio < 0.75 && enemy.shield < 6 && this.nextRoll() > 0.84) {
      return shieldMove;
    }

    return attackMoves[0] || MOVE_LIBRARY[moveIds[0]];
  }

  private finishBattle(result: "win"): void {
    if (!this.state.battle) {
      return;
    }

    const active = this.getActiveCreature();
    const tileKey = this.state.battle.tileKey;
    const battleKind = this.state.battle.kind;
    const reward = this.state.battle.reward || {};
    const battleTitle = this.state.battle.title || this.getCreatureDisplayName(this.state.battle.enemy);
    const phaseIndex = this.state.battle.phaseIndex;
    let leadXp = 10;
    let teamXp = 4;
    let recoveryHeal = 8;
    let recoveryShield = 4;
    let queueNextElite = false;

    if (battleKind === "wild" && result === "win") {
      this.state.map.cleared[tileKey] = true;
      if (this.nextRoll() > 0.7) {
        this.state.inventory.patches += 1;
        this.logMessage("You recover a spare spirit salve after the clash.");
      }
    } else if (battleKind === "trainer") {
      this.state.map.cleared[tileKey] = true;
      this.grantSupplies(reward);
      this.logMessage(`${battleTitle} yields the path and offers sect supplies.`);
      leadXp = 12;
      recoveryHeal = 10;
      recoveryShield = 5;
    } else if (battleKind === "rival") {
      this.state.map.cleared[tileKey] = true;
      if (!this.state.rivalsCleared.includes(tileKey)) {
        this.state.rivalsCleared.push(tileKey);
      }
      this.grantSupplies(reward);
      this.logMessage(`${battleTitle} finally concedes and promises the next duel will decide everything.`);
      if (tileKey === INTRO_RIVAL_TILE_KEY && this.state.storyStep !== "campaign") {
        this.state.storyStep = "first-route-briefing";
        this.state.dialogue = this.createDialogue(POST_RIVAL_DIALOGUE);
      }
      leadXp = 18;
      teamXp = 6;
      recoveryHeal = 12;
      recoveryShield = 6;
    } else if (battleKind === "gym") {
      this.state.map.cleared[tileKey] = true;
      if (!this.state.gymsCleared.includes(tileKey)) {
        this.state.gymsCleared.push(tileKey);
      }
      this.grantSupplies(reward);
      this.logMessage(`${battleTitle} awards a trial seal and opens the next path.`);
      leadXp = 18;
      teamXp = 6;
      recoveryHeal = 12;
      recoveryShield = 6;
    } else if (battleKind === "villain") {
      this.state.map.cleared[tileKey] = true;
      if (!this.state.villainsCleared.includes(tileKey)) {
        this.state.villainsCleared.push(tileKey);
      }
      this.grantSupplies(reward);
      this.logMessage(`${battleTitle} drops their siphon array and scrambles out of the route.`);
      if (this.state.villainsCleared.length >= Object.keys(VILLAIN_TILE_DATA).length) {
        this.logMessage("Null Court's outer camps are broken. The Skyvault seal finally starts responding.");
      }
      leadXp = 18;
      teamXp = 6;
      recoveryHeal = 12;
      recoveryShield = 6;
    } else if (battleKind === "warden") {
      this.state.map.cleared[tileKey] = true;
      if (!this.state.bossesCleared.includes(tileKey)) {
        this.state.bossesCleared.push(tileKey);
      }
      this.grantSupplies(reward);
      this.logMessage(`${battleTitle} yields. That path stays open now.`);
      if (this.state.bossesCleared.length >= Object.keys(BOSS_TILE_DATA).length) {
        this.logMessage("All spirit guardians are down. The mountain roads are almost clear.");
      }
      leadXp = 16;
      teamXp = 6;
      recoveryHeal = 14;
      recoveryShield = 8;
    } else if (battleKind === "legendary") {
      this.state.map.cleared[tileKey] = true;
      this.state.legendaryCleared = true;
      this.grantSupplies(reward);
      this.addCreatureToRoster(
        this.spawnCreature(LEGENDARY_TILE_DATA[tileKey].speciesId, LEGENDARY_TILE_DATA[tileKey].level, {
          currentHp: Math.round(this.state.battle.enemy.maxHp * 0.8),
        })
      );
      this.logMessage("The Ninefold Sky Hydra settles, accepts your contract, and joins your party.");
      leadXp = 22;
      teamXp = 8;
      recoveryHeal = 16;
      recoveryShield = 8;
    } else if (battleKind === "elite") {
      this.grantSupplies(reward);
      this.state.eliteWins = Math.max(this.state.eliteWins, Number(phaseIndex) + 1);
      leadXp = 20;
      teamXp = 8;
      recoveryHeal = 14;
      recoveryShield = 7;

      if (this.state.eliteWins >= ELITE_FOUR_DATA.length) {
        this.state.map.cleared[ELITE_FOUR_TILE_KEY] = true;
        this.logMessage(`${battleTitle} falls. The Four Peak Trials are clear and Solenne is waiting.`);
      } else {
        const nextElite = ELITE_FOUR_DATA[this.state.eliteWins];
        this.logMessage(`${battleTitle} is down. ${nextElite.title} steps forward immediately.`);
        queueNextElite = true;
      }
    } else if (battleKind === "champion") {
      this.state.map.cleared[tileKey] = true;
      this.state.championCleared = true;
      this.state.completed = true;
      this.grantSupplies(reward);
      this.logMessage("Ascendant Solenne yields the summit. The whole region now knows your path.");
      leadXp = 24;
      teamXp = 10;
      recoveryHeal = 18;
      recoveryShield = 8;
    }

    if (active) {
      this.gainXp(active, leadXp, true);
    }

    this.state.party
      .filter((creature) => creature.id !== active?.id && creature.currentHp > 0)
      .forEach((creature) => this.gainXp(creature, teamXp, true));

    this.grantRouteRecovery(recoveryHeal, recoveryShield);
    this.state.battle = null;

    if (queueNextElite) {
      this.startEliteBattle();
    }

    this.syncState();
  }

  private addCreatureToRoster(creature: Creature): void {
    if (this.state.party.length < TEAM_LIMIT) {
      this.state.party.push(creature);
    } else {
      this.state.reserve.push(creature);
    }
  }

  private grantRouteRecovery(healAmount: number, shieldAmount: number): void {
    this.state.party
      .filter((creature) => creature.currentHp > 0)
      .forEach((creature) => {
        creature.currentHp = Math.min(creature.maxHp, creature.currentHp + healAmount);
        creature.shield = Math.min(40, creature.shield + shieldAmount);
      });
  }

  private gainXp(creature: Creature | null, amount: number, quiet: boolean): void {
    if (!creature) {
      return;
    }

    creature.xp += amount;
    let leveled = false;

    while (creature.xp >= this.xpThreshold(creature.level)) {
      creature.xp -= this.xpThreshold(creature.level);
      creature.level += 1;
      const refreshed = this.hydrateCreature({
        id: creature.id,
        speciesId: creature.speciesId,
        level: creature.level,
        xp: creature.xp,
        currentHp: creature.currentHp,
        shield: 0,
        eliteName: creature.eliteName,
        boss: creature.boss,
      });
      creature.maxHp = refreshed.maxHp;
      creature.attack = refreshed.attack;
      creature.resilience = refreshed.resilience;
      creature.speed = refreshed.speed;
      creature.currentHp = creature.maxHp;
      creature.shield = 0;
      leveled = true;
    }

    if (!quiet) {
      this.logMessage(`${this.getCreatureDisplayName(creature)} banked ${amount} XP.`);
    } else if (leveled) {
      this.logMessage(`${this.getCreatureDisplayName(creature)} hit level ${creature.level} and fully recovered.`);
    }
  }

  private xpThreshold(level: number): number {
    return 12 + level * 6;
  }

  private recoverFromFullPartyDefeat(): void {
    const lostDuringLeague = Boolean(this.state.battle && (this.state.battle.kind === "elite" || this.state.battle.kind === "champion"));
    const lostIntroRival = Boolean(this.state.battle && this.state.battle.kind === "rival" && this.state.storyStep === "rival-duel");
    this.state.battle = null;
    this.state.map.mapId = "aster-hamlet";
    this.state.map.position = { x: 1, y: 1 };
    this.state.party.forEach((creature) => {
      creature.currentHp = Math.max(8, Math.round(creature.maxHp * 0.65));
      creature.shield = 0;
    });
    this.state.activeCreatureId = this.chooseValidActiveId(this.state);

    if (lostDuringLeague) {
      this.state.eliteWins = 0;
      this.logMessage("Summit defeat. You wake back in Aster Hamlet and the Four Peak gauntlet resets.");
    } else if (lostIntroRival) {
      this.state.dialogue = this.createDialogue(INTRO_RIVAL_DIALOGUE);
      this.state.storyStep = "rival-taunt";
      this.logMessage("Kael sends you back to the pavilion and demands you try again once your spirit steadies.");
    } else {
      this.logMessage("Your party blacks out and returns to Aster Hamlet to recover.");
    }

    this.syncState();
  }

  private ensureLivingActive(): boolean {
    if (this.state.party.some((creature) => creature.id === this.state.activeCreatureId && creature.currentHp > 0)) {
      return true;
    }

    const firstLiving = this.state.party.find((creature) => creature.currentHp > 0);
    this.state.activeCreatureId = firstLiving ? firstLiving.id : null;
    return Boolean(firstLiving);
  }

  private getActiveCreature(): Creature | null {
    return this.state.party.find((creature) => creature.id === this.state.activeCreatureId) || null;
  }

  private applyDamage(target: Creature, amount: number): { damage: number } {
    const shieldAbsorb = Math.min(target.shield, amount);
    target.shield -= shieldAbsorb;
    const hpDamage = amount - shieldAbsorb;
    target.currentHp = Math.max(0, target.currentHp - hpDamage);
    return { damage: shieldAbsorb + hpDamage };
  }

  private grantSupplies(reward: Reward): void {
    this.state.inventory.patches += reward.patches || 0;
    this.state.inventory.sparks += reward.sparks || 0;
    this.state.inventory.anchors += reward.anchors || 0;
  }

  private getTypeMultiplier(attackType: Creature["type"], defendType: Creature["type"]): number {
    return TYPE_ADVANTAGE[attackType]?.[defendType] || 1;
  }

  private nextRoll(): number {
    this.state.rngState = (this.state.rngState * 48271) % 2147483647;
    return this.state.rngState / 2147483647;
  }

  private isWalkable(mapId: MapId, x: number, y: number): boolean {
    return getTile(mapId, x, y) !== "#";
  }

  private logMessage(message: string): void {
    this.state.log.unshift(message);
    this.state.log = this.state.log.slice(0, MAX_LOG);
  }

  private buildSavePayload(): Omit<GameState, "storageMode"> {
    return {
      version: SAVE_VERSION,
      sequence: this.state.sequence,
      rngState: this.state.rngState,
      storyStep: this.state.storyStep,
      starterChosen: this.state.starterChosen,
      starterSpeciesId: this.state.starterSpeciesId,
      activeCreatureId: this.state.activeCreatureId,
      party: this.state.party,
      reserve: this.state.reserve,
      inventory: this.state.inventory,
      map: this.state.map,
      gymsCleared: this.state.gymsCleared,
      bossesCleared: this.state.bossesCleared,
      villainsCleared: this.state.villainsCleared,
      rivalsCleared: this.state.rivalsCleared,
      eliteWins: this.state.eliteWins,
      legendaryCleared: this.state.legendaryCleared,
      championCleared: this.state.championCleared,
      completed: this.state.completed,
      dialogue: this.state.dialogue,
      battle: this.state.battle,
      log: this.state.log,
      lastSavedAt: this.state.lastSavedAt,
    };
  }

  private persistState(): void {
    this.state.lastSavedAt = new Date().toISOString();
    if (this.state.storageMode !== "local") {
      return;
    }

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.buildSavePayload()));
    } catch (error) {
      this.state.storageMode = "manual";
      this.logMessage("Autosave fell back to manual mode. Export your save before closing the tab.");
    }
  }

  private syncState(): void {
    this.persistState();
    this.emit();
  }

  private emit(): void {
    this.listeners.forEach((listener) => listener(this.state));
  }

  private getBattleStartLog(kind: BattleKind, title: string): string {
    if (kind === "trainer") {
      return `${title} steps onto the path. Disciple duel begins.`;
    }

    if (kind === "rival") {
      return `${title} cuts you off and issues a rival challenge.`;
    }

    if (kind === "gym") {
      return `${title} opens the trial court. Trial seal match live.`;
    }

    if (kind === "villain") {
      return `Null Court intercept: ${title} cuts the route and powers up a siphon array.`;
    }

    if (kind === "warden") {
      return `${title} descends onto the path. Guardian clash begins.`;
    }

    if (kind === "legendary") {
      return `${title} wakes beneath the seal. Heavenly beast encounter begins.`;
    }

    if (kind === "elite") {
      return `${title} takes the stair. Four Peak trial live.`;
    }

    if (kind === "champion") {
      return `${title} takes the summit. Final ascendant duel begins.`;
    }

    return `${title} slips from the spirit grove.`;
  }

  private getCreatureDisplayName(creature: Creature): string {
    return creature.eliteName || creature.name;
  }

  private migrateTileKey(tileKey: string): string {
    return LEGACY_TILE_KEY_MAP[tileKey] || tileKey;
  }

  private migrateKeyList(values: string[]): string[] {
    return values.map((value) => (value.includes(":") ? value : `violet-range:${this.migrateTileKey(value)}`));
  }

  private migrateKeyRecord(values: Record<string, boolean>): Record<string, boolean> {
    const next: Record<string, boolean> = {};
    Object.entries(values).forEach(([key, value]) => {
      const migrated = key.includes(":") ? key : `violet-range:${this.migrateTileKey(key)}`;
      next[migrated] = value;
    });
    return next;
  }

  private canUseWarp(tileKey: string): boolean {
    if (tileKey === "aster-hamlet:10,4" && this.state.storyStep !== "campaign") {
      this.logMessage("Kael still blocks the east gate. Finish the rite before leaving Aster Hamlet.");
      return false;
    }

    return true;
  }
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function percentage(value: number, max: number): number {
  if (!max) {
    return 0;
  }

  return clamp(Math.round((value / max) * 100), 0, 100);
}

export function getProgressText(state: GameState): string {
  return (
    `Trial Seals ${state.gymsCleared.length}/${Object.keys(GYM_TILE_DATA).length} | ` +
    `Guardians ${state.bossesCleared.length}/${Object.keys(BOSS_TILE_DATA).length} | ` +
    `Null Court ${state.villainsCleared.length}/${Object.keys(VILLAIN_TILE_DATA).length} | ` +
    `Rivals ${state.rivalsCleared.length}/${Object.keys(RIVAL_TILE_DATA).length} | ` +
    `Peaks ${state.eliteWins}/${ELITE_FOUR_DATA.length}`
  );
}

export function getBattleHint(kind: BattleKind): string {
  if (kind === "wild") {
    return "Binding is guaranteed below 40% HP if you still carry a Binding Seal.";
  }

  if (kind === "elite") {
    return "The Four Peak gauntlet chains forward immediately, so preserve vitality and shield between rounds.";
  }

  if (kind === "rival") {
    return "Kael fights harder than standard disciples and usually punishes greedy item turns.";
  }

  return "Scripted battles cannot be bound. Switching and items still cost you an enemy response.";
}

export function getSummaryMilestones(state: GameState): Array<{ label: string; value: string }> {
  return [
    {
      label: "Trial Seals",
      value: `${state.gymsCleared.length}/${Object.keys(GYM_TILE_DATA).length}`,
    },
    {
      label: "Guardians",
      value: `${state.bossesCleared.length}/${Object.keys(BOSS_TILE_DATA).length}`,
    },
    {
      label: "Null Court",
      value: `${state.villainsCleared.length}/${Object.keys(VILLAIN_TILE_DATA).length}`,
    },
    {
      label: "Rivals",
      value: `${state.rivalsCleared.length}/${Object.keys(RIVAL_TILE_DATA).length}`,
    },
    {
      label: "Hydra",
      value: state.legendaryCleared ? "Calmed" : "Locked",
    },
    {
      label: "Four Peaks",
      value: `${state.eliteWins}/${ELITE_FOUR_DATA.length}`,
    },
  ];
}

export function getWorldBounds(): { width: number; height: number } {
  const rows = getMapRows("violet-range");
  return {
    width: rows[0].length,
    height: rows.length,
  };
}

import * as Phaser from "phaser";

import { MAP_ASSET_PATHS, TILE_CODE_BY_GID } from "./content";
import type { GameState, MapId, TileCode } from "./types";

const TILE_SIZE = 54;

type RegionViewOptions = {
  onTileClick: (x: number, y: number) => void;
};

type TiledObject = {
  id: number;
  name: string;
  type: string;
  x: number;
  y: number;
  width: number;
  height: number;
};

type TiledLayer = {
  name: string;
  type: string;
  data?: number[];
  objects?: TiledObject[];
};

type TiledMapData = {
  width: number;
  height: number;
  tilewidth: number;
  tileheight: number;
  layers: TiledLayer[];
};

const TILE_COLORS: Record<TileCode, number> = {
  "#": 0x14253c,
  ".": 0x2d4d60,
  I: 0x5c4e44,
  S: 0x6d6f8e,
  g: 0x557842,
  c: 0x7d5d34,
  h: 0x4b6777,
  t: 0x8a6244,
  R: 0x7b527d,
  G: 0x275b69,
  V: 0x6f2734,
  B: 0x5f4b33,
  L: 0x534089,
  E: 0x495463,
  X: 0x7c6a2a,
};

const LANDMARK_COLORS: Record<string, number> = {
  mentor: 0xf3d8ac,
  rival: 0xffa1ea,
  trial: 0x79ddff,
  guardian: 0xf4d27e,
  legendary: 0xd3b2ff,
  elite: 0xbfcfff,
  champion: 0xffef8d,
  spawn: 0xf3d8ac,
};

class RegionScene extends Phaser.Scene {
  private readonly options: RegionViewOptions;
  private currentMapId: MapId | null = null;
  private mapData: TiledMapData | null = null;
  private terrainLayer: TiledLayer | null = null;
  private decorLayer: TiledLayer | null = null;
  private landmarkLayerData: TiledLayer | null = null;
  private backdrop!: Phaser.GameObjects.Graphics;
  private groundLayer!: Phaser.GameObjects.Container;
  private decorLayerContainer!: Phaser.GameObjects.Container;
  private overlayLayer!: Phaser.GameObjects.Container;
  private landmarkLayer!: Phaser.GameObjects.Container;
  private tileSprites = new Map<string, Phaser.GameObjects.Image>();
  private tileOverlays = new Map<string, Phaser.GameObjects.Rectangle>();
  private decorSprites: Phaser.GameObjects.GameObject[] = [];
  private landmarkSprites: Phaser.GameObjects.GameObject[] = [];
  private player!: Phaser.GameObjects.Image;
  private playerShadow!: Phaser.GameObjects.Ellipse;
  private state: GameState | null = null;
  private hoverTileKey: string | null = null;
  private ready = false;

  constructor(options: RegionViewOptions) {
    super("region-scene");
    this.options = options;
  }

  preload(): void {
    (Object.entries(MAP_ASSET_PATHS) as Array<[MapId, string]>).forEach(([mapId, path]) => {
      this.load.json(`map:${mapId}`, path);
    });
  }

  create(): void {
    this.createTextures();

    this.backdrop = this.add.graphics();
    this.backdrop.setDepth(0);

    this.groundLayer = this.add.container(0, 0);
    this.groundLayer.setDepth(1);
    this.decorLayerContainer = this.add.container(0, 0);
    this.decorLayerContainer.setDepth(2);
    this.landmarkLayer = this.add.container(0, 0);
    this.landmarkLayer.setDepth(3);
    this.overlayLayer = this.add.container(0, 0);
    this.overlayLayer.setDepth(4);

    this.playerShadow = this.add.ellipse(0, 0, TILE_SIZE * 0.48, TILE_SIZE * 0.2, 0x08121c, 0.55);
    this.playerShadow.setDepth(5);
    this.player = this.add.image(0, 0, "player-avatar");
    this.player.setDepth(6);
    this.tweens.add({
      targets: this.player,
      y: { from: 0, to: -5 },
      duration: 650,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
    });

    this.input.setDefaultCursor("pointer");
    this.input.on("pointerdown", (pointer: Phaser.Input.Pointer) => {
      const tileX = Math.floor(pointer.worldX / TILE_SIZE);
      const tileY = Math.floor(pointer.worldY / TILE_SIZE);
      if (this.isInBounds(tileX, tileY)) {
        this.options.onTileClick(tileX, tileY);
      }
    });
    this.input.on("pointermove", (pointer: Phaser.Input.Pointer) => {
      const tileX = Math.floor(pointer.worldX / TILE_SIZE);
      const tileY = Math.floor(pointer.worldY / TILE_SIZE);
      const nextHoverKey = this.isInBounds(tileX, tileY) ? `${tileX},${tileY}` : null;
      if (nextHoverKey !== this.hoverTileKey) {
        this.hoverTileKey = nextHoverKey;
        this.redraw();
      }
    });
    this.input.on("gameout", () => {
      if (this.hoverTileKey) {
        this.hoverTileKey = null;
        this.redraw();
      }
    });

    this.ready = true;
  }

  applyState(state: GameState): void {
    this.state = state;
    if (this.currentMapId !== state.map.mapId) {
      this.loadMap(state.map.mapId);
    }
    this.redraw();
  }

  private createTextures(): void {
    (Object.keys(TILE_COLORS) as TileCode[]).forEach((tileCode) => {
      const key = `tile-${tileCode}`;
      if (!this.textures.exists(key)) {
        this.textures.addCanvas(key, this.buildTileCanvas(tileCode));
      }
    });

    if (!this.textures.exists("player-avatar")) {
      this.textures.addCanvas("player-avatar", this.buildNpcCanvas(0xb28a4d, "#fff1c1", "#5a2b27"));
    }
    if (!this.textures.exists("npc-mentor")) {
      this.textures.addCanvas("npc-mentor", this.buildNpcCanvas(0xd8bb77, "#f2e4c5", "#273045"));
    }
    if (!this.textures.exists("npc-rival")) {
      this.textures.addCanvas("npc-rival", this.buildNpcCanvas(0xd56fc8, "#f6cee8", "#3a1b44"));
    }
    if (!this.textures.exists("decor-house")) {
      this.textures.addCanvas("decor-house", this.buildDecorCanvas("house"));
    }
    if (!this.textures.exists("decor-tree")) {
      this.textures.addCanvas("decor-tree", this.buildDecorCanvas("tree"));
    }
    if (!this.textures.exists("decor-gate")) {
      this.textures.addCanvas("decor-gate", this.buildDecorCanvas("gate"));
    }
    if (!this.textures.exists("decor-lantern")) {
      this.textures.addCanvas("decor-lantern", this.buildDecorCanvas("lantern"));
    }
    if (!this.textures.exists("decor-shelf")) {
      this.textures.addCanvas("decor-shelf", this.buildDecorCanvas("shelf"));
    }
    if (!this.textures.exists("decor-rug")) {
      this.textures.addCanvas("decor-rug", this.buildDecorCanvas("rug"));
    }
  }

  private loadMap(mapId: MapId): void {
    const nextMapData = this.cache.json.get(`map:${mapId}`) as TiledMapData;
    if (!nextMapData) {
      return;
    }

    this.currentMapId = mapId;
    this.mapData = nextMapData;
    this.terrainLayer = nextMapData.layers.find((layer) => layer.name === "terrain") || null;
    this.decorLayer = nextMapData.layers.find((layer) => layer.name === "decor") || null;
    this.landmarkLayerData = nextMapData.layers.find((layer) => layer.name === "landmarks") || null;

    this.cameras.main.setBounds(0, 0, nextMapData.width * TILE_SIZE, nextMapData.height * TILE_SIZE);
    this.clearMapLayers();
    this.drawBackdrop(nextMapData.width * TILE_SIZE, nextMapData.height * TILE_SIZE, mapId);
    this.buildTiles();
    this.buildDecor();
    this.buildLandmarks();
  }

  private clearMapLayers(): void {
    this.tileSprites.forEach((sprite) => sprite.destroy());
    this.tileOverlays.forEach((overlay) => overlay.destroy());
    this.decorSprites.forEach((sprite) => sprite.destroy());
    this.landmarkSprites.forEach((sprite) => sprite.destroy());
    this.tileSprites.clear();
    this.tileOverlays.clear();
    this.decorSprites = [];
    this.landmarkSprites = [];
  }

  private buildTiles(): void {
    if (!this.terrainLayer?.data || !this.mapData) {
      return;
    }

    for (let y = 0; y < this.mapData.height; y += 1) {
      for (let x = 0; x < this.mapData.width; x += 1) {
        const gid = this.terrainLayer.data[y * this.mapData.width + x] || 1;
        const tileCode = TILE_CODE_BY_GID[gid] || "#";
        const tileKey = `${x},${y}`;
        const image = this.add.image(x * TILE_SIZE + TILE_SIZE / 2, y * TILE_SIZE + TILE_SIZE / 2, `tile-${tileCode}`);
        image.setScale(TILE_SIZE / 24);
        this.groundLayer.add(image);
        this.tileSprites.set(tileKey, image);

        const overlay = this.add.rectangle(
          x * TILE_SIZE + TILE_SIZE / 2,
          y * TILE_SIZE + TILE_SIZE / 2,
          TILE_SIZE - 8,
          TILE_SIZE - 8,
          0xf7ead0,
          0
        );
        overlay.setStrokeStyle(0, 0, 0);
        this.overlayLayer.add(overlay);
        this.tileOverlays.set(tileKey, overlay);
      }
    }
  }

  private buildDecor(): void {
    const objects = this.decorLayer?.objects || [];
    for (const object of objects) {
      const textureKey = `decor-${object.type}`;
      const sprite = this.add.image(
        (object.x + object.width / 2) * (TILE_SIZE / this.mapData!.tilewidth),
        (object.y + object.height / 2) * (TILE_SIZE / this.mapData!.tileheight),
        textureKey
      );
      sprite.setScale(1.1);
      this.decorLayerContainer.add(sprite);
      this.decorSprites.push(sprite);
    }
  }

  private buildLandmarks(): void {
    const objects = this.landmarkLayerData?.objects || [];
    for (const object of objects) {
      const tileX = Math.round(object.x / this.mapData!.tilewidth);
      const tileY = Math.round(object.y / this.mapData!.tileheight);
      const container = this.add.container(tileX * TILE_SIZE + TILE_SIZE / 2, tileY * TILE_SIZE + TILE_SIZE / 2);
      const ring = this.add.circle(0, 0, TILE_SIZE * 0.16, LANDMARK_COLORS[object.type] || 0xd8bb77, 0.26);
      ring.setStrokeStyle(2, LANDMARK_COLORS[object.type] || 0xd8bb77, 0.8);
      container.add(ring);

      if (object.type === "mentor") {
        container.add(this.add.image(0, -10, "npc-mentor"));
      } else if (object.type === "rival") {
        container.add(this.add.image(0, -10, "npc-rival"));
      } else {
        container.add(this.add.star(0, -4, 4, 6, 11, LANDMARK_COLORS[object.type] || 0xd8bb77, 1));
      }

      this.landmarkLayer.add(container);
      this.landmarkSprites.push(container);
    }
  }

  private redraw(): void {
    if (!this.ready || !this.mapData || !this.terrainLayer || !this.terrainLayer.data || !this.state) {
      return;
    }

    for (let y = 0; y < this.mapData.height; y += 1) {
      for (let x = 0; x < this.mapData.width; x += 1) {
        const gid = this.terrainLayer.data[y * this.mapData.width + x] || 1;
        const tileCode = TILE_CODE_BY_GID[gid] || "#";
        const tileKey = `${x},${y}`;
        const current = this.state.map.position.x === x && this.state.map.position.y === y;
        const reachable =
          Math.abs(this.state.map.position.x - x) + Math.abs(this.state.map.position.y - y) === 1 && tileCode !== "#";
        const cleared =
          Boolean(this.state.map.cleared[`${this.state.map.mapId}:${tileKey}`]) && !["#", ".", "S", "I", "h", "E", "X", "L"].includes(tileCode);
        const hovered = this.hoverTileKey === tileKey;
        const sprite = this.tileSprites.get(tileKey);
        const overlay = this.tileOverlays.get(tileKey);

        if (sprite) {
          sprite.setAlpha(cleared ? 0.55 : tileCode === "#" ? 0.94 : 1);
        }

        if (overlay) {
          const fillAlpha = current ? 0.36 : hovered ? 0.16 : reachable ? 0.08 : 0;
          const fillColor = current ? 0xf2d98f : hovered ? 0xfff0c8 : 0xf7ead0;
          overlay.setFillStyle(fillColor, fillAlpha);
          overlay.setStrokeStyle(current ? 3 : hovered ? 2 : reachable ? 1 : 0, current ? 0x6f5117 : 0xfff0c8, current ? 0.95 : 0.45);
        }
      }
    }

    this.placePlayer();
  }

  private placePlayer(): void {
    if (!this.state) {
      return;
    }

    const worldX = this.state.map.position.x * TILE_SIZE + TILE_SIZE / 2;
    const worldY = this.state.map.position.y * TILE_SIZE + TILE_SIZE / 2;
    this.player.setPosition(worldX, worldY - 12);
    this.playerShadow.setPosition(worldX, worldY + TILE_SIZE * 0.18);
    this.cameras.main.centerOn(worldX, worldY);
  }

  private drawBackdrop(width: number, height: number, mapId: MapId): void {
    this.backdrop.clear();

    if (mapId === "elder-pavilion") {
      this.backdrop.fillGradientStyle(0x3a2f2a, 0x3a2f2a, 0x120d0b, 0x120d0b, 1);
      this.backdrop.fillRect(0, 0, width, height);
      this.backdrop.fillStyle(0x9d6e42, 0.22);
      for (let x = 0; x < width; x += 72) {
        this.backdrop.fillRect(x, 0, 8, height);
      }
      return;
    }

    this.backdrop.fillGradientStyle(0x27496a, 0x27496a, 0x0a1119, 0x0a1119, 1);
    this.backdrop.fillRect(0, 0, width, height);
    this.backdrop.fillStyle(0x9ac6eb, 0.18);
    this.backdrop.fillEllipse(width * 0.22, height * 0.14, width * 0.4, height * 0.18);
    this.backdrop.fillEllipse(width * 0.74, height * 0.12, width * 0.46, height * 0.16);
    this.backdrop.fillStyle(0x1a2c46, 0.96);
    this.backdrop.beginPath();
    this.backdrop.moveTo(0, height * 0.5);
    this.backdrop.lineTo(width * 0.15, height * 0.32);
    this.backdrop.lineTo(width * 0.29, height * 0.48);
    this.backdrop.lineTo(width * 0.44, height * 0.28);
    this.backdrop.lineTo(width * 0.62, height * 0.52);
    this.backdrop.lineTo(width * 0.8, height * 0.34);
    this.backdrop.lineTo(width, height * 0.48);
    this.backdrop.lineTo(width, height);
    this.backdrop.lineTo(0, height);
    this.backdrop.closePath();
    this.backdrop.fillPath();
    this.backdrop.fillStyle(mapId === "aster-hamlet" ? 0x54734b : 0x456a49, 0.26);
    this.backdrop.fillRect(0, height * 0.74, width, height * 0.26);
  }

  private buildTileCanvas(tileCode: TileCode): HTMLCanvasElement {
    const canvas = document.createElement("canvas");
    canvas.width = 24;
    canvas.height = 24;
    const context = canvas.getContext("2d");
    if (!context) {
      return canvas;
    }

    context.imageSmoothingEnabled = false;
    context.fillStyle = "#08121c";
    context.fillRect(0, 0, 24, 24);
    context.fillStyle = `#${TILE_COLORS[tileCode].toString(16).padStart(6, "0")}`;
    context.fillRect(2, 2, 20, 20);

    if (tileCode === "#") {
      context.fillStyle = "#223651";
      for (let row = 2; row < 22; row += 6) {
        context.fillRect(2, row, 20, 2);
      }
      context.fillStyle = "#09121a";
      context.fillRect(2, 18, 20, 4);
    } else if (tileCode === "I") {
      context.fillStyle = "#766151";
      context.fillRect(2, 2, 20, 20);
      context.fillStyle = "#4a3c34";
      for (let row = 3; row < 22; row += 5) {
        context.fillRect(2, row, 20, 1);
      }
    } else if (tileCode === ".") {
      context.fillStyle = "#466d83";
      context.fillRect(2, 9, 20, 5);
      context.fillStyle = "#5b8251";
      context.fillRect(2, 14, 20, 8);
      context.fillStyle = "#d6c79e";
      context.fillRect(6, 10, 12, 4);
    } else if (tileCode === "S") {
      context.fillStyle = "#688355";
      context.fillRect(2, 14, 20, 8);
      context.fillStyle = "#ead8b7";
      context.fillRect(5, 10, 14, 8);
      context.fillStyle = "#915749";
      context.fillRect(9, 12, 6, 6);
      context.fillStyle = "#b37a57";
      context.fillRect(4, 8, 16, 3);
    } else if (tileCode === "g") {
      context.fillStyle = "#6fa64f";
      for (let i = 0; i < 5; i += 1) {
        context.fillRect(3 + i * 4, 8 + (i % 2), 2, 10);
        context.fillRect(4 + i * 4, 10 + (i % 2), 2, 10);
      }
    } else if (tileCode === "c") {
      context.fillStyle = "#8b6336";
      context.fillRect(6, 8, 12, 10);
      context.fillStyle = "#d7b16e";
      context.fillRect(6, 8, 12, 2);
      context.fillStyle = "#f3d5a4";
      context.fillRect(11, 8, 2, 10);
    } else if (tileCode === "h") {
      context.fillStyle = "#6c8791";
      context.fillRect(4, 13, 16, 6);
      context.fillStyle = "#edf0df";
      context.fillRect(7, 9, 10, 5);
      context.fillStyle = "#f3d493";
      context.fillRect(10, 11, 4, 4);
    } else if (tileCode === "t") {
      context.fillStyle = "#cf9d68";
      context.beginPath();
      context.arc(12, 11, 5, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = "#603931";
      context.fillRect(9, 16, 6, 4);
    } else if (tileCode === "R") {
      context.fillStyle = "#efb1e2";
      context.beginPath();
      context.arc(12, 11, 5, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = "#5f2e6a";
      context.fillRect(9, 16, 6, 4);
    } else if (tileCode === "G") {
      context.fillStyle = "#2f5266";
      context.fillRect(5, 7, 14, 12);
      context.fillStyle = "#90dff4";
      context.fillRect(7, 9, 10, 4);
      context.fillStyle = "#eef4ef";
      context.fillRect(9, 13, 6, 6);
    } else if (tileCode === "V") {
      context.fillStyle = "#47202f";
      context.fillRect(5, 8, 14, 10);
      context.fillStyle = "#ff8798";
      context.fillRect(10, 6, 4, 4);
      context.fillStyle = "#220c13";
      context.fillRect(8, 18, 8, 2);
    } else if (tileCode === "B") {
      context.fillStyle = "#6f573b";
      context.fillRect(8, 6, 8, 13);
      context.fillStyle = "#f6d389";
      context.beginPath();
      context.arc(12, 10, 4, 0, Math.PI * 2);
      context.fill();
    } else if (tileCode === "L") {
      context.fillStyle = "#6f58ab";
      context.fillRect(8, 6, 8, 12);
      context.fillStyle = "#dcc7ff";
      context.beginPath();
      context.arc(12, 12, 5, 0, Math.PI * 2);
      context.fill();
    } else if (tileCode === "E") {
      context.fillStyle = "#667389";
      context.fillRect(4, 16, 16, 4);
      context.fillStyle = "#b8caef";
      for (let i = 0; i < 4; i += 1) {
        context.fillRect(5 + i * 4, 10 - i, 3, 10 + i);
      }
    } else if (tileCode === "X") {
      context.fillStyle = "#a06d2b";
      context.fillRect(7, 8, 10, 10);
      context.fillStyle = "#ffed95";
      context.fillRect(10, 5, 4, 4);
      context.fillRect(9, 18, 6, 2);
    }

    return canvas;
  }

  private buildNpcCanvas(bodyColor: number, faceColor: string, robeColor: string): HTMLCanvasElement {
    const canvas = document.createElement("canvas");
    canvas.width = 18;
    canvas.height = 24;
    const context = canvas.getContext("2d");
    if (!context) {
      return canvas;
    }

    context.imageSmoothingEnabled = false;
    context.fillStyle = faceColor;
    context.fillRect(6, 2, 6, 6);
    context.fillStyle = robeColor;
    context.fillRect(4, 8, 10, 10);
    context.fillStyle = `#${bodyColor.toString(16).padStart(6, "0")}`;
    context.fillRect(3, 10, 12, 9);
    context.fillStyle = "#1b1013";
    context.fillRect(4, 18, 3, 4);
    context.fillRect(11, 18, 3, 4);
    context.fillStyle = faceColor;
    context.fillRect(4, 8, 2, 5);
    context.fillRect(12, 8, 2, 5);

    return canvas;
  }

  private buildDecorCanvas(kind: "house" | "tree" | "gate" | "lantern" | "shelf" | "rug"): HTMLCanvasElement {
    const canvas = document.createElement("canvas");
    canvas.width = 32;
    canvas.height = 32;
    const context = canvas.getContext("2d");
    if (!context) {
      return canvas;
    }

    context.imageSmoothingEnabled = false;
    if (kind === "house") {
      context.fillStyle = "#b5815e";
      context.fillRect(6, 14, 20, 12);
      context.fillStyle = "#72463c";
      context.fillRect(14, 18, 4, 8);
      context.fillStyle = "#e5d8bb";
      context.fillRect(8, 16, 6, 5);
      context.fillRect(18, 16, 6, 5);
      context.fillStyle = "#a5624f";
      context.beginPath();
      context.moveTo(4, 14);
      context.lineTo(16, 5);
      context.lineTo(28, 14);
      context.fill();
    } else if (kind === "tree") {
      context.fillStyle = "#5a8242";
      context.beginPath();
      context.arc(16, 13, 9, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = "#3d562d";
      context.beginPath();
      context.arc(12, 15, 8, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = "#5b3a28";
      context.fillRect(14, 18, 4, 10);
    } else if (kind === "gate") {
      context.fillStyle = "#6e573b";
      context.fillRect(3, 10, 6, 18);
      context.fillRect(23, 10, 6, 18);
      context.fillRect(6, 10, 20, 4);
      context.fillStyle = "#f0d07c";
      context.fillRect(11, 13, 10, 2);
    } else if (kind === "lantern") {
      context.fillStyle = "#6a4b34";
      context.fillRect(15, 5, 2, 20);
      context.fillStyle = "#f6d389";
      context.fillRect(11, 11, 10, 8);
    } else if (kind === "shelf") {
      context.fillStyle = "#694934";
      context.fillRect(4, 7, 24, 20);
      context.fillStyle = "#b08c67";
      context.fillRect(4, 11, 24, 2);
      context.fillRect(4, 17, 24, 2);
      context.fillRect(4, 23, 24, 2);
    } else if (kind === "rug") {
      context.fillStyle = "#6f58ab";
      context.fillRect(5, 7, 22, 18);
      context.fillStyle = "#d9c7ff";
      context.fillRect(8, 10, 16, 12);
    }

    return canvas;
  }

  private isInBounds(x: number, y: number): boolean {
    return Boolean(this.mapData && x >= 0 && y >= 0 && x < this.mapData.width && y < this.mapData.height);
  }
}

export class PhaserRegionView {
  private readonly container: HTMLElement;
  private readonly scene: RegionScene;
  private readonly game: Phaser.Game;
  private readonly resizeObserver: ResizeObserver;

  constructor(container: HTMLElement, options: RegionViewOptions) {
    this.container = container;
    this.scene = new RegionScene(options);
    this.game = new Phaser.Game({
      type: Phaser.CANVAS,
      parent: container,
      width: Math.max(320, container.clientWidth || 320),
      height: Math.max(260, container.clientHeight || 260),
      backgroundColor: "#09131d",
      pixelArt: false,
      scene: [this.scene],
      scale: {
        mode: Phaser.Scale.NONE,
      },
    });

    this.resizeObserver = new ResizeObserver(() => {
      const width = Math.max(320, this.container.clientWidth || 320);
      const height = Math.max(260, this.container.clientHeight || 260);
      this.game.scale.resize(width, height);
    });
    this.resizeObserver.observe(this.container);
  }

  sync(state: GameState): void {
    this.scene.applyState(state);
  }

  dispose(): void {
    this.resizeObserver.disconnect();
    this.game.destroy(true);
    this.container.innerHTML = "";
  }
}

import Phaser from "phaser";
import { ISLAND_LOCATIONS, LAYER_INFO, type IslandLocation } from "../data/islandData";
import { saveManager } from "../data/SaveManager";
import { eventBus } from "../eventBus";
import { gameState } from "../gameState";
import { touchState } from "../touchInput";

const WORLD_WIDTH = 900;
const WORLD_HEIGHT = 760;
const PLAYER_SPEED = 200;
const INTERACT_RADIUS = 46;

export class IslandScene extends Phaser.Scene {
  private player!: Phaser.GameObjects.Arc;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd!: { w: Phaser.Input.Keyboard.Key; a: Phaser.Input.Keyboard.Key; s: Phaser.Input.Keyboard.Key; d: Phaser.Input.Keyboard.Key };
  private locationMarkers = new Map<string, Phaser.GameObjects.Container>();
  private nearLocation: IslandLocation | null = null;
  private interactKey!: Phaser.Input.Keyboard.Key;

  constructor() {
    super("island");
  }

  create() {
    this.cameras.main.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    this.physics.world.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    this.drawIsland();
    this.drawLocations();
    this.createPlayer();

    this.cameras.main.startFollow(this.player, true, 0.12, 0.12);
    this.cameras.main.setZoom(1);

    this.scale.on("resize", (gameSize: Phaser.Structs.Size) => {
      this.cameras.main.setSize(gameSize.width, gameSize.height);
    });

    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.wasd = {
        w: this.input.keyboard.addKey("W"),
        a: this.input.keyboard.addKey("A"),
        s: this.input.keyboard.addKey("S"),
        d: this.input.keyboard.addKey("D"),
      };
      this.interactKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    }

    eventBus.on("location:interact", () => {
      // overlay is handled in main.ts; nothing else to do here
    });

    document.getElementById("interact-btn")?.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      this.tryInteract();
    });
  }

  private drawIsland() {
    const g = this.add.graphics();
    // ocean background
    g.fillStyle(0x0d3a5c, 1);
    g.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    // island landmass
    g.fillStyle(0x4a9b5e, 1);
    g.fillEllipse(WORLD_WIDTH / 2, WORLD_HEIGHT / 2 + 20, WORLD_WIDTH - 140, WORLD_HEIGHT - 160);

    // sandy shoreline ring
    g.lineStyle(28, 0xe8d9a0, 1);
    g.strokeEllipse(WORLD_WIDTH / 2, WORLD_HEIGHT / 2 + 20, WORLD_WIDTH - 140, WORLD_HEIGHT - 160);

    // soft zone tints behind each layer's location cluster
    for (const layerKey of Object.keys(LAYER_INFO) as (keyof typeof LAYER_INFO)[]) {
      const locs = ISLAND_LOCATIONS.filter((l) => l.layer === layerKey);
      if (!locs.length) continue;
      const cx = locs.reduce((s, l) => s + l.x, 0) / locs.length;
      const cy = locs.reduce((s, l) => s + l.y, 0) / locs.length;
      g.fillStyle(LAYER_INFO[layerKey].color, 0.12);
      g.fillCircle(cx, cy, 170);
    }

    this.add
      .text(WORLD_WIDTH / 2, 40, "Curiosity Island", {
        fontFamily: "system-ui, sans-serif",
        fontSize: "28px",
        color: "#ffffff",
      })
      .setOrigin(0.5)
      .setShadow(0, 2, "#00000066", 4);
  }

  private drawLocations() {
    for (const loc of ISLAND_LOCATIONS) {
      const visited = saveManager.isVisited(loc.id);
      const color = LAYER_INFO[loc.layer].color;

      const container = this.add.container(loc.x, loc.y);

      const ring = this.add.circle(0, 0, 22, color, visited ? 0.9 : 0.55);
      ring.setStrokeStyle(3, visited ? 0xffd700 : 0xffffff, 0.9);

      const icon = this.add.text(0, 0, visited ? "✓" : "?", {
        fontFamily: "system-ui, sans-serif",
        fontSize: "18px",
        color: "#ffffff",
        fontStyle: "bold",
      }).setOrigin(0.5);

      const label = this.add
        .text(0, 34, loc.name, {
          fontFamily: "system-ui, sans-serif",
          fontSize: "12px",
          color: "#ffffff",
          align: "center",
          wordWrap: { width: 110 },
        })
        .setOrigin(0.5, 0)
        .setShadow(0, 1, "#00000088", 2);

      container.add([ring, icon, label]);
      this.locationMarkers.set(loc.id, container);
    }
  }

  private createPlayer() {
    const avatar = saveManager.getProfile().avatar;
    const color = avatar ? Phaser.Display.Color.HexStringToColor(avatar.colorHex).color : 0xffffff;

    this.player = this.add.circle(WORLD_WIDTH / 2, WORLD_HEIGHT / 2 + 220, 14, color);
    this.player.setStrokeStyle(3, 0xffffff, 1);
    this.physics.add.existing(this.player);
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    body.setCollideWorldBounds(true);
    body.setCircle(14);
  }

  update() {
    if (!this.player) return;
    const body = this.player.body as Phaser.Physics.Arcade.Body;

    if (gameState.inputLocked) {
      body.setVelocity(0, 0);
      return;
    }

    let vx = 0;
    let vy = 0;
    const left = this.cursors?.left.isDown || this.wasd?.a.isDown || touchState.left;
    const right = this.cursors?.right.isDown || this.wasd?.d.isDown || touchState.right;
    const up = this.cursors?.up.isDown || this.wasd?.w.isDown || touchState.up;
    const down = this.cursors?.down.isDown || this.wasd?.s.isDown || touchState.down;

    if (left) vx -= 1;
    if (right) vx += 1;
    if (up) vy -= 1;
    if (down) vy += 1;

    const vec = new Phaser.Math.Vector2(vx, vy);
    if (vec.length() > 0) vec.normalize().scale(PLAYER_SPEED);
    body.setVelocity(vec.x, vec.y);

    this.updateNearestLocation();

    if (this.interactKey && Phaser.Input.Keyboard.JustDown(this.interactKey)) {
      this.tryInteract();
    }
  }

  private updateNearestLocation() {
    let closest: IslandLocation | null = null;
    let closestDist = Infinity;
    for (const loc of ISLAND_LOCATIONS) {
      const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, loc.x, loc.y);
      if (d < INTERACT_RADIUS && d < closestDist) {
        closest = loc;
        closestDist = d;
      }
    }
    if (closest?.id !== this.nearLocation?.id) {
      this.nearLocation = closest;
      eventBus.emit("location:near", closest);
    }
  }

  private tryInteract() {
    if (this.nearLocation && !gameState.inputLocked) {
      eventBus.emit("location:interact", this.nearLocation);
    }
  }

  refreshMarker(locationId: string) {
    const container = this.locationMarkers.get(locationId);
    if (!container) return;
    container.destroy();
    const loc = ISLAND_LOCATIONS.find((l) => l.id === locationId);
    if (!loc) return;
    const color = LAYER_INFO[loc.layer].color;
    const newContainer = this.add.container(loc.x, loc.y);
    const ring = this.add.circle(0, 0, 22, color, 0.9);
    ring.setStrokeStyle(3, 0xffd700, 0.9);
    const icon = this.add.text(0, 0, "✓", {
      fontFamily: "system-ui, sans-serif",
      fontSize: "18px",
      color: "#ffffff",
      fontStyle: "bold",
    }).setOrigin(0.5);
    const label = this.add
      .text(0, 34, loc.name, {
        fontFamily: "system-ui, sans-serif",
        fontSize: "12px",
        color: "#ffffff",
        align: "center",
        wordWrap: { width: 110 },
      })
      .setOrigin(0.5, 0)
      .setShadow(0, 1, "#00000088", 2);
    newContainer.add([ring, icon, label]);
    this.locationMarkers.set(locationId, newContainer);
  }
}

export { WORLD_WIDTH, WORLD_HEIGHT };

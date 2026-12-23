import * as Phaser from "phaser";
import { createDiorama } from "@/game/diorama";
import Parrot from "./Parrot";
import { paintAll, paintLagoon, paintDestinations } from "@/game/art";
import { gameCommands, gameEvents, virtualInput } from "@/game/bus";
import { infoPoints, zones, type InfoPoint, type ZoneId } from "@/game/content";
import { sfx } from "@/game/sfx";
import { CAMERA, INTERACTION, JUICE, TIMING, TRAVEL, PLAYER, TILE, VIEW_H, VIEW_W } from "@/game/tuning";

/* ─────────────────────────── Level layout ─────────────────────────── */

const GROUND_Y = VIEW_H - 40; // top surface of the ground
const WORLD_W = 5600;

type ZoneLayout = { id: ZoneId; x0: number; x1: number; ground: "sand" | "grass" | "stone" | "basalt" };

const ZONE_LAYOUT: ZoneLayout[] = [
  { id: "beach", x0: 0, x1: 720, ground: "sand" },
  { id: "jungle", x0: 720, x1: 1760, ground: "grass" },
  { id: "cliffs", x0: 1760, x1: 2800, ground: "grass" },
  { id: "ruins", x0: 2800, x1: 4240, ground: "stone" },
  { id: "volcano", x0: 4240, x1: 5100, ground: "basalt" },
  { id: "harbor", x0: 5100, x1: WORLD_W, ground: "sand" },
];

/** Pits the player can fall into (start, end). Kept small and forgiving. */
const GAPS: [number, number][] = [
  [544, 576],
  [1184, 1232],
  [3600, 3648],
  [4672, 4720],
];

/** World x for each info point, in content order per zone. */
const POINT_X: Record<ZoneId, number[]> = {
  beach: [150, 360],
  jungle: [840, 1080, 1320, 1560],
  cliffs: [1880, 2040, 2200, 2360, 2600],
  ruins: [2910, 3130, 3350, 3540, 3790, 4040],
  volcano: [4340, 4470, 4600, 4800, 4920, 5040],
  harbor: [5420],
};

/** One-way planks: x, y (top surface), width in tiles. */
const PLANKS: [number, number, number][] = [
  [488, 144, 3],
  [940, 136, 4],
  [1176, 140, 4],
  [1640, 128, 3],
  [2460, 136, 5],
  [3588, 140, 4],
  [4250 + 400, 136, 5],
  [5200, 140, 3],
];

/** Mango arcs: start x, base y, count. */
const MANGO_ARCS: [number, number, number][] = [
  [240, 150, 5],
  [500, 124, 3],
  [950, 116, 4],
  [1200, 120, 3],
  [1430, 156, 4],
  [1648, 108, 3],
  [2480, 116, 4],
  [2700, 156, 3],
  [3330, 156, 4],
  [3600, 120, 3],
  [3880, 156, 4],
  [4660, 116, 4],
  [5208, 120, 3],
];

/* ───────────────────────────── Scene ─────────────────────────────── */

type Trigger = { point: InfoPoint; x0: number; x1: number; active: boolean };

export default class IslandScene extends Phaser.Scene {
  private player!: Phaser.Physics.Arcade.Image;
  private pip!: Parrot;
  private hero!: Phaser.GameObjects.Sprite;
  private keys!: Record<"left" | "right" | "a" | "d" | "up" | "w" | "space" | "z", Phaser.Input.Keyboard.Key>;

  private started = false;
  private paused = false;
  private celebrating = false;
  private title!: Phaser.GameObjects.Container;
  private turnIsland?: ReturnType<typeof createDiorama>;
  private reducedMotion = false;

  private facing = 1;
  private lastGroundedAt = -Infinity;
  private jumpPressedAt = -Infinity;
  private jumpCut = false;
  private wasGrounded = true;
  private prevVirtualJump = false;
  private lookAhead = 0;
  private safe = { x: 60, y: GROUND_Y };
  private invulnUntil = 0;

  private triggers: Trigger[] = [];
  private near: InfoPoint | null = null;
  private discovered = new Set<string>();
  private currentZone: ZoneId | null = null;
  private mangoesTotal = 0;
  private mangoes = 0;

  private dust!: Phaser.GameObjects.Particles.ParticleEmitter;
  private sparks!: Phaser.GameObjects.Particles.ParticleEmitter;
  private clouds!: Phaser.GameObjects.TileSprite;
  private hills!: Phaser.GameObjects.TileSprite;
  private sea!: Phaser.GameObjects.TileSprite;
  private dusk!: Phaser.GameObjects.Rectangle;

  constructor() {
    super("island");
  }

  create() {
    this.reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
    paintAll(this);
    paintLagoon(this);
    this.turnIsland = createDiorama(this);
    this.title = this.add.container(0, 0, [
      this.add.image(0, 0, "lagoon").setOrigin(0),
      this.add.image(286, 98, "island"),
    ]).setDepth(100).setScrollFactor(0);
    this.createAnimations();
    this.createBackground();

    const solids = this.physics.add.staticGroup();
    const planks = this.physics.add.staticGroup();
    const blocks = this.physics.add.staticGroup();

    this.buildGround(solids);
    this.buildPlanks(planks);
    this.buildDecor();
    this.buildPoints(blocks);
    const mangoGroup = this.buildMangoes();

    // Physics body is an invisible box; the visible sprite follows it, so
    // squash & stretch never changes the collision shape.
    this.player = this.physics.add.image(60, GROUND_Y - 8, "hero", "idle").setVisible(false);
    this.player.setSize(8, 14);
    this.player.setMaxVelocity(PLAYER.runSpeed * 1.5, PLAYER.maxFallSpeed);
    this.player.setCollideWorldBounds(true);
    this.hero = this.add.sprite(60, GROUND_Y, "hero", "idle").setOrigin(0.5, 1).setDepth(30);

    this.pip = new Parrot(this, this.player, mangoGroup, (fruit) => this.collectMango(fruit), this.reducedMotion);

    this.physics.world.setBounds(0, -200, WORLD_W, VIEW_H + 400);
    this.physics.add.collider(this.player, solids);
    this.physics.add.collider(this.player, planks);
    this.physics.add.collider(this.player, blocks, (_p, b) => this.onBlock(b as Phaser.Physics.Arcade.Image));
    this.physics.add.overlap(this.player, mangoGroup, (_p, m) => this.collectMango(m as Phaser.Physics.Arcade.Image));

    this.dust = this.add.particles(0, 0, "dust", {
      lifespan: 320,
      speed: { min: 12, max: 40 },
      angle: { min: 200, max: 340 },
      scale: { start: 1, end: 0 },
      alpha: { start: 0.9, end: 0 },
      gravityY: -30,
      emitting: false,
    }).setDepth(31);
    this.sparks = this.add.particles(0, 0, "spark", {
      lifespan: 500,
      speed: { min: 30, max: 90 },
      scale: { start: 1, end: 0 },
      gravityY: 120,
      emitting: false,
    }).setDepth(31);

    const cam = this.cameras.main;
    cam.setBounds(0, 0, WORLD_W, VIEW_H);
    cam.startFollow(this.player, true, CAMERA.lerpX, CAMERA.lerpY);
    cam.setDeadzone(CAMERA.deadzoneW, CAMERA.deadzoneH);
    cam.setRoundPixels(true);

    const kb = this.input.keyboard!;
    const K = Phaser.Input.Keyboard.KeyCodes;
    this.keys = {
      left: kb.addKey(K.LEFT),
      right: kb.addKey(K.RIGHT),
      a: kb.addKey(K.A),
      d: kb.addKey(K.D),
      up: kb.addKey(K.UP),
      w: kb.addKey(K.W),
      space: kb.addKey(K.SPACE),
      z: kb.addKey(K.Z),
    };
    // Let React buttons and links keep their keyboard activation.
    kb.disableGlobalCapture();

    const off = [
      gameCommands.on("start", (destination) => {
        if (this.started) return;
        kb.resetKeys();
        this.started = true;
        this.title.destroy();
        this.turnIsland = undefined;
        this.textures.remove("island");
        this.textures.remove("lagoon");
        this.travel(destination);
      }),
      gameCommands.on("travel", (destination) => {
        if (this.started && !this.celebrating) this.travel(destination);
      }),
      gameCommands.on("fetchMango", () => {
        if (this.started && !this.paused && !this.celebrating) this.pip.fetch();
      }),
      gameCommands.on("pause", () => {
        this.paused = true;
        this.scene.pause();
      }),
      gameCommands.on("resume", () => {
        this.paused = false;
        this.scene.resume();
        if (!this.celebrating) this.physics.resume();
      }),
      gameCommands.on("respawn", () => this.respawn(false)),
    ];
    this.events.once(Phaser.Scenes.Events.DESTROY, () => off.forEach((f) => f()));
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => off.forEach((f) => f()));

    gameEvents.emit("fruit", { collected: 0, total: this.mangoesTotal });
    gameEvents.emit("ready", paintDestinations(this));

    // Dev-only hook for testing: window.__island.teleport(x)
    if (process.env.NODE_ENV !== "production") {
      const debug = window as Window & { __island?: unknown };
      const controls = {
        state: () => ({ x: this.player.x, y: this.player.y, found: [...this.discovered], fruits: this.mangoes }),
        teleport: (x: number) => (this.player.body as Phaser.Physics.Arcade.Body).reset(x, GROUND_Y - 60),
      };
      debug.__island = controls;
      this.events.once(Phaser.Scenes.Events.DESTROY, () => {
        if (debug.__island === controls) delete debug.__island;
      });
    }
  }

  /* ─────────────────────────── Building ─────────────────────────── */

  private createAnimations() {
    const frames = (...names: string[]) => names.map((frame) => ({ key: "hero", frame }));
    this.anims.create({ key: "idle", frames: frames("idle"), frameRate: 1 });
    this.anims.create({ key: "run", frames: frames("run0", "run1", "run2", "run3"), frameRate: 12, repeat: -1 });
    this.anims.create({ key: "jump", frames: frames("jump"), frameRate: 1 });
    this.anims.create({ key: "fall", frames: frames("fall"), frameRate: 1 });
    this.anims.create({
      key: "mango",
      frames: ["m0", "m0", "m0", "m1"].map((frame) => ({ key: "mango", frame })),
      frameRate: 5,
      repeat: -1,
    });
    this.anims.create({
      key: "flag",
      frames: ["f0", "f1"].map((frame) => ({ key: "flag", frame })),
      frameRate: 4,
      repeat: -1,
    });
  }

  private createBackground() {
    this.add.image(0, 0, "bg-sky").setOrigin(0).setScrollFactor(0).setDepth(0);
    this.clouds = this.add.tileSprite(0, 6, VIEW_W, 100, "bg-clouds").setOrigin(0).setScrollFactor(0).setDepth(1);
    this.hills = this.add.tileSprite(0, GROUND_Y - 84, VIEW_W, 72, "bg-hills").setOrigin(0).setScrollFactor(0).setDepth(2);

    // The volcano sits in a far parallax layer and comes into view near its zone.
    const f = 0.3;
    const volcanoCenter = 4620;
    this.add
      .image(VIEW_W / 2 + (volcanoCenter - VIEW_W / 2) * f, GROUND_Y - 20, "bg-volcano")
      .setOrigin(0.5, 1)
      .setScrollFactor(f)
      .setDepth(2.5);

    this.sea = this.add.tileSprite(0, GROUND_Y - 22, VIEW_W, 24, "bg-sea").setOrigin(0).setScrollFactor(0).setDepth(3);
    this.dusk = this.add
      .rectangle(0, 0, VIEW_W, VIEW_H, 0x4a1f2a)
      .setOrigin(0)
      .setScrollFactor(0)
      .setDepth(4)
      .setAlpha(0);
  }

  private buildGround(solids: Phaser.Physics.Arcade.StaticGroup) {
    // Split the floor at gaps and at zone boundaries (for the ground style).
    const cuts = new Set<number>([0, WORLD_W, ...ZONE_LAYOUT.map((z) => z.x0)]);
    GAPS.forEach(([a, b]) => {
      cuts.add(a);
      cuts.add(b);
    });
    const xs = [...cuts].sort((a, b) => a - b);
    for (let i = 0; i < xs.length - 1; i++) {
      const [x0, x1] = [xs[i], xs[i + 1]];
      if (GAPS.some(([a, b]) => x0 >= a && x1 <= b)) {
        this.paintGapFloor(x0, x1);
        continue;
      }
      const style = this.zoneAt(x0 + 1).ground;
      const w = x1 - x0;
      this.add.tileSprite(x0, GROUND_Y, w, TILE, `top-${style}`).setOrigin(0).setDepth(20);
      this.add.tileSprite(x0, GROUND_Y + TILE, w, VIEW_H - GROUND_Y, `body-${style}`).setOrigin(0).setDepth(20);
      const zone = this.add.zone(x0 + w / 2, GROUND_Y + 40, w, 80);
      solids.add(zone);
    }
  }

  /** A pit filled with water (or lava in the volcano). Drawn in front of the
   *  hero so falling in looks like sinking. */
  private paintGapFloor(x0: number, x1: number) {
    const lava = this.zoneAt(x0).id === "volcano";
    const top = GROUND_Y + (lava ? 12 : 8);
    const w = x1 - x0;
    this.add.rectangle(x0, top, w, VIEW_H - top, lava ? 0xff6a1f : 0x1f6fb8).setOrigin(0).setDepth(32);
    this.add.rectangle(x0, top, w, 2, lava ? 0xffc23a : 0xe8f8ff).setOrigin(0).setDepth(32);
    // Pit walls so the gap reads as a hole in the ground.
    this.add.rectangle(x0, GROUND_Y, 2, VIEW_H - GROUND_Y, 0x2a1f26).setOrigin(0).setDepth(20);
    this.add.rectangle(x1 - 2, GROUND_Y, 2, VIEW_H - GROUND_Y, 0x2a1f26).setOrigin(0).setDepth(20);
    if (lava) {
      this.add.particles(0, 0, "ember", {
        x: { min: x0, max: x1 },
        y: top,
        lifespan: 1200,
        speedY: { min: -45, max: -15 },
        alpha: { start: 1, end: 0 },
        frequency: 140,
      }).setDepth(33);
    }
  }

  private buildPlanks(planks: Phaser.Physics.Arcade.StaticGroup) {
    for (const [x, y, n] of PLANKS) {
      for (let i = 0; i < n; i++) {
        const p = planks.create(x + i * TILE + 8, y + 3, "plank") as Phaser.Physics.Arcade.Image;
        p.setDepth(21);
        const b = p.body as Phaser.Physics.Arcade.StaticBody;
        // One-way: only the top surface collides.
        b.checkCollision.down = false;
        b.checkCollision.left = false;
        b.checkCollision.right = false;
      }
    }
  }

  private buildDecor() {
    const at = (key: string, x: number, depth = 10, y = GROUND_Y) =>
      this.add.image(x, y, key).setOrigin(0.5, 1).setDepth(depth);

    [26, 320, 457, 650, 760, 887, 1036, 1142, 1290, 1484, 1589, 1726, 5150, 5330].forEach(
      (x, i) => at("palm", x, 9).setFlipX(i % 2 === 1).setScale(i % 3 === 0 ? 1.28 : 1),
    );
    [110, 420, 900, 1130, 1380, 1620, 1940, 2280, 2520, 2750, 5260].forEach((x) => at("bush", x, 11));
    [2100, 2420, 2900, 3100, 4300, 4500, 4900].forEach((x) => at("rock", x, 11));
    [3050, 3330, 3600, 3900, 4150].forEach((x) => at("column", x, 9));
    at("boat", 5530, 4, GROUND_Y - 4).setScrollFactor(1);

    this.add.particles(0, 0, "bg-smoke", {
      x: VIEW_W / 2 + (4620 - VIEW_W / 2) * 0.3, y: GROUND_Y - 130,
      lifespan: 2600, speedY: -16, speedX: 8, frequency: 350,
      alpha: { start: .8, end: 0 }, scale: { start: .55, end: 1.35 },
    }).setDepth(2.4).setScrollFactor(0.3);

    // Volcano embers drifting upward across the zone.
    this.add.particles(0, 0, "ember", {
      x: { min: 4240, max: 5100 },
      y: GROUND_Y,
      lifespan: 2600,
      speedY: { min: -35, max: -12 },
      speedX: { min: -8, max: 8 },
      alpha: { start: 0.9, end: 0 },
      frequency: 90,
    }).setDepth(12);
  }

  private buildPoints(blocks: Phaser.Physics.Arcade.StaticGroup) {
    for (const zone of zones) {
      const pts = infoPoints.filter((p) => p.zone === zone.id);
      pts.forEach((point, i) => {
        const x = POINT_X[zone.id][i];
        if (x === undefined) throw new Error(`Missing island position for ${point.id}`);
        if (point.kind !== "flag" && point.kind !== "block") {
          const y = GROUND_Y - (point.kind === "temple" ? 64 : 26);
          const marker = this.add.image(x, y, "marker").setDepth(24).setName(point.id);
          if (!this.reducedMotion) this.tweens.add({
            targets: marker, y: y - 3, yoyo: true, duration: TIMING.marker, repeat: -1,
          });
        }
        switch (point.kind) {
          case "sign":
            this.add.image(x, GROUND_Y, "sign").setOrigin(0.5, 1).setDepth(15);
            this.triggers.push({ point, x0: x - 28, x1: x + 28, active: true });
            break;
          case "temple":
            this.add.image(x, GROUND_Y, "temple").setOrigin(0.5, 1).setDepth(9);
            this.triggers.push({ point, x0: x - 34, x1: x + 34, active: true });
            break;
          case "chest": {
            const chest = this.add.sprite(x, GROUND_Y, "chest", "closed").setOrigin(0.5, 1).setDepth(15);
            chest.setData("point", point.id);
            this.triggers.push({ point, x0: x - INTERACTION.chestRadius, x1: x + INTERACTION.chestRadius, active: true });
            break;
          }
          case "flag":
            this.add.sprite(x, GROUND_Y, "flag", "f0").setOrigin(0.15, 1).setDepth(15).play("flag");
            this.triggers.push({ point, x0: x - 20, x1: x + 60, active: true });
            break;
          case "block": {
            const block = blocks.create(x, GROUND_Y - 56, "block") as Phaser.Physics.Arcade.Image;
            block.setDepth(21).setData("point", point);
            // Becomes a re-readable spot under the block once it's been hit.
            this.triggers.push({ point, x0: x - 16, x1: x + 16, active: false });
            break;
          }
        }
      });
    }
  }

  private buildMangoes() {
    const group = this.physics.add.staticGroup({ classType: Phaser.Physics.Arcade.Sprite });
    for (const [x0, y0, n] of MANGO_ARCS) {
      for (let i = 0; i < n; i++) {
        const lift = Math.sin((i / Math.max(1, n - 1)) * Math.PI) * 14;
        const m = group.create(x0 + i * 16, y0 - lift, "mango", "m0") as Phaser.Physics.Arcade.Sprite;
        m.setDepth(22).play("mango");
        this.tweens.add({ targets: m, y: m.y - 2, duration: 700 + i * 40, yoyo: true, repeat: -1, ease: "Sine.inOut" });
        this.mangoesTotal++;
      }
    }
    return group;
  }

  /* ─────────────────────────── Gameplay ─────────────────────────── */

  update(time: number, delta: number) {
    if (!this.started) {
      this.turnIsland?.(time, virtualInput.turn);
      return;
    }
    this.updateParallax(time);
    if (this.celebrating || this.paused || this.physics.world.isPaused) {
      this.syncHero();
      return;
    }

    const dt = delta / 1000;
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    const k = this.keys;
    const grounded = body.velocity.y >= 0 && (body.blocked.down || body.touching.down);

    // ── Input ──
    const left = k.left.isDown || k.a.isDown || virtualInput.left;
    const right = k.right.isDown || k.d.isDown || virtualInput.right;
    const jumpHeld = k.space.isDown || k.up.isDown || k.w.isDown || k.z.isDown || virtualInput.jump;
    const jumpPressed =
      [k.space, k.up, k.w, k.z].some((key) => Phaser.Input.Keyboard.JustDown(key)) ||
      virtualInput.jumpQueued || (virtualInput.jump && !this.prevVirtualJump);
    virtualInput.jumpQueued = false;
    this.prevVirtualJump = virtualInput.jump;
    if (jumpPressed) this.jumpPressedAt = time;

    // ── Horizontal: accelerate toward target speed, decelerate when idle ──
    const dir = (right ? 1 : 0) - (left ? 1 : 0);
    if (dir !== 0) this.facing = dir;
    const target = dir * PLAYER.runSpeed;
    const rate =
      dir !== 0 ? (grounded ? PLAYER.groundAccel : PLAYER.airAccel) : grounded ? PLAYER.groundDecel : PLAYER.airDecel;
    const vx = Phaser.Math.Clamp(
      body.velocity.x + Math.sign(target - body.velocity.x) * rate * dt,
      Math.min(body.velocity.x, target),
      Math.max(body.velocity.x, target),
    );
    body.setVelocityX(vx);

    // ── Vertical: coyote time, jump buffer, variable height, heavy fall ──
    if (grounded) {
      this.lastGroundedAt = time;
      this.jumpCut = false;
    }
    const canJump = time - this.lastGroundedAt <= PLAYER.coyoteMs;
    const buffered = time - this.jumpPressedAt <= PLAYER.jumpBufferMs;
    if (buffered && canJump) {
      body.setVelocityY(-PLAYER.jumpVelocity);
      this.lastGroundedAt = -Infinity;
      this.jumpPressedAt = -Infinity;
      this.squash(JUICE.jumpStretch);
      this.dust.explode(4, this.player.x, this.player.y + 7);
      sfx.jump();
    }
    if (!jumpHeld && body.velocity.y < 0 && !this.jumpCut) {
      body.setVelocityY(body.velocity.y * PLAYER.jumpCutMult);
      this.jumpCut = true;
    }
    body.setGravityY(body.velocity.y > 0 ? PLAYER.gravity * (PLAYER.fallGravityMult - 1) : 0);

    // ── Landing ──
    if (grounded && !this.wasGrounded) {
      this.squash(JUICE.landSquash);
      this.dust.explode(6, this.player.x, this.player.y + 7);
      sfx.land();
    }
    this.wasGrounded = grounded;

    // Remember the last safe spot (not right at a pit's edge) for respawns.
    if (grounded && !GAPS.some(([a, b]) => this.player.x > a - INTERACTION.safeMargin && this.player.x < b + INTERACTION.safeMargin)) {
      this.safe = { x: this.player.x, y: this.player.y };
    }
    if (this.player.y > VIEW_H + INTERACTION.fallDepth) this.respawn(true);

    // ── Camera leans ahead in the running direction ──
    const lookTarget = Math.abs(vx) > 20 ? this.facing * CAMERA.lookAhead : this.lookAhead;
    this.lookAhead += (lookTarget - this.lookAhead) * CAMERA.lookAheadLerp;
    this.cameras.main.setFollowOffset(-this.lookAhead, 0);

    this.animate(grounded, vx, body.velocity.y);
    this.syncHero();
    this.pip.update(time, delta, this.facing);
    this.checkZone();
    this.checkTriggers();
  }

  private updateParallax(time: number) {
    const sx = this.cameras.main.scrollX;
    this.clouds.tilePositionX = sx * 0.08 + time * 0.004;
    this.hills.tilePositionX = sx * 0.22;
    this.sea.tilePositionX = sx * 0.4 + time * 0.006;

    // Dusk tint fades in across the volcano and back out at the harbor.
    const x = this.player?.x ?? 0;
    const inV = Phaser.Math.Clamp((x - 4180) / 200, 0, 1) * Phaser.Math.Clamp((5200 - x) / 200, 0, 1);
    this.dusk.setAlpha(inV * 0.32);
  }

  private animate(grounded: boolean, vx: number, vy: number) {
    const key = grounded ? (Math.abs(vx) > 12 ? "run" : "idle") : vy < 0 ? "jump" : "fall";
    if (this.hero.anims.currentAnim?.key !== key) this.hero.play(key);
    if (key === "run") this.hero.anims.timeScale = 0.6 + (Math.abs(vx) / PLAYER.runSpeed) * 0.6;
    this.hero.setFlipX(this.facing < 0);
    // Blink while recovering from a fall.
    this.hero.setVisible(this.time.now > this.invulnUntil || Math.floor(this.time.now / TIMING.blink) % 2 === 0);
  }

  /** The visible sprite sits on the physics box's feet. */
  private syncHero() {
    if (!this.player || !this.hero) return;
    this.hero.setPosition(Math.round(this.player.x), Math.round(this.player.y + 7));
  }

  private squash(s: { x: number; y: number }) {
    this.tweens.killTweensOf(this.hero);
    this.hero.setScale(s.x, s.y);
    this.tweens.add({ targets: this.hero, scaleX: 1, scaleY: 1, duration: JUICE.squashMs, ease: "Quad.out" });
  }

  /** Arrive on solid ground before the first trigger. No discoveries are awarded. */
  private travel(id: ZoneId) {
    const layout = ZONE_LAYOUT.find((zone) => zone.id === id)!;
    const x = layout.x0 + TRAVEL.entryOffset;
    const y = GROUND_Y - 7;
    this.input.keyboard?.resetKeys();
    this.lastGroundedAt = this.jumpPressedAt = -Infinity;
    this.invulnUntil = 0;
    this.facing = 1;
    this.lookAhead = 0;
    this.wasGrounded = true;
    this.safe = { x, y };
    this.setNear(null);
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    body.reset(x, y);
    body.setGravityY(0);
    this.hero.setFlipX(false).setVisible(true).play("idle");
    this.syncHero();
    this.pip.reset();
    this.cameras.main.setFollowOffset(0, 0).centerOn(x, y);
    this.setZone(id);
    if (!this.reducedMotion) this.sparks.explode(TRAVEL.sparks, x, y);
  }

  private respawn(fell: boolean) {
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    if (fell) {
      sfx.fall();
      this.dust.explode(6, this.safe.x, this.safe.y);
    }
    body.reset(this.safe.x, this.safe.y - 4);
    this.pip.reset();
    this.invulnUntil = this.time.now + TIMING.recovery;
    this.lookAhead = 0;
  }

  private onBlock(block: Phaser.Physics.Arcade.Image) {
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    const bb = block.body as Phaser.Physics.Arcade.StaticBody;
    if (!(body.touching.up && bb.touching.down) || block.getData("used")) return;

    block.setData("used", true);
    block.setTexture("block-used");
    const point = block.getData("point") as InfoPoint;

    // Hit-stop + bump: a couple of frames of freeze sell the impact.
    this.physics.pause();
    this.time.delayedCall(JUICE.hitStopMs, () => !this.paused && this.physics.resume());
    if (!this.reducedMotion) this.cameras.main.shake(TIMING.shake, JUICE.bumpShake);
    this.tweens.add({ targets: block, y: block.y - INTERACTION.blockLift, duration: TIMING.bump, yoyo: true, ease: "Quad.out" });
    this.sparks.explode(10, block.x, block.y - 8);
    sfx.bump();
    this.time.delayedCall(TIMING.reveal, () => sfx.reveal());

    const trigger = this.triggers.find((t) => t.point.id === point.id);
    if (trigger) trigger.active = true;
    this.setNear(point);
  }

  private collectMango(m: Phaser.Physics.Arcade.Image) {
    if (!m.active) return;
    this.tweens.killTweensOf(m);
    this.sparks.explode(6, m.x, m.y);
    m.destroy();
    this.mangoes++;
    if (this.mangoes === 1) this.pip.join();
    sfx.coin();
    gameEvents.emit("fruit", { collected: this.mangoes, total: this.mangoesTotal });
  }

  private checkZone() {
    const z = this.zoneAt(this.player.x).id;
    if (z !== this.currentZone) this.setZone(z);
  }

  private setZone(id: ZoneId) {
    this.currentZone = id;
    gameEvents.emit("zone", zones.find((z) => z.id === id)!);
    if (this.started) sfx.zone();
  }

  private checkTriggers() {
    const x = this.player.x;
    const hit = this.triggers.find((t) =>
      t.active && x >= t.x0 && x <= t.x1 &&
      (t.point.kind !== "chest" || this.discovered.has(t.point.id) ||
        this.player.y >= GROUND_Y - INTERACTION.chestHeight),
    );
    // Keep showing a bumped block's card until the player walks away from it.
    if (!hit && this.near?.kind === "block") {
      const t = this.triggers.find((tr) => tr.point.id === this.near!.id);
      if (t && x > t.x0 - INTERACTION.rereadRadius && x < t.x1 + INTERACTION.rereadRadius) return;
    }
    this.setNear(hit?.point ?? null);
  }

  private setNear(point: InfoPoint | null) {
    if (point?.id === this.near?.id) return;
    this.near = point;
    gameEvents.emit("nearInfo", point);
    if (!point) return;

    if (!this.discovered.has(point.id)) {
      const marker = this.children.getByName(point.id);
      if (marker instanceof Phaser.GameObjects.Image) {
        if (point.kind === "temple") {
          for (const offset of [-14, 14]) {
            const torch = this.add.image(marker.x + offset, GROUND_Y - 19, "torch").setDepth(14);
            if (!this.reducedMotion) this.sparks.explode(6, torch.x, torch.y - 5);
          }
        }
        this.tweens.killTweensOf(marker);
        marker.destroy();
      }
      this.discovered.add(point.id);
      gameEvents.emit("discovered", { id: point.id, found: this.discovered.size, total: infoPoints.length });
      if (point.kind === "sign" || point.kind === "temple") sfx.blip();
      if (point.kind === "chest") this.openChest(point.id);
    }
    if (point.kind === "flag" && !this.celebrating) this.finish();
  }

  private openChest(id: string) {
    const chest = this.children.list.find(
      (c) => c instanceof Phaser.GameObjects.Sprite && c.getData("point") === id,
    ) as Phaser.GameObjects.Sprite | undefined;
    if (!chest) return;
    chest.setFrame("open");
    this.sparks.explode(14, chest.x, chest.y - 10);
    sfx.reveal();
  }

  private finish() {
    this.celebrating = true;
    this.physics.pause();
    this.hero.play("idle");
    sfx.win();
    const flagX = this.player.x + 30;
    for (let i = 0; i < 4; i++) {
      this.time.delayedCall(i * TIMING.celebration, () => this.sparks.explode(18, flagX + (i - 1.5) * 30, 70 + (i % 2) * 20));
    }
    this.time.delayedCall(TIMING.victory, () => {
      this.celebrating = false;
      gameEvents.emit("finished", {
        fruits: this.mangoes,
        fruitsTotal: this.mangoesTotal,
        found: this.discovered.size,
        total: infoPoints.length,
      });
    });
  }

  private zoneAt(x: number) {
    return ZONE_LAYOUT.find((z) => x >= z.x0 && x < z.x1) ?? ZONE_LAYOUT[ZONE_LAYOUT.length - 1];
  }
}

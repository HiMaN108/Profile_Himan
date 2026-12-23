// Both the renderer and the leaderboard advance exactly the same simulation.
// One character per tick records six input bits, never a client-supplied score.
export const KEYS = { left: 1, right: 2, up: 4, down: 8, attack: 16, dash: 32 };
export const INPUTS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
export const HZ = 60;
export const LIMIT = HZ * 180;
export const RADIUS = 8.35;
export const HEALTH = 6;
export const BOSS_HP = 24;
export const DASH = 76;
// The same route drives collision, the scenery, and server-side replays.
// X increases towards the harbor. Each walkway slopes between two shores.
export const STRIDE = 27;
export const BRIDGE = 1.88;
export const SHORE = 8;
export const LEVELS = [
  { z: 0, crystal: [-2, -1], guards: ["crab"] },
  { z: -4, crystal: [1, 3.9], guards: ["crab"] },
  { z: 0, crystal: [-1, -4], guards: ["crab", "crab"] },
  { z: -5, crystal: [3.5, 3], guards: ["spitter", "crab"] },
  { z: -2, crystal: [1, -4.6], guards: ["crab", "spitter"] },
  { z: -6, crystal: [-4, 2], guards: ["king"] },
] as const;
export const LAST = LEVELS.length - 1;
export const RELICS = LEVELS.map(({ z, crystal }, i) => ({ x: i * STRIDE + crystal[0], z: z + crystal[1] }));
const HARBOR = LAST * STRIDE;
export function levelAt(x: number) {
  return Math.max(0, Math.min(LAST, Math.round(x / STRIDE)));
}

export function pathZ(x: number) {
  const i = Math.max(0, Math.min(LAST - 1, Math.floor(x / STRIDE)));
  const fraction = Math.max(0, Math.min(1, (x - i * STRIDE - SHORE) / (STRIDE - 2 * SHORE)));
  return LEVELS[i].z + fraction * (LEVELS[i + 1].z - LEVELS[i].z);
}
export type Point = { x: number; z: number };
export type Enemy = Point & {
  id: number;
  kind: "crab" | "spitter" | "king";
  hp: number;
  max: number;
  flash: number;
  wait: number;
  windup: number;
  attack: number;
  aim: Point;
  facing: number;
};
export type Outcome = "victory" | "defeat" | "timeout";
export type Score = {
  name: string;
  company?: string;
  points: number;
  kills: number;
  outcome: Outcome;
  ticks: number;
};
export type Effect = "slash" | "hit" | "hurt" | "dash" | "fruit" | "relic" | "slam" | "wave" | "kill";
type Orb = Point & { dx: number; dz: number; id: number };
export const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z);
const round = (n: number) => Math.round(n * 1e5) / 1e5;
function unit(x: number, z: number) {
  const d = Math.hypot(x, z) || 1;
  return { x: round(x / d), z: round(z / d) };
}
function move(p: Point, dir: Point, speed: number) {
  const level = levelAt(p.x);
  const cx = level * STRIDE,
    cz = LEVELS[level].z;
  const x = p.x - cx + dir.x * speed,
    z = p.z - cz + dir.z * speed;
  const scale = Math.min(1, RADIUS / (Math.hypot(x, z) || 1));
  p.x = round(cx + x * scale);
  p.z = round(cz + z * scale);
}

export class Battle {
  player = { x: -5.6, z: 0 };
  facing = { x: 1, z: 0 };
  dashDir = this.facing;
  hp = HEALTH;
  invincible = 0;
  swing = 0;
  dash = 0;
  moving = false;
  ticks = 0;
  points = 0;
  kills = 0;
  fruit = 0;
  level = 0;
  cleared = 0;
  get onBridge() {
    return this.player.x < HARBOR && Math.abs(this.player.x - this.level * STRIDE) > SHORE;
  }
  get atDock() {
    return this.player.x >= HARBOR + 6.6 && Math.abs(this.player.z - LEVELS[LAST].z) <= 1.9;
  }
  end: Outcome | null = null;
  enemies: Enemy[] = [];
  shots: Orb[] = [];
  drops: (Point & { id: number })[] = [];
  found = new Set<number>();
  near = -1;
  private serial = 0;
  private lastHit = -500;
  private previous = 0;

  readonly peaceful: boolean;
  private effect: (type: Effect, pos: Point) => void;

  constructor(peaceful = false, effect: (type: Effect, pos: Point) => void = () => {}) {
    this.peaceful = peaceful;
    this.effect = effect;
  }

  private walk(dir: Point, speed: number) {
    const p = this.player;
    const fighting = this.enemies.length > 0;
    const center = this.level * STRIDE;
    const min = fighting ? center - SHORE : -SHORE;
    const max = fighting ? center + SHORE : HARBOR + 12.5;
    const x = Math.min(max, Math.max(min, p.x + dir.x * speed));
    // Move with the bend of a bridge while allowing free movement between its rails.
    const z = p.z - pathZ(p.x) + dir.z * speed;
    this.level = levelAt(x);
    const dx = x - this.level * STRIDE;
    const coast = Math.sqrt(Math.max(0, RADIUS * RADIUS - dx * dx));
    const bridge = !fighting && (dx > 0 ? this.level < LAST : this.level > 0);
    const pier = !fighting && x > HARBOR + SHORE;
    const halfWidth = bridge ? Math.max(BRIDGE, coast) : pier ? 1.42 : coast;
    p.x = round(x);
    p.z = round(pathZ(x) + Math.max(-halfWidth, Math.min(halfWidth, z)));
  }

  private spawn() {
    const area = LEVELS[this.level];
    for (const [i, kind] of area.guards.entries()) {
      const hp = kind === "king" ? BOSS_HP : kind === "spitter" ? 2 : 3;
      const enemy: Enemy = {
        id: ++this.serial,
        kind,
        hp,
        max: hp,
        x: this.level * STRIDE + (i ? 1 : 3.2),
        z: area.z + (area.guards.length === 1 ? 0 : i ? 3.4 : -3.4),
        wait: 48 + i * 7,
        windup: 0,
        flash: 0,
        attack: 0,
        aim: { x: 0, z: 1 },
        facing: Math.PI,
      };
      this.enemies.push(enemy);
      this.effect("wave", enemy);
    }
  }

  private hurt() {
    if (this.invincible || this.hp <= 0) return;
    this.hp--;
    this.invincible = 67;
    this.effect("hurt", this.player);
  }

  private strike() {
    this.swing = 24;
    let closest = Infinity;
    for (const e of this.enemies) {
      const d = distance(this.player, e);
      const reach = e.kind === "king" ? 3.05 : 2.24;
      if (d > reach) continue;
      const aim = unit(e.x - this.player.x, e.z - this.player.z);
      if (d < closest) {
        closest = d;
        this.facing = aim;
      }
      e.hp--;
      e.flash = 10;
      move(e, aim, e.kind === "king" ? 0.03 : 0.28);
      this.points += 20;
      this.effect("hit", e);
      if (!e.hp) {
        this.points += (e.kind === "king" ? 1000 : 100) + (this.ticks - this.lastHit < 150 ? 40 : 0);
        this.kills++;
        this.lastHit = this.ticks;
        this.effect("kill", e);
        if (e.kind !== "king") this.drops.push({ x: e.x, z: e.z, id: e.id });
      }
    }
    this.effect("slash", this.player);
    this.enemies = this.enemies.filter((e) => e.hp > 0);
    if (!this.enemies.length && closest < Infinity) {
      this.shots = [];
      this.cleared++;
      this.hp = Math.min(HEALTH, this.hp + 1);
      this.effect("relic", { x: this.level * STRIDE + SHORE, z: LEVELS[this.level].z });
    }
  }

  private fire(e: Enemy, dir: Point) {
    this.shots.push({
      id: ++this.serial,
      x: e.x,
      z: e.z,
      dx: round(dir.x * 0.086),
      dz: round(dir.z * 0.086),
    });
  }

  private enemyStep(e: Enemy) {
    const boss = e.kind === "king",
      ranged = e.kind === "spitter";
    const d = distance(e, this.player);
    const dir = unit(this.player.x - e.x, this.player.z - e.z);
    if (e.flash) e.flash--;
    if (e.windup) {
      if (--e.windup > 0) return;
      if (ranged) this.fire(e, e.aim);
      else {
        this.effect("slam", e);
        if (d < (boss ? 3.75 : 1.65)) this.hurt();
        if (boss) {
          const count = e.hp <= BOSS_HP / 2 ? 12 : 8;
          for (let i = 0; i < count; i++) {
            const angle = ((i + e.attack * 0.5) * Math.PI * 2) / count;
            this.fire(e, { x: Math.cos(angle), z: Math.sin(angle) });
          }
        }
      }
      e.wait = boss ? (e.hp <= BOSS_HP / 2 ? 34 : 54) : ranged ? 100 : 74;
      return;
    }
    e.facing = Math.atan2(dir.x, dir.z);
    if (e.wait) e.wait--;
    if (!e.wait && (ranged || d < (boss ? 3.15 : 1.3))) {
      e.windup = boss ? 48 : 33;
      e.attack++;
      e.aim = dir;
      return;
    }
    const stop = boss ? 1.95 : ranged ? 4.7 : 0.89;
    if (d > stop) move(e, dir, boss ? 0.055 : ranged ? 0.028 : 0.042);
    for (const other of this.enemies) {
      if (other === e || distance(other, e) >= 1.16) continue;
      move(e, unit(e.x - other.x, e.z - other.z), 0.024);
    }
  }

  step(input: number) {
    if (this.end) return;
    this.ticks++;
    const p = this.player;
    if (this.invincible) this.invincible--;
    if (this.swing) this.swing--;
    if (this.dash) this.dash--;
    const dir = unit(
      Number(!!(input & KEYS.right)) - Number(!!(input & KEYS.left)),
      Number(!!(input & KEYS.down)) - Number(!!(input & KEYS.up)),
    );
    this.moving = !!(dir.x || dir.z);
    if (this.moving && this.swing < 14) this.facing = dir;
    if (!this.dash && input & KEYS.dash && !(this.previous & KEYS.dash)) {
      this.dash = DASH;
      this.dashDir = this.moving ? dir : { x: -this.facing.x, z: -this.facing.z };
      this.invincible = Math.max(this.invincible, 36);
      this.effect("dash", p);
    }
    this.previous = input;
    const beforeX = p.x,
      beforeZ = p.z;
    if (this.dash > DASH - 12) this.walk(this.dashDir, 0.29);
    else if (this.moving) this.walk(dir, 0.103);
    this.moving = p.x !== beforeX || p.z !== beforeZ;
    this.near = RELICS.findIndex((r) => distance(r, p) < 1.42);
    if (this.near >= 0 && !this.found.has(this.near)) {
      this.found.add(this.near);
      this.points += 75;
      this.effect("relic", p);
    }
    if (this.peaceful) return;
    if (!this.enemies.length && this.level === this.cleared && !this.onBridge) this.spawn();
    if (this.cleared === LEVELS.length && this.atDock) {
      this.end = "victory";
      this.points += this.hp * 100 + Math.max(0, 1200 - Math.floor(this.ticks / 6));
      return;
    }
    if (input & KEYS.attack && !this.swing && this.dash <= DASH - 12) this.strike();
    if (this.end) return;
    for (const e of this.enemies) this.enemyStep(e);
    this.shots = this.shots.filter((s) => {
      s.x = round(s.x + s.dx);
      s.z = round(s.z + s.dz);
      if (distance(p, s) < 0.56) {
        this.hurt();
        return false;
      }
      return Math.hypot(s.x - this.level * STRIDE, s.z - LEVELS[this.level].z) < RADIUS + 1;
    });
    this.drops = this.drops.filter((m) => {
      if (distance(p, m) > 1.65) return true;
      this.points += 50;
      this.fruit++;
      if (this.fruit % 3 === 0) this.hp = Math.min(HEALTH, this.hp + 1);
      this.effect("fruit", m);
      return false;
    });
    if (!this.hp) this.end = "defeat";
    else if (this.ticks >= LIMIT) this.end = "timeout";
  }
}

export function verifyRun(inputs: unknown) {
  if (typeof inputs !== "string" || !inputs.length || inputs.length > LIMIT) return null;
  const game = new Battle();
  for (const char of inputs) {
    const keys = INPUTS.indexOf(char);
    if (keys < 0 || game.end) return null;
    game.step(keys);
  }
  if (!game.end || !game.kills) return null;
  return { points: game.points, ticks: game.ticks, kills: game.kills, outcome: game.end };
}

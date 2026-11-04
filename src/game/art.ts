/**
 * All game art is painted here at boot, pixel by pixel, onto canvases.
 * Original designs with one small island palette — no external assets.
 */
import * as Phaser from "phaser";
import { VIEW_H, VIEW_W } from "@/game/tuning";

export const C = {
  sky1: "#4fb6f0",
  sky2: "#9fe0ff",
  sky3: "#d8f5ff",
  sun: "#fff3b0",
  cloud: "#ffffff",
  cloudShade: "#d6eefc",
  sea1: "#2f8fd8",
  sea2: "#1f6fb8",
  foam: "#e8f8ff",
  hill1: "#6fcf6a",
  hill2: "#3f9f4a",
  sand1: "#f6dc98",
  sand2: "#e2bb6a",
  sand3: "#b9893f",
  grass1: "#7ddc52",
  grass2: "#46a83a",
  grass3: "#2a7a30",
  dirt1: "#a8673a",
  dirt2: "#7d4626",
  dirt3: "#5a3018",
  stone1: "#b8bfc8",
  stone2: "#878f9a",
  stone3: "#5b626d",
  basalt1: "#5a4650",
  basalt2: "#3e2f38",
  basalt3: "#2a1f26",
  lava1: "#ff6a1f",
  lava2: "#ffc23a",
  wood1: "#d99a55",
  wood2: "#a5672f",
  wood3: "#6e4019",
  leaf1: "#38c25a",
  leaf2: "#1f8a3e",
  trunk1: "#b57b45",
  trunk2: "#82522a",
  gold1: "#ffd84a",
  gold2: "#e09a1c",
  mango1: "#ffb52e",
  mango2: "#ff7a1a",
  red: "#e8364a",
  redDark: "#a81f33",
  ink: "#1a1a2e",
  white: "#ffffff",
} as const;

type Painter = {
  px: (x: number, y: number, color: string) => void;
  rect: (x: number, y: number, w: number, h: number, color: string) => void;
  ctx: CanvasRenderingContext2D;
};

/** Deterministic noise so the art is identical on every load. */
function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function canvas(w: number, h: number): { el: HTMLCanvasElement; p: Painter } {
  const el = document.createElement("canvas");
  el.width = w;
  el.height = h;
  const ctx = el.getContext("2d")!;
  ctx.imageSmoothingEnabled = false;
  const rect = (x: number, y: number, rw: number, rh: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), rw, rh);
  };
  return { el, p: { ctx, rect, px: (x, y, color) => rect(x, y, 1, 1, color) } };
}

function add(scene: Phaser.Scene, key: string, w: number, h: number, paint: (p: Painter) => void) {
  const { el, p } = canvas(w, h);
  paint(p);
  return scene.textures.addCanvas(key, el)!;
}

/** Paint a string pixel map; `.` is transparent. */
function map(p: Painter, rows: string[], palette: Record<string, string>, ox = 0, oy = 0) {
  rows.forEach((row, y) =>
    [...row].forEach((ch, x) => {
      const color = palette[ch];
      if (color) p.px(ox + x, oy + y, color);
    }),
  );
}

/* ───────────────────────────── Hero ───────────────────────────── */

const HERO_W = 12;
const HERO_H = 16;
const heroPalette: Record<string, string> = {
  h: "#2a1a12", // hair
  y: C.gold1, // bandana
  s: "#f0b07c", // skin
  e: C.ink, // eye
  t: C.red, // shirt
  T: C.redDark,
  p: "#2b4c9b", // pants
  b: C.white, // shoes
};

const heroTop = [
  "....hhhh....",
  "...hhhhhhh..",
  "..hhhhhhhhh.",
  "..yyyyyyyyy.",
  "..hhsssssss.",
  "..hssssesss.",
  "..hsssssss..",
  "...sssss....",
  "..TttttttT..",
  ".stttttttts.",
  ".sTttttttTs.",
  "...ppppppp..",
];

const heroLegs: Record<string, string[]> = {
  idle: ["...ppp.ppp..", "...pp...pp..", "...pp...pp..", "..bbb..bbb.."],
  run0: ["...ppp.ppp..", "..pp....pp..", ".pp......pp.", ".bb......bb."],
  run1: ["....pppp....", "....ppp.....", "...pp.pp....", "...bb.bb...."],
  run2: ["...ppp.ppp..", "...pp..pp...", "..pp....pp..", "..bb....bb.."],
  run3: ["....pppp....", ".....ppp....", "....pp.pp...", "....bb.bb..."],
  jump: ["..ppp..ppp..", ".pp.....pp..", ".bb......pp.", "..........bb"],
  fall: ["...ppp.ppp..", "..pp....pp..", "..bb....bb..", "............"],
};

export const HERO_FRAMES = Object.keys(heroLegs);

function paintHero(scene: Phaser.Scene) {
  const tex = add(scene, "hero", HERO_W * HERO_FRAMES.length, HERO_H, (p) => {
    HERO_FRAMES.forEach((name, i) => {
      // Running frames bob the upper body by a pixel for weight.
      const bob = name === "run1" || name === "run3" ? 1 : 0;
      map(p, heroTop, heroPalette, i * HERO_W, bob);
      map(p, heroLegs[name], heroPalette, i * HERO_W, 12);
    });
  });
  HERO_FRAMES.forEach((name, i) => tex.add(name, 0, i * HERO_W, 0, HERO_W, HERO_H));
}

/* ───────────────────────────── Tiles ──────────────────────────── */

type GroundStyle = { top: [string, string, string]; body: [string, string, string]; grassy: boolean };

export const GROUND_STYLES: Record<string, GroundStyle> = {
  sand: { top: [C.sand1, C.sand2, C.sand3], body: [C.sand2, C.sand3, C.dirt2], grassy: false },
  grass: { top: [C.grass1, C.grass2, C.grass3], body: [C.dirt1, C.dirt2, C.dirt3], grassy: true },
  stone: { top: [C.stone1, C.stone2, C.stone3], body: [C.stone2, C.stone3, "#40464f"], grassy: false },
  basalt: { top: [C.basalt1, C.basalt2, C.basalt3], body: [C.basalt2, C.basalt3, "#1a1318"], grassy: false },
};

function paintGround(scene: Phaser.Scene, name: string, s: GroundStyle) {
  const r = rng(name.length * 97);
  add(scene, `top-${name}`, 16, 16, (p) => {
    p.rect(0, 0, 16, 16, s.body[0]);
    for (let i = 0; i < 14; i++) p.px(Math.floor(r() * 16), 5 + Math.floor(r() * 11), s.body[1]);
    p.rect(0, 0, 16, 4, s.top[0]);
    p.rect(0, 4, 16, 1, s.top[1]);
    p.rect(0, 0, 16, 1, s.grassy ? "#a8f070" : s.top[0]);
    if (s.grassy) {
      // Little grass tufts hanging over the dirt.
      for (let x = 0; x < 16; x += 3) p.px(x + Math.floor(r() * 2), 5, s.top[1]);
    } else {
      for (let i = 0; i < 5; i++) p.px(Math.floor(r() * 16), 1 + Math.floor(r() * 3), s.top[1]);
    }
  });
  add(scene, `body-${name}`, 16, 16, (p) => {
    p.rect(0, 0, 16, 16, s.body[0]);
    for (let i = 0; i < 18; i++) p.px(Math.floor(r() * 16), Math.floor(r() * 16), s.body[1]);
    for (let i = 0; i < 6; i++) p.px(Math.floor(r() * 16), Math.floor(r() * 16), s.body[2]);
  });
}

function paintProps(scene: Phaser.Scene) {
  // One-way wooden plank.
  add(scene, "plank", 16, 6, (p) => {
    p.rect(0, 0, 16, 6, C.wood1);
    p.rect(0, 0, 16, 1, "#f0c080");
    p.rect(0, 5, 16, 1, C.wood3);
    p.px(3, 2, C.wood2);
    p.px(11, 3, C.wood2);
    p.rect(7, 1, 1, 4, C.wood2);
  });

  // Skill block (unhit / used).
  const block = (key: string, face: string, edge: string, glyph: boolean) =>
    add(scene, key, 16, 16, (p) => {
      p.rect(0, 0, 16, 16, C.ink);
      p.rect(1, 1, 14, 14, face);
      p.rect(1, 1, 14, 1, "#fff6c0");
      p.rect(1, 14, 14, 1, edge);
      p.rect(14, 1, 1, 14, edge);
      [2, 13].forEach((x) => [2, 13].forEach((y) => p.px(x, y, edge)));
      if (glyph) {
        map(
          p,
          ["..www..", ".w...w.", ".....w.", "...ww..", "...w...", ".......", "...w..."],
          { w: C.white },
          5,
          4,
        );
      }
    });
  block("block", C.gold1, C.gold2, true);
  block("block-used", "#b08850", "#7a5a30", false);

  // Signpost.
  add(scene, "sign", 16, 16, (p) => {
    p.rect(7, 8, 2, 8, C.trunk2);
    p.rect(1, 1, 14, 9, C.wood3);
    p.rect(2, 2, 12, 7, C.wood1);
    p.rect(4, 4, 8, 1, C.wood3);
    p.rect(4, 6, 6, 1, C.wood3);
  });

  // Chest: closed and open frames side by side.
  const chest = add(scene, "chest", 32, 14, (p) => {
    // closed
    p.rect(1, 4, 14, 10, C.wood2);
    p.rect(1, 1, 14, 4, C.wood1);
    p.rect(0, 4, 16, 1, C.wood3);
    p.rect(1, 13, 14, 1, C.wood3);
    p.rect(7, 4, 2, 4, C.gold1);
    p.rect(1, 1, 1, 13, C.wood3);
    p.rect(14, 1, 1, 13, C.wood3);
    // open
    p.rect(17, 6, 14, 8, C.wood2);
    p.rect(17, 0, 14, 3, C.wood1);
    p.rect(18, 5, 12, 2, C.gold1);
    p.px(20, 4, C.white);
    p.px(26, 4, C.gold2);
    p.rect(17, 13, 14, 1, C.wood3);
  });
  chest.add("closed", 0, 0, 0, 16, 14);
  chest.add("open", 0, 16, 0, 16, 14);

  // Mango collectible, two frames for a glint.
  const mango = add(scene, "mango", 16, 8, (p) => {
    for (const ox of [0, 8]) {
      map(
        p,
        ["....gg..", "...g....", "..mmmm..", ".mmmmmm.", ".mmmmMm.", ".mmmMMm.", "..mMMm..", "...mm..."],
        { g: C.leaf2, m: C.mango1, M: C.mango2 },
        ox,
      );
    }
    p.px(3, 3, C.white);
    p.px(11, 4, C.white);
  });
  mango.add("m0", 0, 0, 0, 8, 8);
  mango.add("m1", 0, 8, 0, 8, 8);

  // Palm tree.
  add(scene, "palm", 40, 56, (p) => {
    for (let y = 14; y < 56; y++) {
      const x = 18 + Math.round(Math.sin(y / 9) * 2);
      p.rect(x, y, 4, 1, y % 4 === 0 ? C.trunk2 : C.trunk1);
    }
    const frond = (dir: number, dy: number) => {
      for (let i = 0; i < 16; i++) {
        const x = 20 + dir * i;
        const y = 12 + dy + Math.round((i * i) / 30);
        p.rect(x, y, 2, 2, i % 3 ? C.leaf1 : C.leaf2);
      }
    };
    frond(1, 0);
    frond(-1, 0);
    frond(1, -4);
    frond(-1, -4);
    p.rect(17, 8, 6, 6, C.leaf2);
    p.rect(18, 13, 2, 2, C.trunk2);
    p.rect(21, 14, 2, 2, C.trunk2);
  });

  add(scene, "bush", 24, 10, (p) => {
    p.rect(2, 4, 20, 6, C.leaf2);
    p.rect(4, 1, 8, 6, C.leaf1);
    p.rect(12, 2, 9, 5, C.leaf1);
    p.px(7, 2, "#7ef09a");
    p.px(15, 3, "#7ef09a");
  });

  add(scene, "rock", 16, 10, (p) => {
    p.rect(1, 3, 14, 7, C.stone2);
    p.rect(3, 1, 9, 3, C.stone1);
    p.rect(1, 9, 14, 1, C.stone3);
  });

  add(scene, "column", 16, 40, (p) => {
    p.rect(2, 0, 12, 4, C.stone1);
    p.rect(3, 4, 10, 32, C.stone2);
    p.rect(5, 4, 2, 32, C.stone1);
    p.rect(11, 4, 1, 32, C.stone3);
    p.rect(2, 36, 12, 4, C.stone1);
  });

  // Temple entrance, one per company.
  add(scene, "temple", 72, 56, (p) => {
    p.rect(4, 10, 64, 46, C.stone2);
    p.rect(0, 4, 72, 8, C.stone1);
    p.rect(8, 0, 56, 6, C.stone1);
    p.rect(0, 11, 72, 1, C.stone3);
    for (let x = 8; x < 64; x += 14) {
      p.rect(x, 14, 6, 42, C.stone1);
      p.rect(x + 5, 14, 1, 42, C.stone3);
    }
    p.rect(28, 26, 16, 30, C.ink);
    p.rect(30, 22, 12, 4, C.ink);
    p.rect(32, 20, 8, 2, C.ink);
    // A few cracks and moss.
    p.rect(12, 40, 3, 1, C.stone3);
    p.rect(54, 30, 1, 4, C.stone3);
    p.rect(4, 52, 10, 4, C.leaf2);
    p.rect(58, 50, 10, 6, C.leaf2);
  });

  // Finish flag on a pole.
  const flag = add(scene, "flag", 40, 64, (p) => {
    for (const [ox, wave] of [
      [0, 0],
      [20, 1],
    ] as const) {
      p.rect(ox + 2, 0, 2, 64, C.stone3);
      p.rect(ox + 1, 0, 4, 2, C.gold1);
      for (let x = 0; x < 14; x++) {
        const y = 3 + Math.round(Math.sin((x + wave * 3) / 2.5) * 1);
        p.rect(ox + 4 + x, y, 1, 9, x % 5 === 4 ? C.redDark : C.red);
      }
    }
  });
  flag.add("f0", 0, 0, 0, 20, 64);
  flag.add("f1", 0, 20, 0, 20, 64);

  add(scene, "boat", 64, 24, (p) => {
    p.rect(30, 0, 2, 16, C.trunk2);
    p.rect(32, 2, 16, 12, C.white);
    p.rect(32, 2, 16, 1, C.cloudShade);
    p.rect(4, 16, 56, 4, C.wood1);
    p.rect(8, 20, 48, 3, C.wood2);
    p.rect(12, 23, 40, 1, C.wood3);
  });

  // Tiny particles.
  add(scene, "dust", 3, 3, (p) => {
    p.rect(0, 1, 3, 1, C.white);
    p.rect(1, 0, 1, 3, C.white);
  });
  add(scene, "spark", 3, 3, (p) => {
    p.rect(1, 0, 1, 3, C.gold1);
    p.rect(0, 1, 3, 1, C.gold1);
    p.px(1, 1, C.white);
  });
  add(scene, "ember", 2, 2, (p) => p.rect(0, 0, 2, 2, C.lava2));
}

/* ─────────────────────────── Backgrounds ───────────────────────── */

function paintBackgrounds(scene: Phaser.Scene) {
  add(scene, "bg-sky", VIEW_W, VIEW_H, (p) => {
    // Banded gradient, retro style (no smooth blending).
    const bands = [C.sky1, "#62c2f4", "#77ccf7", "#8cd6fb", C.sky2, "#b8e9ff", C.sky3];
    const bandH = Math.ceil(VIEW_H / bands.length);
    bands.forEach((c, i) => p.rect(0, i * bandH, VIEW_W, bandH, c));
    p.rect(300, 26, 22, 22, C.sun);
    p.rect(296, 30, 30, 14, C.sun);
    p.rect(304, 22, 14, 30, C.sun);
  });

  add(scene, "bg-clouds", 256, 64, (p) => {
    const cloud = (x: number, y: number, w: number) => {
      p.rect(x, y + 4, w, 6, C.cloud);
      p.rect(x + 4, y, w - 12, 5, C.cloud);
      p.rect(x + w / 2, y - 3, w / 3, 4, C.cloud);
      p.rect(x, y + 9, w, 1, C.cloudShade);
    };
    cloud(10, 14, 44);
    cloud(120, 30, 30);
    cloud(180, 8, 52);
  });

  add(scene, "bg-hills", 256, 72, (p) => {
    for (let x = 0; x < 256; x++) {
      const h1 = 30 + Math.round(Math.sin(x / 22) * 10 + Math.sin(x / 7) * 2);
      p.rect(x, 72 - h1, 1, h1, C.hill1);
      const h2 = 16 + Math.round(Math.sin(x / 15 + 2) * 6);
      p.rect(x, 72 - h2, 1, h2, C.hill2);
    }
  });

  add(scene, "bg-sea", 64, 24, (p) => {
    p.rect(0, 0, 64, 24, C.sea1);
    p.rect(0, 12, 64, 12, C.sea2);
    for (let x = 0; x < 64; x += 16) {
      p.rect(x + 2, 3, 6, 1, C.foam);
      p.rect(x + 10, 15, 4, 1, C.sea1);
    }
  });

  add(scene, "bg-volcano", 200, 110, (p) => {
    for (let y = 0; y < 110; y++) {
      const half = 14 + Math.round(y * 0.85);
      p.rect(100 - half, y, half * 2, 1, y < 16 ? C.basalt1 : y % 7 === 0 ? C.basalt3 : C.basalt2);
    }
    p.rect(88, 0, 24, 4, C.lava1);
    p.rect(92, 4, 6, 22, C.lava1);
    p.rect(94, 4, 2, 18, C.lava2);
    p.rect(104, 4, 4, 14, C.lava1);
  });

  add(scene, "bg-smoke", 16, 16, (p) => {
    p.rect(3, 3, 10, 10, "#8a8090");
    p.rect(1, 6, 14, 5, "#8a8090");
    p.rect(5, 4, 4, 3, "#a89eb0");
  });
}

export function paintAll(scene: Phaser.Scene) {
  paintHero(scene);
  Object.entries(GROUND_STYLES).forEach(([name, style]) => paintGround(scene, name, style));
  paintProps(scene);
  paintBackgrounds(scene);
}

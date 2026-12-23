/**
 * All game art is painted here at boot, pixel by pixel, onto canvases.
 * Original designs with one small island palette — no external assets.
 */
import type * as Phaser from "phaser";
import type { ZoneId } from "./content";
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
  const palette = { k: C.ink, t: "#12ebce", b: "#1373ae", w: C.white, y: C.gold1, r: "#ff5342" };
  for (const up of [true, false]) {
    add(scene, up ? "pip-up" : "pip-down", 15, 14, (p) => {
      map(p, [
        ".......kkkk....",
        "......krrrrk...",
        ".....krwwwwkk..",
        ".....krwwkwkyk.",
        "....ktrwwwkyyyk",
        "...ktttrrrkyyk.",
        "...ktttyyykk...",
        "..kbtttyyyk....",
        ".kbbkkkkkk.....",
        "ktbk...........",
        "kkk............",
      ], palette, 0, 2);
      map(p, up ? ["kkkk...", "kbbkk..", ".kttbk.", ".kttttk", "..ktttk", "...kkk."] :
        ["...kkk.", "..ktttk", ".kttttk", ".kttbk.", "kbbkk..", "kkkk..."], palette, 1, up ? 0 : 7);
    });
  }
  add(scene, "heart", 9, 8, (p) => map(p, [
    ".kkk.kkk.", "krrrkrrrk", "krwrrrrrk", "krrrrrrrk",
    ".krrrrrk.", "..krrrk..", "...krk...", "....k....",
  ], palette));
  add(scene, "torch", 9, 15, (p) => map(p, [
    "....r....","...rr....","...ryr...","..ryyrr..",".rryyyrr.",".ryywyyr.",
    ".rywwwyr.","..rywyr..","kkkkkkkkk",".kyyyyyk.","..kkkkk..","...kyk...",
    "...kyk...","...kyk...","...kkk...",
  ], palette));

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

  add(scene, "marker", 9, 6, (p) => map(p, [
    "kkkkkkkkk", "kyyyyyyyk", ".kyyyyyk.", "..kyyyk..", "...kyk...", "....k....",
  ], { k: C.ink, y: C.gold1 }));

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
  add(scene, "palm", 60, 74, (p) => {
    for (let y = 20; y < 74; y++) {
      const x = 27 + Math.round(Math.sin((y-20)/17)*8);
      const w = y < 60 ? 5 : y < 70 ? 6 : 9;
      p.rect(x, y, w, 1, "#6b3852");
      p.rect(x, y, w-2, 1, y % 6 < 2 ? "#9b5344" : "#de8d44");
      if (y % 6 === 4) p.rect(x, y, 2, 1, "#ffd36d");
    }
    for (const dir of [-1, 1]) {
      for (const [len, slope, curve] of [[26,-1.15,.054],[17,-1.72,.079],[21,-.45,.063]]) {
        for (let i = 0; i < len; i++) {
          const x = 29 + dir*i;
          const y = Math.round(20 + slope*i + curve*i*i + (dir === 1 ? 2 : 0));
          const thick = 2 + Math.round(Math.sin(i*Math.PI/len)*6);
          p.rect(x, y, 1, thick+(i%5 === 0 ? 0 : 2), "#145364");
          p.rect(x, y, 1, thick, "#098967");
          p.rect(x, y, 1, Math.ceil(thick/2), "#3ac859");
          if (slope < -1) p.px(x, y, "#a9ea4e");
        }
      }
    }
    for (const x of [24,29,34]) {
      const y = x === 29 ? 28 : 24;
      p.rect(x, y, 5, 5, "#682f47");
      p.rect(x, y, 4, 3, "#bc5a34");
      p.rect(x, y, 2, 1, "#ffb45f");
    }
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
    const bands = ["#3975cd","#328edc","#3da9ea","#4dbaf1","#68cef6",
      "#87defa","#a4ebfa","#c3f2ed","#ffefc0","#ffdb9c"];
    bands.forEach((c, i) => p.rect(0, i * 16, VIEW_W, 16, c));
    for (let y = -22; y <= 22; y++) {
      const w = Math.round(Math.sqrt(22*22-y*y));
      p.rect(302-w, 79+y, w*2, 1, "#fff6bf");
    }
    for (let y = -18; y <= 18; y++) {
      const w = Math.round(Math.sqrt(18*18-y*y));
      p.rect(302-w, 79+y, w*2, 1, "#ffffe6");
    }
    for (const [x,y] of [[52,80],[61,76],[71,83],[211,62],[218,67]]) {
      p.rect(x,y,2,1,"#5362a1");
      p.rect(x+2,y+1,2,1,"#5362a1");
      p.rect(x+4,y,2,1,"#5362a1");
    }
  });

  add(scene, "bg-clouds", 384, 100, (p) => {
    const r = rng(613);
    for (const [x, y, width] of [[12,38,64],[90,76,72],[173,27,45],[243,50,33],[283,84,90]]) {
      p.rect(x-9, y+4, width+12, 2, "#c1eeff");
      for (let i=0;i<width;i+=5) {
        const h = Math.round(3 + Math.sin(i/width*Math.PI)*(r()*10+6));
        p.rect(x+i,y-h,9,h+4,"#fffdf2");
        p.rect(x+i,y+1,9,3,"#e3f9ff");
      }
      p.rect(x+width-19, y+8, 31, 1, "#e4fcff");
    }
  });

  add(scene, "bg-hills", 384, 72, (p) => {
    const r = rng(131);
    for (let x = 0; x < 384; x++) {
      const t = x*Math.PI/192;
      const ridge = Math.round(32+12*Math.sin(3*t)+6*Math.sin(7*t)+r()*2);
      const hill = Math.round(19+11*Math.cos(2*t)+4*Math.cos(8*t)+r()*2);
      p.rect(x,72-ridge,1,ridge,"#70b9b2");
      p.rect(x,72-hill,1,hill,"#299c90");
      p.rect(x,72-hill,1,Math.ceil(r()*4)+2,"#6bcf7c");
      p.rect(x,68-Math.sin(t*6)*3,1,9,"#188083");
    }
  });

  add(scene, "bg-sea", 128, 24, (p) => {
    const r = rng(341);
    ["#277fbd","#1e9ad0","#22bcd9","#35dbd4","#70e8ce","#a0f6cd"].forEach(
      (c,i) => p.rect(0,i*4,128,4,c),
    );
    p.rect(0,0,128,1,"#bdffef");
    for (let i=0;i<40;i++) {
      p.rect(r()*128,r()*24,Math.round(r()*5)+1,1,i%2 ? "#9bfff1" : "#e1ffff");
    }
  });

  add(scene, "bg-volcano", 200, 110, (p) => {
    const r = rng(97);
    for (let y = 0; y < 110; y++) {
      const half = 13 + Math.round(0.48*y+y*y*.0025+r()*3);
      p.rect(100-half,y,half*2,1,"#49355b");
      p.rect(100-half,y,Math.round(half*.55+r()*4),1,"#764762");
      p.rect(100+half*.15,y,Math.round(half*.42+r()*3),1,"#34294d");
      if (y < 65) {
        for (const dir of [-1,1]) {
          const x = 98+dir*(9+Math.round(y*.42)+Math.round(Math.sin(y/5)*2));
          p.rect(x,y,y < 38 ? 5 : 2,1,"#fb493b");
          p.rect(x,y,2,1,"#ffa42b");
        }
      }
    }
    p.rect(86,0,28,5,"#ff7737");
    p.rect(87,0,25,2,"#ffdc55");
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

/** A sunset over the lagoon on the title screen. */
export function paintLagoon(scene: Phaser.Scene) {
  add(scene, "lagoon", VIEW_W, VIEW_H, (p) => {
    const rand = rng(65);
    const sky = ["#171941","#23245c","#30337d","#434597","#6350ac","#935ab0","#c764ae","#ec78a0","#ff9488","#ffb280","#ffd68b"];
    sky.forEach((color, i) => p.rect(0, i * 11, VIEW_W, 11, color));
    for (let i = 0; i < 86; i++) {
      const x = rand() * VIEW_W, y = rand() * 74;
      p.px(x, y, i % 3 ? "#a2a8ff" : "#fff6cd");
      if (i % 11 === 0) {
        p.rect(x - 1, y, 3, 1, "#fff6cd");
        p.rect(x, y - 1, 1, 3, "#fff6cd");
      }
    }
    for (let dy = -48; dy <= 40; dy++) {
      const w = Math.round(Math.sqrt(48 ** 2 - dy ** 2));
      if (dy > 5 && dy % 6 === 0) continue;
      p.rect(284 - w, 80 + dy, 2*w, 1, dy < -8 ? "#fff4bb" : "#ffdc89");
    }
    for (const [x, y] of [[4,88],[165,78],[223,54],[363,66],[73,106],[351,100]]) {
      for (let i = 0; i < 9; i++) {
        const h = Math.floor(Math.sin(i*Math.PI/9)*rand()*12);
        p.rect(x+i*6-32, y-h, 15, h+2, "#ffb295");
      }
      p.rect(x-44, y+2, 77, 2, "#ffda9c");
      p.rect(x-52, y+6, 32, 1, "#ffd0a3");
    }
    for (let x = 0; x < VIEW_W; x++) {
      const h = Math.round(6+Math.sin(x/19)*4+Math.sin(x/7)*5+rand()*2);
      p.rect(x, 121-h, 1, h, "#a85493");
      const ridge = Math.round(3+Math.sin(x/14)*3+rand()*2);
      p.rect(x, 121-ridge, 1, ridge, "#6a478c");
    }
    ["#ffbd94","#d882a6","#9872bd","#5963ac","#3f54a1","#304492","#243274","#1b2454","#101633"].forEach(
      (c, i) => p.rect(0, 121 + i*11, VIEW_W, 11, c),
    );
    for (let i=0; i<430; i++) {
      const x = rand()*VIEW_W, y = 121+rand()*95;
      p.rect(x,y,Math.round(rand()*13)+1,1,Math.abs(x-280) < rand()*83 ? "#ffcc91" : y < 150 ? "#ffc4b3" : "#5e77bd");
    }
  });
}

/** Reuse the Phaser textures for six small, unlabelled map illustrations. */
export function paintDestinations(scene: Phaser.Scene): Record<ZoneId, HTMLCanvasElement> {
  const postcard = (zone: ZoneId) => {
    const { el, p } = canvas(144, 48);
    const stamp = (key: string, x: number, bottom: number, scale = 1, frames = 1) => {
      const src = scene.textures.get(key).getSourceImage() as HTMLCanvasElement;
      const w = src.width / frames, h = src.height;
      const sw = Math.round(w * scale), sh = Math.round(h * scale);
      p.ctx.drawImage(src, 0, 0, w, h, x - Math.floor(sw / 2), bottom - sh, sw, sh);
    };
    stamp("bg-sky", 72, 69, 0.375);
    stamp("bg-clouds", 72, 33, 0.375);
    stamp("bg-hills", 72, 40, 0.375);
    stamp("bg-sea", 64, 58, 1.25);
    const floor = { beach: "sand", jungle: "grass", ruins: "stone", cliffs: "grass", volcano: "basalt", harbor: "sand" };
    if (zone === "volcano") {
      stamp("bg-volcano", 79, 36, 0.3);
      p.rect(0, 0, 144, 48, "#8c0d5270");
    }
    for (let x = 8; x < 160; x += 16) {
      if (zone !== "harbor" || x < 65) stamp("top-" + floor[zone], x, 58);
    }
    switch (zone) {
      case "beach":
        stamp("palm", 28, 42, 0.57);
        stamp("sign", 64, 42);
        stamp("pip-up", 88, 27);
        break;
      case "jungle":
        [9, 36, 57, 93, 128].forEach((x, i) => stamp("palm", x, 42, i % 2 ? 0.6 : 0.43));
        [12, 44, 60, 108, 124].forEach((x) => stamp("bush", x, 42));
        break;
      case "cliffs":
        [32, 72, 112].forEach((x, i) => {
          stamp("block", x, i === 1 ? 20 : 30);
          stamp("plank", x, i === 1 ? 29 : 39);
        });
        break;
      case "ruins":
        stamp("temple", 72, 42, 0.68);
        [14, 32, 112, 130].forEach((x) => stamp("column", x, 42, 0.7));
        break;
      case "volcano":
        stamp("chest", 40, 42, 1.3, 2);
        [15, 77, 117].forEach((x) => stamp("rock", x, 42));
        break;
      case "harbor":
        stamp("flag", 42, 42, 0.6, 2);
        stamp("boat", 100, 42);
    }
    return el;
  };
  return {
    beach: postcard("beach"), jungle: postcard("jungle"), cliffs: postcard("cliffs"),
    ruins: postcard("ruins"), volcano: postcard("volcano"), harbor: postcard("harbor"),
  };
}

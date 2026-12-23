import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import model from "../island.json";
import { BRIDGE, LAST, LEVELS, RELICS, SHORE, STRIDE, pathZ, type Enemy } from "./battle";

const navy = 0x152440,
  gold = 0xffbf32,
  cream = 0xfff2ca;
const sides = [-1, 1];
const group = (parent: T.Object3D, x = 0, y = 0, z = 0) => {
  const g = new T.Group();
  parent.add(g);
  g.position.set(x, y, z);
  return g;
};

/** Bake each rigid part into a single vertex-colored mesh, including small details. */
class Parts {
  pieces: T.BufferGeometry[] = [];
  add(
    shape: T.BufferGeometry,
    color: number,
    x: number,
    y: number,
    z: number,
    w = 1,
    h = 1,
    d = 1,
    roll = 0,
    pitch = 0,
    yaw = 0,
  ) {
    const geo = shape.index ? shape.toNonIndexed() : shape;
    geo.deleteAttribute("uv");
    geo.scale(w, h, d).rotateX(pitch).rotateZ(roll).rotateY(yaw).translate(x, y, z);
    const c = new T.Color(color);
    const rgb = new Float32Array(geo.attributes.position.count * 3);
    for (let i = 0; i < rgb.length; i += 3) c.toArray(rgb, i);
    geo.setAttribute("color", new T.BufferAttribute(rgb, 3));
    this.pieces.push(geo);
  }
  ball(...args: Parameters<Parts["add"]> extends [unknown, ...infer A] ? A : never) {
    this.add(new T.DodecahedronGeometry(1), ...args);
  }
  box(...args: Parameters<Parts["ball"]>) {
    this.add(new T.BoxGeometry(), ...args);
  }
  tube(color: number, x: number, y: number, z: number, top: number, bottom: number, h: number, n = 10) {
    this.add(new T.CylinderGeometry(top, bottom, h, n), color, x, y, z);
  }
  finish(parent: T.Object3D) {
    const geo = mergeGeometries(this.pieces);
    this.pieces.forEach((p) => p.dispose());
    geo.computeVertexNormals();
    const mesh = new T.Mesh(geo, new T.MeshStandardMaterial({ vertexColors: true, flatShading: true }));
    mesh.receiveShadow = mesh.castShadow = true;
    parent.add(mesh);
    return mesh;
  }
}

export function flat(
  parent: T.Object3D,
  geometry: T.BufferGeometry,
  color: number,
  opacity: number,
  y: number,
) {
  const m = new T.Mesh(
    geometry,
    new T.MeshBasicMaterial({
      color,
      transparent: true,
      opacity,
      depthWrite: false,
      side: T.DoubleSide,
    }),
  );
  m.rotation.x = -Math.PI / 2;
  m.position.y = y;
  parent.add(m);
  return m;
}

function shade(parent: T.Object3D, size: number) {
  const mesh = flat(parent, new T.CircleGeometry(size, 24), 0x482e36, 0.24, 0.03);
  mesh.scale.y = 0.75;
}

export function heroModel(parent: T.Object3D) {
  const root = group(parent);
  shade(root, 0.5);
  const pivot = group(root);
  const b = new Parts();
  // Coat, belt, red scarf, headband, spiky hair and face.
  b.tube(0x13617b, 0, 0.68, 0, 0.33, 0.29, 0.57);
  b.tube(navy, 0, 0.57, 0, 0.315, 0.32, 0.12);
  b.box(gold, 0, 0.57, 0.315, 0.15, 0.125, 0.04);
  b.tube(0xed392c, 0, 0.94, 0, 0.37, 0.35, 0.17);
  b.ball(0xfaac72, 0, 1.31, 0.04, 0.485, 0.49, 0.46);
  b.ball(0x202036, 0, 1.54, -0.045, 0.56, 0.51, 0.55);
  for (const s of sides) {
    b.ball(0x1a1830, s * 0.43, 1.39, 0.05, 0.125, 0.26, 0.27);
    b.ball(navy, s * 0.185, 1.32, 0.435, 0.049, 0.088, 0.045);
    b.box(0x251836, s * 0.19, 1.43, 0.45, 0.17, 0.04, 0.03, s * 0.2);
    b.ball(cream, s * 0.18, 1.35, 0.478, 0.018, 0.024, 0.015);
  }
  b.tube(gold, 0, 1.56, 0, 0.556, 0.552, 0.115, 12);
  b.box(0xf55835, 0, 1.56, 0.538, 0.085, 0.085, 0.035, 0.78);
  for (let i = -2; i <= 2; i++) {
    b.ball(i % 2 ? 0x21233e : 0x343650, i * 0.158, 1.89 - Math.abs(i) * 0.057, 0.1, 0.205, 0.27, 0.29, -0.43);
  }
  b.finish(pivot);
  const legs = sides.map((s) => {
    const leg = group(pivot, s * 0.17, 0.49, 0);
    const parts = new Parts();
    parts.box(0x25314a, 0, -0.18, 0, 0.22, 0.32, 0.25);
    parts.box(0x643830, 0, -0.35, 0.036, 0.265, 0.19, 0.37);
    parts.box(cream, 0, -0.423, 0.04, 0.27, 0.08, 0.38);
    parts.finish(leg);
    return leg;
  });
  const scarf = group(pivot, -0.16, 0.98, -0.21);
  const tail = new Parts();
  tail.box(0xf13832, -0.1, 0.04, -0.35, 0.23, 0.067, 0.7, 0, 0.16, 0.21);
  tail.box(0xff722e, 0.07, -0.03, -0.28, 0.18, 0.06, 0.55, 0, -0.2, -0.23);
  tail.finish(scarf);
  const arm = group(pivot, 0, 0.8, 0);
  const blade = new Parts();
  blade.ball(0x723933, 0.4, -0.06, 0.21, 0.16, 0.17, 0.23);
  blade.box(gold, 0.42, 0.01, 0.45, 0.49, 0.1, 0.1);
  blade.box(0x21435b, 0.42, 0.01, 0.25, 0.1, 0.11, 0.43);
  blade.box(0x82eafa, 0.42, 0.01, 1.07, 0.2, 0.07, 1.18);
  blade.box(0xffffff, 0.53, 0.01, 1.07, 0.052, 0.079, 1.19);
  blade.add(new T.ConeGeometry(0.145, 0.34, 4), 0xeaffff, 0.42, 0.01, 1.81, 1, 1, 1, 0, Math.PI / 2);
  blade.finish(arm);
  const other = new Parts();
  other.ball(0x13557a, -0.34, 0.76, 0.03, 0.15, 0.21, 0.17);
  other.ball(0x93492f, -0.37, 0.62, 0.17, 0.15, 0.16, 0.17);
  other.finish(pivot);
  const trail = flat(pivot, new T.RingGeometry(1.48, 2.06, 36, 1, -0.18, 3.5), 0x99ffff, 0.7, 0.86);
  const ring = flat(root, new T.RingGeometry(0.58, 0.64, 40), 0x24f9ff, 0.95, 0.045);
  return { root, pivot, legs, arm, trail, scarf, ring };
}

export function crabModel(parent: T.Object3D, kind: Enemy["kind"]) {
  const boss = kind === "king";
  const shell = boss ? 0xc32349 : kind === "spitter" ? 0x853ed8 : 0xf45223;
  const light = boss ? 0xff5833 : kind === "spitter" ? 0xea79fa : 0xff933e;
  const root = group(parent);
  const rig = group(root);
  const scale = boss ? 2.03 : 0.79;
  rig.scale.setScalar(scale);
  shade(root, 0.85 * scale);
  const body = group(rig);
  const b = new Parts();
  b.ball(shell, 0, 0.63, 0, 0.91, 0.58, 0.77);
  b.ball(light, 0, 0.85, -0.07, 0.81, 0.43, 0.66);
  b.ball(boss ? 0x441744 : cream, 0, 0.51, 0.27, 0.78, 0.35, 0.52);
  for (const s of sides) {
    b.ball(navy, 0.32 * s, 0.94, 0.49, 0.23, 0.255, 0.19);
    b.ball(cream, 0.32 * s, 0.96, 0.56, 0.19, 0.21, 0.165);
    b.ball(navy, 0.28 * s, 0.95, 0.675, 0.09, 0.126, 0.07);
    b.box(navy, 0.32 * s, 1.125, 0.66, 0.45, 0.1, 0.14, s * 0.31);
    b.add(new T.ConeGeometry(0.082, 0.19, 5), cream, s * 0.19, 0.56, 0.77, 1, 1, 1, Math.PI);
    for (let i = 0; i < 3; i++)
      b.ball(shell, s * (0.81 + 0.08 * i), 0.29, -0.42 + i * 0.36, 0.105, 0.36, 0.105, s * 0.82);
    if (boss) {
      b.add(new T.ConeGeometry(0.22, 0.62, 5), cream, s * 0.72, 1.05, -0.11, 1, 1, 1, -s * 0.65);
      b.ball(gold, s * 0.78, 0.64, 0.23, 0.21, 0.24, 0.22);
    }
  }
  if (boss) {
    b.tube(gold, 0, 1.33, 0, 0.48, 0.39, 0.33, 8);
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      b.add(new T.ConeGeometry(0.185, 0.42, 4), 0xffd655, Math.sin(a) * 0.41, 1.64, Math.cos(a) * 0.41);
    }
    b.ball(0x09cee8, 0, 1.4, 0.48, 0.12, 0.155, 0.08);
  }
  b.finish(body);
  const claws = sides.map((s) => {
    const pivot = group(body, s * 0.72, 0.64, 0.05);
    const claw = new Parts();
    claw.ball(shell, s * 0.31, 0, 0.13, 0.39, 0.15, 0.18, s * 0.24);
    claw.ball(light, s * 0.53, 0.08, 0.49, 0.37, 0.35, 0.37);
    claw.ball(shell, s * 0.53, 0.08, 0.58, 0.38, 0.31, 0.32);
    claw.ball(shell, s * 0.67, 0.33, 0.72, 0.21, 0.37, 0.22, s * -0.39);
    claw.ball(light, s * 0.38, 0.02, 0.89, 0.17, 0.165, 0.38, 0, -0.3);
    if (boss) claw.tube(gold, s * 0.52, 0.05, 0.47, 0.392, 0.395, 0.095);
    claw.finish(pivot);
    return pivot;
  });
  const radius = boss ? 3.75 : 1.65;
  const warn = flat(root, new T.CircleGeometry(radius, 48), 0xff1545, 0.28, 0.05);
  const edge = flat(root, new T.RingGeometry(radius - 0.08, radius, 48), 0xff1935, 0.95, 0.06);
  const hp = group(root, 0, boss ? 4.1 : 1.38, 0);
  const bar = flat(hp, new T.PlaneGeometry(1.1, 0.11), 0x351531, 1, 0);
  const fill = flat(hp, new T.PlaneGeometry(1.04, 0.075), 0xff4665, 1, 0.01);
  bar.rotation.x = fill.rotation.x = -0.8;
  hp.visible = !boss;
  return { root, rig, body, claws, warn, edge, fill };
}

const biomes = [
  // surface, cliff, shore, ground detail
  [0xffda92, 0xd59563, 0xfff1c3, 0xe6b568],
  [0x89ca60, 0x478454, 0xeacd81, 0x66ad49],
  [0xb4cdd7, 0x6280aa, 0x9df6ec, 0x829eb9],
  [0xc8aa78, 0x96724e, 0x628569, 0x93794e],
  [0x594859, 0x312937, 0xff6722, 0x382e41],
  [0xf2cc87, 0xbb7551, 0xffefbd, 0xe3ac66],
];

function buildIsland(parent: T.Group, index: number) {
  const terrain = new Parts();
  const [ground, rock, edge, detail] = biomes[index];
  terrain.tube(ground, 0, -0.25, 0, 9.45, 9.65, 0.5, 40);
  terrain.tube(rock, 0, -0.56, 0, 9.64, 9.9, 0.22, 40);
  terrain.tube(edge, 0, -0.75, 0, 10.06, 10.38, 0.22, 40);
  terrain.tube(0x45d8c3, 0, -0.93, 0, 11.45, 11.8, 0.14, 48);
  terrain.tube(0x25b9b9, 0, -1.01, 0, 12.7, 13, 0.12, 48);
  let seed = 432 + index;
  function rand() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  function palm(x: number, z: number, h: number) {
    for (let i = 0; i < 7; i++) {
      terrain.tube(
        i % 2 ? 0x904b2a : 0xb37643,
        x + i * 0.073,
        (h * (i + 0.5)) / 7,
        z,
        0.13,
        0.19,
        h / 7 + 0.014,
        7,
      );
    }
    for (let i = 0; i < 10; i++) {
      const a = i * 0.628;
      const dir = i % 2 ? 0.36 : -0.12;
      terrain.ball(
        [0x288b4a, 0x69b930, 0x0c8961][i % 3],
        x + 0.45 + Math.sin(a) * 0.81,
        h + dir,
        z + Math.cos(a) * 0.81,
        0.48,
        0.155,
        1.08,
        0,
        dir,
        a,
      );
    }
    terrain.ball(0x7b4629, x + 0.3, h - 0.23, z + 0.28, 0.22, 0.24, 0.22);
  }
  for (let i = 0; i < 128; i++) {
    const a = rand() * Math.PI * 2,
      r = Math.sqrt(rand()) * 9.1;
    terrain.box(
      i % 3 ? detail : edge,
      Math.cos(a) * r,
      0.007,
      Math.sin(a) * r,
      0.045 + rand() * 0.2,
      0.01,
      0.06,
      0,
      0,
      a,
    );
  }
  // Mark the route through each clearing with pairs of inset trail stones.
  for (let i = -7; i <= 7; i++) {
    for (const sign of sides) {
      terrain.ball(
        index === 4 ? 0xff8a35 : edge,
        i,
        0.008,
        sign * (1.5 + 0.25 * Math.sin(i * 0.65)),
        0.23,
        0.015,
        0.13,
      );
    }
  }
  for (let i = 0; i < 26; i++) {
    const a = i * 2.4;
    const x = Math.sin(a) * 10.3,
      z = Math.cos(a) * 10.3;
    if (Math.abs(z) < 3.6) continue;
    terrain.ball(index === 4 ? 0x31293d : 0x526784, x, -0.55, z, 0.4 + rand() * 0.62, rand() * 1.25, 0.7);
  }
  for (const angle of [-2.6, -2.12, -1.15, -0.65, -0.28, 0.38, 1.04, 2.03, 2.6]) {
    const x = Math.sin(angle) * 9.07,
      z = -Math.cos(angle) * 9.07;
    if (index === 4) {
      terrain.tube(rock, x, 0.15, z, 0.48, 0.78, z < 0 ? 2.3 : 0.9, 6);
      terrain.tube(0xff7d26, x, z < 0 ? 1.32 : 0.62, z, 0.36, 0.4, 0.06, 6);
      continue;
    }
    if (index === 2) {
      terrain.tube(0x5a76a4, x, -0.25, z, 0.76, 1.1, 1.1, 6);
      terrain.tube(0xe0fffc, x, 0.35, z, 0.69, 0.79, 0.2, 6);
      continue;
    }
    if (z < 0 && (index === 0 || index === 1 || index === 5)) palm(x, z, 2.3 + rand() * 1.7);
    for (let i = 0; i < 8; i++) {
      const dx = x + rand() * 1.1 - 0.55,
        dz = z + rand() * 1.1 - 0.55;
      terrain.ball(
        [0x0b7855, 0x70aa31, 0x178553, 0xa2d639][i % 4],
        dx,
        0.2,
        dz,
        0.45,
        0.24 + rand() * 0.5,
        0.49,
      );
      if (i % 3 === 0) terrain.ball(index === 1 ? 0xf25091 : 0xff6421, dx, 0.65, dz, 0.14, 0.12, 0.13);
    }
  }
  // The tall silhouettes stay on the far shore, clear of the walking surface.
  if (index === 1) {
    for (let i = 0; i < 9; i++) {
      const x = -8 + i * 2,
        z = -Math.sqrt(101 - x * x);
      const h = 2.5 + rand() * 2.6;
      terrain.tube(0x71402c, x, h / 2 - 0.4, z, 0.32, 0.63, h + 1, 7);
      for (let j = 0; j < 4; j++)
        terrain.ball(
          [0x117658, 0x239453, 0x55b23c, 0x89ce3c][j],
          x + rand() * 1.7 - 0.8,
          h + j * 0.45,
          z,
          1.9,
          1.26,
          1.9,
        );
      terrain.tube(0x418c46, x + 0.64, h * 0.68, z + 0.85, 0.06, 0.045, h * 0.69, 5);
    }
  } else if (index === 2) {
    for (const [x, z, h] of [
      [-7, -8, 3.6],
      [-3, -10, 6],
      [0, -11, 4.5],
      [4, -10, 5.5],
      [7, -8, 2.4],
    ]) {
      terrain.tube(0x6483af, x, h * 0.5 - 1, z, 1.65, 1.96, h, 6);
      terrain.tube(0xd7f8ff, x, h - 0.84, z, 1.56, 1.65, 0.35, 6);
      terrain.add(new T.OctahedronGeometry(1), 0x44e5ff, x, h + 0.28, z, 0.42, 0.92, 0.42);
    }
  } else if (index === 3) {
    for (const x of [-6, -3, 3, 6]) {
      const z = Math.abs(x) === 6 ? -7 : -8.6;
      const h = Math.abs(x) === 6 ? 2.7 : 4.8;
      terrain.box(0x876b50, x, 0.23, z, 1.78, 0.54, 1.65);
      terrain.tube(0xf4d399, x, h / 2, z, 0.62, 0.7, h, 8);
      terrain.box(0xa48a60, x, h, z, 1.72, 0.51, 1.58);
      terrain.box(0x6b973c, x, h + 0.29, z, 1.8, 0.13, 1.64);
    }
    terrain.box(0xc0a676, 0, 5.38, -8.6, 8, 0.94, 1.8);
    terrain.box(0x73a83b, 0, 5.96, -8.6, 8.3, 0.24, 1.84);
    terrain.box(gold, 0, 5.35, -7.62, 0.82, 0.82, 0.18, 0.785);
    for (const s of sides) terrain.tube(0x436943, s * 2.4, 4.9, -7.59, 0.12, 0.04, 2.1);
  } else if (index === 4) {
    terrain.tube(0x3b293f, 0, 2.3, -12, 2.2, 6.4, 7.3, 9);
    terrain.tube(0xed4723, 0, 5.95, -12, 2.25, 2.46, 0.4, 9);
    terrain.tube(0xffbd27, 0, 6.2, -12, 1.9, 2.25, 0.25, 9);
    for (let i = -3; i <= 3; i++) {
      const a = i * 0.72;
      for (let j = 0; j < 10; j++) {
        const r = 2.34 + j * 0.32;
        terrain.ball(
          j % 3 === 0 ? 0xffc125 : 0xff5015,
          Math.sin(a) * r,
          5.94 - j * 0.57,
          -12 + Math.cos(a) * r,
          0.3,
          0.56,
          0.31,
        );
      }
    }
  } else if (index === LAST) {
    for (let j = 0; j < 6; j++)
      terrain.tube(j % 2 ? cream : 0xe84b36, -3, 0.38 + j, -9.8, 1.5 - j * 0.14, 1.64 - j * 0.14, 1, 10);
    terrain.tube(navy, -3, 5.98, -9.8, 1.29, 1.3, 0.28);
    terrain.tube(0xffc841, -3, 6.7, -9.8, 0.74, 0.75, 1.17);
    terrain.tube(0xdd3222, -3, 7.67, -9.8, 0.08, 1.21, 0.87);
    for (const x of [4, 6.3]) {
      terrain.box(0x895234, x, 0.57, -7.6, 2, 1.96, 2.2);
      terrain.box(0xffc66a, x, 0.55, -6.47, 1.22, 1.25, 0.08);
    }
    // Harbor pier and a moored sailboat.
    for (let i = 0; i < 11; i++) terrain.box(i % 2 ? 0xa46839 : 0xbf844e, 8 + i * 0.5, 0, 0, 0.47, 0.06, 3.5);
    terrain.tube(navy, 7.4, 1.8, -1.14, 0.062, 0.08, 3.6);
    terrain.box(0xff5232, 8.2, 3.17, -1.14, 1.57, 0.89, 0.085);
    terrain.ball(0x713822, 14.4, -0.36, 0, 1.73, 0.9, 3.48);
    terrain.ball(0xb88041, 14.4, 0.08, 0, 1.55, 0.54, 3.2);
    terrain.tube(0x522e1e, 14.4, 2.59, 0, 0.075, 0.12, 5.15);
    terrain.add(new T.ConeGeometry(1.73, 3.5, 3), cream, 14.4, 2.92, 0, 1, 1, 0.08);
    terrain.box(0xf45128, 15, 5.15, 0, 1.26, 0.58, 0.1);
  }
  terrain.finish(parent);
}

function buildBridge(parent: T.Group, i: number) {
  const start = i * STRIDE + SHORE,
    length = STRIDE - 2 * SHORE;
  const pier = new Parts();
  const half = BRIDGE + 0.42;
  for (let n = 0; n <= 22; n++) {
    const x = start + (n * length) / 22,
      z = pathZ(x);
    pier.box(n % 2 ? 0xb5713c : 0xdb9254, x, -0.07, z, 0.47, 0.17, half * 2);
    for (const s of sides) {
      if (n % 2 === 0) pier.tube(navy, x, 0.022, z + s * (half - 0.35), 0.035, 0.035, 0.02, 6);
      if (n % 4 === 1) {
        const side = z + s * half;
        pier.tube(0x784023, x, -0.12, side, 0.12, 0.16, 2.15, 7);
        pier.tube(cream, x, 0.77, side, 0.14, 0.14, 0.18, 7);
      }
      if (n < 22)
        pier.box(
          0x70412c,
          x + 0.25,
          0.66,
          pathZ(x + 0.25) + s * half,
          0.55,
          0.07,
          0.07,
          0,
          0,
          -Math.atan(pathZ(x + 1) - z),
        );
    }
  }
  pier.finish(parent);
  const barrier = new Parts();
  for (const s of sides) {
    barrier.box(0xe34b2b, start + 0.58, 0.85, pathZ(start + 0.58), 0.21, 0.18, 4.5, 0, s * 0.27);
    barrier.tube(navy, start + 0.58, 0.86, pathZ(start + 0.58) + s * 2, 0.11, 0.14, 1.74);
  }
  const exit = barrier.finish(parent);
  const entry = exit.clone();
  entry.position.set(length - 1.16, -2, pathZ(start + length - 0.58) - pathZ(start + 0.58));
  parent.add(entry);
  return { exit, entry };
}
export function landscape(scene: T.Scene) {
  const water = new Parts();
  water.box(0x139eb5, 65, -1.3, 0, 380, 0.39, 240);
  for (let i = 0; i < 920; i++) {
    const x = ((i * 39.73) % 190) - 25,
      z = ((i * 7.39) % 45) - 24;
    water.box(i % 3 ? 0x65dadc : 0xbafffa, x, -0.85, z, 0.24 + (i % 6) * 0.11, 0.02, 0.049);
  }
  water.finish(scene).castShadow = false;
  const land = LEVELS.map(({ z }, i) => {
    const parent = group(scene, i * STRIDE, 0, z);
    buildIsland(parent, i);
    return parent;
  });
  const path = group(scene);
  const gates = LEVELS.slice(1).map((_, i) => buildBridge(path, i));
  const markers = LEVELS.map(({ z }, i) => {
    const arrow = new Parts();
    for (const s of sides) arrow.box(0xffed6b, 0, 0, s * 0.24, 0.72, 0.17, 0.2, 0, 0, s * 0.79);
    const marker = arrow.finish(path);
    marker.material.emissive.setHex(0xb45a00);
    marker.position.set(i * STRIDE + 6.56, 0.4, z);
    return marker;
  });
  const gems = RELICS.map(({ x, z }, i) => {
    const pedestal = new Parts();
    pedestal.tube(0x684934, x, 0.13, z, 0.49, 0.57, 0.26, 8);
    pedestal.tube(gold, x, 0.3, z, 0.44, 0.44, 0.1, 8);
    pedestal.tube(navy, x, 0.405, z, 0.36, 0.42, 0.12, 8);
    const gem = new T.Mesh(
      new T.OctahedronGeometry(0.34),
      new T.MeshStandardMaterial({
        color: [0x2ffced, 0x84fb5f, 0xffb526, 0x5684ff, 0xfe536a, 0xbd77ff][i],
        emissive: 0x164164,
      }),
    );
    gem.scale.y = 1.4;
    gem.position.set(x, 1, z);
    scene.add(gem);
    return { gem, base: pedestal.finish(scene) };
  });
  // Bring the original Blender island back as distant scenery.
  const positions: number[] = [],
    colors: number[] = [];
  for (const [a, b, c, rgb] of model.triangles) {
    const color = new T.Color(rgb);
    for (const i of [a, b, c]) {
      const [x, y, z] = model.vertices[i];
      positions.push(x * 0.011, z * 0.011, -y * 0.011);
      colors.push(color.r, color.g, color.b);
    }
  }
  const far = new T.BufferGeometry();
  far.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  far.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  const island = new T.Mesh(far, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }));
  island.position.set(8, -1.1, -27);
  scene.add(island);
  const second = island.clone();
  second.position.set(-18, -1.1, -17);
  second.scale.setScalar(0.75);
  scene.add(second);
  for (let i = 1; i < LEVELS.length; i++) {
    const distant = island.clone();
    distant.position.set(i * STRIDE + 11, -1, -28 - (i % 2) * 7);
    distant.scale.setScalar(0.55 + (i % 3) * 0.28);
    scene.add(distant);
  }
  const surf = land.flatMap((parent) =>
    [0, 1].map(() => flat(parent, new T.RingGeometry(10.65, 10.77, 64), 0xcffff5, 0.65, -0.72)),
  );
  return { gems, surf, path, gates, markers, land };
}

import * as T from "three";
import { Battle, BOSS_HP, DASH, HZ, INPUTS, STRIDE, LEVELS, pathZ, type Effect, type Point } from "./battle";
import { crabModel, heroModel, landscape } from "./models";
import { sfx } from "../sfx";

export type Mode = "title" | "battle" | "explore";
export type Hud = ReturnType<typeof status>;
function status(b: Battle) {
  return {
    hp: b.hp,
    points: b.points,
    level: b.level,
    cleared: b.cleared,
    bridge: b.onBridge ? Math.floor(b.player.x / STRIDE) : -1,
    atDock: b.atDock,
    kills: b.kills,
    fruit: b.fruit,
    near: b.near,
    boss: b.enemies.find((e) => e.kind === "king")?.hp ?? 0,
    cooldown: Math.ceil(b.dash / 8),
    ticks: b.ticks,
    found: [...b.found],
    end: b.end,
    remaining: b.enemies.length,
  };
}

function dispose(root: T.Object3D) {
  root.traverse((node) => {
    if (!(node instanceof T.Mesh)) return;
    node.geometry.dispose();
    node.material.dispose();
  });
  root.removeFromParent();
}

export function createWorld(mount: HTMLElement, readInput: () => number, update: (hud: Hud) => void) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mobile = matchMedia("(any-pointer: coarse)").matches;
  const renderer = new T.WebGLRenderer({
    antialias: true,
    alpha: false,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.35 : 1.75));
  renderer.shadowMap.enabled = !mobile;
  renderer.shadowMap.type = T.PCFShadowMap;
  mount.appendChild(renderer.domElement);
  const scene = new T.Scene();
  scene.background = new T.Color(0x8decff);
  scene.fog = new T.FogExp2(0x92e5f9, 0.018);
  const camera = new T.PerspectiveCamera(46, 1, 0.1, 115);
  scene.add(new T.HemisphereLight(0xfffdf1, 0xffc7aa, 1.82));
  const sun = new T.DirectionalLight(0xffefcc, 2.24);
  sun.position.set(-7, 14, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 40 });
  sun.shadow.normalBias = 0.028;
  sun.shadow.bias = -0.0003;
  scene.add(sun);
  const { gems, surf, markers, gates, land, path } = landscape(scene);
  const focus = new T.Vector3();
  scene.add(sun.target);
  const hero = heroModel(scene);
  hero.pivot.rotation.y = 0.28;
  const titleBoss = crabModel(scene, "king");
  titleBoss.root.position.set(1.3, 0, -1.5);
  titleBoss.body.rotation.y = -0.45;
  titleBoss.edge.visible = titleBoss.warn.visible = false;
  const crabs = new Map<number, ReturnType<typeof crabModel>>();
  const pickups = new Map<number, T.Mesh>();
  const particles = Array.from({ length: 64 }, () => {
    const spark = new T.Mesh(new T.OctahedronGeometry(0.1), new T.MeshBasicMaterial());
    spark.visible = false;
    scene.add(spark);
    return { spark, velocity: new T.Vector3(), remaining: 0 };
  });
  let particle = 0;
  function effect(type: Effect, pos: Point) {
    if (type === "slash" || type === "hit") {
      if (type === "hit") sfx.bump();
      else sfx.swing();
    } else if (type === "dash") sfx.jump();
    else if (type === "fruit") sfx.coin();
    else if (type === "relic") sfx.reveal();
    else if (type === "hurt" || type === "slam") sfx.land();
    else if (type === "wave" && b.enemies.length === 1) sfx.zone();
    if (type === "slash" || reduced) return;
    const color =
      type === "dash" || type === "relic"
        ? 0x54ffff
        : type === "hurt" || type === "slam"
          ? 0xff4133
          : 0xffc22e;
    const count = type === "kill" ? 16 : type === "wave" ? 8 : 5;
    for (let i = 0; i < count; i++) {
      const p = particles[particle++ % particles.length];
      p.remaining = 0.38;
      p.spark.position.set(pos.x, 0.58, pos.z);
      p.spark.visible = true;
      p.spark.material.color.setHex(i % 4 ? color : 0xffffff);
      p.velocity.set(Math.random() * 6 - 3, Math.random() * 4 + 1, Math.random() * 6 - 3);
    }
  }

  let b = new Battle(true, effect);
  let mode: Mode = "title",
    paused = false,
    recording = "",
    previous = 0,
    accumulator = 0,
    time = 0;
  let ended = false,
    finishTime = 0,
    frame = 0,
    oldHUD = "";
  const targetPosition = new T.Vector3();
  const resize = () => {
    const w = mount.clientWidth || 1,
      h = mount.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.clearViewOffset();
    camera.aspect = w / h;
    if (mode === "title" && w / h > 1.05) camera.setViewOffset(w, h, -w * 0.206, 0, w, h);
    camera.updateProjectionMatrix();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(mount);
  resize();

  function emitHud(force = false) {
    const current = status(b);
    const signature = [
      current.hp,
      current.points,
      current.near,
      current.level,
      current.cleared,
      current.bridge,
      current.atDock,
      current.cooldown,
      current.remaining,
      Math.floor(b.ticks / HZ),
    ].join("/");
    if (!force && signature === oldHUD) return;
    oldHUD = signature;
    update(current);
  }

  function start(next: Mode) {
    mode = next;
    recording = "";
    paused = ended = false;
    b = new Battle(mode !== "battle", effect);
    accumulator = previous = 0;
    for (const model of crabs.values()) dispose(model.root);
    crabs.clear();
    for (const item of pickups.values()) dispose(item);
    pickups.clear();
    for (const p of particles) p.spark.visible = false;
    titleBoss.root.visible = mode === "title";
    hero.root.position.set(b.player.x, 0, b.player.z);
    focus.set(b.player.x, 0, b.player.z);
    gates.forEach(({ exit, entry }) => {
      exit.position.y = b.peaceful ? -2 : 0;
      entry.position.y = -2;
    });
    hero.pivot.rotation.y = mode === "title" ? 0.28 : Math.PI / 2;
    resize();
    emitHud(true);
  }

  function drawHero(dt: number) {
    const title = mode === "title";
    const run = b.moving && !ended;
    targetPosition.set(title ? -1.19 : b.player.x, 0, title ? 1 : b.player.z);
    hero.root.position.lerp(targetPosition, title ? 1 : 1 - Math.exp(-dt * 55));
    const angle = title ? 0.28 : Math.atan2(b.facing.x, b.facing.z);
    const pivot = hero.pivot;
    const diff = angle - pivot.rotation.y;
    pivot.rotation.y += Math.atan2(Math.sin(diff), Math.cos(diff)) * (1 - Math.exp(-dt * 24));
    pivot.position.y = reduced ? 0 : run ? Math.abs(Math.sin(time * 13)) * 0.105 : Math.sin(time * 3) * 0.026;
    pivot.rotation.x = b.dash > DASH - 12 ? 0.48 : run ? 0.12 : 0;
    pivot.rotation.z = ended && !b.hp ? -1.22 : 0;
    pivot.visible = reduced || !b.invincible || b.dash > DASH - 22 || Math.floor(time * 11) % 3 !== 1;
    hero.legs.forEach((leg, i) => (leg.rotation.x = run ? Math.sin(time * 13 + i * Math.PI) * 0.76 : 0));
    hero.scarf.rotation.x = Math.sin(time * 7) * 0.17 + (run ? 0.4 : 0);
    const swing = 1 - b.swing / 24;
    hero.arm.rotation.y = b.swing ? 1.7 - 3.2 * Math.sin(Math.min(1, swing * 1.6) * 1.57) : 1.04;
    hero.arm.rotation.x = b.swing ? -0.08 : title ? -0.98 : -0.44;
    hero.trail.visible = b.swing > 8;
    hero.trail.material.opacity = b.swing / 32;
    hero.ring.visible = !title;
    hero.ring.material.color.setHex(b.dash ? 0xffffff : 0x0bb4ed);
  }

  function drawCrabs(dt: number) {
    for (const [id, c] of crabs) {
      if (!b.enemies.some((e) => e.id === id)) {
        dispose(c.root);
        crabs.delete(id);
      }
    }
    for (const e of b.enemies) {
      let c = crabs.get(e.id);
      if (!c) {
        c = crabModel(scene, e.kind);
        crabs.set(e.id, c);
        c.root.position.set(e.x, 0, e.z);
      }
      const boss = e.kind === "king";
      c.root.position.lerp(targetPosition.set(e.x, 0, e.z), 1 - Math.exp(-dt * 44));
      const a = e.facing - c.body.rotation.y;
      c.body.rotation.y += Math.atan2(Math.sin(a), Math.cos(a)) * (1 - Math.exp(-dt * 14));
      c.body.position.y = reduced ? 0 : Math.abs(Math.sin(7 * time + e.id)) * 0.085;
      const wind = e.windup / (boss ? 48 : 33);
      c.body.scale.y = 1 - wind * 0.28 + e.flash * 0.014;
      c.claws.forEach(
        (claw, i) => (claw.rotation.x = wind ? -1.1 + wind * 0.36 : 0.12 * Math.sin(time * 6 + i * 3)),
      );
      c.body.traverse((node) => {
        if (node instanceof T.Mesh)
          node.material.emissive.setHex(e.flash > 4 ? 0xcc6d3b : boss && e.hp < BOSS_HP / 2 ? 0x430015 : 0);
      });
      c.edge.visible = c.warn.visible = !!wind && e.kind !== "spitter";
      c.warn.material.opacity = 0.12 + 0.36 * (1 - wind);
      c.fill.scale.x = e.hp / e.max;
      c.fill.position.x = (c.fill.scale.x - 1) * 0.52;
    }
    const alive = new Set<number>();
    for (const item of [...b.shots, ...b.drops]) {
      alive.add(item.id);
      const shot = "dx" in item;
      let mesh = pickups.get(item.id);
      if (!mesh) {
        mesh = new T.Mesh(
          new T.IcosahedronGeometry(shot ? 0.245 : 0.25, 1),
          new T.MeshStandardMaterial({
            color: shot ? 0xff1e35 : 0xffb000,
            emissive: shot ? 0xcf071a : 0x8a4700,
            flatShading: true,
          }),
        );
        if (!shot) {
          mesh.scale.y = 1.25;
          const leaf = new T.Mesh(
            new T.OctahedronGeometry(0.13),
            new T.MeshBasicMaterial({ color: 0x298847 }),
          );
          leaf.position.set(0.09, 0.23, 0);
          leaf.scale.x = 1.6;
          mesh.add(leaf);
        }
        pickups.set(item.id, mesh);
        scene.add(mesh);
      }
      mesh.position.set(item.x, shot ? 0.61 : 0.49 + Math.sin(time * 4) * 0.08, item.z);
      mesh.rotation.y = time * 3;
    }
    for (const [id, mesh] of pickups)
      if (!alive.has(id)) {
        dispose(mesh);
        pickups.delete(id);
      }
  }

  function animateGate(gate: T.Mesh, open: boolean, dt: number) {
    const y = open ? -2 : 0;
    gate.position.y += (y - gate.position.y) * (reduced ? 1 : 1 - Math.exp(-dt * 11));
    gate.visible = gate.position.y > -1.83;
  }

  function draw(dt: number) {
    const title = mode === "title";
    const ratio = camera.aspect;
    if (title) {
      const wide = ratio > 1.05;
      const d = wide ? Math.max(1.07, 2.02 / ratio) : 1.5;
      camera.position.set(Math.sin(time * 0.22) * 0.52, 3.86 * d, 8.4 * d);
      camera.lookAt(0, wide ? 1.43 : 2.85, 0);
      titleBoss.body.position.y = Math.sin(time * 2.5) * 0.064;
      titleBoss.claws.forEach((c, i) => (c.rotation.x = -0.3 + Math.sin(time * 3 + i * 2) * 0.32));
    } else {
      // Bias the view toward the exit, but keep the entire fight in sight.
      const combat = b.enemies.length > 0;
      const cx = b.level * STRIDE;
      const x = combat ? cx + (b.player.x - cx) * 0.42 : b.player.x + (b.facing.x < -0.3 ? -1.9 : 2.25);
      const z = combat
        ? LEVELS[b.level].z + (b.player.z - LEVELS[b.level].z) * 0.45
        : b.player.z * 0.68 + pathZ(b.player.x) * 0.32;
      targetPosition.set(x, combat ? 1 : 0, z);
      focus.lerp(targetPosition, reduced ? 1 : 1 - Math.exp(-dt * 5.7));
      const zoom = Math.max(1, 1.18 / ratio);
      camera.position.set(focus.x, (14.8 + focus.y * 3.2) * zoom, focus.z + (13.6 + focus.y * 0.2) * zoom);
      camera.lookAt(focus.x, 0, focus.z - 1.85 + focus.y * 1.45);
    }
    const sx = title ? 0 : focus.x,
      sz = title ? 0 : focus.z;
    sun.target.position.set(sx, 0, sz);
    sun.position.set(sx - 7, 14, sz + 6);
    path.visible = !title;
    land.forEach((island, i) => {
      island.visible = title ? i === 0 : Math.abs(i * STRIDE - focus.x) < 40;
      const open = b.peaceful || i < b.cleared;
      const marker = markers[i];
      marker.visible = open && !(i === LEVELS.length - 1 && b.atDock);
      marker.position.y = 0.39 + (reduced ? 0 : Math.sin(time * 4) * 0.115);
      const gate = gates[i];
      if (gate) {
        animateGate(gate.exit, open, dt);
        animateGate(gate.entry, b.level !== i + 1 || !b.enemies.length, dt);
      }
    });
    gems.forEach(({ gem, base }, i) => {
      base.visible = !title;
      gem.visible = !title;
      gem.rotation.y = time + i;
      gem.scale.setScalar(b.found.has(i) ? 0.72 : 1.22);
      gem.scale.y *= 1.4;
      gem.position.y = 1 + Math.sin(time * 3 + i) * 0.09;
      gem.material.emissive.setHex(b.near === i ? 0xdddd88 : b.found.has(i) ? 0x126745 : 0x302232);
    });
    surf.forEach((wave, i) => {
      const p = (time * 0.32 + i * 0.5) % 1;
      wave.scale.setScalar(1 + p * 0.15);
      wave.material.opacity = 0.62 * Math.sin(Math.PI * p);
    });
    drawHero(dt);
    drawCrabs(dt);
    for (const p of particles)
      if (p.spark.visible) {
        p.remaining -= dt;
        p.velocity.y -= dt * 13;
        p.spark.position.addScaledVector(p.velocity, dt);
        p.spark.scale.setScalar(Math.max(0, p.remaining * 3.5));
        if (p.remaining <= 0) p.spark.visible = false;
      }
    renderer.render(scene, camera);
  }

  function animate(now: number) {
    frame = requestAnimationFrame(animate);
    const dt = previous ? Math.min((now - previous) / 1000, 0.1) : 1 / HZ;
    previous = now;
    if (paused || document.hidden) return;
    if (mode !== "title" || !reduced) time += dt;
    if (mode !== "title" && !ended) {
      accumulator += dt;
      while (accumulator >= 1 / HZ && !b.end) {
        const keys = readInput();
        if (mode === "battle") recording += INPUTS[keys];
        b.step(keys);
        accumulator -= 1 / HZ;
      }
      if (b.end) {
        ended = true;
        finishTime = time;
        if (b.end === "victory") sfx.win();
        else sfx.fall();
      } else emitHud();
    }
    draw(dt);
    if (ended && time - finishTime > 0.62) {
      paused = true;
      emitHud(true);
    }
  }
  frame = requestAnimationFrame(animate);
  return {
    start,
    pause(value: boolean) {
      paused = value;
      previous = 0;
    },
    replay: () => recording,
    destroy() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      dispose(scene);
      sun.shadow.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}

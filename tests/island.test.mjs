import test from "node:test";
import assert from "node:assert/strict";
import {
  Battle,
  INPUTS,
  KEYS,
  LIMIT,
  LEVELS,
  SHORE,
  RELICS,
  distance,
  verifyRun,
} from "../src/game/arena/battle.ts";

test("a completed boss fight can be replayed without taking the browser's score", () => {
  const game = new Battle();
  let inputs = "";
  const visited = new Set();
  while (!game.end && game.ticks < LIMIT) {
    visited.add(game.level);
    let keys = KEYS.attack;
    const [closest] = [...game.enemies].sort((a, b) => distance(a, game.player) - distance(b, game.player));
    if (!closest) keys = KEYS.right;
    else if (closest.kind === "king" && closest.windup === 6 && !game.dash) {
      keys |= KEYS.dash;
    } else if (distance(closest, game.player) > 1.7) {
      const x = closest.x - game.player.x,
        z = closest.z - game.player.z;
      if (Math.abs(x) > 0.65) keys |= x < 0 ? KEYS.left : KEYS.right;
      if (Math.abs(z) > 0.65) keys |= z < 0 ? KEYS.up : KEYS.down;
    }
    inputs += INPUTS[keys];
    game.step(keys);
  }
  assert.equal(game.end, "victory");
  assert.equal(game.kills, 9);
  assert.equal(game.atDock, true);
  assert.equal(game.cleared, LEVELS.length);
  assert.deepEqual(
    [...visited],
    LEVELS.map((_, i) => i),
  );
  assert.deepEqual(verifyRun(inputs), {
    points: game.points,
    ticks: game.ticks,
    kills: 9,
    outcome: "victory",
  });
  assert.equal(verifyRun(inputs.slice(0, -1)), null);
  assert.equal(verifyRun(inputs + "A"), null);
});

test("replay validation rejects invalid, unfinished and zero-kill runs", () => {
  const idle = new Battle();
  while (!idle.end) idle.step(0);
  assert.equal(idle.end, "defeat");
  for (const trace of [
    null,
    {},
    "",
    "bad!",
    "A".repeat(LIMIT + 1),
    "A".repeat(idle.ticks),
    "Q".repeat(240),
  ]) {
    assert.equal(verifyRun(trace), null);
  }
});

test("ranked defeat records only the score actually earned", () => {
  const game = new Battle();
  let trace = "";
  while (!game.end) {
    const input = game.cleared ? KEYS.right : KEYS.attack;
    trace += INPUTS[input];
    game.step(input);
  }
  assert.equal(game.level, 1);
  assert.equal(game.kills, 1);
  assert.equal(game.end, "defeat");
  const result = verifyRun(trace);
  assert.equal(result?.points, game.points);
  assert.equal(result?.kills, game.kills);
});

test("all crystals are reachable in peaceful mode and each awards points once", () => {
  const game = new Battle(true);
  for (const [i, target] of RELICS.entries()) {
    for (let n = 0; n < 800 && game.near !== i; n++) {
      const dx = target.x - game.player.x,
        dz = target.z - game.player.z;
      let buttons = 0;
      if (Math.abs(dx) > 0.1) buttons |= dx < 0 ? KEYS.left : KEYS.right;
      if (Math.abs(dx) < 3 && Math.abs(dz) > 0.1) buttons |= dz < 0 ? KEYS.up : KEYS.down;
      game.step(buttons);
    }
    assert.equal(game.near, i);
  }
  for (let n = 0; n < 200; n++) game.step(KEYS.right);
  assert.equal(game.atDock, true);
  for (let n = 0; n < 1600; n++) game.step(KEYS.left);
  assert.equal(game.level, 0);
  assert.ok(game.player.x < 0);
  for (let n = 0; n < LIMIT; n++) game.step(0);
  assert.equal(game.points, 6 * 75);
  assert.equal(game.found.size, 6);
  assert.equal(game.enemies.length, 0);
  assert.equal(game.end, null);
});

test("a dash cannot skip a fight and cleared islands stay open", () => {
  const game = new Battle();
  for (let i = 0; i < 160; i++) game.step(KEYS.right | (i % 80 === 0 ? KEYS.dash : 0));
  assert.equal(game.level, 0);
  assert.ok(game.player.x <= SHORE);
  assert.equal(game.moving, false);
  assert.equal(game.cleared, 0);
  while (!game.cleared && !game.end) game.step(KEYS.attack);
  assert.equal(game.cleared, 1);
  for (let i = 0; i < 60; i++) game.step(KEYS.right);
  assert.equal(game.onBridge, true);
  assert.equal(game.level, 1);
  for (let i = 0; i < 140; i++) game.step(KEYS.left);
  assert.equal(game.level, 0);
  assert.equal(game.enemies.length, 0);
  assert.equal(game.kills, 1);
  assert.equal(game.onBridge, false);
});

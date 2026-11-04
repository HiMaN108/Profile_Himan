import * as Phaser from "phaser";
import IslandScene from "@/game/IslandScene";
import { PLAYER, VIEW_H, VIEW_W } from "@/game/tuning";

/** Largest whole-number zoom that fits (crisp pixels); fractional only on tiny screens. */
function fitZoom(parent: HTMLElement) {
  const z = Math.min(parent.clientWidth / VIEW_W, parent.clientHeight / VIEW_H);
  return z >= 2 ? Math.floor(z) : Math.max(0.5, z);
}

export function createGame(parent: HTMLElement) {
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    width: VIEW_W,
    height: VIEW_H,
    backgroundColor: "#4fb6f0",
    pixelArt: true,
    roundPixels: true,
    banner: false,
    disableContextMenu: true,
    audio: { noAudio: true },
    physics: {
      default: "arcade",
      arcade: { gravity: { x: 0, y: PLAYER.gravity }, debug: false },
    },
    scale: { mode: Phaser.Scale.NONE, zoom: fitZoom(parent) },
    scene: [IslandScene],
  });

  const onResize = () => game.scale.setZoom(fitZoom(parent));
  window.addEventListener("resize", onResize);

  return {
    destroy() {
      window.removeEventListener("resize", onResize);
      game.destroy(true);
    },
  };
}

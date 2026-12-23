import * as Phaser from "phaser";
import IslandScene from "@/game/IslandScene";
import { PLAYER, VIEW_H, VIEW_W } from "@/game/tuning";

export function createGame(parent: HTMLElement) {
  const game = new Phaser.Game({
    type: Phaser.CANVAS,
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
    scale: { mode: Phaser.Scale.NONE },
    scene: [IslandScene],
  });

  // Use physical pixels on high-density phones so the game still fills the
  // short edge when the viewport is smaller than two CSS pixels per tile pixel.
  const resize = () => {
    const ratio = window.devicePixelRatio || 1;
    const fit = Math.min(parent.clientWidth / VIEW_W, parent.clientHeight / VIEW_H);
    const zoom = Math.floor(fit * ratio) / ratio || fit;
    parent.style.setProperty("--screen-width", `${VIEW_W * zoom}px`);
    parent.style.setProperty("--screen-height", `${VIEW_H * zoom}px`);
  };
  const observer = new ResizeObserver(resize);
  observer.observe(parent);
  resize();
  window.addEventListener("resize", resize);
  return {
    destroy() {
      observer.disconnect();
      window.removeEventListener("resize", resize);
      game.destroy(true);
    },
  };
}

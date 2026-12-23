import * as Phaser from "phaser";
import { gameEvents } from "./bus";
import { PARROT } from "./tuning";

type Fruit = Phaser.Physics.Arcade.Image;

/** Pip is a follower with no physics body. Only an explicit call can collect fruit. */
export default class Parrot {
  private bird: Phaser.GameObjects.Image;
  private target?: Fruit;
  private heart?: Phaser.GameObjects.Image;
  private returning = false;

  constructor(
    private scene: Phaser.Scene,
    private player: Phaser.Physics.Arcade.Image,
    private fruit: Phaser.Physics.Arcade.StaticGroup,
    private collect: (m: Fruit) => void,
    private reducedMotion: boolean,
  ) {
    this.bird = scene.add.image(0, 0, "pip-up").setDepth(29).setVisible(false);
  }

  private showHeart() {
    this.heart?.destroy();
    const heart = this.scene.add.image(this.bird.x, this.bird.y - 12, "heart").setDepth(31);
    this.heart = heart;
    this.scene.time.delayedCall(PARROT.heartMs, () => heart.destroy());
  }

  join() {
    this.reset();
    this.bird.setVisible(true);
    this.showHeart();
    gameEvents.emit("companion", "joined");
  }

  reset() {
    this.heart?.destroy();
    this.bird.setPosition(this.player.x - PARROT.followDistance, this.player.y - PARROT.height);
    this.target = undefined;
    this.returning = false;
    if (this.bird.visible) gameEvents.emit("companion", "idle");
  }

  fetch() {
    if (!this.bird.visible || this.target || this.returning) return;
    let best = PARROT.range;
    for (const child of this.fruit.getChildren()) {
      const mango = child as Fruit;
      const distance = Phaser.Math.Distance.BetweenPoints(this.player, mango);
      if (mango.active && distance < best) {
        this.target = mango;
        best = distance;
      }
    }
    if (this.target) gameEvents.emit("companion", "searching");
    else {
      this.showHeart();
      gameEvents.emit("companion", "empty");
    }
  }

  update(time: number, delta: number, facing: number) {
    const bird = this.bird;
    if (!bird.visible) return;
    const flap = !this.reducedMotion && Math.floor(time / PARROT.flapMs) % 2;
    bird.setTexture(flap ? "pip-down" : "pip-up");
    // The hero may have grabbed the same fruit while Pip was in flight.
    if (this.target && !this.target.active) {
      this.target = undefined;
      this.returning = true;
    }
    const bob = this.reducedMotion ? 0 : Math.sin(time / PARROT.flapMs) * PARROT.bob;
    const x = this.target?.x ?? this.player.x - facing * PARROT.followDistance;
    const y = this.target?.y ?? this.player.y - PARROT.height + bob;
    const d = Math.hypot(x - bird.x, y - bird.y);
    const step = PARROT.speed * delta / 1000;
    const factor = this.target || this.returning ? Math.min(1, step / (d || 1)) : 1 - Math.exp(-delta / PARROT.followMs);
    bird.setFlipX(this.target ? x < bird.x : facing < 0);
    bird.setPosition(bird.x + (x - bird.x) * factor, bird.y + (y - bird.y) * factor);
    if (this.heart?.active) this.heart.setPosition(bird.x, bird.y - 12);
    if (d > step) return;
    if (this.target) {
      this.collect(this.target);
      this.target = undefined;
      this.returning = true;
    } else if (this.returning) {
      this.returning = false;
      gameEvents.emit("companion", "idle");
    }
  }
}

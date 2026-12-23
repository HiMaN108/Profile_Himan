/**
 * Tiny typed event bus between the Phaser scene and the React overlay.
 * Phaser owns the world; React owns all text (HUD, dialog boxes, controls).
 */
import type { InfoPoint, Zone, ZoneId } from "@/game/content";

export type GameEvents = {
  /** Scene finished booting and is waiting on the title screen. */
  ready: Record<ZoneId, HTMLCanvasElement>;
  companion: "joined" | "searching" | "idle" | "empty";
  /** Player is near / standing on an info point (null = left it). */
  nearInfo: InfoPoint | null;
  /** Player discovered an info point for the first time. */
  discovered: { id: string; found: number; total: number };
  zone: Zone;
  fruit: { collected: number; total: number };
  finished: { fruits: number; fruitsTotal: number; found: number; total: number };
};

/** Commands React sends to the scene. */
export type GameCommands = {
  start: ZoneId;
  travel: ZoneId;
  fetchMango: void;
  pause: void;
  resume: void;
  respawn: void;
};

type Handler<T> = (payload: T) => void;

class Bus<E extends Record<string, unknown>> {
  private handlers = new Map<keyof E, Set<Handler<never>>>();

  on<K extends keyof E>(event: K, handler: Handler<E[K]>) {
    const set = this.handlers.get(event) ?? new Set();
    set.add(handler as Handler<never>);
    this.handlers.set(event, set);
    return () => set.delete(handler as Handler<never>);
  }

  emit<K extends keyof E>(event: K, ...payload: E[K] extends void ? [] : [E[K]]) {
    this.handlers.get(event)?.forEach((h) => (h as Handler<E[K]>)(payload[0] as E[K]));
  }

  clear() {
    this.handlers.clear();
  }
}

export const gameEvents = new Bus<GameEvents>();
export const gameCommands = new Bus<GameCommands>();

/** On-screen touch buttons write here; the scene reads it every frame. */
export const virtualInput = { left: false, right: false, jump: false, jumpQueued: false, turn: -0.38 };

/** Clear held buttons when a panel, focus change or lost pointer interrupts a press. */
export function releaseTouch() {
  virtualInput.left = virtualInput.right = virtualInput.jump = false;
  virtualInput.jumpQueued = false;
}

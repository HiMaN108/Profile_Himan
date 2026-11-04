"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { catSfx } from "@/lib/catSfx";
import { frames, GRID, palettes, type FrameName } from "./catSprites";

/**
 * A tiny pixel cat that lives on the page and chases your cursor, in the
 * spirit of the classic desktop "neko" cats: it moves in little steps about
 * ten times a second, pauses ("alert!") before chasing, walks when you're
 * close and runs when you're far.
 *
 *  - happy: hover or pet it (click) → hearts + purr
 *  - angry: 3+ quick pokes, shaking the mouse, or waking it → hiss + pounce
 *  - tired: after a long chase it walks to the nearest button and naps on it
 *  - sleep: also dozes off if you leave the mouse still for a while
 */
type Mood = "idle" | "alert" | "run" | "happy" | "angry" | "tired" | "sleep" | "yawn";

const PX = 3; // each sprite pixel → 3 screen pixels (chunky pixel-art look)
const SIZE = GRID * PX; // 36px cat
const TICK_MS = 100;
const WALK = 9; // px per tick when the cursor is near
const RUN = 15; // px per tick when it's far
/** The Rive cat's room. The cursor cat isn't allowed in — that cat is territorial. */
const ROOM_SELECTOR = "[data-cat-room]";
export const INTRUDER_EVENT = "cat-intruder";
const PREF_KEY = "hm_cursor_cat";

const noop = () => () => {};
const isSupported = () =>
  window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function loadPref() {
  try {
    return localStorage.getItem(PREF_KEY) !== "off";
  } catch {
    return true;
  }
}

export default function CursorCat() {
  // Client-only (needs a mouse); renders nothing during SSR / on touch devices.
  const supported = useSyncExternalStore(noop, isSupported, () => false);
  const [enabled, setEnabled] = useState(() => (typeof window === "undefined" ? true : loadPref()));

  if (!supported) return null;

  const toggle = () => {
    const next = !enabled;
    setEnabled(next);
    try {
      localStorage.setItem(PREF_KEY, next ? "on" : "off");
    } catch {}
  };

  return (
    <>
      {enabled && <Cat />}
      <button
        type="button"
        data-no-pow
        onClick={toggle}
        title={enabled ? "Hide the cursor cat" : "Bring back the cursor cat"}
        aria-pressed={enabled}
        className="comic-btn comic-btn-sm fixed bottom-4 left-16 z-50 !rounded-full !px-3"
      >
        🐈 <span className="text-xs">{enabled ? "on" : "off"}</span>
      </button>
    </>
  );
}

function draw(canvas: HTMLCanvasElement, name: FrameName, angry: boolean) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const pal = angry ? palettes.angry : palettes.normal;
  ctx.clearRect(0, 0, GRID, GRID);
  frames[name].forEach((row, y) => {
    for (let x = 0; x < GRID; x++) {
      const c = pal[row[x] as keyof typeof pal];
      if (!c) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  });
}

function Cat() {
  const [mood, setMood] = useState<Mood>("idle");
  const [bubble, setBubble] = useState<{ text: string; key: number } | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const api = useRef<{ poke: () => void; hover: () => void }>({ poke: () => {}, hover: () => {} });

  useEffect(() => {
    const el = root.current;
    const cv = canvas.current;
    if (!el || !cv) return;

    const s = {
      x: 80,
      y: window.innerHeight - 60,
      mx: 0,
      my: 0,
      hasMouse: false,
      facing: 1,
      mode: "idle" as Mood,
      ticks: 0, // ticks spent in the current mode
      until: 0, // tick count at which a timed mode ends
      runTicks: 0, // recent running → tiredness
      stillTicks: 0, // ticks since the mouse last moved
      step: 0,
      pokes: [] as number[],
      flips: [] as number[],
      lastDir: 0,
      napOn: null as HTMLElement | null,
      swatted: false,
      lastHappy: -999,
      frame: "sit" as FrameName,
      angryPal: false,
    };
    let tickNo = 0;
    let bubbleTimer: number | undefined;
    let key = 0;

    const say = (text: string, ms = 1800) => {
      window.clearTimeout(bubbleTimer);
      setBubble({ text, key: ++key });
      bubbleTimer = window.setTimeout(() => setBubble(null), ms);
    };
    const set = (m: Mood, forTicks = 0) => {
      s.mode = m;
      s.ticks = 0;
      s.until = forTicks ? tickNo + forTicks : 0;
      setMood(m);
    };
    const show = (f: FrameName, angry = false) => {
      if (f === s.frame && angry === s.angryPal) return;
      s.frame = f;
      s.angryPal = angry;
      draw(cv, f, angry);
    };
    draw(cv, "sit", false);

    const nearestButton = () => {
      let best: HTMLElement | null = null;
      let bestD = Infinity;
      document.querySelectorAll<HTMLElement>("button, a.comic-btn").forEach((b) => {
        if (b.closest(`header, [role=dialog], [data-cursor-cat], ${ROOM_SELECTOR}`)) return;
        const r = b.getBoundingClientRect();
        if (r.width < 48 || r.height < 24 || r.top < 90 || r.bottom > window.innerHeight - 8) return;
        const d = Math.hypot(r.left + r.width / 2 - s.x, r.top - s.y);
        if (d < bestD) {
          bestD = d;
          best = b;
        }
      });
      return best as HTMLElement | null;
    };

    /* ---- The cat room is off limits ---- */
    let lastIntrusion = -999;
    const roomRect = () => document.querySelector(ROOM_SELECTOR)?.getBoundingClientRect() ?? null;
    /** Would a cat standing at (x, y) overlap the room? (y is the cat's feet.) */
    const inRoom = (r: DOMRect, x: number, y: number) =>
      x > r.left - SIZE / 2 && x < r.right + SIZE / 2 && y > r.top && y < r.bottom + SIZE;
    /** Nearest spot just outside the room. */
    const outside = (r: DOMRect, x: number, y: number) => {
      const options = [
        { x: r.left - SIZE / 2, y, d: x - (r.left - SIZE / 2) },
        { x: r.right + SIZE / 2, y, d: r.right + SIZE / 2 - x },
        { x, y: r.top, d: y - r.top },
        { x, y: r.bottom + SIZE, d: r.bottom + SIZE - y },
      ];
      return options.reduce((a, b) => (Math.abs(b.d) < Math.abs(a.d) ? b : a));
    };
    const intrude = () => {
      if (tickNo - lastIntrusion < 80) return; // the room cat complains at most every ~8s
      lastIntrusion = tickNo;
      window.dispatchEvent(new Event(INTRUDER_EVENT));
      window.setTimeout(() => say(["Okay okay… 😿", "Rude. 😾", "Fine, I'll wait here."][Math.floor(Math.random() * 3)], 1800), 1400);
    };

    const goAngry = (text: string) => {
      set("angry", 22);
      s.swatted = false;
      s.runTicks = 0;
      catSfx.hiss();
      say(text, 2000);
    };
    const goHappy = () => {
      if (tickNo - s.lastHappy < 25) return;
      s.lastHappy = tickNo;
      set("happy", 22);
      catSfx.meow(0);
      window.setTimeout(() => catSfx.purr(1.2), 350);
      say(["Purr… 💕", "Hehe, pets! 😸", "You're nice. 💛"][Math.floor(Math.random() * 3)]);
    };
    const nap = (on: HTMLElement | null) => {
      s.napOn = on;
      set("sleep", 120);
      catSfx.yawn();
      say(on ? "Nap time on this button 💤" : "zZz… 💤", 2400);
    };

    api.current.poke = () => {
      if (s.mode === "sleep") return goAngry("I WAS SLEEPING! 😾");
      const t = performance.now();
      s.pokes = s.pokes.filter((p) => t - p < 2000).concat(t);
      if (s.pokes.length >= 3) {
        s.pokes = [];
        goAngry(["Okay. That's it. 😾", "HISSS! Stop poking!", "Touch me again. I dare you. 😼"][Math.floor(Math.random() * 3)]);
      } else {
        s.lastHappy = -999;
        goHappy();
      }
    };
    api.current.hover = () => {
      if (s.mode === "idle") goHappy();
    };

    const onMove = (e: MouseEvent) => {
      s.mx = e.clientX;
      s.my = e.clientY;
      s.hasMouse = true;
      s.stillTicks = 0;
      // Shake detection: many quick left/right reversals.
      const t = performance.now();
      const dir = Math.sign(e.movementX);
      if (dir && Math.abs(e.movementX) > 10 && dir !== s.lastDir) {
        s.lastDir = dir;
        s.flips = s.flips.filter((f) => t - f < 900).concat(t);
        if (s.flips.length >= 7 && s.mode !== "angry" && s.mode !== "sleep") {
          s.flips = [];
          goAngry("Stop shaking me! 😵‍💫");
        }
      }
    };
    const onLeave = () => (s.hasMouse = false);

    /** Move one step toward (tx, ty); returns true on arrival. */
    const stepTo = (tx: number, ty: number, speed: number) => {
      const dx = tx - s.x;
      const dy = ty - s.y;
      const d = Math.hypot(dx, dy);
      if (d <= speed) {
        s.x = tx;
        s.y = ty;
        return true;
      }
      s.x += (dx / d) * speed;
      s.y += (dy / d) * speed;
      if (Math.abs(dx) > 2) s.facing = dx > 0 ? 1 : -1;
      s.step++;
      return false;
    };

    const tick = () => {
      tickNo++;
      s.ticks++;
      s.stillTicks++;
      el.style.opacity = location.hash === "#play" ? "0" : "1"; // hide while the game is open
      const ended = s.until && tickNo >= s.until;
      const walkFrame: FrameName = s.step % 2 ? "walkB" : "walkA";

      switch (s.mode) {
        case "sleep": {
          if (s.napOn) {
            const r = s.napOn.getBoundingClientRect();
            if (!s.napOn.isConnected || r.bottom < 0 || r.top > window.innerHeight) s.napOn = null;
            else {
              s.x = r.left + r.width / 2;
              s.y = r.top + 2;
            }
          }
          show("sleep");
          if (s.ticks % 35 === 0) catSfx.snore();
          if (ended) {
            s.napOn = null;
            s.runTicks = 0;
            set("yawn", 10);
            catSfx.yawn();
            say("*yaaawn* Okay, I'm back 😺");
          }
          break;
        }
        case "yawn":
          show("yawn");
          if (ended) set("idle");
          break;
        case "happy":
          show(s.ticks % 6 < 3 ? "happy" : "blink");
          if (ended) set("idle");
          break;
        case "tired": {
          const r = s.napOn?.getBoundingClientRect();
          if (!r) {
            nap(null);
            break;
          }
          // Slow, droopy walk to the button.
          if (stepTo(r.left + r.width / 2, r.top + 2, WALK * 0.7)) nap(s.napOn);
          show(walkFrame);
          break;
        }
        case "angry": {
          // Pounce at the cursor, swat once on arrival.
          const arrived = stepTo(s.mx, s.my + 18, RUN + 6);
          show(arrived ? "angry" : walkFrame, true);
          if (arrived && !s.swatted) {
            s.swatted = true;
            catSfx.swat();
            say("SWAT! 🐾", 900);
          }
          if (ended) set("idle");
          break;
        }
        case "alert":
          // The little "!" pause before it starts chasing.
          show("alert");
          if (s.ticks >= 3) set("run");
          break;
        default: {
          // Aim just below the cursor so it doesn't cover what you're clicking.
          let tx = s.mx;
          let ty = s.my + 28;
          const room = roomRect();
          if (room && inRoom(room, tx, ty)) {
            // Cursor is inside the cat room: wait at the border instead.
            ({ x: tx, y: ty } = outside(room, tx, ty));
            if (Math.hypot(tx - s.x, ty - s.y) < 40) intrude();
          }
          const d = Math.hypot(tx - s.x, ty - s.y);
          if (s.hasMouse && d > 36) {
            if (s.mode === "idle") {
              set("alert");
              break;
            }
            stepTo(tx, ty, d > 320 ? RUN : WALK);
            s.runTicks++;
            show(walkFrame);
            if (s.runTicks > 70) {
              // ~7s of chasing: too tired, go nap on a button.
              s.runTicks = 0;
              const b = nearestButton();
              if (b) {
                s.napOn = b;
                set("tired");
                say("I'm tired… 😮‍💨 brb", 1800);
              } else nap(null);
            }
          } else {
            if (s.mode !== "idle") set("idle");
            if (Math.abs(s.mx - s.x) > 4) s.facing = s.mx > s.x ? 1 : -1; // look at the cursor
            s.runTicks = Math.max(0, s.runTicks - 1);
            // Idle habits: blink now and then, yawn, then fall asleep.
            if (s.stillTicks > 140) nap(null);
            else if (s.stillTicks === 90) {
              set("yawn", 10);
              catSfx.yawn();
            } else show(s.ticks % 40 === 0 ? "blink" : "sit");
          }
        }
      }

      // Never walk through the room — slide around its edge instead.
      const room = s.mode === "sleep" ? null : roomRect();
      if (room && inRoom(room, s.x, s.y)) ({ x: s.x, y: s.y } = outside(room, s.x, s.y));
      s.x = Math.max(SIZE / 2, Math.min(window.innerWidth - SIZE / 2, s.x));
      s.y = Math.max(SIZE, Math.min(window.innerHeight, s.y));
      el.style.transform = `translate3d(${Math.round(s.x - SIZE / 2)}px, ${Math.round(s.y - SIZE)}px, 0)`;
      cv.style.transform = s.facing < 0 ? "scaleX(-1)" : "none"; // all frames are drawn facing right
    };

    const id = window.setInterval(tick, TICK_MS);
    tick();
    window.addEventListener("mousemove", onMove, { passive: true });
    document.documentElement.addEventListener("mouseleave", onLeave);
    return () => {
      window.clearInterval(id);
      window.clearTimeout(bubbleTimer);
      window.removeEventListener("mousemove", onMove);
      document.documentElement.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  return (
    <div
      ref={root}
      data-cursor-cat
      data-mood={mood}
      className="cursor-cat pointer-events-none fixed left-0 top-0 z-[58]"
      style={{ width: SIZE, height: SIZE }}
    >
      {bubble && (
        <span
          key={bubble.key}
          className="speech absolute bottom-full left-1/2 mb-4 -translate-x-1/2 animate-[pop-in_0.18s_ease-out] whitespace-nowrap !px-2.5 !py-1 text-xs font-bold"
        >
          {bubble.text}
        </span>
      )}
      {mood === "alert" && (
        <span aria-hidden className="font-display absolute -top-4 left-1/2 -translate-x-1/2 text-base text-[var(--valorant-red)]">
          !
        </span>
      )}
      {mood === "happy" &&
        [0, 1].map((i) => (
          <span
            key={i}
            aria-hidden
            className="absolute text-xs"
            style={{ left: 2 + i * 16, top: -10, animation: `float-heart 1.2s ease-out ${i * 0.3}s infinite` }}
          >
            ❤️
          </span>
        ))}
      {mood === "sleep" &&
        [0, 1, 2].map((i) => (
          <span
            key={i}
            aria-hidden
            className="font-display absolute text-sm"
            style={{ left: 20, top: 4, animation: `zzz 2.4s ease-in ${i * 0.8}s infinite` }}
          >
            z
          </span>
        ))}
      <button
        type="button"
        data-no-pow
        aria-label="Pet the cat"
        onClick={() => api.current.poke()}
        onPointerEnter={() => api.current.hover()}
        className="pointer-events-auto block size-full cursor-pointer"
      >
        <canvas
          ref={canvas}
          width={GRID}
          height={GRID}
          className="size-full [image-rendering:pixelated]"
          style={{ filter: "var(--cat-filter)" }}
        />
      </button>
    </div>
  );
}

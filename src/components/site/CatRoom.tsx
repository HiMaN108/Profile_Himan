"use client";

import { Alignment, Fit, Layout, useRive } from "@rive-app/react-canvas";
import { Dices, Volume2, VolumeX } from "lucide-react";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { catSfx } from "@/lib/catSfx";

/*
 * "CATCAT!!!" by L.7 — https://rive.app/marketplace/28152-53796-catcatcharacter-binding/
 * CC BY 4.0. The file exposes its behaviour through a data-binding view model;
 * we listen to its triggers to add speech bubbles and sounds on top.
 */
const SRC = "/rive/catcat.riv";
const ARTBOARD_W = 2340;
const ARTBOARD_H = 1080;
const CREDIT_URL = "https://rive.app/marketplace/28152-53796-catcatcharacter-binding/";

/** What the cat says after each consecutive head poke. The file itself gets angry on the 5th. */
const POKE_LINES = ["Mrrp? 🐱", "Hey.", "Stop that.", "I'm warning you…", "HISSSS! 😾"];

const ACTION_LINES: Record<string, string[]> = {
  football: ["GOOOAL! ⚽", "Messi who? ⚽", "Cardio ✔️"],
  safe: ["Netflix & debug 📺", "5 more minutes… 😴", "Working from sofa 🛋️"],
  coffee: ["Coffee → code ☕", "Third cup today ☕", "Fuel for prod deploys ☕"],
  juzhong: ["Leg day? Never. 💪", "Lifting bugs 🏋️", "Gains = shipped features 💪"],
};
const WALK_LINES = ["On my way…", "Coming! 🐾", "Zoomies! 💨", "Why do I listen to you?"];
const IDLE_LINES = ["Click anywhere, I'll walk there 🐾", "Poke my head. I dare you.", "Try the sofa 🛋️", "Kick the ball? ⚽"];

const pick = <T,>(xs: T[]) => xs[Math.floor(Math.random() * xs.length)];

export default function CatRoom() {
  const [line, setLine] = useState<{ text: string; key: number } | null>({ text: IDLE_LINES[0], key: 0 });
  const [pos, setPos] = useState({ x: 1533, y: 820 });
  const [angry, setAngry] = useState(false);
  // The saved mute setting only exists in the browser, so the server renders "sound on"
  // and the real value is picked up after hydration (no mismatch).
  const muted = useSyncExternalStore(catSfx.subscribe, catSfx.getMuted, () => false);
  const pokes = useRef({ n: 0, last: 0 });
  const hideTimer = useRef<number | undefined>(undefined);
  const lineKey = useRef(1);

  const { rive, RiveComponent } = useRive({
    src: SRC,
    artboard: "Artboard",
    stateMachine: "State Machine 1",
    autoplay: true,
    autoBind: true, // the file's behaviour lives in a bound view model
    layout: new Layout({ fit: Fit.Contain, alignment: Alignment.Center }),
  });

  const say = useCallback((text: string, ms = 2600) => {
    window.clearTimeout(hideTimer.current);
    setLine({ text, key: lineKey.current++ });
    hideTimer.current = window.setTimeout(() => setLine(null), ms);
  }, []);

  // Wire the file's view-model triggers to bubbles + sounds.
  useEffect(() => {
    const vm = rive?.viewModelInstance;
    if (!vm) return;
    const subs: Array<() => void> = [];
    const on = (kind: "trigger" | "number", name: string, cb: () => void) => {
      const prop = kind === "trigger" ? vm.trigger(name) : vm.number(name);
      if (!prop) return;
      prop.on(cb);
      subs.push(() => prop.off(cb));
    };

    on("trigger", "clickcat", () => {
      const now = Date.now();
      const p = pokes.current;
      p.n = now - p.last < 1500 ? p.n + 1 : 1; // the file counts consecutive taps too
      p.last = now;
      const i = Math.min(p.n, POKE_LINES.length) - 1;
      say(POKE_LINES[i], i === 4 ? 3200 : 1800);
      if (p.n >= 5) {
        catSfx.hiss();
        setAngry(true);
        window.setTimeout(() => setAngry(false), 700);
        p.n = 0;
      } else {
        catSfx.meow(i / 4);
      }
    });
    for (const name of Object.keys(ACTION_LINES)) {
      on("trigger", name, () => {
        say(pick(ACTION_LINES[name]), 3200);
        // Play the sound roughly when the cat arrives and starts the activity.
        const sfx = { football: catSfx.boing, safe: catSfx.flop, coffee: catSfx.slurp, juzhong: catSfx.grunt }[name];
        window.setTimeout(() => sfx?.call(catSfx), 900);
      });
    }
    on("trigger", "clickwalk", () => {
      catSfx.steps();
      if (Math.random() < 0.35) say(pick(WALK_LINES), 1600);
    });
    on("trigger", "yfui", () => {
      catSfx.whoosh();
      say("Fashion time! 👗", 2200);
    });
    const track = () => setPos({ x: vm.number("characterX")?.value ?? 1533, y: vm.number("characterY")?.value ?? 820 });
    on("number", "characterX", track);
    on("number", "characterY", track);

    return () => subs.forEach((off) => off());
  }, [rive, say]);

  // The little cursor cat isn't welcome in here.
  useEffect(() => {
    const onIntruder = () => {
      say(["Go find your own home! 😾 Don't enter mine!", "Hey! This is MY room. Shoo! 😾", "No trespassing, tiny cat! 🚫🐈"][Math.floor(Math.random() * 3)], 3000);
      catSfx.meow(1);
    };
    window.addEventListener("cat-intruder", onIntruder);
    return () => window.removeEventListener("cat-intruder", onIntruder);
  }, [say]);

  // Nudge idle visitors every so often.
  useEffect(() => {
    const id = window.setInterval(() => {
      if (document.hidden) return;
      setLine((cur) => cur ?? { text: pick(IDLE_LINES), key: lineKey.current++ });
    }, 9000);
    return () => window.clearInterval(id);
  }, []);

  const randomOutfit = () => {
    const vm = rive?.viewModelInstance;
    if (!vm) return;
    const set = (name: string, max: number) => {
      const p = vm.number(name);
      if (p) p.value = Math.floor(Math.random() * (max + 1));
    };
    set("hatnum", 3);
    set("glassnum", 4);
    set("yfnum", 4);
    set("pantsnum", 4);
    catSfx.sparkle();
    say(pick(["New fit, who dis? 😎", "Drip check ✨", "Runway ready 💅"]), 2400);
  };

  const toggleSound = () => {
    const next = !muted;
    catSfx.setMuted(next);
    if (!next) catSfx.meow(0);
  };

  // Speech bubble sits above the cat's head (characterY is roughly its feet).
  // Keep the bubble far enough from the edges that it never spills out on narrow screens.
  const bubbleLeft = `${Math.min(70, Math.max(30, (pos.x / ARTBOARD_W) * 100))}%`;
  // The bubble is drawn above this point, so keep it low enough to stay inside the panel.
  const bubbleTop = `${Math.min(70, Math.max(16, ((pos.y - 600) / ARTBOARD_H) * 100))}%`;

  return (
    <figure className="relative">
      <div
        data-cat-room
        className={`comic-card relative overflow-hidden ${angry ? "animate-[shake_0.5s_ease-in-out]" : ""}`}
        style={{ aspectRatio: `${ARTBOARD_W} / ${ARTBOARD_H}` }}
      >
        {/* Only the scene is recolored to match the theme; bubbles and buttons keep real theme colors. */}
        <div
          aria-hidden
          className="absolute inset-0 bg-[#ff9a3c] transition-[filter] duration-500"
          style={{ filter: "var(--cat-filter)" }}
        />
        {/* RiveComponent doesn't forward `style`, so the filter goes on a wrapper. */}
        <div className="absolute inset-0 transition-[filter] duration-500" style={{ filter: "var(--cat-filter)" }}>
          <RiveComponent
            className="size-full"
            aria-label="Interactive cat. Click to make it walk, poke its head, or click the sofa, ball, coffee machine and barbell."
          />
        </div>

        {line && (
          <div
            key={line.key}
            className="speech pointer-events-none absolute z-10 w-max max-w-[62%] -translate-x-1/2 -translate-y-full animate-[pop-in_0.2s_ease-out] !px-2.5 !py-1 text-center text-xs font-bold leading-snug transition-[left,top] duration-700 sm:max-w-[48%] sm:!px-3 sm:!py-1.5 sm:text-base"
            style={{ left: bubbleLeft, top: bubbleTop }}
          >
            {line.text}
          </div>
        )}

        {angry && (
          <span
            className="burst pointer-events-none absolute z-10 size-24 -translate-x-1/2 animate-[pop-in_0.2s_ease-out] text-xl"
            style={{ left: bubbleLeft, top: "8%", ["--burst-bg" as string]: "#ff6b6b" }}
          >
            HISS!
          </span>
        )}

        {/* Controls */}
        <div className="absolute bottom-2 right-2 z-10 flex gap-2 sm:bottom-3 sm:right-3">
          <button type="button" data-no-pow onClick={randomOutfit} className="comic-btn comic-btn-sm comic-btn-yellow" title="Random outfit">
            <Dices className="size-4" aria-hidden />
            <span className="hidden sm:inline">Outfit</span>
          </button>
          <button
            type="button"
            data-no-pow
            onClick={toggleSound}
            className="comic-btn comic-btn-sm !px-2"
            aria-label={muted ? "Turn sound on" : "Mute sound"}
            title={muted ? "Sound off" : "Sound on"}
          >
            {muted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
          </button>
        </div>
      </div>

      <figcaption className="mt-4 flex flex-col gap-2 text-sm font-medium sm:flex-row sm:items-start sm:justify-between">
        <span>
          <span className="font-display text-lg">Meet my co-worker 🐱</span> — click anywhere to walk, poke the head (5× if you dare),
          or try the sofa, ball, coffee machine and barbell. Stand on the yellow circle to change clothes.
        </span>
        <a href={CREDIT_URL} target="_blank" rel="noreferrer" className="shrink-0 text-xs text-[var(--muted)] underline underline-offset-2">
          Cat “CATCAT!!!” by L.7 on Rive · CC BY 4.0
        </a>
      </figcaption>
    </figure>
  );
}

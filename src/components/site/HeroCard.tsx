"use client";

import Lottie, { type LottieRefCurrentProps } from "lottie-react";
import { RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { copy } from "@/lib/copy";
import rocketBoy from "../../../public/images/rocket_boy.json";

/** What the rocket boy says. Rotates every few seconds; click the bubble to skip. */
const LINES = [
  "Give me any stack. I'll figure it out 🚀",
  "Next.js? Laravel? Flutter? Sure.",
  "AI writes code. I make it work.",
  "Fundamentals first, frameworks second.",
  "Drag the stickers, I dare you 👀",
  "Psst… click the card to flip it!",
];

/** Tech stickers visitors can drag around the cover. Positions are % of the card. */
const STICKERS = [
  { id: "react", label: "⚛️ React", x: 4, y: 28, r: -8 },
  { id: "laravel", label: "🐘 Laravel", x: 68, y: 30, r: 6 },
  { id: "node", label: "🟢 Node", x: 3, y: 52, r: -4 },
  { id: "ai", label: "✨ AI", x: 80, y: 56, r: 10 },
  { id: "flutter", label: "🦋 Flutter", x: 5, y: 78, r: 5 },
  { id: "python", label: "🐍 Python", x: 66, y: 80, r: -6 },
];

/** Back of the card: a trading-card style "hero profile". */
const POWERS = [
  { name: "Learns any stack fast", value: 95 },
  { name: "Real-time systems", value: 88 },
  { name: "Debugging under pressure", value: 90 },
  { name: "DSA & patterns", value: 85 },
  { name: "Building with AI", value: 92 },
];

export default function HeroCard() {
  const [flipped, setFlipped] = useState(false);
  const [line, setLine] = useState(0);
  const [pos, setPos] = useState(() => Object.fromEntries(STICKERS.map((s) => [s.id, { x: s.x, y: s.y }])));
  const [dragging, setDragging] = useState<string | null>(null);
  const [boost, setBoost] = useState(false);

  const tiltRef = useRef<HTMLDivElement>(null);
  const faceRef = useRef<HTMLDivElement>(null);
  const lottie = useRef<LottieRefCurrentProps>(null);
  const drag = useRef<{ id: string; dx: number; dy: number; moved: boolean } | null>(null);
  const justDragged = useRef(false);

  useEffect(() => {
    const id = window.setInterval(() => setLine((l) => (l + 1) % LINES.length), 3800);
    return () => window.clearInterval(id);
  }, []);

  /* ---- 3D tilt + glare that follows the pointer (mouse/pen only) ---- */
  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType === "touch" || drag.current) return;
    const el = tiltRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    el.style.setProperty("--rx", `${(0.5 - py) * 14}deg`);
    el.style.setProperty("--ry", `${(px - 0.5) * 16}deg`);
    el.style.setProperty("--gx", `${px * 100}%`);
    el.style.setProperty("--gy", `${py * 100}%`);
  };
  const onEnter = () => lottie.current?.setSpeed(2); // he flies faster when you're close
  const onLeave = () => {
    tiltRef.current?.style.setProperty("--rx", "0deg");
    tiltRef.current?.style.setProperty("--ry", "0deg");
    lottie.current?.setSpeed(1);
  };

  /* ---- Draggable stickers ---- */
  const startDrag = (id: string) => (e: React.PointerEvent) => {
    e.stopPropagation();
    const face = faceRef.current?.getBoundingClientRect();
    if (!face) return;
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    const p = pos[id];
    drag.current = {
      id,
      dx: ((e.clientX - face.left) / face.width) * 100 - p.x,
      dy: ((e.clientY - face.top) / face.height) * 100 - p.y,
      moved: false,
    };
    setDragging(id);
  };
  const moveDrag = (e: React.PointerEvent) => {
    const d = drag.current;
    const face = faceRef.current?.getBoundingClientRect();
    if (!d || !face) return;
    d.moved = true;
    const x = Math.min(82, Math.max(0, ((e.clientX - face.left) / face.width) * 100 - d.dx));
    const y = Math.min(90, Math.max(0, ((e.clientY - face.top) / face.height) * 100 - d.dy));
    setPos((prev) => ({ ...prev, [d.id]: { x, y } }));
  };
  const endDrag = () => {
    justDragged.current = !!drag.current?.moved;
    drag.current = null;
    setDragging(null);
  };

  const flip = () => {
    if (justDragged.current) {
      justDragged.current = false;
      return;
    }
    setFlipped((f) => !f);
  };

  const rocket = (e: React.MouseEvent) => {
    e.stopPropagation();
    setBoost(true);
    lottie.current?.setSpeed(4);
    window.setTimeout(() => {
      setBoost(false);
      lottie.current?.setSpeed(1);
    }, 1200);
  };

  return (
    <div className="relative mx-auto w-full max-w-md">
      <div
        ref={tiltRef}
        onPointerMove={onMove}
        onPointerEnter={onEnter}
        onPointerLeave={onLeave}
        // Tilt and flip live in separate (non-nested) 3D contexts: nesting them
        // breaks Chrome's hit-testing, so stickers stop receiving clicks.
        className="rotate-2 transition-transform duration-200 ease-out"
        style={{ transform: "perspective(1200px) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg))" }}
      >
        {/* The flipping card */}
        <div
          role="button"
          tabIndex={0}
          aria-pressed={flipped}
          aria-label={flipped ? "Flip card back to the cover" : "Flip card to see my hero profile"}
          data-no-pow
          onClick={flip}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setFlipped((f) => !f);
            }
          }}
          className="relative aspect-square cursor-pointer outline-none transition-transform duration-700 [transform-style:preserve-3d] focus-visible:ring-4 focus-visible:ring-[var(--yellow)]"
          style={{ transform: `perspective(1200px) rotateY(${flipped ? 180 : 0}deg)` }}
        >
          {/* ---------- FRONT ---------- */}
          <div
            ref={faceRef}
            aria-hidden={flipped}
            className={`comic-card halftone absolute inset-0 overflow-hidden !bg-[var(--tint-1)] [backface-visibility:hidden] ${
              flipped ? "pointer-events-none" : ""
            }`}
          >
            <div aria-hidden className="pointer-events-none absolute inset-6 top-14">
              <Lottie lottieRef={lottie} animationData={rocketBoy} loop className="size-full" />
            </div>
            {/* Clicking the rocket boy himself gives a boost instead of flipping */}
            <span
              onClick={rocket}
              title="Click me for a boost!"
              className="absolute left-[30%] top-[38%] h-[38%] w-[42%] cursor-pointer"
            />

            <span className="absolute left-3 top-3 rounded border-2 border-[var(--ink)] bg-[var(--surface)] px-2 text-xs font-bold">
              ISSUE #26 · {new Date().getFullYear()}
            </span>

            {/* Speech bubble from the hero */}
            <button
              type="button"
              data-no-pow
              onClick={(e) => {
                e.stopPropagation();
                setLine((l) => (l + 1) % LINES.length);
              }}
              className="speech absolute left-1/2 top-11 max-w-[78%] -translate-x-1/2 text-center text-sm font-bold sm:text-base"
            >
              <span key={line} className="inline-block animate-[role-in_0.3s_ease-out]">
                {LINES[line]}
              </span>
            </button>

            {boost && (
              <span className="burst absolute left-[38%] top-[52%] size-24 -rotate-6 animate-[pop-in_0.2s_ease-out] text-xl">
                WHOOSH!
              </span>
            )}

            {/* Draggable stickers */}
            {STICKERS.map((s) => (
              <span
                key={s.id}
                onPointerDown={startDrag(s.id)}
                onPointerMove={moveDrag}
                onPointerUp={endDrag}
                onPointerCancel={endDrag}
                onClick={(e) => {
                  e.stopPropagation(); // tapping a sticker never flips the card
                  justDragged.current = false;
                }}
                className={`comic-chip absolute touch-none select-none !text-xs shadow-[2px_2px_0_var(--ink)] sm:!text-sm ${
                  dragging === s.id ? "z-20 cursor-grabbing scale-110" : "z-10 cursor-grab hover:scale-105"
                } transition-transform`}
                style={{ left: `${pos[s.id].x}%`, top: `${pos[s.id].y}%`, rotate: `${s.r}deg` }}
              >
                {s.label}
              </span>
            ))}

            <span className="absolute inset-x-0 bottom-2 text-center text-xs font-bold opacity-80">
              Click to flip ↻ · Drag the stickers
            </span>

            {/* Glare */}
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0 opacity-60 mix-blend-soft-light"
              style={{ background: "radial-gradient(circle at var(--gx,50%) var(--gy,50%), rgba(255,255,255,0.9), transparent 45%)" }}
            />
          </div>

          {/* ---------- BACK ---------- */}
          <div
            aria-hidden={!flipped}
            // The face turned away must not catch clicks (3D hit-testing ignores backface-visibility).
            className={`comic-card absolute inset-0 flex flex-col overflow-hidden p-5 [backface-visibility:hidden] [transform:rotateY(180deg)] ${
              flipped ? "" : "pointer-events-none"
            }`}
            style={{ background: "var(--surface)" }}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="panel-tag text-xs">Hero profile</span>
                <p className="font-display mt-2 text-3xl leading-none">Himanshu M.</p>
                <p className="text-sm font-semibold text-[var(--muted)]">Class: Software Developer · Lvl 26</p>
              </div>
              <span className="burst size-16 shrink-0 rotate-12 text-sm">
                ANY
                <br />
                STACK
              </span>
            </div>

            <p className="font-display mt-4 text-lg">Superpowers</p>
            <ul className="mt-1 space-y-1.5">
              {POWERS.map((p, i) => (
                <li key={p.name} className="text-xs font-semibold sm:text-sm">
                  <div className="flex justify-between">
                    <span>{p.name}</span>
                    <span>{p.value}</span>
                  </div>
                  <div className="mt-0.5 h-2.5 overflow-hidden rounded-full border-2 border-[var(--ink)] bg-[var(--surface-strong)]">
                    <div
                      className="h-full bg-[var(--yellow)] transition-[width] duration-700 ease-out"
                      style={{ width: flipped ? `${p.value}%` : "0%", transitionDelay: `${300 + i * 90}ms` }}
                    />
                  </div>
                </li>
              ))}
            </ul>

            <p className="mt-3 text-xs font-semibold sm:text-sm">
              <span className="font-display text-base">Weakness:</span> can&apos;t say no to a chess challenge ♞
            </p>
            <p className="font-display mt-auto text-center text-lg text-[var(--valorant-red)]">“{copy.hero.motto}”</p>
            <span className="mt-1 flex items-center justify-center gap-1 text-xs font-bold opacity-80">
              <RotateCcw className="size-3" aria-hidden /> Click to flip back
            </span>
          </div>
        </div>
      </div>

      {/* Stickers on the outside of the card */}
      <span className="burst pointer-events-none absolute -right-3 -top-6 z-10 size-28 rotate-12 animate-[wobble_3s_ease-in-out_infinite] text-2xl sm:-right-8">
        LIVE IN
        <br />
        PROD!
      </span>
      <span
        className="burst pointer-events-none absolute -bottom-6 -left-4 z-10 size-24 -rotate-12 text-lg"
        style={{ ["--burst-bg" as string]: "#ff8fab" }}
      >
        OPEN TO
        <br />
        WORK!
      </span>
    </div>
  );
}

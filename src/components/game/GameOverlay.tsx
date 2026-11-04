"use client";

import { Pixelify_Sans, Press_Start_2P } from "next/font/google";
import { useCallback, useEffect, useRef, useState } from "react";
import { gameCommands, gameEvents, virtualInput } from "@/game/bus";
import { infoPoints, type InfoPoint, type Zone } from "@/game/content";
import { sfx } from "@/game/sfx";
import InfoDetails, { InfoPreview } from "@/components/game/InfoDetails";

const pixel = Press_Start_2P({ subsets: ["latin"], weight: "400", preload: false, variable: "--font-pixel" });
const pixelBody = Pixelify_Sans({ subsets: ["latin"], preload: false, variable: "--font-pixel-body" });

type Phase = "loading" | "title" | "playing";
type Finish = { fruits: number; fruitsTotal: number; found: number; total: number };

export default function GameOverlay({ onExit, onRestart }: { onExit: () => void; onRestart: () => void }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<Phase>("loading");
  const [zone, setZone] = useState<Zone | null>(null);
  const [banner, setBanner] = useState<Zone | null>(null);
  const [fruit, setFruit] = useState({ collected: 0, total: 0 });
  const [found, setFound] = useState({ found: 0, total: infoPoints.length });
  const [near, setNear] = useState<InfoPoint | null>(null);
  const [expanded, setExpanded] = useState<InfoPoint | null>(null);
  const [finish, setFinish] = useState<Finish | null>(null);
  const [muted, setMuted] = useState(true);
  const [touch] = useState(() => typeof window !== "undefined" && matchMedia("(pointer: coarse)").matches);

  // Boot Phaser and wire the event bus.
  useEffect(() => {
    let handle: { destroy(): void } | null = null;
    let cancelled = false;
    const offs = [
      gameEvents.on("ready", () => setPhase("title")),
      gameEvents.on("zone", (z) => {
        setZone(z);
        setBanner(z);
      }),
      gameEvents.on("fruit", setFruit),
      gameEvents.on("discovered", (d) => setFound({ found: d.found, total: d.total })),
      gameEvents.on("nearInfo", setNear),
      gameEvents.on("finished", (f) => setFinish(f)),
    ];
    import("@/game/start").then(({ createGame }) => {
      if (!cancelled && mountRef.current) handle = createGame(mountRef.current);
    });
    return () => {
      cancelled = true;
      offs.forEach((off) => off());
      handle?.destroy();
      Object.assign(virtualInput, { left: false, right: false, jump: false, interact: false });
      sfx.setMuted(true);
    };
  }, []);

  // Zone banner fades after a moment.
  useEffect(() => {
    if (!banner) return;
    const t = window.setTimeout(() => setBanner(null), 2200);
    return () => window.clearTimeout(t);
  }, [banner]);

  const start = useCallback(() => {
    setPhase("playing");
    gameCommands.emit("start");
  }, []);

  const openDetails = useCallback((point: InfoPoint) => {
    setExpanded(point);
    gameCommands.emit("pause");
    sfx.blip();
  }, []);

  const closeDetails = useCallback(() => {
    setExpanded(null);
    gameCommands.emit("resume");
  }, []);

  const toggleMute = useCallback(() => {
    setMuted((m) => {
      sfx.setMuted(!m);
      return !m;
    });
  }, []);

  // Reaching the flag opens the ending card.
  useEffect(() => {
    if (finish && near?.kind === "flag" && !expanded) {
      const t = window.setTimeout(() => openDetails(near), 900);
      return () => window.clearTimeout(t);
    }
  }, [finish, near, expanded, openDetails]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === "m") return toggleMute();
      if (phase === "title") {
        if (k === "enter" || k === " ") start();
        if (k === "escape") onExit();
        return;
      }
      if (phase !== "playing") return;
      if (expanded) {
        if (["escape", "enter", "arrowdown", "e"].includes(k)) {
          e.preventDefault();
          closeDetails();
        }
        return;
      }
      if (near && ["arrowdown", "e", "enter"].includes(k)) openDetails(near);
      if (k === "escape") onExit();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, near, expanded, start, onExit, openDetails, closeDetails, toggleMute]);

  return (
    <div
      className={`game-ui ${pixel.variable} ${pixelBody.variable} fixed inset-0 z-[200] select-none overflow-hidden bg-[#0b0b1a] text-white`}
      style={{ fontFamily: "var(--font-pixel-body), monospace" }}
      role="application"
      aria-label="Himanshu's Island — a playable portfolio"
    >
      {/* Phaser canvas */}
      <div
        ref={mountRef}
        className="absolute inset-0 flex items-center justify-center [&_canvas]:[image-rendering:pixelated]"
      />

      {/* HUD */}
      {phase === "playing" && (
        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-3 p-3 sm:p-4">
          <div className="pixel-box px-3 py-2">
            <p className="font-pixel text-[0.6rem] text-[#ffd84a] sm:text-xs">
              {zone ? `ZONE ${zone.index + 1}` : "ZONE 1"}
            </p>
            <p className="font-pixel mt-1 text-[0.55rem] sm:text-[0.65rem]">{zone?.section ?? "Start"}</p>
          </div>
          <div className="pointer-events-auto flex items-center gap-2">
            <span className="pixel-box font-pixel px-3 py-2 text-[0.6rem] sm:text-xs" title="Mangoes">
              🥭 {fruit.collected}/{fruit.total}
            </span>
            <span className="pixel-box font-pixel px-3 py-2 text-[0.6rem] sm:text-xs" title="Secrets found">
              ★ {found.found}/{found.total}
            </span>
            <button type="button" onClick={toggleMute} className="pixel-box font-pixel px-3 py-2 text-[0.6rem] sm:text-xs">
              {muted ? "♪ OFF" : "♪ ON"}
            </button>
            <button type="button" onClick={onExit} className="pixel-box font-pixel px-3 py-2 text-[0.6rem] sm:text-xs">
              ✕ EXIT
            </button>
          </div>
        </div>
      )}

      {/* Zone banner */}
      {phase === "playing" && (
        <div
          className={`pointer-events-none absolute inset-x-0 top-[18%] text-center transition-opacity duration-500 ${
            banner ? "opacity-100" : "opacity-0"
          }`}
        >
          <p className="font-pixel text-xs text-[#ffd84a] drop-shadow-[2px_2px_0_#000]">
            ZONE {(banner ?? zone)?.index !== undefined ? (banner ?? zone)!.index + 1 : 1}
          </p>
          <p className="font-pixel mt-3 text-lg drop-shadow-[3px_3px_0_#000] sm:text-2xl">
            {(banner ?? zone)?.place.toUpperCase()}
          </p>
          <p className="mt-2 text-lg drop-shadow-[2px_2px_0_#000]">— {(banner ?? zone)?.section} —</p>
        </div>
      )}

      {/* Dialog box for whatever the player is standing at */}
      {phase === "playing" && near && !expanded && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center p-3 sm:p-6" style={{ paddingBottom: touch ? 120 : undefined }}>
          <InfoPreview key={near.id} point={near} onOpen={() => openDetails(near)} />
        </div>
      )}

      {/* Full details (game paused) */}
      {expanded && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/60 p-3 sm:p-6">
          <InfoDetails
            point={expanded}
            finish={expanded.kind === "flag" ? finish : null}
            onClose={closeDetails}
            onExit={onExit}
            onRestart={onRestart}
          />
        </div>
      )}

      {/* Title screen */}
      {phase !== "playing" && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#0b0b1a]/80 p-6 text-center">
          <p className="font-pixel text-[0.6rem] tracking-widest text-[#7fd4ff]">A PORTFOLIO YOU CAN PLAY</p>
          <h1 className="font-pixel mt-6 text-2xl leading-relaxed text-[#ffd84a] drop-shadow-[4px_4px_0_#e8364a] sm:text-4xl">
            HIMANSHU&apos;S
            <br />
            ISLAND
          </h1>
          <button
            type="button"
            onClick={start}
            disabled={phase === "loading"}
            className="font-pixel mt-12 animate-pulse text-sm disabled:animate-none disabled:opacity-50 sm:text-base"
          >
            {phase === "loading" ? "LOADING…" : touch ? "▶ TAP TO START" : "▶ PRESS ENTER"}
          </button>
          <div className="mt-10 grid gap-2 text-lg text-white/80">
            <p>← → walk · SPACE jump (hold = higher) · ↓ / E details</p>
            <p>Walk past signs · jump into ? blocks · open chests · reach the flag</p>
          </div>
          <div className="mt-10 flex gap-6 text-base">
            <button type="button" onClick={toggleMute} className="underline underline-offset-4">
              Sound: {muted ? "off" : "on"} (M)
            </button>
            <button type="button" onClick={onExit} className="underline underline-offset-4">
              Read the normal portfolio instead
            </button>
          </div>
        </div>
      )}

      {/* Touch controls */}
      {touch && phase === "playing" && !expanded && (
        <TouchControls onInfo={near ? () => openDetails(near) : undefined} />
      )}
    </div>
  );
}

function TouchControls({ onInfo }: { onInfo?: () => void }) {
  const hold = (key: "left" | "right" | "jump") => ({
    onPointerDown: (e: React.PointerEvent) => {
      (e.target as HTMLElement).setPointerCapture(e.pointerId);
      virtualInput[key] = true;
    },
    onPointerUp: () => (virtualInput[key] = false),
    onPointerCancel: () => (virtualInput[key] = false),
    onPointerLeave: () => (virtualInput[key] = false),
  });
  const btn = "pixel-box font-pixel grid size-16 place-items-center text-lg active:bg-white/20 [touch-action:none]";
  return (
    <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-4">
      <div className="flex gap-3">
        <button type="button" aria-label="Left" className={btn} {...hold("left")}>◀</button>
        <button type="button" aria-label="Right" className={btn} {...hold("right")}>▶</button>
      </div>
      <div className="flex gap-3">
        {onInfo && (
          <button type="button" aria-label="Details" className={btn} onClick={onInfo}>▼</button>
        )}
        <button type="button" aria-label="Jump" className={`${btn} size-20 text-[#ffd84a]`} {...hold("jump")}>A</button>
      </div>
    </div>
  );
}

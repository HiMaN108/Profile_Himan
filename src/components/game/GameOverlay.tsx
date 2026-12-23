"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import {
  Compass,
  Crown,
  Gem,
  Heart,
  Map,
  Pause,
  Play,
  RotateCcw,
  Swords,
  Trophy,
  Volume2,
  VolumeX,
  X,
  Zap,
} from "lucide-react";
import { infoPoints, zones } from "@/game/content";
import { BOSS_HP, DASH, HEALTH, HZ, KEYS, LIMIT, LAST } from "@/game/arena/battle";
import { createWorld, type Hud, type Mode } from "@/game/arena/world";
import { sfx } from "@/game/sfx";
import { clock, Leaderboard, PublishRun } from "./Leaderboard";
import "./arena.css";

type Panel = "pause" | "board" | "book" | "result" | null;
type Props = { onExit: () => void; onRestart: () => void; onLandscape: () => void };
type Controls = { keys: Set<string>; stick: number; buttons: number; queued: number };
const codes: Record<string, number> = {
  KeyA: KEYS.left,
  ArrowLeft: KEYS.left,
  KeyD: KEYS.right,
  ArrowRight: KEYS.right,
  KeyW: KEYS.up,
  ArrowUp: KEYS.up,
  KeyS: KEYS.down,
  ArrowDown: KEYS.down,
  Space: KEYS.attack,
  KeyJ: KEYS.attack,
  ShiftLeft: KEYS.dash,
  ShiftRight: KEYS.dash,
  KeyK: KEYS.dash,
};
function release(c: Controls) {
  c.keys.clear();
  c.stick = c.buttons = c.queued = 0;
}
function read(c: Controls) {
  let mask = c.stick | c.buttons | c.queued;
  c.queued = 0;
  c.keys.forEach((code) => (mask |= codes[code]));
  return mask;
}

export default function GameOverlay({ onExit, onRestart, onLandscape }: Props) {
  const mount = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDivElement>(null);
  const world = useRef<ReturnType<typeof createWorld> | null>(null);
  const controls = useRef<Controls>({ keys: new Set(), buttons: 0, queued: 0, stick: 0 });
  const [touch] = useState(() => navigator.maxTouchPoints > 0 || matchMedia("(any-pointer: coarse)").matches);
  const [mode, setMode] = useState<Mode>("title");
  const [panel, setPanel] = useState<Panel>(null);
  const [hud, setHud] = useState<Hud | null>(null);
  const [page, setPage] = useState(0);
  const [muted, setMuted] = useState(true);
  const [failed, setFailed] = useState(false);
  const [replay, setReplay] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const inputs = controls.current;
    if (!mount.current) return;
    try {
      world.current = createWorld(
        mount.current,
        () => read(inputs),
        (next) => {
          setHud(next);
          if (next.end) {
            release(inputs);
            setReplay(world.current?.replay() ?? "");
            setPanel("result");
          }
        },
      );
    } catch (error) {
      console.error("Island renderer unavailable", error);
      queueMicrotask(() => setFailed(true));
    }
    return () => {
      world.current?.destroy();
      world.current = null;
      release(inputs);
      sfx.dispose();
    };
  }, []);

  const show = useCallback((next: Panel) => {
    release(controls.current);
    world.current?.pause(!!next);
    setPanel(next);
  }, []);
  const start = useCallback(
    (next: Mode) => {
      if (!world.current) return;
      if (next !== "title" && touch) onLandscape();
      release(controls.current);
      setSaved(false);
      setReplay("");
      setMode(next);
      setPanel(null);
      world.current.start(next);
      if (next !== "title") sfx.zone();
    },
    [onLandscape, touch],
  );
  const sound = useCallback(() => {
    sfx.setMuted(!sfx.muted);
    setMuted(sfx.muted);
    sfx.blip();
  }, []);
  const back = useCallback(() => {
    if (panel === "result") start("title");
    else if (hud?.end) show("result");
    else if (panel) show(null);
    else if (mode === "title") onExit();
    else show("pause");
  }, [hud?.end, mode, onExit, panel, show, start]);
  const journalPage = hud && hud.near >= 0 ? hud.near : (hud?.level ?? 0);
  const book = useCallback(
    (index: number) => {
      setPage(Math.max(0, index));
      show("book");
    },
    [show],
  );

  useEffect(() => {
    if (panel) dialog.current?.focus();
  }, [panel]);
  useEffect(() => {
    const c = controls.current;
    const keydown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.altKey || e.metaKey || e.isComposing) return;
      if (e.code === "Escape" && !e.repeat) {
        back();
        return;
      }
      if (e.code === "Tab" && panel && dialog.current) {
        const focusable = dialog.current.querySelectorAll<HTMLElement>("button:enabled,input,a[href]");
        const first = focusable[0],
          last = focusable[focusable.length - 1];
        if (e.shiftKey && (document.activeElement === first || document.activeElement === dialog.current)) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
      if (e.target instanceof HTMLInputElement) return;
      if (e.code === "KeyM" && !e.repeat) sound();
      if (panel) return;
      if (e.code === "Enter" && e.target instanceof HTMLButtonElement) return;
      if (mode === "title") {
        if (e.code === "Enter" && !e.repeat) start("battle");
        return;
      }
      if ((e.code === "KeyE" || e.code === "Enter") && !e.repeat) book(journalPage);
      if (codes[e.code]) {
        e.preventDefault();
        c.keys.add(e.code);
        if (!e.repeat) c.queued |= codes[e.code];
      }
    };
    const keyup = (e: KeyboardEvent) => c.keys.delete(e.code);
    const blur = () => {
      release(c);
      if (mode !== "title" && !panel && !hud?.end) show("pause");
    };
    const hidden = () => {
      if (document.hidden) blur();
    };
    window.addEventListener("keydown", keydown);
    window.addEventListener("keyup", keyup);
    window.addEventListener("blur", blur);
    document.addEventListener("visibilitychange", hidden);
    return () => {
      window.removeEventListener("keydown", keydown);
      window.removeEventListener("keyup", keyup);
      window.removeEventListener("blur", blur);
      document.removeEventListener("visibilitychange", hidden);
    };
  }, [mode, panel, journalPage, hud?.end, start, show, sound, back, book]);

  const fighting = mode === "battle";
  const title = mode === "title";
  const active = !!hud && !title;
  const current = zones[page];
  const soundButton = (
    <button onClick={sound} aria-label={muted ? "Enable sound" : "Mute sound"}>
      {muted ? <VolumeX /> : <Volume2 />}
    </button>
  );
  return (
    <div className="arena" data-touch={touch} data-no-pow="">
      <div ref={mount} className="arena-world" aria-hidden />
      <div className={title ? "arena-title" : "arena-play"} inert={!!panel}>
        <div className="arena-top">
          {title ? (
            <span className="arena-brand">
              <Compass /> Himanshu Maurya
            </span>
          ) : (
            <button onClick={() => book(journalPage)} aria-label="Island journal">
              <Gem />
              {hud?.found.length}/6
            </button>
          )}
          <div className="arena-icons">
            {soundButton}
            {title ? (
              <button onClick={onExit} aria-label="Exit game">
                <X />
              </button>
            ) : (
              <button onClick={() => show("pause")} aria-label="Pause">
                <Pause />
              </button>
            )}
          </div>
        </div>
        {title && (
          <div className="arena-intro">
            <div className="arena-caption">
              <span /> A playable portfolio
            </div>
            <h1>
              Himanshu’s
              <br />
              <em>Island</em>
            </h1>
            {failed ? (
              <>
                <p>This browser couldn’t start 3D graphics. Enable WebGL 2 to play.</p>
                <button onClick={onRestart}>Retry</button>
              </>
            ) : (
              <>
                <p>Cross six islands to challenge Crownclaw at Last Harbor, or explore my work in peace.</p>
                <div className="arena-row">
                  <button className="arena-primary" onClick={() => start("battle")}>
                    <Swords />
                    Start battle
                  </button>
                  <button onClick={() => start("explore")}>
                    <Map />
                    Explore
                  </button>
                </div>
              </>
            )}
            <div className="arena-row arena-links">
              <button onClick={() => show("board")}>
                <Trophy />
                Leaderboard
              </button>
              <button onClick={onExit}>Read portfolio ↗</button>
            </div>
          </div>
        )}
        {active && (
          <>
            <div className="arena-center">
              <span className="arena-area">
                {" "}
                <b>{hud.level + 1}/6</b> {zones[hud.level].place}
              </span>
              {fighting && (
                <>
                  <strong>{hud.points.toLocaleString("en-US")} pts</strong>
                  <span>{clock(Math.max(0, LIMIT - hud.ticks) / HZ)}</span>
                </>
              )}
              <div className="arena-route" aria-label={`Level ${hud.level + 1} of 6`}>
                {zones.map((zone, i) => (
                  <i
                    key={zone.id}
                    className={
                      i === hud.level
                        ? "current"
                        : (fighting ? i < hud.cleared : hud.found.includes(i))
                          ? "done"
                          : ""
                    }
                  />
                ))}
              </div>
              {hud.boss > 0 && <progress value={hud.boss} max={BOSS_HP} aria-label="Crownclaw health" />}
            </div>
            {fighting && (
              <>
                <div className="arena-life" aria-label={hud.hp + " health"}>
                  {Array.from({ length: HEALTH }, (_, i) => (
                    <Heart key={i} fill={i < hud.hp ? "#ff504e" : "#1d3447"} />
                  ))}
                </div>
              </>
            )}
            {hud.near >= 0 || (!fighting && hud.atDock) ? (
              <button className="arena-near" onClick={() => book(journalPage)}>
                <Gem />
                {zones[journalPage].section} · {touch ? "Open" : "E"}
              </button>
            ) : (
              <div className="arena-guide">{guide(hud, touch, fighting)}</div>
            )}
            {touch && !panel && (
              <TouchPad
                onMove={(mask) => {
                  controls.current.stick = mask;
                }}
                onButton={(bit, held) => {
                  if (held) {
                    controls.current.buttons |= bit;
                    controls.current.queued |= bit;
                  } else controls.current.buttons &= ~bit;
                }}
                fighting={fighting}
                cooldown={hud.cooldown}
              />
            )}
            {!touch && fighting && (
              <div className="arena-dash">
                <Zap /> {hud.cooldown ? "Charging" : "Dash ready"}
              </div>
            )}
          </>
        )}
      </div>
      {panel && (
        <div className="arena-shade">
          <div
            className="arena-panel"
            key={panel}
            role="dialog"
            aria-modal="true"
            aria-label={panel}
            tabIndex={-1}
            ref={dialog}
          >
            <button className="arena-close" aria-label="Close panel" onClick={back}>
              <X />
            </button>
            {panel === "board" && <Leaderboard />}
            {panel === "pause" && (
              <>
                <p className="arena-caption">
                  <Compass />
                  Himanshu’s Island
                </p>
                <h2>Paused</h2>
                <p>
                  {fighting
                    ? "Clear each island to open its bridge. Hold attack to slash. Dash out of red circles with Shift or lightning. Reach the red flag after defeating Crownclaw."
                    : "Cross the bridges in either direction. Each island has one crystal to discover and a portfolio section to read."}
                </p>
                <div className="arena-row">
                  <button className="arena-primary" onClick={() => show(null)}>
                    <Play />
                    Resume
                  </button>
                  <button onClick={() => book(journalPage)}>Portfolio</button>
                  <button onClick={() => show("board")}>Leaderboard</button>
                  <button onClick={() => start("title")}>Main menu</button>
                  <button onClick={onExit}>Exit game</button>
                </div>
              </>
            )}
            {panel === "book" && (
              <>
                <p className="arena-caption">
                  <Gem />
                  Island journal · {hud?.found.length}/6 crystals
                </p>
                <h2>{current.place}</h2>
                <div className="arena-tabs">
                  {zones.map((z) => (
                    <button key={z.id} aria-pressed={z.index === page} onClick={() => setPage(z.index)}>
                      {hud?.found.includes(z.index) ? "◆ " : ""}
                      {z.section}
                    </button>
                  ))}
                </div>
                {infoPoints
                  .filter((point) => point.zone === current.id)
                  .map((p) => (
                    <article key={p.id}>
                      <h3>
                        {p.title} {p.meter && <span>{p.meter}/100</span>}
                      </h3>
                      {p.meter && <progress value={p.meter} max={100} />}
                      {p.body && <p>{p.body}</p>}
                      {p.bullets?.map((line) => (
                        <p key={line}>{line}</p>
                      ))}
                      {p.projects?.map((project) => (
                        <p key={project.title}>
                          {project.url ? (
                            <a href={project.url} target="_blank" rel="noreferrer">
                              {project.title} ↗
                            </a>
                          ) : (
                            project.title
                          )}
                          {project.description && " · " + project.description}
                        </p>
                      ))}
                      {p.links?.map((link) => (
                        <a key={link.label} href={link.url} target="_blank" rel="noreferrer">
                          {link.label} ↗
                        </a>
                      ))}
                    </article>
                  ))}
                <button onClick={back}>Return to island</button>
              </>
            )}
            {panel === "result" && hud?.end && (
              <>
                <p className="arena-caption">
                  <Crown /> Level {hud.level + 1} · {hud.kills} defeated · {hud.fruit} mangoes ·{" "}
                  {hud.found.length}/6 crystals
                </p>
                <h2>
                  {hud.end === "victory"
                    ? "Island saved!"
                    : hud.end === "timeout"
                      ? "Time’s up"
                      : "Battle over"}
                </h2>
                <p className="arena-score">
                  {hud.points.toLocaleString("en-US")} points · {clock(hud.ticks / HZ)}
                </p>
                {saved ? (
                  <p>Score posted.</p>
                ) : hud.kills ? (
                  <PublishRun
                    inputs={replay}
                    onSaved={() => {
                      setSaved(true);
                      show("board");
                    }}
                  />
                ) : (
                  <p>Defeat at least one enemy to post a score.</p>
                )}
                <div className="arena-row">
                  <button onClick={() => start("battle")}>
                    <RotateCcw />
                    Play again
                  </button>
                  <button onClick={() => show("board")}>Leaderboard</button>
                  <button onClick={() => book(5)}>Contact</button>
                  <button onClick={() => start("title")}>Main menu</button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function guide(hud: Hud, touch: boolean, fighting: boolean) {
  if (hud.boss) return "Crownclaw · Dash out of the red circle";
  if (hud.remaining) {
    if (hud.level === 0)
      return touch
        ? "Move with the stick · Hold the sword to attack"
        : "Move with WASD or arrows · Hold Space to attack";
    return `Open the bridge · ${hud.remaining} ${hud.remaining === 1 ? "guard" : "guards"} left`;
  }
  if (hud.bridge >= 0) return `← ${zones[hud.bridge].place} · ${zones[hud.bridge + 1].place} →`;
  if (hud.level === LAST)
    return fighting
      ? "Crownclaw defeated! Reach the red flag →"
      : "Head to the red flag or explore the islands ←";
  if (fighting) return `Bridge open · ${zones[hud.level + 1].place} →`;
  if (hud.level === 0 && !hud.found.length)
    return touch ? "Use the stick to reach the crystal →" : "Move with WASD or arrows toward the crystal →";
  return `Explore or cross to ${zones[hud.level + 1].place} →`;
}

function TouchPad({
  onMove,
  onButton,
  fighting,
  cooldown,
}: {
  onMove: (mask: number) => void;
  onButton: (bit: number, held: boolean) => void;
  fighting: boolean;
  cooldown: number;
}) {
  const stick = useRef<HTMLButtonElement>(null);
  function move(e: PointerEvent<HTMLButtonElement>) {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const dx = ((e.clientX - rect.left - rect.width / 2) * 2) / rect.width;
    const dy = ((e.clientY - rect.top - rect.height / 2) * 2) / rect.height;
    const rotated = matchMedia("(orientation: portrait)").matches;
    const x = rotated ? dy : dx,
      z = rotated ? -dx : dy;
    const r = Math.max(1, Math.hypot(x, z));
    onMove(
      (x / r < -0.33 ? KEYS.left : x / r > 0.33 ? KEYS.right : 0) |
        (z / r < -0.33 ? KEYS.up : z / r > 0.33 ? KEYS.down : 0),
    );
    e.currentTarget.style.setProperty("--dx", (x / r) * 60 + "%");
    e.currentTarget.style.setProperty("--dz", (z / r) * 60 + "%");
  }
  function reset() {
    onMove(0);
    stick.current?.style.removeProperty("--dx");
    stick.current?.style.removeProperty("--dz");
  }
  const hold = (bit: number) => ({
    onPointerDown: (e: PointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.currentTarget.setPointerCapture(e.pointerId);
      onButton(bit, true);
    },
    onPointerUp: () => onButton(bit, false),
    onPointerCancel: () => onButton(bit, false),
    onLostPointerCapture: () => onButton(bit, false),
  });
  return (
    <>
      <button
        aria-label="Move"
        ref={stick}
        className="arena-stick"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          move(e);
        }}
        onPointerMove={move}
        onPointerCancel={reset}
        onPointerUp={reset}
        onLostPointerCapture={reset}
      >
        <span />
      </button>
      {fighting && (
        <div className="arena-attacks">
          <button aria-label="Dash" style={{ opacity: 1 - (cooldown * 4) / DASH }} {...hold(KEYS.dash)}>
            <Zap />
          </button>
          <button aria-label="Attack" className="arena-primary" {...hold(KEYS.attack)}>
            <Swords />
          </button>
        </div>
      )}
    </>
  );
}

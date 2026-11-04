"use client";

import { useEffect, useState } from "react";
import type { InfoPoint } from "@/game/content";

const hasMore = (p: InfoPoint) =>
  Boolean(p.projects?.length || p.links?.length || (p.bullets?.length ?? 0) > 2 || (p.body?.length ?? 0) > 140);

/** Text that types itself out, like an NES dialog box. */
function Typewriter({ text, speed = 2 }: { text: string; speed?: number }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const t = window.setInterval(() => {
      setN((v) => {
        if (v >= text.length) {
          window.clearInterval(t);
          return v;
        }
        return v + speed;
      });
    }, 16);
    return () => window.clearInterval(t);
  }, [text, speed]);
  return (
    <>
      {text.slice(0, n)}
      <span className="invisible">{text.slice(n)}</span>
    </>
  );
}

function Meter({ value }: { value: number }) {
  const [w, setW] = useState(0);
  useEffect(() => {
    const t = window.setTimeout(() => setW(value), 60);
    return () => window.clearTimeout(t);
  }, [value]);
  return (
    <div className="mt-3 flex items-center gap-3">
      <div className="h-4 flex-1 border-2 border-white bg-black p-0.5">
        <div className="h-full bg-[#45f5a1] transition-[width] duration-700 ease-out" style={{ width: `${w}%` }} />
      </div>
      <span className="font-pixel text-xs text-[#45f5a1]">LV {value}</span>
    </div>
  );
}

function Tags({ tags }: { tags: string[] }) {
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {tags.map((t) => (
        <span key={t} className="border border-white/40 px-2 py-0.5 text-sm uppercase tracking-wide text-white/80">
          {t}
        </span>
      ))}
    </div>
  );
}

/** Short dialog shown at the bottom while the player stands at a point. */
export function InfoPreview({ point, onOpen }: { point: InfoPoint; onOpen: () => void }) {
  const short =
    point.body ?? point.bullets?.slice(0, 2).join(" · ") ?? point.subtitle ?? "";
  const clipped = short.length > 140 ? `${short.slice(0, 137)}…` : short;
  const more = hasMore(point) || point.kind === "temple";

  return (
    <div className="pixel-box pointer-events-auto w-full max-w-2xl px-5 py-4">
      <p className="font-pixel text-xs leading-relaxed text-[#ffd84a] sm:text-sm">{point.title}</p>
      {point.subtitle && point.body && <p className="mt-1 text-base text-[#7fd4ff]">{point.subtitle}</p>}
      {point.kind === "temple" ? (
        <p className="mt-2 text-lg leading-snug">
          <Typewriter text={`${point.subtitle} — ${point.projects?.length ?? 0} project${point.projects?.length === 1 ? "" : "s"} inside.`} />
        </p>
      ) : (
        clipped && (
          <p className="mt-2 text-lg leading-snug">
            <Typewriter text={clipped} />
          </p>
        )
      )}
      {point.meter !== undefined && <Meter value={point.meter} />}
      {point.tags && point.kind === "block" && <Tags tags={point.tags} />}
      {more && (
        <button type="button" onClick={onOpen} className="font-pixel mt-3 animate-pulse text-[0.6rem] text-white/80 sm:text-xs">
          ▼ ↓ / E — {point.kind === "temple" ? "ENTER TEMPLE" : "READ MORE"}
        </button>
      )}
    </div>
  );
}

type Finish = { fruits: number; fruitsTotal: number; found: number; total: number };

/** Full content, shown with the game paused. */
export default function InfoDetails({
  point,
  finish,
  onClose,
  onExit,
  onRestart,
}: {
  point: InfoPoint;
  finish: Finish | null;
  onClose: () => void;
  onExit: () => void;
  onRestart: () => void;
}) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={point.title}
      className="pixel-box max-h-[88vh] w-full max-w-3xl overflow-y-auto px-5 py-5 sm:px-8 sm:py-7"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="font-pixel text-sm leading-relaxed text-[#ffd84a] sm:text-lg">{point.title}</h2>
          {point.subtitle && <p className="mt-2 text-lg text-[#7fd4ff]">{point.subtitle}</p>}
        </div>
        <button type="button" onClick={onClose} className="font-pixel shrink-0 text-xs text-white/70 hover:text-white">
          ✕
        </button>
      </div>

      {finish && (
        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="border-2 border-white/40 p-3 text-center">
            <p className="font-pixel text-lg text-[#ffd84a]">
              {finish.fruits}/{finish.fruitsTotal}
            </p>
            <p className="mt-1 text-base text-white/70">mangoes collected</p>
          </div>
          <div className="border-2 border-white/40 p-3 text-center">
            <p className="font-pixel text-lg text-[#ffd84a]">
              {finish.found}/{finish.total}
            </p>
            <p className="mt-1 text-base text-white/70">secrets found</p>
          </div>
        </div>
      )}

      {point.body && <p className="mt-4 text-xl leading-relaxed">{point.body}</p>}
      {point.bullets && (
        <ul className="mt-4 space-y-2 text-xl">
          {point.bullets.map((b) => (
            <li key={b} className="flex gap-3">
              <span className="text-[#ffd84a]">▸</span>
              {b}
            </li>
          ))}
        </ul>
      )}
      {point.meter !== undefined && <Meter value={point.meter} />}
      {point.tags && <Tags tags={point.tags} />}

      {point.projects && (
        <div className="mt-6 space-y-4">
          {point.projects.map((p) => (
            <article key={p.title} className="border-2 border-white/30 p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-pixel text-xs leading-relaxed text-[#ffd84a] sm:text-sm">{p.title}</h3>
                <span className="text-base text-white/60">{p.timeline}</span>
              </div>
              <p className="mt-1 text-lg text-[#7fd4ff]">{p.subtitle}</p>
              <p className="mt-1 text-base text-white/70">{p.role}</p>
              <p className="mt-3 text-lg leading-relaxed">{p.impact}</p>
              <Tags tags={p.tech} />
              {p.url && (
                <a
                  href={p.url}
                  target="_blank"
                  rel="noreferrer"
                  className="font-pixel mt-4 inline-block text-[0.65rem] text-[#45f5a1] underline underline-offset-4"
                >
                  ▶ OPEN LIVE
                </a>
              )}
            </article>
          ))}
        </div>
      )}

      {point.links && (
        <div className="mt-6 flex flex-wrap gap-3">
          {point.links.map((l) => (
            <a
              key={l.label}
              href={l.url}
              target={l.url.startsWith("http") ? "_blank" : undefined}
              rel="noreferrer"
              className="pixel-box font-pixel px-4 py-3 text-[0.65rem] hover:bg-white hover:text-black"
            >
              {l.label}
            </a>
          ))}
        </div>
      )}

      {finish && (
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" onClick={onRestart} className="pixel-box font-pixel px-4 py-3 text-[0.65rem] text-[#ffd84a]">
            ↻ PLAY AGAIN
          </button>
          <button type="button" onClick={onExit} className="pixel-box font-pixel px-4 py-3 text-[0.65rem]">
            READ THE PAGE VERSION
          </button>
        </div>
      )}

      <p className="font-pixel mt-6 text-[0.55rem] text-white/50">ESC / ENTER — BACK TO THE GAME</p>
    </div>
  );
}

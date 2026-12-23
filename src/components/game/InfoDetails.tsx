"use client";

import { useEffect, useRef, useState } from "react";
import { infoPoints, zones, type InfoPoint } from "@/game/content";
import type { GameEvents } from "@/game/bus";

function Typewriter({ text }: { text: string }) {
  const [n, setN] = useState(() => matchMedia("(prefers-reduced-motion: reduce)").matches ? text.length : 0);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let count = 0;
    const timer = window.setInterval(() => {
      count += 2;
      setN(count);
      if (count >= text.length) window.clearInterval(timer);
    }, 24);
    return () => window.clearInterval(timer);
  }, [text]);
  return <span aria-label={text}>{text.slice(0, n)}<span className="invisible">{text.slice(n)}</span></span>;
}

function Meter({ value }: { value: number }) {
  return (
    <span className="flex items-center gap-3">
      <span className="h-3 flex-1 border border-white bg-black p-0.5">
        <span className="island-meter block h-full bg-[#45f5a1]" style={{ width: value + "%" }} />
      </span>
      <span className="font-pixel text-[.7em] text-[#45f5a1]">LV {value}</span>
    </span>
  );
}

export function InfoPreview({ point, onOpen, touch }: { point: InfoPoint; onOpen: () => void; touch: boolean }) {
  return (
    <button type="button" className="island-preview pixel-box" onClick={onOpen}>
      <span className="flex items-center justify-between gap-2">
        <strong className="text-[#ffdb62]">{point.title}</strong>
        <span className="shrink-0 text-[.83em] text-[#90e8ff]">{touch ? "Tap" : "E"} · Details</span>
      </span>
      {point.meter !== undefined ? <Meter value={point.meter} /> :
        <span className="island-copy"><Typewriter text={point.body ?? "Treasure found!"} /></span>}
    </button>
  );
}

type DetailsProps = {
  point: InfoPoint;
  finish: GameEvents["finished"] | null;
  onClose: () => void;
  onExit: () => void;
  onRestart: () => void;
  onMap: () => void;
};

export default function InfoDetails({ point, finish, onClose, onExit, onRestart, onMap }: DetailsProps) {
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => { panel.current?.focus(); }, []);
  return (
    <div ref={panel} tabIndex={-1} role="dialog" aria-modal="true" aria-label={point.title}
      className="pixel-box max-h-full w-full max-w-2xl overflow-y-auto overscroll-contain p-5 text-lg outline-none sm:p-7">
      <div className="flex items-start justify-between gap-4">
        <h2 className="font-pixel text-sm text-[#ffd84a] sm:text-lg">{point.title}</h2>
        <button type="button" onClick={onClose} aria-label="Back to game" className="font-pixel -my-2 p-2">×</button>
      </div>
      {finish && (
        <div className="mt-4 flex flex-wrap gap-x-6 text-[#9af4d6]">
          <span>{finish.fruits}/{finish.fruitsTotal} mangoes collected</span>
          <span>{finish.found}/{finish.total} secrets found</span>
        </div>
      )}
      {point.body && <p className="mt-3">{point.body}</p>}
      {point.bullets && <ul className="mt-3">{point.bullets.map((b) =>
        <li key={b}><span className="text-[#ffd84a]">▸ </span>{b}</li>)}</ul>}
      {point.meter !== undefined && <div className="mt-4"><Meter value={point.meter} /></div>}
      {point.projects?.map((p) => (
        <article key={p.title} className="mt-4 border-t border-white/30 pt-3">
          <h3 className="text-xl text-[#ffd84a]">{p.title}</h3>
          {p.description && <p>{p.description}</p>}
          {p.url ? <a href={p.url} target="_blank" rel="noreferrer" className="text-[#90e8ff] underline">View project ↗</a>
            : <p>Project link unavailable</p>}
        </article>
      ))}
      {point.kind === "temple" && !point.projects && <p className="mt-3 text-white/70">Project details and tech stack pending.</p>}
      {point.kind === "chest" && !point.links && <p className="mt-3 text-white/70">Project details and link pending.</p>}
      {point.links && <div className="mt-4 flex flex-wrap gap-4">
        {point.links.map((l) => <a key={l.label} href={l.url} target="_blank" rel="noreferrer"
          className="text-[#90e8ff] underline underline-offset-4">{l.label} ↗</a>)}
      </div>}
      <div className="mt-5 flex flex-wrap gap-4">
        {finish ? <>
          <button type="button" onClick={onMap} className="pixel-box px-4 py-2">Keep exploring</button>
          <button type="button" onClick={onRestart} className="pixel-box px-4 py-2 text-[#ffd84a]">Play again</button>
          <button type="button" onClick={onExit} className="pixel-box px-4 py-2">Exit to portfolio</button>
        </> : <button type="button" className="text-[#ffda64]" onClick={onClose}>◀ Back to the island</button>}
      </div>
    </div>
  );
}

export function Discoveries({ found, onOpen, onClose }: {
  found: string[];
  onOpen: (point: InfoPoint) => void;
  onClose: () => void;
}) {
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => { panel.current?.focus(); }, []);
  return (
    <div ref={panel} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Discoveries"
      className="pixel-box max-h-full w-full max-w-2xl overflow-y-auto overscroll-contain px-5 pb-5 text-lg outline-none">
      <div className="sticky top-0 flex items-center justify-between bg-[#0b0b1a] py-4">
        <h2 className="font-pixel text-sm text-[#ffd84a]">Discoveries</h2>
        <button type="button" onClick={onClose} aria-label="Back to game" className="font-pixel p-2">×</button>
      </div>
      {!found.length && <p>Walk up to a sign to unlock your first entry.</p>}
      {zones.map((zone) => {
        const points = infoPoints.filter((p) => p.zone === zone.id);
        const unlocked = points.filter((p) => found.includes(p.id));
        return (
          <section key={zone.id} className="border-t border-white/25 py-2">
            <h3 className="flex justify-between text-[#ffdb62]">{zone.place} <span>{unlocked.length}/{points.length}</span></h3>
            {unlocked.map((point) => <button key={point.id} type="button" onClick={() => onOpen(point)}
              className="block w-full py-2 text-left text-[#90e8ff] hover:underline">▸ {point.title}</button>)}
          </section>
        );
      })}
    </div>
  );
}

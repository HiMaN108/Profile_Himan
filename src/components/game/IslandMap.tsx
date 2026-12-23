"use client";

import { useEffect, useRef } from "react";
import { infoPoints, zones, type Zone, type ZoneId } from "@/game/content";
import type { GameEvents } from "@/game/bus";

type MapProps = {
  postcards: GameEvents["ready"];
  current: Zone | null;
  found: string[];
  onTravel: (id: ZoneId) => void;
  onClose: () => void;
  touch: boolean;
};

function Postcard({ source }: { source: HTMLCanvasElement }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => { ref.current?.getContext("2d")?.drawImage(source, 0, 0); }, [source]);
  return <canvas ref={ref} aria-hidden width={source.width} height={source.height} />;
}

export default function IslandMap({ postcards, current, found, onTravel, onClose, touch }: MapProps) {
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  useEffect(() => { buttons.current[current?.index ?? 0]?.focus(); }, [current]);

  function navigate(e: React.KeyboardEvent) {
    const index = buttons.current.indexOf(e.target as HTMLButtonElement);
    const offset: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -3, ArrowDown: 3 };
    if (index >= 0 && offset[e.key]) {
      e.preventDefault();
      buttons.current[(index + offset[e.key] + zones.length) % zones.length]?.focus();
    } else if (/^[1-6]$/.test(e.key) && !e.repeat) {
      onTravel(zones[Number(e.key) - 1].id);
    }
  }

  return (
    <div className="pixel-box island-map" role="dialog" aria-modal="true" aria-label="Island map" onKeyDown={navigate}>
      <header className="flex items-center justify-between">
        <h2 className="font-pixel text-[#ffdb62]">Island map</h2>
        <button type="button" onClick={onClose} aria-label="Close map" className="font-pixel px-2">×</button>
      </header>
      <p>{current ? "Travel to any zone and keep your finds." : "Choose where to start."}
        {!touch && <span className="text-[#a8daff]"> Use 1–6 or the arrow keys.</span>}
      </p>
      <div className="island-destinations">
        {zones.map((zone) => {
          const points = infoPoints.filter((p) => p.zone === zone.id);
          const count = points.filter((p) => found.includes(p.id)).length;
          return (
            <button type="button" key={zone.id} ref={(el) => { buttons.current[zone.index] = el; }}
              aria-current={current?.id === zone.id ? "location" : undefined}
              onClick={() => onTravel(zone.id)}>
              <Postcard source={postcards[zone.id]} />
              <span className="flex items-center justify-between">
                <strong>{zone.index + 1} · {zone.section}</strong>
                <span className={count === points.length ? "text-[#65f6bb]" : "text-[#ffdb62]"}>★ {count}/{points.length}</span>
              </span>
              <span className="text-[#b2c7ff]">{zone.place}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

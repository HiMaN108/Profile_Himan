"use client";

import { useEffect, useState } from "react";

const WORDS = ["POW!", "BAM!", "ZAP!", "BOOM!", "WHAM!", "KAPOW!", "ZING!"];
const COLORS = ["#ffd23f", "#ff6b6b", "#6ec1ff", "#7bed9f", "#ff9ff3"];

type Pop = { id: number; x: number; y: number; word: string; color: string; r: number };

/** Clicking any button or link fires a little comic sound-effect burst. */
export default function ClickPow() {
  const [pops, setPops] = useState<Pop[]>([]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let n = 0;
    const onClick = (e: MouseEvent) => {
      const el = (e.target as HTMLElement | null)?.closest("a, button");
      if (!el || el.closest("[data-no-pow]")) return;
      const pop: Pop = {
        id: ++n,
        x: e.clientX,
        y: e.clientY,
        word: WORDS[Math.floor(Math.random() * WORDS.length)],
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        r: Math.round(Math.random() * 24 - 12),
      };
      setPops((p) => [...p.slice(-4), pop]);
      window.setTimeout(() => setPops((p) => p.filter((q) => q.id !== pop.id)), 750);
    };
    window.addEventListener("click", onClick);
    return () => window.removeEventListener("click", onClick);
  }, []);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[80]">
      {pops.map((p) => (
        <span
          key={p.id}
          className="burst absolute size-24 animate-[pow_0.75s_ease-out_forwards] text-xl"
          style={{ left: p.x, top: p.y, ["--burst-bg" as string]: p.color, ["--r" as string]: `${p.r}deg` }}
        >
          {p.word}
        </span>
      ))}
    </div>
  );
}

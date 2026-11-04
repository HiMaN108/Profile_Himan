"use client";

import { Check, Dices, Palette, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { applyTheme, DEFAULT_THEME, THEME_EVENT, THEME_STORAGE_KEY, themes, type Theme } from "@/lib/themes";

function currentThemeId() {
  if (typeof document === "undefined") return DEFAULT_THEME;
  return document.documentElement.dataset.theme || DEFAULT_THEME;
}

export default function ThemePicker() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(currentThemeId);
  const [hint, setHint] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);

  // One-time nudge so visitors discover the picker.
  useEffect(() => {
    let seen = true;
    try {
      seen = !!localStorage.getItem("hm_theme_hint");
    } catch {}
    if (seen) return;
    const show = window.setTimeout(() => setHint(true), 2500);
    const hide = window.setTimeout(() => setHint(false), 9000);
    return () => {
      window.clearTimeout(show);
      window.clearTimeout(hide);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const choose = (t: Theme) => {
    applyTheme(t.id);
    setActive(t.id);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, t.id);
    } catch {}
    window.dispatchEvent(new CustomEvent(THEME_EVENT, { detail: t.id }));
  };

  const surprise = () => {
    const pool = themes.filter((t) => t.id !== active);
    choose(pool[Math.floor(Math.random() * pool.length)]);
  };

  const toggle = () => {
    setOpen((v) => !v);
    setHint(false);
    try {
      localStorage.setItem("hm_theme_hint", "1");
    } catch {}
  };

  return (
    <div ref={wrap} className="relative">
      <button
        type="button"
        data-no-pow
        onClick={toggle}
        aria-expanded={open}
        aria-haspopup="dialog"
        className="comic-btn comic-btn-sm comic-btn-yellow"
      >
        <Palette className="size-4" aria-hidden />
        <span className="hidden sm:inline">Theme</span>
      </button>

      {hint && !open && (
        <div className="speech speech-up absolute right-0 top-full z-[61] mt-5 w-52 animate-[pop-in_0.25s_ease-out] text-sm font-bold">
          Psst! Pick colors that feel comfy for you 🎨
        </div>
      )}

      {open && (
        <div
          role="dialog"
          aria-label="Choose a color theme"
          className="comic-card fixed inset-x-3 top-20 z-[65] max-h-[calc(100dvh-6rem)] animate-[pop-in_0.2s_ease-out] overflow-y-auto p-4 sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-3 sm:w-[30rem]"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-display text-3xl">Pick your colors!</p>
              <p className="text-sm font-medium text-[var(--muted)]">The whole page repaints. Your pick is remembered.</p>
            </div>
            <button type="button" data-no-pow onClick={() => setOpen(false)} aria-label="Close" className="comic-btn comic-btn-sm !px-2">
              <X className="size-4" />
            </button>
          </div>

          <ul className="mt-4 grid grid-cols-2 gap-3">
            {themes.map((t) => {
              const k = t.tokens;
              const selected = t.id === active;
              return (
                <li key={t.id}>
                  <button
                    type="button"
                    data-no-pow
                    onClick={() => choose(t)}
                    aria-pressed={selected}
                    className={`group w-full rounded-xl border-[2.5px] border-[var(--ink)] p-1.5 text-left transition hover:-translate-y-0.5 ${
                      selected ? "shadow-[4px_4px_0_var(--ink)] ring-2 ring-[var(--yellow)] ring-offset-2 ring-offset-[var(--surface)]" : "shadow-[2px_2px_0_var(--ink)]"
                    }`}
                    style={{ background: k.surface }}
                  >
                    {/* Mini page preview drawn with the theme's own colors */}
                    <span
                      aria-hidden
                      className="relative block h-16 overflow-hidden rounded-lg border-2"
                      style={{
                        borderColor: k.ink,
                        background: `radial-gradient(circle, ${k.dot} 1px, transparent 1.3px) 0 0 / 7px 7px, ${k.background}`,
                      }}
                    >
                      <span
                        className="absolute left-2 top-2 h-7 w-14 rounded-md border-2"
                        style={{ background: k.tint1, borderColor: k.ink, boxShadow: `2px 2px 0 ${k.ink}` }}
                      />
                      <span
                        className="absolute left-[4.5rem] top-2 h-7 w-9 rounded-md border-2"
                        style={{ background: k.tint2, borderColor: k.ink, boxShadow: `2px 2px 0 ${k.ink}` }}
                      />
                      <span
                        className="font-display absolute bottom-1.5 left-2 rounded border-2 px-1.5 text-xs"
                        style={{ background: k.pop, color: k.onPop, borderColor: k.ink }}
                      >
                        POW!
                      </span>
                      <span className="font-display absolute bottom-1 right-2 text-xl" style={{ color: k.accent }}>
                        Aa
                      </span>
                    </span>
                    <span className="mt-1.5 flex items-center justify-between gap-1 px-1" style={{ color: k.foreground }}>
                      <span className="text-sm font-bold">
                        {t.emoji} {t.name}
                      </span>
                      {selected && (
                        <span
                          className="grid size-5 shrink-0 place-items-center rounded-full border-2"
                          style={{ background: k.pop, color: k.onPop, borderColor: k.ink }}
                        >
                          <Check className="size-3" strokeWidth={3} />
                        </span>
                      )}
                    </span>
                    <span className="block px-1 pb-0.5 text-xs leading-snug" style={{ color: k.muted }}>
                      {t.vibe}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          <button type="button" onClick={surprise} className="comic-btn comic-btn-sm mt-4 w-full">
            <Dices className="size-4" aria-hidden />
            Surprise me
          </button>
        </div>
      )}
    </div>
  );
}

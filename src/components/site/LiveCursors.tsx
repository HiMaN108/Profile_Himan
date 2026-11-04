"use client";

import { Pencil, Users, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { copy } from "@/lib/copy";
import { sections, type SectionId } from "@/lib/sections";

type Other = {
  id: string;
  name: string;
  color: string;
  x: number;
  y: number;
  section: string;
  active: boolean;
};

const ADJECTIVES = ["Curious", "Sneaky", "Caffeinated", "Sleepy", "Speedy", "Chill", "Hungry", "Brave", "Fancy", "Witty"];
const ANIMALS = ["Otter", "Panda", "Fox", "Koala", "Penguin", "Llama", "Tiger", "Owl", "Capybara", "Hedgehog"];
const COLORS = ["#e11d48", "#2563eb", "#16a34a", "#d97706", "#7c3aed", "#0891b2", "#db2777", "#ea580c"];

const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];

function safeGet(store: Storage, key: string) {
  try {
    return store.getItem(key);
  } catch {
    return null;
  }
}
function safeSet(store: Storage, key: string, value: string) {
  try {
    store.setItem(key, value);
  } catch {
    /* private mode — fine */
  }
}

function sectionAt(clientY: number): SectionId | "" {
  for (const { id } of sections) {
    const r = document.getElementById(id)?.getBoundingClientRect();
    if (r && r.top <= clientY && r.bottom >= clientY) return id;
  }
  return "";
}

/** A fun name/color that sticks across visits. Null during SSR. */
function loadIdentity(): { name: string; color: string } | null {
  if (typeof window === "undefined") return null;
  const name = safeGet(localStorage, "hm_presence_name") || `${pick(ADJECTIVES)} ${pick(ANIMALS)}`;
  const color = safeGet(localStorage, "hm_presence_color") || pick(COLORS);
  safeSet(localStorage, "hm_presence_name", name);
  safeSet(localStorage, "hm_presence_color", color);
  return { name, color };
}

/**
 * Figma-style multiplayer cursors: every open tab sends a heartbeat with its
 * pointer position about once a second and draws everyone else's.
 */
export default function LiveCursors() {
  const [others, setOthers] = useState<Other[]>([]);
  const [online, setOnline] = useState(1);
  const [me, setMe] = useState(loadIdentity);
  const [panel, setPanel] = useState(false);
  const pointer = useRef({ x: 0, y: 0, clientY: 0, active: false });
  const meRef = useRef(me);
  useEffect(() => {
    meRef.current = me;
  }, [me]);

  const idRef = useRef<string>("");
  useEffect(() => {
    let id = safeGet(sessionStorage, "hm_presence_id");
    if (!id) {
      id = Math.random().toString(36).slice(2) + Date.now().toString(36);
      safeSet(sessionStorage, "hm_presence_id", id);
    }
    idRef.current = id;
  }, []);

  useEffect(() => {
    if (!me) return;
    const canHover = window.matchMedia("(hover: hover)").matches;

    const onMove = (e: MouseEvent) => {
      const h = document.documentElement.scrollHeight || 1;
      pointer.current = {
        x: e.clientX / window.innerWidth,
        y: (e.clientY + window.scrollY) / h,
        clientY: e.clientY,
        active: true,
      };
    };
    const onLeaveWindow = () => (pointer.current.active = false);

    let inFlight = false;
    const beat = async () => {
      if (document.hidden || inFlight || !meRef.current) return;
      inFlight = true;
      const p = pointer.current;
      try {
        const res = await fetch("/api/presence", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: idRef.current,
            ...meRef.current,
            x: p.x,
            y: p.y,
            active: canHover && p.active,
            section: sectionAt(p.active ? p.clientY : window.innerHeight / 2),
          }),
        });
        const data = (await res.json()) as { others: Other[]; online: number };
        setOthers(data.others ?? []);
        setOnline(Math.max(1, data.online ?? 1));
      } catch {
        /* offline — keep last known state */
      } finally {
        inFlight = false;
      }
    };

    const leave = () =>
      navigator.sendBeacon?.(
        "/api/presence",
        new Blob([JSON.stringify({ id: idRef.current, leave: true })], { type: "application/json" }),
      );

    beat();
    const timer = window.setInterval(beat, 1000);
    window.addEventListener("mousemove", onMove, { passive: true });
    document.documentElement.addEventListener("mouseleave", onLeaveWindow);
    window.addEventListener("pagehide", leave);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("mousemove", onMove);
      document.documentElement.removeEventListener("mouseleave", onLeaveWindow);
      window.removeEventListener("pagehide", leave);
    };
  }, [me]);

  const rename = () => {
    if (!me) return;
    const next = window.prompt("What should other visitors see you as?", me.name)?.trim().slice(0, 24);
    if (next) {
      safeSet(localStorage, "hm_presence_name", next);
      setMe({ ...me, name: next });
    }
  };

  const sectionLabel = (id: string) => (id && id in copy.sections ? copy.sections[id as SectionId].label : "the page");

  return (
    <>
      {/* Cursors live in page coordinates so they scroll with the content. */}
      <div aria-hidden className="pointer-events-none absolute inset-0 z-40 overflow-hidden">
        {others
          .filter((o) => o.active)
          .map((o) => (
            <div
              key={o.id}
              className="absolute transition-[left,top] duration-1000 ease-linear"
              style={{ left: `${o.x * 100}%`, top: `${o.y * 100}%` }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" className="drop-shadow">
                <path d="M3 2l7.5 19 2.6-7.9L21 10.5z" fill={o.color} stroke="#141414" strokeWidth="2" strokeLinejoin="round" />
              </svg>
              <span
                className="ml-4 -mt-1 inline-block whitespace-nowrap rounded-full border-2 border-[#141414] px-2 py-0.5 text-xs font-bold text-[#fff] shadow-[2px_2px_0_#141414]"
                style={{ background: o.color }}
              >
                {o.name}
              </span>
            </div>
          ))}
      </div>

      {/* "Who's here" pill */}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-2">
        {panel && (
          <div className="comic-card w-64 animate-[pop-in_0.2s_ease-out] p-3 text-sm">
            <div className="mb-2 flex items-center justify-between">
              <p className="font-display text-xl">Here right now 👀</p>
              <button type="button" aria-label="Close" onClick={() => setPanel(false)} className="text-[var(--muted)]">
                <X className="size-4" />
              </button>
            </div>
            <ul className="max-h-56 space-y-1.5 overflow-y-auto">
              {me && (
                <li className="flex items-center gap-2">
                  <span className="size-2.5 rounded-full" style={{ background: me.color }} />
                  <span className="font-medium">{me.name}</span>
                  <span className="text-[var(--muted)]">(you)</span>
                  <button type="button" onClick={rename} className="ml-auto text-[var(--muted)] hover:text-[var(--foreground)]" aria-label="Rename yourself">
                    <Pencil className="size-3.5" />
                  </button>
                </li>
              )}
              {others.map((o) => (
                <li key={o.id} className="flex items-center gap-2">
                  <span className="size-2.5 shrink-0 rounded-full" style={{ background: o.color }} />
                  <span className="truncate">{o.name}</span>
                  <span className="ml-auto shrink-0 text-xs text-[var(--muted)]">on {sectionLabel(o.section)}</span>
                </li>
              ))}
              {others.length === 0 && (
                <li className="text-[var(--muted)]">Just you for now. Share the link and watch their cursor show up 👀</li>
              )}
            </ul>
          </div>
        )}
        <button
          type="button"
          onClick={() => setPanel((v) => !v)}
          data-no-pow
          className="comic-btn comic-btn-sm !rounded-full"
        >
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-[var(--green)] opacity-60" />
            <span className="relative inline-flex size-2 rounded-full bg-[var(--green)]" />
          </span>
          <Users className="size-4" aria-hidden />
          {online === 1 ? "Only you here" : `${online} people here now`}
        </button>
      </div>
    </>
  );
}

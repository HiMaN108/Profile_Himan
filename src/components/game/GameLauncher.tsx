"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

const GameOverlay = dynamic(() => import("./GameOverlay"), { ssr: false });
const OPEN_EVENT = "open-game";
export const openGame = () => window.dispatchEvent(new Event(OPEN_EVENT));

export default function GameLauncher() {
  const [open, setOpen] = useState(false);
  const [run, setRun] = useState(0);
  const shell = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const show = () => {
      if (location.hash !== "#play") history.replaceState(null, "", "#play");
      setOpen(true);
    };
    const sync = () => setOpen(location.hash === "#play");
    window.addEventListener(OPEN_EVENT, show);
    window.addEventListener("hashchange", sync);
    sync();
    return () => {
      window.removeEventListener(OPEN_EVENT, show);
      window.removeEventListener("hashchange", sync);
    };
  }, []);

  useEffect(() => {
    const root = shell.current;
    if (!open || !root) return;
    const previous = document.activeElement;
    const page = document.querySelector<HTMLElement>(".paper");
    const wasInert = page?.inert ?? false;
    const html = document.documentElement.style;
    const body = document.body.style;
    const old = [html.overflow, body.overflow];
    html.overflow = body.overflow = "hidden";
    if (page) page.inert = true;
    root.focus({ preventScroll: true });
    return () => {
      [html.overflow, body.overflow] = old;
      if (page) page.inert = wasInert;
      if (previous instanceof HTMLElement) previous.focus({ preventScroll: true });
      if (document.fullscreenElement === root) void document.exitFullscreen().catch(() => {});
      if (root.dataset.locked) screen.orientation?.unlock?.();
    };
  }, [open]);

  // Run on the Start gesture. Safari and embedded browsers can decline either
  // request, so the overlay also handles portrait dimensions in CSS.
  async function landscape() {
    const root = shell.current;
    if (!root || document.fullscreenElement === root) return;
    try {
      await root.requestFullscreen({ navigationUI: "hide" });
      const orientation = screen.orientation as ScreenOrientation & { lock?(mode: "landscape"): Promise<void> };
      if (!root.isConnected || !orientation?.lock) return;
      await orientation.lock("landscape");
      if (root.isConnected) root.dataset.locked = "true";
      else orientation.unlock();
    } catch {
      // The layout remains playable without native fullscreen or a lock.
    }
  }

  if (!open) return null;
  return (
    <div ref={shell} tabIndex={-1} className="fixed inset-0 z-[200] overflow-hidden bg-[#0b0b1a] outline-none">
      <GameOverlay
        key={run}
        onLandscape={landscape}
        onRestart={() => setRun((r) => r + 1)}
        onExit={() => {
          if (location.hash === "#play") history.replaceState(null, "", location.pathname + location.search);
          setOpen(false);
        }}
      />
    </div>
  );
}

"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

// Phaser (~1 MB) only downloads when someone actually presses Play.
const GameOverlay = dynamic(() => import("@/components/game/GameOverlay"), { ssr: false });

const OPEN_EVENT = "open-game";
export const openGame = () => window.dispatchEvent(new Event(OPEN_EVENT));

export default function GameLauncher() {
  const [open, setOpen] = useState(false);
  const [run, setRun] = useState(0); // bump to restart the game from scratch

  useEffect(() => {
    const onOpen = () => setOpen(true);
    const onHash = () => location.hash === "#play" && openGame();
    window.addEventListener(OPEN_EVENT, onOpen);
    window.addEventListener("hashchange", onHash);
    onHash(); // support direct links to /#play
    return () => {
      window.removeEventListener(OPEN_EVENT, onOpen);
      window.removeEventListener("hashchange", onHash);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    history.replaceState(null, "", "#play");
    return () => {
      document.body.style.overflow = prev;
      history.replaceState(null, "", location.pathname);
    };
  }, [open]);

  if (!open) return null;
  return <GameOverlay key={run} onExit={() => setOpen(false)} onRestart={() => setRun((r) => r + 1)} />;
}

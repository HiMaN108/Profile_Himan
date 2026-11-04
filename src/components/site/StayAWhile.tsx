"use client";

import { useEffect, useRef, useState } from "react";

const AWAY_TITLES = [
  "Come back! 🥺",
  "Psst… you forgot something 👀",
  "I saw that. Come back 😤",
  "Your next hire is waiting 💼",
  "The projects miss you 💔",
];

const LEAVING_LINES = [
  { title: "Wait… leaving already? 🥺", body: "Think once more. The best part is literally one scroll away." },
  { title: "Think once more 🤔", body: "Somewhere down there is a project that would change your mind." },
  { title: "Hold up! ✋", body: "You haven't challenged me to chess yet. That's illegal in 12 countries." },
  { title: "Are you sure? 😢", body: "My cursor-tracking code will be very sad. It has feelings. Probably." },
  { title: "Don't go yet! 🙏", body: "Grab my resume first — it's one click, I promise it's short." },
];

/**
 * Two playful nudges:
 * 1. When the tab is hidden, the tab title begs you to come back.
 * 2. When the mouse heads for the tab bar / close button, a one-time
 *    "think once more" card pops up. (Browsers don't let sites customise the
 *    real close-tab dialog, so this is the closest friendly alternative.)
 */
export default function StayAWhile() {
  const [line, setLine] = useState<(typeof LEAVING_LINES)[number] | null>(null);
  const [goodbye, setGoodbye] = useState(false);
  const shown = useRef(false);

  useEffect(() => {
    const original = document.title;
    let restore: number | undefined;

    const onVisibility = () => {
      window.clearTimeout(restore);
      if (document.hidden) {
        document.title = AWAY_TITLES[Math.floor(Math.random() * AWAY_TITLES.length)];
      } else {
        document.title = "Yay, you're back! 🎉";
        restore = window.setTimeout(() => (document.title = original), 2500);
      }
    };

    const armedAt = Date.now() + 6000; // don't ambush people who just arrived
    try {
      shown.current = sessionStorage.getItem("hm_exit_shown") === "1";
    } catch {}

    const onMouseOut = (e: MouseEvent) => {
      if (shown.current || e.relatedTarget || e.clientY > 8 || Date.now() < armedAt) return;
      if (location.hash === "#play") return; // the game is open
      shown.current = true;
      try {
        sessionStorage.setItem("hm_exit_shown", "1");
      } catch {}
      setLine(LEAVING_LINES[Math.floor(Math.random() * LEAVING_LINES.length)]);
    };

    document.addEventListener("visibilitychange", onVisibility);
    document.addEventListener("mouseout", onMouseOut);
    return () => {
      window.clearTimeout(restore);
      document.removeEventListener("visibilitychange", onVisibility);
      document.removeEventListener("mouseout", onMouseOut);
      document.title = original;
    };
  }, []);

  useEffect(() => {
    if (!line) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setLine(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [line]);

  if (!line) return null;

  const stay = () => {
    setLine(null);
    window.dispatchEvent(
      new CustomEvent("portfolio-secret", { detail: { message: "Great choice. 😄 Try clicking a skill — it filters my projects." } }),
    );
  };

  return (
    <div className="halftone fixed inset-0 z-[70] grid place-items-center bg-[#141414]/50 p-4" onClick={() => setLine(null)} role="presentation">
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="stay-title"
        onClick={(e) => e.stopPropagation()}
        className="comic-card relative w-full max-w-md animate-[pop-in_0.25s_ease-out] !bg-[var(--background)] p-7 text-center"
      >
        <span className="burst absolute -left-6 -top-8 size-24 -rotate-12 text-xl" style={{ ["--burst-bg" as string]: "#ff8fab" }}>
          {goodbye ? "SOB!" : "WAIT!"}
        </span>
        <p className="text-6xl" aria-hidden>
          {goodbye ? "👋" : "🥺"}
        </p>
        <h2 id="stay-title" className="comic-title mt-4 text-4xl">
          {goodbye ? "Okay… I'll miss you" : line.title}
        </h2>
        <p className="speech mt-5 font-medium">
          {goodbye ? "At least take my resume with you. No hard feelings (some hard feelings)." : line.body}
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          {goodbye ? (
            <>
              <a
                href="/images/HimanshuResume.pdf"
                download="Himanshu_Maurya_Resume.pdf"
                className="comic-btn comic-btn-red"
              >
                Grab the resume
              </a>
              <button type="button" onClick={() => setLine(null)} className="comic-btn">
                Bye!
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={stay}
                autoFocus
                className="comic-btn comic-btn-yellow"
              >
                Fine, I&apos;ll stay 😄
              </button>
              <button type="button" data-no-pow onClick={() => setGoodbye(true)} className="comic-btn">
                Still leaving 😢
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

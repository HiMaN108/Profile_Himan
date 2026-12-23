"use client";

import { Download, Gamepad2 } from "lucide-react";
import { useEffect, useState } from "react";
import { openGame } from "@/components/game/GameLauncher";
import CatRoom from "@/components/site/CatRoom";
import VisitorCount from "@/components/site/VisitorCount";
import { copy } from "@/lib/copy";

const GREETINGS = ["Hey there! 👋", "Oh, a visitor! 👀", "Welcome, hero! 🦸", "Psst… you found me 🕵️"];

export default function Hero() {
  const { hero } = copy;
  const [role, setRole] = useState(0);
  const [greet, setGreet] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => setRole((r) => (r + 1) % hero.roles.length), 2600);
    return () => window.clearInterval(id);
  }, [hero.roles.length]);

  return (
    <section id="home" className="mx-auto w-full max-w-6xl px-4 pb-10 pt-10 sm:px-6 sm:pt-14">
      {/* Two columns on wide screens: who I am (left) · what I do + actions (right) */}
      <div className="grid items-end gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-12">
        <div className="relative">
          <button
            type="button"
            data-no-pow
            onClick={() => setGreet((g) => (g + 1) % GREETINGS.length)}
            className="speech text-lg font-bold"
            title="Click me"
          >
            {GREETINGS[greet]} I&apos;m
          </button>

          <h1 className="comic-title mt-6 text-6xl sm:text-8xl">
            Himanshu
            <br />
            Maurya
          </h1>

          <p className="mt-5 flex flex-wrap items-center gap-2 text-xl font-bold" aria-live="polite">
            <span>The</span>
            <span
              key={role}
              className="inline-block -rotate-1 animate-[role-in_0.35s_ease-out] rounded-md border-[2.5px] border-[var(--ink)] bg-[var(--yellow)] px-2 py-0.5 text-[var(--on-yellow)] shadow-[3px_3px_0_var(--ink)]"
            >
              {hero.roles[role]}
            </span>
          </p>

          <span className="burst pointer-events-none absolute right-0 top-10 hidden size-24 rotate-12 animate-[wobble_3s_ease-in-out_infinite] text-lg sm:inline-grid lg:-right-4">
            OPEN TO
            <br />
            WORK!
          </span>
        </div>

        <div className="lg:pb-1">
          <p className="text-lg leading-relaxed">{hero.blurb}</p>
          <p className="font-display mt-4 text-2xl text-[var(--valorant-red)]">“{hero.motto}”</p>

          <div className="mt-6 flex flex-wrap gap-3">
            <button type="button" onClick={openGame} className="comic-btn comic-btn-yellow">
              <Gamepad2 className="size-5" aria-hidden />
              Play it as a game
            </button>
            <a href="#projects" className="comic-btn">
              See my work →
            </a>
            {/* The navbar's Resume button is hidden on phones */}
            <a
              href="/images/HimanshuResume.pdf"
              download="Himanshu_Maurya_Resume.pdf"
              className="comic-btn comic-btn-red sm:hidden"
            >
              <Download className="size-5" aria-hidden />
              Download resume
            </a>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <a href="#achievements" className="comic-chip !bg-[var(--tint-3)] hover:underline">
              <span aria-hidden>🏆</span> Top 500 Finalist · India Runs on Voice
            </a>
            <VisitorCount />
          </div>
        </div>
      </div>

      {/* The interactive cat room, full width like a comic strip panel */}
      <div className="mt-10">
        <CatRoom />
      </div>
    </section>
  );
}

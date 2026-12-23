"use client";

import { Download, Gamepad2, Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { openGame } from "@/components/game/GameLauncher";
import ThemePicker from "@/components/site/ThemePicker";
import { copy } from "@/lib/copy";
import { sections, type SectionId } from "@/lib/sections";

export default function Navbar() {
  const [active, setActive] = useState<SectionId>("home");
  const [open, setOpen] = useState(false);

  // Highlight the section crossing the middle of the viewport.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id as SectionId);
        }
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    sections.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  const links = sections.filter((s) => s.id !== "home");

  return (
    <header className="sticky top-0 z-50 border-b-[2.5px] border-[var(--ink)] bg-[var(--background)]">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-4 px-4 sm:px-6">
        <a
          href="#home"
          className="font-display -rotate-2 rounded-md border-[2.5px] border-[var(--ink)] bg-[var(--yellow)] text-[var(--on-yellow)] px-2.5 py-0.5 text-2xl shadow-[3px_3px_0_var(--ink)] transition hover:rotate-0"
        >
          Himanshu!
        </a>

        <nav aria-label="Sections" className="ml-auto hidden items-center gap-0.5 whitespace-nowrap text-sm font-semibold xl:flex">
          {links.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              aria-current={active === s.id ? "true" : undefined}
              className={
                active === s.id
                  ? "rounded-md border-2 border-[var(--ink)] bg-[var(--yellow)] px-2 py-1 text-[var(--on-yellow)] shadow-[2px_2px_0_var(--ink)]"
                  : "rounded-md border-2 border-transparent px-2 py-1 hover:border-[var(--ink)]"
              }
            >
              {copy.sections[s.id].label}
            </a>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2 xl:ml-2">
          <ThemePicker />
          <button
            type="button"
            onClick={openGame}
            className="comic-btn comic-btn-sm"
          >
            <Gamepad2 className="size-4" aria-hidden />
            <span className="hidden sm:inline">Play</span>
          </button>
          <a
            href="/images/HimanshuResume.pdf"
            download="Himanshu_Maurya_Resume.pdf"
            className="comic-btn comic-btn-sm comic-btn-red hidden sm:inline-flex"
          >
            <Download className="size-4" aria-hidden />
            Resume
          </a>
          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
            className="comic-btn comic-btn-sm !px-2 xl:hidden"
          >
            {open ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </div>

      {open && (
        <nav aria-label="Sections" className="border-t-[2.5px] border-[var(--ink)] px-4 py-2 xl:hidden">
          {links.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              onClick={() => setOpen(false)}
              className="font-display block py-2 text-2xl"
            >
              {copy.sections[s.id].label}
            </a>
          ))}
          <a
            href="/images/HimanshuResume.pdf"
            download="Himanshu_Maurya_Resume.pdf"
            onClick={() => setOpen(false)}
            className="comic-btn comic-btn-red my-3 w-full justify-center sm:hidden"
          >
            <Download className="size-5" aria-hidden />
            Download resume
          </a>
        </nav>
      )}
    </header>
  );
}

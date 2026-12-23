"use client";

import { ExternalLink } from "lucide-react";
import { useEffect, useState } from "react";
import FinalistSpotlight from "@/components/site/FinalistSpotlight";
import { achievements } from "@/lib/profile";

type Stats = {
  github?: { repos: number | string; followers: number | string };
  codeforces?: { handle: string; rating: number | string; maxRating: number | string; rank: string; solved: number };
  leetcode?: { handle: string; solved: number | string; easy: number; medium: number; hard: number; badges: unknown[] };
};

export default function Achievements() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    fetch("/api/stats")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setStats)
      .catch(() => setFailed(true));
  }, []);

  const live = [
    {
      label: "LeetCode solved",
      value: stats?.leetcode?.solved,
      note: stats?.leetcode
        ? `${stats.leetcode.easy} easy · ${stats.leetcode.medium} medium · ${stats.leetcode.hard} hard`
        : "",
      href: `https://leetcode.com/u/${stats?.leetcode?.handle ?? "HiMaN810"}`,
    },
    {
      label: "Codeforces rating",
      value: stats?.codeforces?.rating,
      note: stats?.codeforces ? `${stats.codeforces.rank} · max ${stats.codeforces.maxRating}` : "",
      href: `https://codeforces.com/profile/${stats?.codeforces?.handle ?? "HiM69CoDe"}`,
    },
    {
      label: "Codeforces solved",
      value: stats?.codeforces?.solved,
      note: "unique accepted problems",
      href: `https://codeforces.com/profile/${stats?.codeforces?.handle ?? "HiM69CoDe"}`,
    },
    {
      label: "GitHub repos",
      value: stats?.github?.repos,
      note: stats?.github ? `${stats.github.followers} followers` : "",
      href: "https://github.com/HiMaN108",
    },
  ];

  return (
    <div>
      <FinalistSpotlight />
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {achievements.map((a, i) => (
          <li key={a.title} className={`comic-card comic-hover group relative p-5 pt-6 ${i % 2 ? "rotate-[0.6deg]" : "-rotate-[0.6deg]"}`}>
            <span
              aria-hidden
              className="absolute -right-3 -top-4 grid size-12 place-items-center rounded-full border-[2.5px] border-[var(--ink)] bg-[var(--yellow)] text-[var(--on-yellow)] text-2xl shadow-[2px_2px_0_var(--ink)] transition group-hover:rotate-12 group-hover:scale-110"
            >
              🏆
            </span>
            <span className="comic-chip !text-xs !bg-[var(--tint-1)]">{a.tag}</span>
            <h3 className="font-display mt-2 text-3xl">{a.title}</h3>
            <p className="mt-1 text-sm leading-relaxed">{a.body}</p>
            {a.link && (
              <a href={a.link.href} target="_blank" rel="noreferrer" className="comic-btn comic-btn-sm mt-4">
                {a.link.label} <ExternalLink className="size-3.5" aria-hidden />
              </a>
            )}
          </li>
        ))}
      </ul>

      <h3 className="font-display mt-14 flex items-center gap-2 text-3xl">
        <span className="relative flex size-2">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-[var(--green)] opacity-60" />
          <span className="relative inline-flex size-2 rounded-full bg-[var(--green)]" />
        </span>
        Live coding stats
      </h3>
      <dl className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {live.map((s) => (
          <a
            key={s.label}
            href={s.href}
            target="_blank"
            rel="noreferrer"
            data-no-pow
            className="comic-card comic-hover halftone-soft p-4"
          >
            <dt className="text-sm font-bold">{s.label}</dt>
            <dd className="font-display mt-1 text-5xl">
              {s.value ?? (failed ? "—" : <span className="inline-block h-8 w-16 animate-pulse rounded bg-[var(--surface-strong)]" />)}
            </dd>
            {s.note && <dd className="mt-1 text-xs font-medium capitalize text-[var(--muted)]">{s.note}</dd>}
          </a>
        ))}
      </dl>
    </div>
  );
}

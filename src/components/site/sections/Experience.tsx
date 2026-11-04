"use client";

import { Briefcase, ChevronDown, ExternalLink, GraduationCap, Hourglass } from "lucide-react";
import { useState } from "react";
import { education, experience, experienceTotals, formatMonths, monthsIn } from "@/lib/profile";

const modeLabel = { remote: "Remote", onsite: "On-site", hybrid: "Hybrid" } as const;

export default function Experience() {
  // The current job starts open so the most relevant thing is visible first.
  const [open, setOpen] = useState<string | null>(experience[0]?.name ?? null);
  const totals = experienceTotals();

  return (
    <div>
      <div className="mb-10 grid gap-4 sm:grid-cols-2">
        <Stat
          icon={<Hourglass className="size-6" aria-hidden />}
          label="Total experience"
          value={formatMonths(totals.total)}
          note="All roles, including research internships"
          tilt="-rotate-1"
        />
        <Stat
          icon={<Briefcase className="size-6" aria-hidden />}
          label="Relevant experience"
          value={formatMonths(totals.relevant)}
          note="Industry software development (AscentSpark + Innovilla)"
          tilt="rotate-1"
          highlight
        />
      </div>

      <ol className="relative border-l-[3px] border-dashed border-[var(--ink)] pl-7 sm:pl-10">
        {experience.map((job) => {
          const isOpen = open === job.name;
          return (
            <li key={job.name} className="relative pb-8 last:pb-0">
              <span
                aria-hidden
                className={`absolute -left-[41px] top-6 size-5 rounded-full border-[2.5px] border-[var(--ink)] sm:-left-[53px] ${
                  job.isCurrent ? "animate-pulse bg-[#25d366]" : "bg-[var(--yellow)] text-[var(--on-yellow)]"
                }`}
              />
              <div
                className={`comic-card ${isOpen ? "" : "comic-hover"}`}
              >
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? null : job.name)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center gap-4 p-4 text-left sm:p-5"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={job.logo}
                    alt=""
                    className="size-14 shrink-0 rounded-lg border-[2.5px] border-[var(--ink)] bg-[var(--surface)] object-contain p-1"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-2xl sm:text-3xl">{job.role}</h3>
                      {job.isCurrent && (
                        <span className="comic-chip -rotate-3 !bg-[#25d366] text-[#141414]">Now!</span>
                      )}
                    </div>
                    <p className="font-semibold">
                      {job.name} · {modeLabel[job.workMode]}
                    </p>
                    <p className="mt-0.5 flex flex-wrap items-center gap-2 text-sm text-[var(--muted)]">
                      {job.joinDate} — {job.isCurrent ? "Present" : job.endDate}
                      {job.start && (
                        <span className="comic-chip !text-xs" suppressHydrationWarning>
                          {formatMonths(monthsIn(job))}
                        </span>
                      )}
                    </p>
                  </div>
                  <ChevronDown
                    aria-hidden
                    className={`size-7 shrink-0 rounded-full border-2 border-[var(--ink)] bg-[var(--yellow)] text-[var(--on-yellow)] p-0.5 transition-transform ${isOpen ? "rotate-180" : ""}`}
                  />
                </button>
  
                {isOpen && (
                  <div className="halftone-soft border-t-[2.5px] border-dashed border-[var(--ink)] px-4 pb-5 pt-4 sm:px-5">
                    {job.stack && (
                      <div className="mb-5">
                        <p className="mb-2 text-xs font-bold uppercase tracking-wider">What I work with</p>
                        <div className="flex flex-wrap gap-2">
                          {job.stack.map((t) => (
                            <span key={t} className="comic-chip !text-xs">
                              {t}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    <p className="mb-3 text-xs font-bold uppercase tracking-wider">
                      Projects ({job.missions.length})
                    </p>
                    <ul className="space-y-4">
                      {job.missions.map((m) => (
                        <li key={m.id}>
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <p className="font-bold">
                              <span aria-hidden>⚡ </span>
                              {m.title} <span className="font-normal text-[var(--muted)]">— {m.subtitle}</span>
                            </p>
                            <span className="comic-chip !text-xs">{m.timeline}</span>
                          </div>
                          <p className="mt-1 text-sm leading-relaxed text-[var(--muted)]">{m.objective}</p>
                          <p className="mt-2 inline-block bg-[var(--yellow)] text-[var(--on-yellow)] px-1.5 text-sm font-bold">{m.impact}</p>
                          <p className="mt-2 text-xs text-[var(--muted)]">{m.techStack.join(" · ")}</p>
                        </li>
                      ))}
                    </ul>
                    <a
                      href={job.url}
                      target="_blank"
                      rel="noreferrer"
                      className="comic-btn comic-btn-sm mt-5"
                    >
                      Company website <ExternalLink className="size-3.5" aria-hidden />
                    </a>
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ol>

      <div className="mt-14">
        <h3 className="mb-5 flex items-center gap-2 font-display text-3xl">
          <GraduationCap className="size-8" aria-hidden /> Education
        </h3>
        <div className="grid gap-4 md:grid-cols-3">
          {education.map((e) => (
            <div key={e.level} className="comic-card p-4 sm:p-5">
              <span className="comic-chip !text-xs">{e.level}</span>
              <p className="mt-3 font-bold leading-snug">{e.school}</p>
              <p className="text-sm text-[var(--muted)]">{e.detail}</p>
              {e.score && (
                <p className="mt-2 inline-block bg-[var(--yellow)] px-1.5 text-sm font-bold text-[var(--on-yellow)]">
                  {e.score}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Stat({
  icon,
  label,
  value,
  note,
  tilt,
  highlight,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  note: string;
  tilt: string;
  highlight?: boolean;
}) {
  return (
    <div className={`comic-card flex items-center gap-4 p-4 sm:p-5 ${tilt}`}>
      <span
        className={`grid size-12 shrink-0 place-items-center rounded-full border-[2.5px] border-[var(--ink)] ${
          highlight ? "bg-[var(--yellow)] text-[var(--on-yellow)]" : "bg-[var(--surface)]"
        }`}
      >
        {icon}
      </span>
      <div>
        <p className="text-xs font-bold uppercase tracking-wider">{label}</p>
        <p className="font-display text-3xl" suppressHydrationWarning>
          {value}
        </p>
        <p className="text-xs text-[var(--muted)]">{note}</p>
      </div>
    </div>
  );
}
